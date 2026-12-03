import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Footer from './Footer';
import Header from './Header';
import Home from './Home';
import About from './About';
import Gallery from './Gallery';
import Contact from './Contact';
import usePageTitle from './hooks/usePageTitle';
import GlobalEffects from './effects/GlobalEffects';
import './effects/effects.css';
import './effects/theme-light.css';
import './App.css';
import './index.css';

// Bei jedem Seitenwechsel wieder nach oben scrollen
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

// Seite für unbekannte Adressen
const NotFound = () => {
  usePageTitle('Seite nicht gefunden');
  return (
    <section className="not-found">
      <h1>404</h1>
      <p>Hier ist leider das Licht aus. Diese Seite gibt es nicht.</p>
      <Link to="/" className="btn-primary-ll">
        Zurück ins Licht <span aria-hidden="true">✦</span>
      </Link>
    </section>
  );
};

// Neuer key pro Seite → die Einblend-Animation startet bei jedem Seitenwechsel neu
const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-transition">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/über-mich" element={<About />} />
        <Route path="/galerie" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <GlobalEffects />
      <div className="app-container">
        <Header />

        <main className="main-content">
          <AnimatedRoutes />
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
