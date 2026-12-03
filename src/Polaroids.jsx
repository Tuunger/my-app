import { heroImages } from './heroImages';
import './Polaroids.css';

// Bildunterschriften in Handschrift – gerne anpassen!
const captions = ['Nebelnacht', 'Sonne im Saal', 'Spirale', 'Rotlicht', 'Schwebende Lichter', 'Qualle'];

// Positionen (in % der Fläche) + leichte Drehung → wirkt wie hingeworfen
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
 * Breite Bildschirme: feste, locker verteilte Collage.
 * Schmale Bildschirme: horizontaler Wisch-Streifen mit Einrasten.
 */
const Polaroids = () => (
  <div className="polaroid-board">
    {heroImages.map((img, i) => (
      <figure
        key={i}
        className="polaroid"
        style={{
          '--x': `${layout[i].x}%`,
          '--y': `${layout[i].y}%`,
          '--r': `${layout[i].r}deg`,
        }}
      >
        <img src={img} alt={captions[i]} loading="lazy" decoding="async" />
        <figcaption>{captions[i]}</figcaption>
      </figure>
    ))}
  </div>
);

export default Polaroids;
