import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { client, urlFor } from './client';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import './Gallery.css';

const Gallery = () => {
  usePageTitle('Lichter');

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeCategory, setActiveCategory] = useState('alle');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    client
      .fetch('*[_type == "project"] | order(order asc, _createdAt desc)')
      .then((data) => setCategories(data || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const visibleCategories = useMemo(
    () => (activeCategory === 'alle' ? categories : categories.filter((c) => c._id === activeCategory)),
    [categories, activeCategory]
  );

  // Flache Liste aller sichtbaren Bilder → für Vor/Zurück in der Lightbox
  const allImages = useMemo(
    () =>
      visibleCategories.flatMap((cat) =>
        (cat.images || []).map((image) => ({ image, category: cat.category }))
      ),
    [visibleCategories]
  );

  const isOpen = lightboxIndex !== null;
  const close = useCallback(() => setLightboxIndex(null), []);
  const next = useCallback(
    () => setLightboxIndex((i) => (i + 1) % allImages.length),
    [allImages.length]
  );
  const prev = useCallback(
    () => setLightboxIndex((i) => (i - 1 + allImages.length) % allImages.length),
    [allImages.length]
  );

  // Tastatur-Steuerung + Body-Scroll sperren, solange die Lightbox offen ist
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, close, next, prev]);

  // Wischen auf dem Handy
  const onTouchStart = (e) => (touchStartX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    touchStartX.current = null;
  };

  // Index-Zähler, damit jedes Bild seine Position in allImages kennt
  let runningIndex = 0;
  const current = isOpen ? allImages[lightboxIndex] : null;

  return (
    <>
      <section className="gallery-section">
        <header className="gallery-intro">
          <Reveal><p className="hand-note">schau dich um ✦</p></Reveal>
          <Reveal delay={80}><h1>Lichter</h1></Reveal>
          <Reveal delay={160}>
            <p>Ein paar Lichter, die schon unterwegs waren – auf Festen, in Räumen, bei Menschen.</p>
          </Reveal>
        </header>

        {loading && (
          <div className="gallery-loading">
            <div className="gallery-spinner" aria-hidden="true"></div>
            Lichter werden angeknipst…
          </div>
        )}
        {categories.length > 1 && (
          <div className="gallery-filter" role="tablist" aria-label="Kategorien">
            <button
              className={activeCategory === 'alle' ? 'active' : ''}
              onClick={() => setActiveCategory('alle')}
            >
              Alle
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                className={activeCategory === cat._id ? 'active' : ''}
                onClick={() => setActiveCategory(cat._id)}
              >
                {cat.category}
              </button>
            ))}
          </div>
        )}

        {visibleCategories.map((cat) => (
          <div key={cat._id} className="gallery-category">
            <Reveal as="h2" variant="left" className="category-title">{cat.category}</Reveal>
            <div className="masonry-grid">
              {(cat.images || []).map((image, i) => {
                const index = runningIndex++;
                return (
                  <Reveal key={image._key} variant="zoom" delay={(i % 3) * 90} className="masonry-reveal">
                  <button
                    className="masonry-item"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`${cat.category} – Bild ${i + 1} vergrößern`}
                  >
                    <img
                      src={urlFor(image).width(600).auto('format').url()}
                      alt={`${cat.category} – Bild ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      onLoad={(e) => {
                        e.currentTarget.classList.add('loaded');
                        e.currentTarget.parentElement.classList.add('is-loaded');
                      }}
                    />
                    <span className="masonry-zoom" aria-hidden="true">
                      <i className="bi bi-arrows-angle-expand"></i>
                    </span>
                  </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        ))}

        {!loading && (error || categories.length === 0) && (
          <p className="gallery-empty">Wenn du hier keine Bilder siehst, schimpf ruhig mit mir. •`_´•</p>
        )}
      </section>

      {current && (
        <div
          className="lightbox"
          onClick={close}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Bildansicht"
        >
          <button className="lightbox-close" onClick={close} aria-label="Schließen">
            <i className="bi bi-x-lg"></i>
          </button>

          {allImages.length > 1 && (
            <>
              <button
                className="lightbox-nav lightbox-prev"
                onClick={(e) => { e.stopPropagation(); prev(); }}
                aria-label="Vorheriges Bild"
              >
                <i className="bi bi-chevron-left"></i>
              </button>
              <button
                className="lightbox-nav lightbox-next"
                onClick={(e) => { e.stopPropagation(); next(); }}
                aria-label="Nächstes Bild"
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            </>
          )}

          <img
            key={lightboxIndex}
            src={urlFor(current.image).width(1600).auto('format').url()}
            alt={current.category}
            onClick={(e) => e.stopPropagation()}
          />

          <div className="lightbox-caption">
            {current.category} · {lightboxIndex + 1} / {allImages.length}
          </div>
        </div>
      )}
    </>
  );
};

export default Gallery;
