import React from "react";
import "./DialogueBox.css";

export default function DialogueBox({
    speaker,
    text,
    questions = [],
    onQuestion,
    onClose
}) {
    return (
        <div className="dialogue-box">

            <div className="dialogue-header">

                <span className="dialogue-speaker">
                    {speaker || ""}
                </span>

                <button
                    type="button"
                    className="dialogue-close"
                    onClick={onClose}
                    aria-label="Close dialogue"
                >
                    ×
                </button>

            </div>

            <div className="dialogue-text">
                {text}
            </div>

            {questions.length > 0 && (

                <div className="dialogue-questions">

                    {questions.map((question, index) => (

                        <button
                            key={index}
                            className="dialogue-option"
                            onClick={() => onQuestion(question)}
                        >
                            › {question.text}
                        </button>

                    ))}

                    <button
                        className="dialogue-option"
                        onClick={onClose}
                    >
                        › Nothing for now.
                    </button>

                </div>

            )}

        </div>
    );
}