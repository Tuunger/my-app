import { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from './motion';

/**
 * Lichtkegel, der der Maus folgt (+ optional 3D-Neigung).
 * Schreibt nur CSS-Variablen, gebündelt pro Frame → sehr günstig.
 * Auf Touch-Geräten passiert gar nichts.
 */
export default function useSpotlight({ tilt = 0 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer()) return;
    const doTilt = tilt > 0 && !prefersReducedMotion();
    let frame = 0;
    let rect = null;

    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.classList.add('is-lit');
    };
    const onMove = (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        if (doTilt) {
          const rx = ((y / rect.height) - 0.5) * -tilt;
          const ry = ((x / rect.width) - 0.5) * tilt;
          el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        }
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      rect = null;
      el.classList.remove('is-lit');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [tilt]);

  return ref;
}
