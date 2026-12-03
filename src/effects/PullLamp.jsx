/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Hängelampe mit Zugschalter – mit echter Seil-Physik (Verlet-Integration).
 *
 *   Decke ──Kabel──▶ Lampenschirm ──Zugschnur──▶ Kugel
 *
 * - Kugel greifen und herumschleudern: Schnur, Lampe und Kabel schwingen mit.
 * - Kräftig nach unten ziehen → *klick* → Licht an/aus.
 * - Antippen/Klicken oder Enter/Leertaste schaltet ebenfalls.
 * - Hängt die Lampe ruhig, schläft die Simulation ein (kostet dann nichts).
 *
 * Gezeichnet wird per SVG; pro Frame werden nur ein paar Attribute gesetzt.
 */

const CABLE_SEGMENTS = 5;
const CABLE_SEG_LEN = 9; // px  → Kabel ≈ 45 px
const SHADE_LEN = 30; // Abstand Lampe → Anfang der Zugschnur (unter der Birne)
const STRING_SEGMENTS = 9;
const STRING_SEG_LEN = 9; // px  → Schnur ≈ 81 px
const GRAVITY = 0.45;
const DAMPING = 0.982;
const ITERATIONS = 14;
const PULL_EXTRA = 26; // so viel weiter als die Ruhelänge muss man ziehen, damit es klickt

const PullLamp = ({ on, onToggle }) => {
  const svgRef = useRef(null);
  const cordRef = useRef(null);
  const lampRef = useRef(null);
  const knobRef = useRef(null);
  const buttonRef = useRef(null);
  const onToggleRef = useRef(onToggle);
  const [hint, setHint] = useState(true);
  const [clicked, setClicked] = useState(false);

  onToggleRef.current = onToggle;

  useEffect(() => {
    const svg = svgRef.current;
    const button = buttonRef.current;
    if (!svg || !button) return;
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
      anchorX = r && r.width ? r.left - 40 : window.innerWidth * 0.75;
    };
    measureAnchor();

    let y = -2;
    addPoint(anchorX, y, 0); // Aufhängung an der "Decke" (fest)
    for (let i = 1; i <= CABLE_SEGMENTS; i++) {
      y += CABLE_SEG_LEN;
      // Der Lampenschirm ist schwer → kleine inverse Masse
      addPoint(anchorX, y, i === lampIndex ? 0.22 : 1);
      cons.push([i - 1, i, CABLE_SEG_LEN]);
    }
    y += SHADE_LEN;
    addPoint(anchorX, y, 1);
    cons.push([lampIndex, lampIndex + 1, SHADE_LEN]);
    for (let i = 1; i <= STRING_SEGMENTS; i++) {
      y += STRING_SEG_LEN;
      const last = i === STRING_SEGMENTS;
      addPoint(anchorX, y, last ? 0.7 : 1);
      cons.push([pts.length - 2, pts.length - 1, STRING_SEG_LEN]);
    }
    const knobIndex = pts.length - 1;
    const restLength = cons.reduce((sum, c) => sum + c[2], 0);

    // ---------- Simulation ----------
    let frame = 0;
    let calmFrames = 0;
    let drag = null; // { pointerId, x, y, startX, startY, startTime, moved, armed }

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

      // Klick-Erkennung: Kugel weit genug nach unten gezogen
      if (drag) {
        // Nur Ziehen NACH UNTEN zählt – seitliches Schleudern soll nicht schalten
        const down = knob.y - anchor.y;
        if (!drag.armed && down > restLength + PULL_EXTRA) {
          drag.armed = true;
          toggle();
        }
      }
    };

    const render = () => {
      // Schnur & Kabel als eine Linie (Kabel bis zur Lampe, dann Schnur ab der Birne)
      let cable = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i <= lampIndex; i++) cable += `L${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      let string = `M${pts[lampIndex + 1].x.toFixed(1)} ${pts[lampIndex + 1].y.toFixed(1)}`;
      for (let i = lampIndex + 2; i <= knobIndex; i++) string += `L${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      cordRef.current.setAttribute('d', cable);
      cordRef.current.nextSibling.setAttribute('d', string);

      // Lampe dreht sich entlang des Kabels
      const lamp = pts[lampIndex];
      const prev = pts[lampIndex - 1];
      const angle = (Math.atan2(lamp.y - prev.y, lamp.x - prev.x) * 180) / Math.PI - 90;
      lampRef.current.setAttribute('transform', `translate(${lamp.x.toFixed(1)} ${lamp.y.toFixed(1)}) rotate(${angle.toFixed(2)})`);

      const knob = pts[knobIndex];
      knobRef.current.setAttribute('transform', `translate(${knob.x.toFixed(1)} ${knob.y.toFixed(1)})`);
      button.style.transform = `translate3d(${(knob.x - 22).toFixed(1)}px, ${(knob.y - 22).toFixed(1)}px, 0)`;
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

    const toggle = () => {
      setClicked(true);
      setTimeout(() => setClicked(false), 180);
      setHint(false);
      onToggleRef.current?.();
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
      setHint(false);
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
      <svg ref={svgRef} className="pull-lamp-svg" aria-hidden="true">
        <defs>
          <radialGradient id="lampGlow">
            <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#FFC15E" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFC15E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFC15E" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFC15E" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lampShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#b8441a" />
            <stop offset="45%" stopColor="#FE5D26" />
            <stop offset="100%" stopColor="#9c3a16" />
          </linearGradient>
        </defs>

        {/* Kabel + Zugschnur (zweiter Pfad wird direkt danach angesprochen) */}
        <path ref={cordRef} className="pull-lamp-cable" />
        <path className="pull-lamp-string" />

        {/* Lampe: lokales Koordinatensystem, Kabel kommt von oben */}
        <g ref={lampRef}>
          <path className="pull-lamp-cone" d="M-24 20 L24 20 L130 300 L-130 300 Z" fill="url(#lampCone)" />
          <circle className="pull-lamp-glow" cx="0" cy="24" r="46" fill="url(#lampGlow)" />
          <rect x="-4" y="-3" width="8" height="8" rx="2" fill="#2a2a2a" />
          <path d="M-9 4 Q0 -1 9 4 L28 22 Q0 28 -28 22 Z" fill="url(#lampShade)" />
          <path d="M-28 22 Q0 28 28 22" fill="none" stroke="#FFC15E" strokeWidth="1.5" opacity="0.7" />
          <circle className="pull-lamp-bulb" cx="0" cy="25" r="7" />
        </g>

        {/* Kugel am Ende der Schnur */}
        <g ref={knobRef}>
          <ellipse cx="0" cy="2" rx="6" ry="8" className="pull-lamp-knob" />
          <ellipse cx="-2" cy="-1" rx="2" ry="2.6" fill="#fff" opacity="0.6" />
        </g>
      </svg>

      <button
        ref={buttonRef}
        className="pull-lamp-handle"
        aria-pressed={!on}
        aria-label={on ? 'An der Schnur ziehen: Licht aus' : 'An der Schnur ziehen: Licht an'}
        title={on ? 'Zieh mich! (Licht aus)' : 'Zieh mich! (Licht an)'}
      >
        <span className={`pull-lamp-hint ${hint ? '' : 'gone'}`}>zieh mal ✦</span>
      </button>
    </div>
  );
};

export default PullLamp;
