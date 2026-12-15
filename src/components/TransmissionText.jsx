import React, { useState, useEffect } from "react";

export default function TransmissionText({
    text,
    speed = 45,
    onTypingChange
}) {

    const [visibleCount, setVisibleCount] = useState(0);

    useEffect(() => {

        let index = 0;

        setVisibleCount(0);
        onTypingChange?.(text.length > 0);

        if (!text.length) return;

        const interval = setInterval(() => {

            index++;

            setVisibleCount(index);

            if (index >= text.length) {

                clearInterval(interval);
                onTypingChange?.(false);

            }

        }, speed);

        return () => {

            clearInterval(interval);
            onTypingChange?.(false);

        };

    }, [text, speed, onTypingChange]);

    return (

        <span className="transmission-text">

            {text.slice(0, visibleCount)}

            {visibleCount < text.length && (

                <span className="transmission-cursor">
                    ▊
                </span>

            )}

        </span>

    );
}