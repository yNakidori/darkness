import React, { useState, useRef } from "react";

import DialogueBox from "./components/DialogueBox";
import { dialogues } from "./data/dialogues";

import Scene from "./components/Scene";
import InteractiveObject from "./components/InteractiveObject";

import jornal from "./assets/objects/JornalMachine.png";
import harbinger from "./assets/objects/Harbinger.png";
import grito from "./assets/objects/QuadroGrito.png";
import lamparina from "./assets/objects/Lamparina.png";
import livros from "./assets/objects/Livros.png";
import caixaTrancada from "./assets/objects/CaixaTrancada.png";

export default function App() {

      function handleInteraction(object) {

        const dialogue = dialogues[object];

        if (!dialogue) {
            console.log("Interacting with:", object);
            return;
        }

        const count = interactionCount.current[object] || 0;

        const lineIndex = Math.min(
            count,
            dialogue.lines.length - 1
        );

        interactionCount.current[object] = count + 1;

        setActiveDialogue({
            speaker: dialogue.speaker,
            text: dialogue.lines[lineIndex],
            questions: dialogue.questions || []
        });

    }

        function handleQuestion(question) {

        setActiveDialogue(previous => ({
            ...previous,
            text: question.answer
        }));

    }

    function closeDialogue() {

        setActiveDialogue(null);

    }
    const [activeDialogue, setActiveDialogue] = useState(null);
    const interactionCount = useRef({});

    return (
        <Scene>

            <InteractiveObject
                image={jornal}
                name="Jornal Machine"
                x={2.7}
                y={31.5}
                width={12.2}
                onClick={() => handleInteraction("microfilm")}
            />

            <InteractiveObject
                image={harbinger}
                name="Harbinger"
                x={39.2}
                y={37.3}
                width={16.5}
                onClick={() => handleInteraction("harbinger")}
            />

            <InteractiveObject
                image={grito}
                name="Grito"
                x={25.7}
                y={29.8}
                width={12.3}
                onClick={() => handleInteraction("grito")}
            />

            <InteractiveObject
                image={lamparina}
                name="Lamparina"
                x={62.5}
                y={47.7}
                width={4.6}
                onClick={() => handleInteraction("lamparina")}
            />

            <InteractiveObject
                image={livros}
                name="Livros"
                x={18.4}
                y={46}
                width={4.4}
                onClick={() => handleInteraction("livros")}
            />

            <InteractiveObject
                image={caixaTrancada}
                name="Caixa Trancada"
                x={91.8}
                y={60.3}
                width={7}
                onClick={() => handleInteraction("caixaTrancada")}
            />

            {activeDialogue && (
            <DialogueBox
                speaker={activeDialogue.speaker}
                text={activeDialogue.text}
                questions={activeDialogue.questions}
                onQuestion={handleQuestion}
                onClose={closeDialogue}
            />
        )}
        </Scene>
    );
}