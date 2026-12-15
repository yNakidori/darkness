import React, { useEffect, useRef } from "react";

export default function SignalMonitor({
    receiving = false,
    transmitting = false,
    channel = 2,
    gain = 100
}) {

    const waveRef = useRef(null);

    useEffect(() => {

        let animationFrame;

        function animate(time) {

            const baseAmplitude = transmitting
                ? 18
                : receiving
                    ? 25
                    : 2;

            const amplitude = baseAmplitude * (gain / 100);

            let path = "";

            for (let x = 0; x <= 160; x += 2) {

                const frequency = 0.12 + channel * 0.03;

                const phase = x * frequency - time * 0.008;

                const signal =
                    Math.sin(phase) * 0.6 +
                    Math.sin(phase * 2.7) * 0.3 +
                    Math.sin(phase * 4.1) * 0.1;

                const y = 50 + signal * amplitude;

                path += x === 0
                    ? `M ${x} ${y}`
                    : ` L ${x} ${y}`;
            }

            waveRef.current?.setAttribute("d", path);

            animationFrame = requestAnimationFrame(animate);
        }

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);

    }, [receiving, transmitting, channel, gain]);

    return (

        <svg
            className="signal-monitor"
            viewBox="0 0 160 100"
            preserveAspectRatio="none"
            aria-hidden="true"
        >

            {/* GRADE VERTICAL */}

            {Array.from({ length: 16 }, (_, index) => (

                <line
                    key={`vertical-${index}`}
                    x1={index * 10}
                    y1="0"
                    x2={index * 10}
                    y2="100"
                    className="signal-grid"
                />

            ))}

            {/* GRADE HORIZONTAL */}

            {Array.from({ length: 10 }, (_, index) => (

                <line
                    key={`horizontal-${index}`}
                    x1="0"
                    y1={index * 10}
                    x2="160"
                    y2={index * 10}
                    className="signal-grid"
                />

            ))}

            {/* LINHA CENTRAL */}

            <line
                x1="0"
                y1="50"
                x2="160"
                y2="50"
                className="signal-baseline"
            />

            {/* SINAL */}

            <path
                ref={waveRef}
                className="signal-wave"
                d="M 0 50 L 160 50"
            />

        </svg>

    );
}