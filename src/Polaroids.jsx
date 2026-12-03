import { useEffect, useRef } from 'react';
import { heroImages } from './heroImages';
import { hasFinePointer } from './effects/motion';
import './Polaroids.css';

// Bildunterschriften in Handschrift – gerne anpassen!
const captions = ['Nebelnacht', 'Sonne im Saal', 'Spirale', 'Rotlicht', 'Schwebende Lichter', 'Qualle'];

// Startpositionen (in % der Fläche) + leichte Drehung → wirkt wie hingeworfen
const layout = [
  { x: 3, y: 6, r: -6 },
  { x: 38, y: 0, r: 3 },
  { x: 72, y: 8, r: 6 },
  { x: 14, y: 52, r: 4 },
  { x: 46, y: 46, r: -4 },
  { x: 75, y: 55, r: -2 },
];

/**
 * Polaroid-Collage.
 * Desktop: Bilder lassen sich mit der Maus frei herumschieben (Pointer-Events + transform).
 * Touch: horizontaler Wisch-Streifen mit Einrasten (kein Konflikt mit dem Scrollen).
 */
const Polaroids = () => {
  const boardRef = useRef(null);

  useEffect(() => {
    const board = boardRef.current;
    if (!board || !hasFinePointer()) return;
    board.classList.add('is-draggable');

    let z = 10;
    let drag = null;
    let frame = 0;

    const apply = () => {
      frame = 0;
      if (!drag) return;
      const { el, x, y, r } = drag;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(1.06)`;
    };

    const onDown = (e) => {
      const el = e.target.closest('.polaroid');
      if (!el || e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.style.zIndex = ++z;
      el.classList.add('dragging');
      drag = {
        el,
        startX: e.clientX,
        startY: e.clientY,
        baseX: +el.dataset.x || 0,
        baseY: +el.dataset.y || 0,
        x: +el.dataset.x || 0,
        y: +el.dataset.y || 0,
        // Beim Anheben dreht sich das Bild leicht – wie in echt
        r: (+el.dataset.r || 0) * 0.3,
      };
      apply();
    };
    const onMove = (e) => {
      if (!drag) return;
      drag.x = drag.baseX + e.clientX - drag.startX;
      drag.y = drag.baseY + e.clientY - drag.startY;
      drag.r = Math.max(-12, Math.min(12, (e.clientX - drag.startX) * 0.05));
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onUp = () => {
      if (!drag) return;
      const { el, x, y, r } = drag;
      el.dataset.x = x;
      el.dataset.y = y;
      el.dataset.r = r;
      el.classList.remove('dragging');
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r}deg)`;
      drag = null;
    };

    board.addEventListener('pointerdown', onDown);
    board.addEventListener('pointermove', onMove);
    board.addEventListener('pointerup', onUp);
    board.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(frame);
      board.removeEventListener('pointerdown', onDown);
      board.removeEventListener('pointermove', onMove);
      board.removeEventListener('pointerup', onUp);
      board.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div className="polaroid-board" ref={boardRef}>
      {heroImages.map((img, i) => (
        <figure
          key={i}
          className="polaroid"
          data-r={layout[i].r}
          style={{
            '--x': `${layout[i].x}%`,
            '--y': `${layout[i].y}%`,
            '--r': `${layout[i].r}deg`,
            '--i': i,
          }}
        >
          <img src={img} alt={captions[i]} loading="lazy" decoding="async" draggable="false" />
          <figcaption>{captions[i]}</figcaption>
        </figure>
      ))}
    </div>
  );
};

export default Polaroids;
