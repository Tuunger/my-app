import { useEffect, useRef, useState } from 'react';
import { hasFinePointer, prefersReducedMotion } from './motion';

/**
 * Seitenweite Effekte:
 *  - Fortschrittsbalken oben (wie weit gescrollt)
 *  - "Nach oben"-Button
 *  - Lichtschein, der dem Mauszeiger folgt (nur Desktop)
 * Alles läuft über EINEN Scroll-Listener + requestAnimationFrame.
 */
const GlobalEffects = () => {
  const barRef = useRef(null);
  const glowRef = useRef(null);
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

  // Maus-Lichtschein (weich nachgezogen)
  useEffect(() => {
    const glow = glowRef.current;
    if (!glow || !hasFinePointer() || prefersReducedMotion()) return;

    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    let cx = x, cy = y;
    let frame = 0;

    const tick = () => {
      cx += (x - cx) * 0.15;
      cy += (y - cy) * 0.15;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      // Animation stoppt, sobald der Schein angekommen ist → kein Dauer-Loop
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      glow.classList.add('on');
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => glow.classList.remove('on');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="scroll-progress" ref={barRef} aria-hidden="true" />
      <div className="cursor-glow" ref={glowRef} aria-hidden="true" />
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
