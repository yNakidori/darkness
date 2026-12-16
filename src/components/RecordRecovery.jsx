import React, { useState, useEffect, useRef } from "react";
import { unlockArchiveRequest } from "../services/ArchiveService";
import { playSound } from "../services/AudioManager";
import useRelayAudio from "../services/useRelayAudio";
import communicator from "../assets/relay/communicator.png";

import TransmissionText from "./TransmissionText";
import SignalMonitor from "./SignalMonitor";

import "./RecordRecovery.css";

const RELAY_STORAGE_KEY = "arg_relay_0002";

function loadRelayProgress() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(RELAY_STORAGE_KEY)
        );

        if (
            !saved ||
            typeof saved.code !== "string" ||
            !saved.code.trim() ||
            !Array.isArray(saved.history)
        ) {
            return null;
        }

        const history = saved.history.filter(item =>
            typeof item?.id === "string" &&
            Array.isArray(item.paragraphs) &&
            item.paragraphs.every(p => typeof p === "string")
        );

        if (!history.some(item => item.id === "0002")) {
            return null;
        }

        const active = history.find(
            item => item.id === saved.activeId
        ) || history[history.length - 1];

        return {
            code: saved.code,
            history,
            activeId: active.id,
            paragraphs: active.paragraphs
        };

    } catch {

        return null;

    }

}

