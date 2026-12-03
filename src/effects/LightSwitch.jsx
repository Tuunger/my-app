import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PullLamp from './PullLamp';
import { prefersReducedMotion } from './motion';

// Lampe an = heller Modus, Lampe aus = dunkler Modus (Voreinstellung)
const STORAGE_KEY = 'll-theme';
const THEME_COLORS = { light: '#f4ecdd', dark: '#000000' };

const isLightNow = () => document.documentElement.classList.contains('theme-light');

const applyTheme = (light) => {
  document.documentElement.classList.toggle('theme-light', light);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? THEME_COLORS.light : THEME_COLORS.dark);
  try {
    localStorage.setItem(STORAGE_KEY, light ? 'light' : 'dark');
  } catch {
    /* privater Modus o. ä. – dann eben ohne Merken */
  }
};

/**
 * Hängelampe als Licht-Schalter für hellen/dunklen Modus.
 * Beim Umschalten flutet Licht (bzw. Dunkelheit) kreisförmig von der Glühbirne aus über die Seite.
 * Die Lampe liegt darüber und schwingt währenddessen live weiter.
 */
const LightSwitch = ({ onChange }) => {
  // Das Theme wird schon in index.html vor dem ersten Zeichnen gesetzt (kein Aufblitzen)
  const [light, setLight] = useState(isLightNow);
  const floodRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    onChange?.(light);
  }, [light, onChange]);

  const toggle = useCallback((origin) => {
    if (busy.current) return;
    const next = !isLightNow();
    const flood = floodRef.current;

    if (!flood || prefersReducedMotion()) {
      applyTheme(next);
      setLight(next);
      return;
    }

    busy.current = true;
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    flood.style.setProperty('--fx', `${x}px`);
    flood.style.setProperty('--fy', `${y}px`);
    flood.style.background = next ? THEME_COLORS.light : '#050403';
    flood.className = 'theme-flood';
    void flood.offsetWidth; // Startzustand festschreiben, damit die Transition greift
    flood.classList.add('grow');
    setLight(next); // Lampe/Schild sofort umschalten

    // Sobald die Fläche bedeckt ist: Theme wechseln, dann den Vorhang ausblenden
    setTimeout(() => {
      applyTheme(next);
      flood.classList.add('fade');
    }, 520);
    setTimeout(() => {
      flood.className = 'theme-flood';
      busy.current = false;
    }, 1050);
  }, []);

  // Lampe und Vorhang als Portal direkt in <body>: Der Header verschiebt sich beim Scrollen,
  // die Lampe soll aber fest am oberen Bildschirmrand hängen.
  return createPortal(
    <>
      <div ref={floodRef} className="theme-flood" aria-hidden="true" />
      <PullLamp on={light} onToggle={toggle} />
    </>,
    document.body
  );
};

export default LightSwitch;
