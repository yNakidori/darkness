import React, { useState, useEffect } from "react";

import { playSound } from "../services/AudioManager";
import { unlockArchiveRequest } from "../services/ArchiveService";

import machine from "../assets/inspection/MicrofilmFrontal.png";
import { archives } from "../data/archives";

import "./MicrofilmReader.css";

const MIN_BRIGHTNESS = 40;
const MAX_BRIGHTNESS = 100;

export default function MicrofilmReader({ onClose }) {

    const [power, setPower] = useState(true);
    const [page, setPage] = useState(0);
    const [brightness, setBrightness] = useState(MAX_BRIGHTNESS);

    const [code, setCode] = useState("");
    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(false);

    const [unlockedArchives, setUnlockedArchives] = useState(() => {

        try {

            const saved = JSON.parse(
                localStorage.getItem("arg_unlocked_archives")
            );

            return saved && typeof saved === "object" &&
                !Array.isArray(saved) ? saved : {};

        } catch {

            return {};

        }

    });

    const currentDocument = archives[page];

    // DOCUMENTOS RESTRITOS

    const isRestricted = Boolean(currentDocument.restricted);

    const isUnlocked = Array.isArray(
        unlockedArchives[currentDocument.id]
    );

    const isLocked = isRestricted && !isUnlocked;

    // CONTEÚDO OCULTO POR LUMINOSIDADE

    const isLowBrightness = brightness === MIN_BRIGHTNESS;

    const showHiddenLayer =
        power &&
        isLowBrightness &&
        Boolean(currentDocument.visibleAtLowBrightness);

    // FECHAR COM ESC

    useEffect(() => {

        function handleKeyDown(event) {
            if (event.key === "Escape" && !loading) {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [onClose, loading]);

    useEffect(() => {

    try {

        localStorage.setItem(
            "arg_unlocked_archives",
            JSON.stringify(unlockedArchives)
        );

    } catch (error) {

        console.warn("Unable to save archive progress:", error);

    }

}, [unlockedArchives]);

    // NAVEGAÇÃO ENTRE DOCUMENTOS

    function navigate(direction) {

        if (!power || loading) return;

        playSound("click");

        setCode("");
        setMessage("");

        setPage(previous =>
            (previous + direction + archives.length)
            % archives.length
        );

    }

    // DESBLOQUEAR DOCUMENTO

    async function unlockArchive(event) {

    event.preventDefault();

    if (!power || !isLocked || loading) return;

    const normalizedCode = code.trim().toUpperCase();

    if (!normalizedCode) {

        setMessage("ENTER AN ARCHIVE CODE");
        return;

    }

    playSound("click");

    setLoading(true);
    setMessage("RETRIEVING ARCHIVE...");

    const archiveId = currentDocument.id;

    try {

        const paragraphs = await unlockArchiveRequest(
            archiveId,
            normalizedCode
        );

        setUnlockedArchives(previous => ({
            ...previous,
            [archiveId]: paragraphs
        }));

        setCode("");
        setMessage("");

    } catch (error) {

        setMessage(
            error.message === "INVALID ARCHIVE CODE"
                ? "INVALID ARCHIVE CODE"
                : "UNABLE TO RETRIEVE ARCHIVE"
        );

    } finally {

        setLoading(false);

    }

}

    // CONTROLE DE LUMINOSIDADE

    function adjustBrightness() {

        if (!power) return;

        playSound("click");

        setBrightness(previous =>
            previous >= MAX_BRIGHTNESS
                ? MIN_BRIGHTNESS
                : Math.min(previous + 20, MAX_BRIGHTNESS)
        );

    }

    return (

        <div className="microfilm-overlay">

            {/* FECHAR MÁQUINA */}

            <button
                className="microfilm-close"
                onClick={onClose}
                disabled={loading}
                aria-label="Close microfilm reader"
            >
                ×
            </button>

            <div className="microfilm-machine">

                {/* IMAGEM DA MÁQUINA */}

                <img
                    src={machine}
                    className="microfilm-background"
                    alt="Microfilm Reader"
                    draggable={false}
                />

                {/* TELA */}

                <div className="microfilm-screen">

                    {power && (

                        <div
                            className="archive-paper"
                            style={{
                                filter: `brightness(${brightness}%)`
                            }}
                        >

                            <article
                                className="archive-article"
                                key={currentDocument.id}
                            >

                                {/* DATA E EDIÇÃO */}

                                <div className="newspaper-meta">

                                    <span>
                                        {currentDocument.edition}
                                    </span>

                                    <span>
                                        {currentDocument.date}
                                    </span>

                                </div>

                                {/* NOME DO JORNAL */}

                                <header className="newspaper-masthead">
                                    {currentDocument.newspaper}
                                </header>

                                {/* CATEGORIA */}

                                <div className="newspaper-category">
                                    {currentDocument.category}
                                </div>

                                {/* MANCHETE */}

                                <h1 className="newspaper-title">
                                    {currentDocument.title}
                                </h1>

                                {/* SUBTÍTULO */}

                                <div className="newspaper-subtitle">
                                    {currentDocument.subtitle}
                                </div>

                                {/* AUTOR */}

                                <div className="newspaper-author">
                                    By {currentDocument.author}
                                </div>

                                {/* IMAGEM OPCIONAL */}

                                {currentDocument.image && (

                                    <img
                                        className="newspaper-image"
                                        src={currentDocument.image}
                                        alt=""
                                        draggable={false}
                                    />

                                )}

                                {/* CONTEÚDO DA MATÉRIA */}

                                <div className="newspaper-columns">

                                    {/* PARÁGRAFOS PÚBLICOS */}

                                    {currentDocument.paragraphs.map(
                                        (paragraph, index) => (

                                            <p key={index}>
                                                {paragraph}
                                            </p>

                                        )
                                    )}

                                   {/* CONTEÚDO DESBLOQUEADO */}

                                    {isRestricted && isUnlocked && (

                                        unlockedArchives[currentDocument.id].map(
                                            (paragraph, index) => (

                                                <p key={`secret-${index}`}>
                                                    {paragraph}
                                                </p>

                                            )
                                        )

                                    )}

                                    {/* CONTEÚDO CENSURADO */}

                                    {isLocked && (

                                        <div
                                            className="newspaper-redacted"
                                            aria-label="Restricted content"
                                        >

                                            {Array.from(
                                                { length: 7 },
                                                (_, index) => (

                                                    <div key={index} />

                                                )
                                            )}

                                        </div>

                                    )}

                                </div>

                              {/* CONTEÚDO OCULTO NO BRILHO MÍNIMO */}

                                {showHiddenLayer && (

                                    <div className="newspaper-hidden-layer">

                                        {currentDocument.visibleAtLowBrightness?.label && (

                                            <div className="newspaper-hidden-label">
                                                {currentDocument.visibleAtLowBrightness.label}
                                            </div>

                                        )}

                                        {currentDocument.visibleAtLowBrightness?.paragraphs?.map(
                                            (paragraph, index) => (

                                                <p key={`hidden-${index}`}>
                                                    {paragraph}
                                                </p>

                                            )
                                        )}

                                    </div>

                                )}

                                {/* FINAL DA MATÉRIA */}

                                {!isLocked && (

                                    <div className="newspaper-end">
                                        ◆
                                    </div>

                                )}

                            </article>

                            {/* CÓDIGO DE ACESSO */}

                            {isLocked && (

                                <form
                                    className="archive-search"
                                    onSubmit={unlockArchive}
                                >

                                    <div className="archive-restricted-label">
                                        RESTRICTED ARCHIVE
                                    </div>

                                    <div className="archive-search-row">

                                        <input
                                            value={code}
                                            placeholder="Archive code"
                                            aria-label="Archive code"
                                            autoComplete="off"
                                            maxLength={30}
                                            disabled={loading}
                                            onChange={event => {

                                                setCode(event.target.value);
                                                setMessage("");

                                            }}
                                        />

                                       <button type="submit" disabled={loading}>
                                            {loading ? "READING..." : "RESTORE"}
                                        </button>

                                    </div>

                                    {message && (

                                        <div
                                            className="archive-message"
                                            aria-live="polite"
                                        >
                                            {message}
                                        </div>

                                    )}

                                </form>

                            )}

                        </div>

                    )}

                </div>

                {/* INTERRUPTOR */}

                <button
                    className="machine-control machine-power"
                    aria-label="Power"
                    aria-pressed={power}
                    title="Power"
                    onClick={() => { playSound("click"); setPower(value => !value); }}
                />

                {/* CARRETEL ESQUERDO */}

                <button
                    className="machine-control machine-rewind"
                    aria-label="Previous document"
                    title="Rewind"
                    disabled={!power || loading}
                    onClick={() => navigate(-1)}
                />

                {/* CARRETEL DIREITO */}

                <button
                    className="machine-control machine-forward"
                    aria-label="Next document"
                    title="Forward"
                    disabled={!power || loading}
                    onClick={() => navigate(1)}
                />

                {/* LUMINOSIDADE */}

                <button
                    className="machine-control machine-brightness"
                    aria-label="Adjust brightness"
                    title="Brightness"
                    disabled={!power}
                    onClick={adjustBrightness}
                />

            </div>

        </div>

    );
}