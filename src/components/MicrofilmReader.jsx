import React, { useState, useEffect } from "react";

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

    const [unlockedArchives, setUnlockedArchives] = useState([]);

    const currentDocument = archives[page];

    // DOCUMENTOS RESTRITOS

    const isRestricted = Boolean(currentDocument.restricted);

    const isUnlocked = unlockedArchives.includes(
        currentDocument.id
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

    // NAVEGAÇÃO ENTRE DOCUMENTOS

    function navigate(direction) {

        if (!power) return;

        setCode("");
        setMessage("");

        setPage(previous =>
            (previous + direction + archives.length)
            % archives.length
        );
    }

    // DESBLOQUEAR DOCUMENTO

    function unlockArchive(event) {

        event.preventDefault();

        if (!power || !isLocked) return;

        const normalizedCode = code.trim().toUpperCase();

        const requiredCode =
            currentDocument.restricted.code.toUpperCase();

        if (normalizedCode === requiredCode) {

            setUnlockedArchives(previous => [
                ...previous,
                currentDocument.id
            ]);

            setCode("");
            setMessage("");

        } else {

            setMessage("INVALID ARCHIVE CODE");

        }
    }

    // CONTROLE DE LUMINOSIDADE

    function adjustBrightness() {

        if (!power) return;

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

                                        currentDocument.restricted
                                            .paragraphs.map(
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
                                            onChange={event => {

                                                setCode(event.target.value);
                                                setMessage("");

                                            }}
                                        />

                                        <button type="submit">
                                            RESTORE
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
                    onClick={() => setPower(value => !value)}
                />

                {/* CARRETEL ESQUERDO */}

                <button
                    className="machine-control machine-rewind"
                    aria-label="Previous document"
                    title="Rewind"
                    disabled={!power}
                    onClick={() => navigate(-1)}
                />

                {/* CARRETEL DIREITO */}

                <button
                    className="machine-control machine-forward"
                    aria-label="Next document"
                    title="Forward"
                    disabled={!power}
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