import React, { useEffect, useRef } from "react";
import "./InspectionViewer.css";

export default function InspectionViewer({
    image,
    title,
    onClose
}) {
    const closeButton = useRef(null);

    useEffect(() => {
        closeButton.current?.focus();

        function handleKeyDown(event) {
            if (event.key === "Escape") {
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
    }, [onClose]);

    return (
        <div
            className="inspection-overlay"
            onClick={onClose}
        >
            <div
                className="inspection-content"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(event) => event.stopPropagation()}
            >

                <button
                    ref={closeButton}
                    className="inspection-close"
                    onClick={onClose}
                    aria-label="Close inspection"
                >
                    ×
                </button>

                <img
                    className="inspection-image"
                    src={image}
                    alt={title}
                    draggable={false}
                />

                {title && (
                    <div className="inspection-title">
                        {title}
                    </div>
                )}

                <div className="inspection-hint">
                    Press ESC to return
                </div>

            </div>
        </div>
    );
}