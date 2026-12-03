/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

// Farben der Lichtspuren (Palette + zwei Hippie-Töne)
const COLORS = ['#FFC15E', '#FE5D26', '#64B6AC', '#b78cff', '#ff7ac6'];
const MAX_PARTICLES = 260;

// Ein weiches Leuchten pro Farbe EINMAL vorzeichnen → danach nur noch kopieren (sehr schnell)
const makeSprite = (color) => {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.18, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
};

/**
 * "Malen mit Licht": Maus oder Finger hinterlassen leuchtende Spuren.
 * Solange niemand interagiert, zieht ein Geister-Licht langsam Schleifen als Einladung.
 * Die Animation läuft nur, wenn etwas leuchtet UND der Bereich sichtbar ist.
 */
const LightCanvas = ({ targetRef }) => {
  const canvasRef = useRef(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = targetRef?.current;
    if (!canvas || !target || prefersReducedMotion()) return;

    const ctx = canvas.getContext('2d');
    const sprites = COLORS.map(makeSprite);
    const particles = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0;
    let frame = 0;
    let visible = true;
    let interacted = false;
    let hue = 0;
    let last = null;
    let ghostT = Math.random() * 10;

    const resize = () => {
      const r = target.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (x, y, amount, spread = 1) => {
      for (let i = 0; i < amount; i++) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        const life = 45 + Math.random() * 50;
        particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 1.2 * spread,
          vy: (Math.random() - 0.5) * 1.2 * spread - 0.25, // Licht steigt leicht auf
          life, max: life,
          size: 18 + Math.random() * 34,
          sprite: sprites[hue % sprites.length],
        });
      }
    };

    // Spur zwischen letztem und aktuellem Punkt füllen → durchgehende Linien statt Punkte
    const trail = (x, y) => {
      if (last) {
        const dx = x - last.x, dy = y - last.y;
        const steps = Math.min(8, Math.ceil(Math.hypot(dx, dy) / 14));
        for (let i = 1; i <= steps; i++) spawn(last.x + (dx * i) / steps, last.y + (dy * i) / steps, 1);
      } else {
        spawn(x, y, 3);
      }
      last = { x, y };
      if (Math.random() < 0.08) hue++;
    };

    const loop = () => {
      frame = 0;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // Geister-Licht (Lemniskate), bis jemand selbst malt
      if (!interacted) {
        ghostT += 0.012;
        const gx = w / 2 + Math.sin(ghostT) * w * 0.32;
        const gy = h * 0.62 + Math.sin(ghostT * 2) * h * 0.14;
        spawn(gx, gy, 1, 0.6);
        if (Math.random() < 0.02) hue++;
      }

      ctx.globalCompositeOperation = 'lighter'; // Lichter addieren sich wie echtes Licht
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= 1;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        const t = p.life / p.max;
        ctx.globalAlpha = t * t;
        const s = p.size * (0.6 + t * 0.4);
        ctx.drawImage(p.sprite, p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      if (visible && (particles.length || !interacted)) frame = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop);
    };

    const local = (cx, cy) => {
      const r = target.getBoundingClientRect();
      return [cx - r.left, cy - r.top];
    };

    const firstTouch = () => {
      if (!interacted) {
        interacted = true;
        setTouched(true);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return; // Touch läuft über touchmove (scroll-freundlich)
      firstTouch();
      trail(...local(e.clientX, e.clientY));
      kick();
    };
    const onPointerLeave = () => (last = null);
    const onTouch = (e) => {
      firstTouch();
      const t = e.touches[0];
      if (t) trail(...local(t.clientX, t.clientY));
      kick();
    };
    const onTouchEnd = () => (last = null);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(target);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(target);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) kick();
    };
    document.addEventListener('visibilitychange', onVis);

    target.addEventListener('pointermove', onPointerMove, { passive: true });
    target.addEventListener('pointerleave', onPointerLeave);
    target.addEventListener('touchstart', onTouch, { passive: true });
    target.addEventListener('touchmove', onTouch, { passive: true });
    target.addEventListener('touchend', onTouchEnd);
    kick();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerleave', onPointerLeave);
      target.removeEventListener('touchstart', onTouch);
      target.removeEventListener('touchmove', onTouch);
      target.removeEventListener('touchend', onTouchEnd);
    };
  }, [targetRef]);

  return (
    <>
      <canvas ref={canvasRef} className="light-canvas" aria-hidden="true" />
      <p className={`light-hint ${touched ? 'gone' : ''}`} aria-hidden="true">
        ✦ mal mit Licht – beweg dich durchs Bild
      </p>
    </>
  );
};

export default LightCanvas;
