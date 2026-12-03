/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Hängelampe mit Zugschnur – mit echter Seil-Physik (Verlet-Integration).
 *
 *   Decke ──Kabel──▶ Lampe (Fassung, Emaille-Schirm, Birne) ──Zugschnur──▶ Kugel
 *
 * - Kugel greifen und herumschleudern: Schnur, Lampe und Kabel schwingen mit.
 * - Kräftig nach unten ziehen → *klick* → Licht an/aus (= heller/dunkler Modus).
 * - Antippen/Klicken oder Enter/Leertaste schaltet ebenfalls.
 * - Hängt die Lampe ruhig, schläft die Simulation ein (kostet dann nichts).
 *
 * Gezeichnet wird per SVG; pro Frame werden nur ein paar Attribute gesetzt.
 */

const CABLE_SEGMENTS = 5;
const CABLE_SEG_LEN = 9; // px → Kabel ≈ 45 px
const LAMP_LEN = 70; // Lampe: von der Fassung oben bis unter die Birne
const STRING_SEGMENTS = 8;
const STRING_SEG_LEN = 9; // px → Schnur ≈ 72 px
const GRAVITY = 0.45;
const DAMPING = 0.982;
const ITERATIONS = 14;
const PULL_EXTRA = 26; // so viel weiter als die Ruhelänge muss man ziehen, damit es klickt
const BULB_Y = 58; // Position der Birne im Koordinatensystem der Lampe

