import React from "react";
import background from "../assets/backgrounds/BazarC.png";
import "./Scene.css";

export default function Scene({ children }) {
    return (
        <div className="scene">
            <img src={background} className="scene-background" alt="" draggable={false} />
            {children}
        </div>
    )
}