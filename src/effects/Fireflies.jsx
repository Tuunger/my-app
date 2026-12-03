// Glühwürmchen: reine CSS-Animation (nur transform + opacity) → läuft auch auf alten Handys flüssig
const rand = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// eslint-disable-next-line react/prop-types
const Fireflies = ({ count = 14 }) => (
  <div className="fireflies" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => (
      <span
        key={i}
        className="firefly"
        style={{
          left: `${rand(i + 1) * 100}%`,
          top: `${rand(i + 50) * 100}%`,
          '--dur': `${9 + rand(i + 7) * 10}s`,
          '--blink': `${2 + rand(i + 13) * 3}s`,
          '--delay': `${-rand(i + 21) * 10}s`,
          '--dx': `${(rand(i + 3) - 0.5) * 160}px`,
          '--dy': `${(rand(i + 9) - 0.5) * 120}px`,
        }}
      />
    ))}
  </div>
);

export default Fireflies;
