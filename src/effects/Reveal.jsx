import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motion';

// EIN gemeinsamer Observer für alle Reveal-Elemente → spart Ressourcen
let observer = null;
const getObserver = () => {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // nur einmal animieren
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );
  return observer;
};

/**
 * Blendet Inhalte beim Scrollen weich ein.
 * variant: "up" | "left" | "right" | "zoom" | "fade"
 */
// eslint-disable-next-line react/prop-types
const Reveal = ({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const obs = getObserver();
    if (!el) return;
    if (!obs || prefersReducedMotion()) {
      el.classList.add('is-visible');
      return;
    }
    obs.observe(el);
    return () => obs.unobserve(el);
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${className}`}
      style={{ ...style, '--reveal-delay': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