export default function RecordRecovery() {

    const [savedProgress] = useState(loadRelayProgress);
    const [code, setCode] = useState( savedProgress?.code ?? "" );
    const [paragraphs, setParagraphs] = useState( savedProgress?.paragraphs ?? null );
    const [transmissionHistory, setTransmissionHistory] = useState( savedProgress?.history ?? [] );
    const [activeTransmissionId, setActiveTransmissionId] = useState( savedProgress?.activeId ?? null );
    const [message, setMessage] = useState( savedProgress ? "TRANSMISSION MEMORY RESTORED" : "" );
    const [loading, setLoading] = useState(false);
    const [initialReceiving, setInitialReceiving] = useState(false);
    const [responseReceiving, setResponseReceiving] = useState(false);
    const [power, setPower] = useState(true);
    const [channel, setChannel] = useState(2);
    const [gain, setGain] = useState(100);
    const [playbackVersion, setPlaybackVersion] = useState(0);
    const [muted, setMuted] = useState(false);
    const [reply, setReply] = useState("");
    const [clearedAtPlayback, setClearedAtPlayback] = useState(null);

    const screenRef = useRef(null);
    const autoScrollRef = useRef(true);

    useEffect(() => {

    const screen = screenRef.current;

    if (!screen) return;

    const observer = new MutationObserver(() => {

        if (autoScrollRef.current) {

            screen.scrollTop = screen.scrollHeight;

        }

    });

        observer.observe(screen, {
            childList: true,
            subtree: true,
            characterData: true
        });

        return () => observer.disconnect();

    }, []);

    const isInitialTransmission = paragraphs === null;

    const currentInput = isInitialTransmission
    ? code
    : reply;

    const nextTransmissionNumber =
    transmissionHistory.filter(item =>
        /^0002-tx-\d+$/.test(item.id)
    ).length + 1;

    useEffect(() => {

        if (
            !code.trim() ||
            !transmissionHistory.some(item => item.id === "0002")
        ) return;

        try {

            localStorage.setItem(
                RELAY_STORAGE_KEY,
                JSON.stringify({
                    code,
                    history: transmissionHistory,
                    activeId: activeTransmissionId
                })
            );

        } catch (error) {

            console.warn(
                "Unable to save relay memory:",
                error
            );

        }

    }, [
        code,
        transmissionHistory,
        activeTransmissionId
    ]);

    useRelayAudio({
    power,
    gain,
    receiving: initialReceiving || responseReceiving,
    transmitting: loading,
    muted
    });

    function handleScreenScroll() {

    const screen = screenRef.current;

    if (!screen) return;

    const distanceFromBottom =
        screen.scrollHeight -
        screen.scrollTop -
        screen.clientHeight;

    autoScrollRef.current = distanceFromBottom <= 20;

    }

    function toggleMute() {

    if (!power) return;

    playSound("click");

    setMuted(previous => !previous);

    }

    function handleReceive() {

        if (
            !power ||
            loading ||
            initialReceiving ||
            responseReceiving ||
            transmissionHistory.length === 0
        ) return;

        playSound("click");

        const currentIndex = transmissionHistory.findIndex(
            item => item.id === activeTransmissionId
        );

        const previousIndex =
            currentIndex <= 0
                ? transmissionHistory.length - 1
                : currentIndex - 1;

        const transmission =
            transmissionHistory[previousIndex];

        setActiveTransmissionId(transmission.id);

        setParagraphs(transmission.paragraphs);

        setPlaybackVersion(previous => previous + 1);

        setMessage(
            `ARCHIVED TRANSMISSION ${
                String(previousIndex + 1).padStart(2, "0")
            }/${
                String(transmissionHistory.length).padStart(2, "0")
            }`
        );

        autoScrollRef.current = true;
    }

    function registerTransmission(archiveId, response) {

        setTransmissionHistory(previous => {

            const exists = previous.some(
                item => item.id === archiveId
            );

            if (exists) {

                return previous.map(item =>
                    item.id === archiveId
                        ? { ...item, paragraphs: response }
                        : item
                );

            }

            return [
                ...previous,
                {
                    id: archiveId,
                    paragraphs: response
                }
            ];

        });

        setActiveTransmissionId(archiveId);
        setParagraphs(response);
        setPlaybackVersion(previous => previous + 1);

    }

    async function handleScan() {

        if (
            !power ||
            loading ||
            paragraphs === null ||
            initialReceiving ||
            responseReceiving
        ) return;

        playSound("click");

        setLoading(true);
        setMessage("SCANNING FREQUENCY...");

        const archiveId = `0002-${String(channel).padStart(2, "0")}-${gain}`;

        const destination = code
            .replace(/\s/g, "")
            .toUpperCase();

        try {

            const response = await unlockArchiveRequest(
                archiveId,
                destination
            );

            registerTransmission(archiveId, response);
            setMessage("UNREGISTERED TRANSMISSION DETECTED");

        } catch (error) {

            setMessage(
                error.message === "INVALID ARCHIVE CODE"
                    ? "NO TRANSMISSION DETECTED."
                    : "CONNECTION INTERRUPTED."
            );

        } finally {

            setLoading(false);

        }
    
        autoScrollRef.current = true;
    }

    function adjustChannel(direction) {

    if (!power || loading) return;

    playSound("click");

    setChannel(previous =>
        Math.max(1, Math.min(9, previous + direction))
    );

    }

    function adjustGain(direction) {

        if (!power || loading) return;

        playSound("click");

        setGain(previous =>
            Math.max(0, Math.min(100, previous + direction * 25))
        );

    }

    function togglePower() {

    if (loading) return;

    playSound("click");

    setPower(previous => !previous);

    }

   async function handleTransmission(event) {

    event.preventDefault();

    if (
        !power ||
        loading ||
        initialReceiving ||
        responseReceiving
    ) return;

    const normalizedInput = currentInput
        .replace(/\s/g, "")
        .toUpperCase();

    if (!normalizedInput) return;

    if (normalizedInput === "CLEAR") {

    playSound("click");

    setClearedAtPlayback(playbackVersion);
    setMessage("");

    if (isInitialTransmission) {
        setCode("");
    } else {
        setReply("");
    }

    autoScrollRef.current = true;

    return;
    }

    playSound("click");

    setLoading(true);
    setMessage("TRANSMITTING...");

    const archiveId = isInitialTransmission
        ? "0002"
        : `0002-tx-${String(
            nextTransmissionNumber
        ).padStart(2, "0")}`;

    try {

        const response = await unlockArchiveRequest(
            archiveId,
            normalizedInput
        );

        registerTransmission(
            archiveId,
            response
        );

        setReply("");

        setMessage("TRANSMISSION RECEIVED");

    } catch (error) {

        setMessage(
            error.message === "INVALID ARCHIVE CODE"
                ? isInitialTransmission
                    ? "DESTINATION NOT RECOGNIZED."
                    : "RESPONSE NOT RECOGNIZED."
                : "CONNECTION INTERRUPTED."
        );

    } finally {

        setLoading(false);

    }

    autoScrollRef.current = true;
}

    return (
        <div className="relay-page">

            <div className={`relay-machine ${!power ? "relay-powered-off" : ""}`}>

                <img
                    src={communicator}
                    className="relay-background"
                    alt="Maritime communication relay"
                    draggable={false}
                />

                {/* IDENTIFICAÇÃO */}

                <div className="relay-label relay-name">
                    MARITIME COMMUNICATION RELAY
                </div>

                {/* ALERTA */}

                <div className="relay-warning">
                    UNAUTHORIZED CONNECTION
                </div>

                {/* MONITOR PRINCIPAL */}

                <div className="relay-screen" ref={screenRef} onScroll={handleScreenScroll} >

                    {/* INFORMAÇÕES DO SISTEMA */}

                    <div className="relay-system-info">

                        <div>RELAY ID: 0002</div>
                        <div>VESSEL: NOT IDENTIFIED</div>
                        <div>POSITION: UNAVAILABLE</div>

                        <div>
                            CH: {String(channel).padStart(2, "0")}
                            {" | "}
                            GAIN: {gain}%
                        </div>

                    </div>

                    <div className="relay-divider" />

                    {/* TRANSMISSÃO INICIAL */}

                    {(isInitialTransmission || clearedAtPlayback === null) && (

                        <>
                            <div className="relay-transmission">
                                INCOMING TRANSMISSION
                            </div>

                            <p>
                                <TransmissionText
                                    text="If you can hear us, please identify your destination."
                                    speed={55}
                                    onTypingChange={setInitialReceiving}
                                />
                            </p>
                        </>

                    )}

                    <p>
                        <TransmissionText
                            text="If you can hear us, please identify yourself."
                            speed={55}
                            onTypingChange={setInitialReceiving}
                        />
                    </p>

                    {/* MENSAGEM DO SISTEMA */}

                    {message && (

                        <div
                            className="relay-message"
                            aria-live="polite"
                        >
                            {message}
                        </div>

                    )}

                    {/* RESPOSTA RECEBIDA */}

                    {paragraphs !== null && playbackVersion !== clearedAtPlayback && (
                        <div className="relay-response">

                            <TransmissionText
                                key={playbackVersion}
                                text={paragraphs.join("\n\n")}
                                speed={45}
                                onTypingChange={setResponseReceiving}
                            />

                        </div>

                    )}

                    {/* TERMINAL DE TRANSMISSÃO */}

                    <form
                        id="relay-transmission-form"
                        className="relay-prompt"
                        onSubmit={handleTransmission}
                    >

                        <span>&gt;</span>

                        <input
                            className="relay-input"
                            value={currentInput}
                            placeholder="_"
                            autoComplete="off"
                            spellCheck={false}
                            aria-label="Transmission response"
                            maxLength={50}
                            disabled={
                                !power ||
                                loading ||
                                initialReceiving ||
                                responseReceiving
                            }
                            onChange={event => {

                                if (isInitialTransmission) {

                                    setCode(event.target.value);

                                } else {

                                    setReply(event.target.value);

                                }

                                setMessage("");

                            }}
                        />

                    </form>

                </div>

                <div className="relay-secondary-screen">
                       {power && (
                        <SignalMonitor
                            receiving={initialReceiving || responseReceiving}
                            transmitting={loading}
                            channel={channel}
                            gain={gain}
                        />
                        )}
                </div>

                {/* INSCRIÇÕES FÍSICAS */}

                <div className="relay-label relay-receiver">
                    RECEIVE
                </div>

                <div className="relay-label relay-transmitter">
                    TRANSMIT
                </div>

                <div className="relay-label relay-channel">
                    CHANNEL
                </div>

                <div className="relay-label relay-gain">
                    GAIN
                </div>

                {/* INTERRUPTOR DE TRANSMISSÃO */}

                <button
                    type="submit"
                    form="relay-transmission-form"
                    className="relay-control relay-control-transmit"
                    aria-label="Transmit message"
                    title="Transmit"
                    disabled={
                        !power ||
                        loading ||
                        initialReceiving ||
                        responseReceiving ||
                        !currentInput.trim()
                    }
                />

                {/* INTERRUPTOR DE ENERGIA */}

                <button
                    type="button"
                    className="relay-control relay-control-power"
                    aria-label="Power"
                    aria-pressed={power}
                    title={power ? "Power off" : "Power on"}
                    disabled={loading}
                    onClick={togglePower}
                />

                {/* SELETOR DE CANAL */}

                <div className="relay-dial relay-dial-channel">

                    <button
                        type="button"
                        className="relay-dial-control"
                        aria-label="Decrease channel"
                        title="Previous channel"
                        disabled={!power || loading || channel === 1}
                        onClick={() => adjustChannel(-1)}
                    />

                    <button
                        type="button"
                        className="relay-dial-control"
                        aria-label="Increase channel"
                        title="Next channel"
                        disabled={!power || loading || channel === 9}
                        onClick={() => adjustChannel(1)}
                    />

                </div>

                {/* SELETOR DE INTENSIDADE */}

                <div className="relay-dial relay-dial-gain">

                    <button
                        type="button"
                        className="relay-dial-control"
                        aria-label="Decrease gain"
                        title="Decrease gain"
                        disabled={!power || loading || gain === 0}
                        onClick={() => adjustGain(-1)}
                    />

                    <button
                        type="button"
                        className="relay-dial-control"
                        aria-label="Increase gain"
                        title="Increase gain"
                        disabled={!power || loading || gain === 100}
                        onClick={() => adjustGain(1)}
                    />

                </div>

                <button
                    type="button"
                    className="relay-control relay-control-scan"
                    aria-label="Scan frequency"
                    title="Scan frequency"
                    disabled={
                        !power ||
                        loading ||
                        paragraphs === null ||
                        initialReceiving ||
                        responseReceiving
                    }
                    onClick={handleScan}
                />

                <button
                    type="button"
                    className="relay-control relay-control-receive"
                    aria-label="Replay transmission"
                    title="Receive"
                    disabled={
                        !power ||
                        loading ||
                        initialReceiving ||
                        responseReceiving ||
                        transmissionHistory.length === 0
                    }
                    onClick={handleReceive}
                />

                <button
                    type="button"
                    className="relay-control relay-control-mute"
                    aria-label="Mute radio"
                    aria-pressed={muted}
                    title={muted ? "Unmute radio" : "Mute radio"}
                    disabled={!power}
                    onClick={toggleMute}
                />

                <div
                    className={`relay-mute-led ${
                        muted && power ? "active" : ""
                    }`}
                />
                                    
            </div>

            <div className="relay-footer">
                CONNECTION ORIGIN COULD NOT BE VERIFIED.
            </div>

        </div>
    );
}