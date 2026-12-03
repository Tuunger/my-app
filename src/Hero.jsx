import { useState, useEffect } from 'react';
import { heroImages } from './heroImages';
import './App.css';

// Wiederverwendbare Hero-Komponente mit überlappender Diashow
// eslint-disable-next-line react/prop-types
const Hero = ({ title, height }) => {
  // Initialer Zustand: Das erste Bild startet sichtbar, alle anderen unsichtbar
  const [imgStates, setImgStates] = useState(() =>
    heroImages.map((_, i) => ({
      opacity: i === 0 ? 0.8 : 0,
      zIndex: i === 0 ? 1 : 0,
    }))
  );

  useEffect(() => {
    // Nutzer, die Animationen im System abgeschaltet haben, bekommen ein ruhiges Standbild
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      const nextIndex = step % heroImages.length;

      setImgStates((prev) =>
        prev.map((state, i) =>
          i === nextIndex
            ? // Das NEUE Bild wird oben draufgelegt (0.8 Opacity → man sieht durch)
              { opacity: 0.8, zIndex: step + 1 }
            : // Die ALTEN Bilder verblassen langsam → mehrere Schichten bleiben sichtbar
              { ...state, opacity: Math.max(0, state.opacity - 0.05) }
        )
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="hero-static" style={height ? { height } : {}}>
      {heroImages.map((img, index) => (
        <div
          key={index}
          className="hero-slide"
          aria-hidden="true"
          style={{
            backgroundImage: `url(${img})`,
            opacity: imgStates[index].opacity,
            zIndex: imgStates[index].zIndex,
          }}
        />
      ))}
      <div className="heading-bar">
        <h1>{title}</h1>
      </div>
    </section>
  );
};

export default Hero;
