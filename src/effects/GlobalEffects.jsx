import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Seitenweite Effekte:
 *  - Fortschrittsbalken oben (wie weit gescrollt)
 *  - "Nach oben"-Button
 * Alles läuft über EINEN Scroll-Listener + requestAnimationFrame.
 */
const GlobalEffects = () => {
  const barRef = useRef(null);
  const [showTop, setShowTop] = useState(false);

  // Scroll: Fortschritt + Button
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      setShowTop(window.scrollY > 700);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="scroll-progress" ref={barRef} aria-hidden="true" />
      <button
        className={`back-to-top ${showTop ? 'show' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
        aria-label="Nach oben"
        tabIndex={showTop ? 0 : -1}
      >
        <i className="bi bi-arrow-up"></i>
      </button>
    </>
  );
};

export default GlobalEffects;
