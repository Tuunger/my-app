/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from 'react';
import { heroSlides as heroImages } from './heroImages';
import { prefersReducedMotion } from './effects/motion';
import LightCanvas from './effects/LightCanvas';
import './App.css';

// Wiederverwendbare Hero-Komponente mit überlappender Diashow
const Hero = ({ title, height, showScrollHint = false, lightPainting = false }) => {
  const sectionRef = useRef(null);

  // Initialer Zustand: Das erste Bild startet sichtbar, alle anderen unsichtbar
  const [imgStates, setImgStates] = useState(() =>
    heroImages.map((_, i) => ({
      opacity: i === 0 ? 0.8 : 0,
      zIndex: i === 0 ? 1 : 0,
    }))
  );

  useEffect(() => {
    // Nutzer, die Animationen im System abgeschaltet haben, bekommen ein ruhiges Standbild
    if (prefersReducedMotion()) return;

    let step = 0;
    let interval = null;
    let onScreen = true;

    const tick = () => {
      step += 1;
      const nextIndex = step % heroImages.length;
      setImgStates((prev) =>
        prev.map((state, i) =>
          i === nextIndex
            ? // Das NEUE Bild wird oben draufgelegt (0.8 Opacity → man sieht durch)
              { opacity: 0.8, zIndex: step + 1 }
            : // Die ALTEN Bilder verblassen langsam → mehrere Schichten bleiben sichtbar
              { ...state, opacity: Math.max(0, +(state.opacity - 0.05).toFixed(2)) }
        )
      );
    };

    // Diashow läuft nur, wenn sie sichtbar ist UND der Tab aktiv ist → spart Akku
    const sync = () => {
      const shouldRun = onScreen && !document.hidden;
      if (shouldRun && !interval) interval = setInterval(tick, 5000);
      if (!shouldRun && interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sectionRef.current?.classList.toggle('is-paused', !onScreen);
      sync();
    });
    if (sectionRef.current) io.observe(sectionRef.current);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      clearInterval(interval);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero-static" style={height ? { height } : {}}>
      {heroImages.map((img, index) => (
        <div
          key={index}
          className={`hero-slide ${imgStates[index].opacity === 0 ? 'is-off' : ''}`}
          aria-hidden="true"
          style={{
            backgroundImage: `url(${img})`,
            opacity: imgStates[index].opacity,
            zIndex: imgStates[index].zIndex,
          }}
        />
      ))}

      {/* Malen mit Licht – liegt unter dem schwarzen Balken, das Licht scheint durch die Buchstaben */}
      {lightPainting && <LightCanvas targetRef={sectionRef} />}

      <div className="heading-bar">
        <h1 aria-label={title}>
          {/* Jeder Buchstabe bekommt eine eigene Verzögerung → Wellen-Effekt beim Laden.
              Buchstaben werden pro Wort gruppiert, damit nie mitten im Wort umgebrochen wird. */}
          {title.split(' ').map((word, w, words) => {
            const offset = words.slice(0, w).join(' ').length + (w > 0 ? 1 : 0);
            return (
              <span key={w} className="hero-word" aria-hidden="true">
                {word.split('').map((char, i) => (
                  <span key={i} className="hero-char" style={{ '--i': offset + i }}>
                    {char}
                  </span>
                ))}
              </span>
            );
          })}
        </h1>
      </div>

      {showScrollHint && (
        <a href="#start" className="scroll-hint" aria-label="Nach unten scrollen">
          <span className="scroll-hint-mouse"><span /></span>
        </a>
      )}
    </section>
  );
};

export default Hero;
