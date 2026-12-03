import { useEffect } from 'react';

// Setzt den Browser-Tab-Titel pro Seite, z.B. "Galerie | Luminar Layers"
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Luminar Layers` : 'Luminar Layers – Lichtobjekte aus Freiburg';
  }, [title]);
}
