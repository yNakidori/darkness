import { useEffect, useRef } from "react";

export default function useRelayAudio({
    power,
    gain,
    receiving,
    transmitting,
    muted = false
}) {
    const audioRef = useRef(null);
    const volumeRef = useRef(0);

    useEffect(() => {

        function initializeAudio() {

            if (audioRef.current) {
                const { context } = audioRef.current;

                if (context.state === "suspended") {
                    context.resume().catch(console.warn);
                }

                return;
            }

            const context = new AudioContext();

            const bufferSize = context.sampleRate * 3;

            const noiseBuffer = context.createBuffer(
                1,
                bufferSize,
                context.sampleRate
            );

            const output = noiseBuffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }

            const noise = context.createBufferSource();

            noise.buffer = noiseBuffer;
            noise.loop = true;

            const filter = context.createBiquadFilter();

            filter.type = "bandpass";
            filter.frequency.value = 1800;
            filter.Q.value = 0.8;

            const volume = context.createGain();

            volume.gain.value = volumeRef.current;

            noise.connect(filter);
            filter.connect(volume);
            volume.connect(context.destination);

            noise.start();

            audioRef.current = {
                context,
                noise,
                filter,
                volume
            };

            context.resume().catch(console.warn);
        }

        window.addEventListener(
            "pointerdown",
            initializeAudio
        );

        window.addEventListener(
            "keydown",
            initializeAudio
        );

        return () => {

            window.removeEventListener(
                "pointerdown",
                initializeAudio
            );

            window.removeEventListener(
                "keydown",
                initializeAudio
            );

            if (audioRef.current) {

                audioRef.current.noise.stop();
                audioRef.current.context.close();

                audioRef.current = null;
            }
        };

    }, []);

    useEffect(() => {

        const intensity = transmitting
            ? 0.08
            : receiving
                ? 0.06
                : 0.025;

        const targetVolume = power && !muted
        ? intensity * (gain / 100)
        : 0;

        volumeRef.current = targetVolume;

        if (!audioRef.current) return;

        const { context, volume } = audioRef.current;

        volume.gain.setTargetAtTime(
            targetVolume,
            context.currentTime,
            0.08
        );

    }, [power, gain, receiving, transmitting, muted]);
}