const PullLamp = ({ on, onToggle }) => {
  const cableRef = useRef(null);
  const stringRef = useRef(null);
  const lampRef = useRef(null);
  const knobRef = useRef(null);
  const buttonRef = useRef(null);
  const labelRef = useRef(null);
  const onToggleRef = useRef(onToggle);
  const [touched, setTouched] = useState(false);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    onToggleRef.current = onToggle;
  }, [onToggle]);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const reduced = prefersReducedMotion();

    // ---------- Seil aufbauen ----------
    const pts = [];
    const cons = [];
    const lampIndex = CABLE_SEGMENTS;
    const addPoint = (x, y, invMass) => {
      pts.push({ x, y, px: x, py: y, invMass });
      return pts.length - 1;
    };

    let anchorX = 0;
    const measureAnchor = () => {
      const brand = document.querySelector('.header-brand');
      const r = brand?.getBoundingClientRect();
      anchorX = r && r.width ? r.left - 62 : window.innerWidth * 0.75;
    };
    measureAnchor();

    let y = -2;
    addPoint(anchorX, y, 0); // Aufhängung an der "Decke" (fest)
    for (let i = 1; i <= CABLE_SEGMENTS; i++) {
      y += CABLE_SEG_LEN;
      // Die Lampe ist schwer → kleine inverse Masse
      addPoint(anchorX, y, i === lampIndex ? 0.2 : 1);
      cons.push([i - 1, i, CABLE_SEG_LEN]);
    }
    y += LAMP_LEN;
    addPoint(anchorX, y, 1);
    cons.push([lampIndex, lampIndex + 1, LAMP_LEN]);
    for (let i = 1; i <= STRING_SEGMENTS; i++) {
      y += STRING_SEG_LEN;
      addPoint(anchorX, y, i === STRING_SEGMENTS ? 0.7 : 1);
      cons.push([pts.length - 2, pts.length - 1, STRING_SEG_LEN]);
    }
    const knobIndex = pts.length - 1;
    const restLength = cons.reduce((sum, c) => sum + c[2], 0);

    // ---------- Simulation ----------
    let frame = 0;
    let calmFrames = 0;
    let drag = null;
    let lampAngle = 0;

    const bulbPosition = () => {
      const lamp = pts[lampIndex];
      const a = ((lampAngle + 90) * Math.PI) / 180;
      return { x: lamp.x + Math.cos(a) * BULB_Y, y: lamp.y + Math.sin(a) * BULB_Y };
    };

    const toggle = () => {
      setClicked(true);
      setTimeout(() => setClicked(false), 180);
      setTouched(true);
      onToggleRef.current?.(bulbPosition());
    };

    const step = () => {
      const anchor = pts[0];
      anchor.x = anchor.px = anchorX;

      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (p.invMass === 0) continue;
        const vx = (p.x - p.px) * DAMPING;
        const vy = (p.y - p.py) * DAMPING;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }

      const knob = pts[knobIndex];
      if (drag) {
        // Die Kugel folgt dem Finger, aber nicht unendlich weit (Schnur hat eine Grenze)
        let tx = drag.x, ty = drag.y;
        const dx = tx - anchor.x, dy = ty - anchor.y;
        const d = Math.hypot(dx, dy);
        const max = restLength + PULL_EXTRA + 30;
        if (d > max) {
          tx = anchor.x + (dx / d) * max;
          ty = anchor.y + (dy / d) * max;
        }
        knob.x = tx;
        knob.y = ty;
      }

      for (let k = 0; k < ITERATIONS; k++) {
        for (const [a, b, len] of cons) {
          const p1 = pts[a], p2 = pts[b];
          const w1 = p1.invMass, w2 = drag && b === knobIndex ? 0 : p2.invMass;
          const w = w1 + w2;
          if (w === 0) continue;
          const dx = p2.x - p1.x, dy = p2.y - p1.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - len) / d;
          p1.x += dx * diff * (w1 / w);
          p1.y += dy * diff * (w1 / w);
          p2.x -= dx * diff * (w2 / w);
          p2.y -= dy * diff * (w2 / w);
        }
      }

      // Klick: Nur Ziehen NACH UNTEN zählt – seitliches Schleudern schaltet nicht
      if (drag && !drag.armed && knob.y - anchor.y > restLength + PULL_EXTRA) {
        drag.armed = true;
        toggle();
      }
    };

    const path = (from, to) => {
      let d = `M${pts[from].x.toFixed(1)} ${pts[from].y.toFixed(1)}`;
      for (let i = from + 1; i <= to; i++) d += `L${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      return d;
    };

    const render = () => {
      cableRef.current.setAttribute('d', path(0, lampIndex));
      stringRef.current.setAttribute('d', path(lampIndex + 1, knobIndex));

      // Lampe richtet sich am Kabel aus
      const lamp = pts[lampIndex];
      const prev = pts[lampIndex - 1];
      lampAngle = (Math.atan2(lamp.y - prev.y, lamp.x - prev.x) * 180) / Math.PI - 90;
      lampRef.current.setAttribute(
        'transform',
        `translate(${lamp.x.toFixed(1)} ${lamp.y.toFixed(1)}) rotate(${lampAngle.toFixed(2)})`
      );

      const knob = pts[knobIndex];
      knobRef.current.setAttribute('transform', `translate(${knob.x.toFixed(1)} ${knob.y.toFixed(1)})`);
      button.style.transform = `translate3d(${(knob.x - 22).toFixed(1)}px, ${(knob.y - 22).toFixed(1)}px, 0)`;
      // Schild "Licht an/aus" hängt neben der Kugel
      labelRef.current.style.transform = `translate3d(${(knob.x + 16).toFixed(1)}px, ${(knob.y - 16).toFixed(1)}px, 0)`;
    };

    const energy = () => {
      let e = 0;
      for (const p of pts) e += Math.abs(p.x - p.px) + Math.abs(p.y - p.py);
      return e;
    };

    const loop = () => {
      frame = 0;
      step();
      render();
      // Gesamtbewegung aller Punkte < 0.35 px pro Frame ist mit bloßem Auge Stillstand
      calmFrames = !drag && energy() < 0.35 ? calmFrames + 1 : 0;
      if (calmFrames < 40) frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      calmFrames = 0;
      if (!frame) frame = requestAnimationFrame(loop);
    };

    // Kleiner Schubs, damit die Lampe beim Laden einmal sanft pendelt
    if (!reduced) {
      pts[knobIndex].px -= 7;
      pts[lampIndex].px -= 2;
    }

    // ---------- Eingabe ----------
    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      drag = {
        pointerId: e.pointerId,
        x: e.clientX, y: e.clientY,
        startX: e.clientX, startY: e.clientY,
        startTime: performance.now(),
        moved: false,
        armed: false,
      };
      button.classList.add('grabbing');
      setTouched(true);
      wake();
    };
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) drag.moved = true;
      wake();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const tap = !drag.moved && performance.now() - drag.startTime < 350;
      drag = null;
      button.classList.remove('grabbing');
      if (tap) {
        // Antippen = kurzer Ruck nach unten + klick
        pts[knobIndex].py -= 14;
        toggle();
      }
      wake();
    };
    const onKey = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      pts[knobIndex].py -= 14;
      toggle();
      wake();
    };
    const onResize = () => {
      const old = anchorX;
      measureAnchor();
      const dx = anchorX - old;
      for (const p of pts) {
        p.x += dx;
        p.px += dx;
      }
      wake();
    };

    button.addEventListener('pointerdown', onDown);
    button.addEventListener('pointermove', onMove);
    button.addEventListener('pointerup', onUp);
    button.addEventListener('pointercancel', onUp);
    button.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    // Schrift lädt evtl. später → Position des Schriftzugs neu messen
    document.fonts?.ready.then(onResize);

    render();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      button.removeEventListener('pointerdown', onDown);
      button.removeEventListener('pointermove', onMove);
      button.removeEventListener('pointerup', onUp);
      button.removeEventListener('pointercancel', onUp);
      button.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className={`pull-lamp ${on ? 'is-on' : 'is-off'} ${clicked ? 'clicked' : ''}`}>
      <svg className="pull-lamp-svg" aria-hidden="true">
        <defs>
          <radialGradient id="lampGlow">
            <stop offset="0%" stopColor="#fff6d6" stopOpacity="0.95" />
            <stop offset="30%" stopColor="#FFC15E" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFC15E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFC15E" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFC15E" stopOpacity="0" />
          </linearGradient>
          {/* Emaille-Schirm: seitlich schattiert, Lichtkante links */}
          <linearGradient id="lampShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a63a12" />
            <stop offset="22%" stopColor="#ff8a4f" />
            <stop offset="45%" stopColor="#FE5D26" />
            <stop offset="100%" stopColor="#8a2e0c" />
          </linearGradient>
        </defs>

        <path ref={cableRef} className="pull-lamp-cable" />
        <path ref={stringRef} className="pull-lamp-string" />

        {/* Lampe im eigenen Koordinatensystem: (0,0) = Kabelende, Lampe hängt nach unten */}
        <g ref={lampRef}>
          <path className="pull-lamp-cone" d="M-40 56 L40 56 L230 430 L-230 430 Z" fill="url(#lampCone)" />
          <circle className="pull-lamp-glow" cx="0" cy={BULB_Y} r="90" fill="url(#lampGlow)" />

          {/* Fassung */}
          <rect x="-3" y="-2" width="6" height="6" rx="1.5" className="pull-lamp-metal" />
          <path d="M-7 4 L7 4 L8 16 L-8 16 Z" className="pull-lamp-metal" />
          <rect x="-9" y="14" width="18" height="4" rx="1.5" className="pull-lamp-metal-light" />

          {/* Innenseite des Schirms (leuchtet, wenn an) */}
          <ellipse className="pull-lamp-inside" cx="0" cy="51" rx="44" ry="7" />

          {/* Glühbirne – schaut unten aus dem Schirm */}
          <circle className="pull-lamp-bulb" cx="0" cy={BULB_Y} r="11" />
          <path className="pull-lamp-filament" d={`M-4 ${BULB_Y - 1} q2 -4 4 0 q2 4 4 0`} />

          {/* Emaille-Schirm */}
          <path
            d="M-10 16 C-14 18 -24 24 -32 34 C-38 41 -42 46 -45 50 Q0 57 45 50 C42 46 38 41 32 34 C24 24 14 18 10 16 Z"
            fill="url(#lampShade)"
          />
          {/* Glanzlicht & Rand */}
          <path d="M-22 26 C-28 32 -33 38 -36 44" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M-45 50 Q0 57 45 50" stroke="#ffd2b8" strokeOpacity="0.6" strokeWidth="1.6" fill="none" />
        </g>

        {/* Kugel am Ende der Schnur */}
        <g ref={knobRef}>
          <ellipse cx="0" cy="3" rx="6.5" ry="8.5" className="pull-lamp-knob" />
          <ellipse cx="-2" cy="0" rx="2" ry="2.8" fill="#fff" opacity="0.6" />
        </g>
      </svg>

      <button
        ref={buttonRef}
        className="pull-lamp-handle"
        aria-pressed={on}
        aria-label={on ? 'Lampe ist an (heller Modus). Ziehen zum Ausschalten.' : 'Lampe ist aus (dunkler Modus). Ziehen zum Einschalten.'}
        title={on ? 'Licht aus' : 'Licht an'}
      />

      {/* Schild neben der Kugel */}
      <div ref={labelRef} className="pull-lamp-label" aria-hidden="true">
        <span className="pull-lamp-state">{on ? 'Licht an' : 'Licht aus'}</span>
        <span className={`pull-lamp-hint ${touched ? 'gone' : ''}`}>zieh mal ✦</span>
      </div>
    </div>
  );
};

export default PullLamp;
