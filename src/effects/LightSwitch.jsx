import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Zugschalter wie bei einer alten Lampe.
 * Ziehen → "Licht aus": Die Seite wird dunkel, nur eine Taschenlampe folgt Maus/Finger.
 * Die Taschenlampe ist ein großes Element, das per transform verschoben wird
 * (kein Neuzeichnen pro Bewegung → sehr flüssig).
 */
// eslint-disable-next-line react/prop-types
const LightSwitch = ({ onChange }) => {
  const [off, setOff] = useState(false);
  const [pulled, setPulled] = useState(false);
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

  const pull = () => {
    setPulled(true);
    setTimeout(() => setPulled(false), 350);
    setOff((v) => !v);
  };

  return (
    <>
      <button
        className={`pull-cord ${pulled ? 'pulled' : ''}`}
        onClick={pull}
        aria-pressed={off}
        aria-label={off ? 'Licht wieder anmachen' : 'Licht ausmachen'}
        title={off ? 'Licht an' : 'Licht aus'}
      >
        <span className="pull-cord-string" />
        <span className="pull-cord-knob" />
        <span className="pull-cord-note">{off ? 'nochmal ziehen ✦' : 'zieh mal'}</span>
      </button>
      {createPortal(
        <div className={`darkness ${off ? 'on' : ''}`} aria-hidden="true">
          <div className="darkness-torch" ref={torchRef} />
        </div>,
        document.body
      )}
    </>
  );
};

export default LightSwitch;
