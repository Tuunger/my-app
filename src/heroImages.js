// Zentrale Bilderliste
// heroImages: Originale (Polaroids, Vorschau)
// heroSlides: für die Diashow vorab gefiltert (dunkler, kontrastreicher, kräftiger).
//   Der Filter ist fest ins Bild gerechnet statt per CSS → der Browser muss ihn nicht
//   in jedem Frame neu berechnen. Das macht Scrollen auf schwachen Geräten deutlich flüssiger.
import img1 from './assets/lamps_disco/1000000338.jpg';
import img2 from './assets/lamps_disco/1000000353.jpg';
import img3 from './assets/lamps_disco/1000001457.jpg';
import img4 from './assets/lamps_disco/1000005154.jpg';
import img5 from './assets/lamps_disco/IMG_2981.JPG';
import img6 from './assets/lamps_disco/IMG_2983.JPG';

import slide1 from './assets/hero/1000000338.jpg';
import slide2 from './assets/hero/1000000353.jpg';
import slide3 from './assets/hero/1000001457.jpg';
import slide4 from './assets/hero/1000005154.jpg';
import slide5 from './assets/hero/img_2981.jpg';
import slide6 from './assets/hero/img_2983.jpg';

export const heroImages = [img1, img2, img3, img4, img5, img6];
export const heroSlides = [slide1, slide2, slide3, slide4, slide5, slide6];
