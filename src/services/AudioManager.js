import ambientAudio from "../assets/audio/Ambient.mp3";
import clickAudio from "../assets/audio/Click.mp3";
import closeAudio from "../assets/audio/Close.mp3";
import chatAudio from "../assets/audio/Chat.mp3";

const audioFiles = {
    click: clickAudio,
    close: closeAudio,
    chat: chatAudio
};

const volumes = {
    ambient: 0.02,
    click: 0.45,
    close: 0.40,
    chat: 0.50
};

const ambient = new Audio(ambientAudio);

ambient.loop = true;
ambient.volume = volumes.ambient;
ambient.preload = "auto";

export function startAmbient() {

    if (!ambient.paused) return;

    ambient.play().catch(error => {
        console.warn("Ambient audio:", error);
    });

}

export function stopAmbient() {

    ambient.pause();

}

export function playSound(name) {

    if (!audioFiles[name]) return;

    const audio = new Audio(audioFiles[name]);

    audio.volume = volumes[name];

    audio.play().catch(error => {
        console.warn("Sound effect:", error);
    });

}

export function setAmbientVolume(volume) {

    ambient.volume = Math.max(0, Math.min(1, volume));

}