import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PullLamp from './PullLamp';

/**
 * Licht an/aus über eine Hängelampe mit Zugschnur (siehe PullLamp).
 * "Licht aus": Die Seite wird dunkel, nur eine Taschenlampe folgt Maus/Finger.
 * Die Taschenlampe ist ein großes Element, das per transform verschoben wird
 * (kein Neuzeichnen pro Bewegung → sehr flüssig).
 */
// eslint-disable-next-line react/prop-types
const LightSwitch = ({ onChange }) => {
  const [off, setOff] = useState(false);
  const torchRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('lights-off', off);
    onChange?.(off);
    if (!off) return;

    const torch = torchRef.current;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let frame = 0;

    const place = () => {
      frame = 0;
      const size = Math.max(window.innerWidth, window.innerHeight) * 3;
      torch.style.width = torch.style.height = `${size}px`;
      torch.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
    };
    const move = (cx, cy) => {
      x = cx;
      y = cy;
      if (!frame) frame = requestAnimationFrame(place);
    };
    const onPointer = (e) => move(e.clientX, e.clientY);
    const onTouch = (e) => e.touches[0] && move(e.touches[0].clientX, e.touches[0].clientY);

    place();
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('resize', place);
    };
  }, [off, onChange]);

  return (
    <>
      {createPortal(
        <div className={`darkness ${off ? 'on' : ''}`} aria-hidden="true">
          <div className="darkness-torch" ref={torchRef} />
        </div>,
        document.body
      )}
      {/* Lampe als Portal direkt in <body>: Der Header verschiebt sich beim Scrollen,
          die Lampe soll aber fest am oberen Bildschirmrand hängen */}
      {createPortal(<PullLamp on={!off} onToggle={() => setOff((v) => !v)} />, document.body)}
    </>
  );
};

export default LightSwitch;
