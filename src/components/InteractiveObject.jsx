import React from "react";
import "./InteractiveObject.css";

export default function InteractiveObject({
    image,
    name,
    x,
    y,
    width,
    zIndex = 1,
    onClick
}) {
    return (
        <button
            type="button"
            className="interactive-object"
            aria-label={name}
            style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${width}%`,
                zIndex: zIndex
            }}
            onClick={onClick}
        >
            <img
                src={image}
                alt={name}
                draggable={false}
            />
        </button>
    );
}