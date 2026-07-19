import { useEffect, useRef, useState } from "react";
import { RoseScene } from "../components/rose-scene";

function Index() {
  const [ready, setReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  const toggleSound = () => {
    const el = audioRef.current;
    if (!el) return;
    if (soundOn) {
      el.pause();
      setSoundOn(false);
    } else {
      el.volume = 0.5;
      void el.play().catch(() => {});
      setSoundOn(true);
    }
  };

  return (
    <div className="rosa-root">
      <audio ref={audioRef} src="/audio/romantic.mp3" loop preload="auto" />

      {/* 3D stage */}
      <div className="rosa-canvas">
        <RoseScene />
      </div>

      {/* Ambient radial glow behind everything */}
      <div className="rosa-glow" aria-hidden />

      {/* Overlay UI */}
      <div className={`rosa-overlay ${ready ? "is-ready" : ""}`}>
        <header className="rosa-top">
          <span className="rosa-kicker">Portfólio · Estudo 3D</span>
        </header>

        <div className="rosa-title-block">
          <h1 className="rosa-title">Rosa</h1>
          <p className="rosa-sub">
            Uma rosa vermelha em cena — luz suave, pétalas ao vento.
          </p>
        </div>

        <footer className="rosa-bottom">
          <span className="rosa-hint">
            <span className="rosa-hint-dot" />
            arraste para girar · role para aproximar
          </span>
        </footer>
      </div>

      {/* Sound toggle */}
      <button
        className={`rosa-sound ${soundOn ? "on" : ""}`}
        onClick={toggleSound}
        aria-label={soundOn ? "Desativar música" : "Ativar música"}
      >
        <span className="rosa-sound-bars">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="rosa-sound-label">
          {soundOn ? "Música" : "Ativar som"}
        </span>
      </button>
    </div>
  );
}

export default Index;
