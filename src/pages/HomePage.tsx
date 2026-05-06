// ============================================================
// src/pages/HomePage.tsx
//
// Page d'accueil = catalogue visible par TOUS (connectés ou non).
// - Visiteur non connecté : hero section + catalogue complet
// - Utilisateur connecté : catalogue directement (pas de hero)
//
// RÈGLE : le catalogue et les détails de formation sont TOUJOURS
// accessibles sans connexion. La connexion n'est requise que pour
// s'inscrire à une formation.
// ============================================================

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CataloguePage } from './formations/CataloguePage';

export function HomePage() {
  const { isAuthenticated } = useAuth();

  // Utilisateur connecté → catalogue direct, sans hero
  if (isAuthenticated) {
    return <CataloguePage />;
  }

  // Visiteur non connecté → hero + catalogue visible immédiatement
  return (
    <div>
      {/* ---- Hero ---- */}
      <section
        className="hero-section"
        style={{
          background: 'var(--color-header-bg)',
          color: '#fff',
          padding: 'var(--space-10) 0',
          marginBottom: 'var(--space-8)',
        }}
      >
        <div className="container" style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto' }}>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 700,
              lineHeight: 1.2,
              marginBottom: 'var(--space-3)',
            }}
          >
          
          </h1>
          <p style={{ fontSize: 'var(--fs-lg)', opacity: 0.9, marginBottom: 'var(--space-6)', lineHeight: 1.6 }}>
            Parcourez librement le catalogue ci-dessous — inscrivez-vous à une formation
            quand vous êtes prêt.e
          </p>
          <div className="hero-buttons" style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/inscription"
              style={{
                padding: '0.75rem 1.75rem',
                background: '#fff',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 'var(--fs-base)',
                textDecoration: 'none',
              }}
            >
              Créer un compte gratuit
            </Link>
            <Link
              to="/connexion"
              style={{
                padding: '0.75rem 1.75rem',
                background: 'rgba(255,255,255,0.15)',
                color: '#fff',
                border: '1.5px solid rgba(255,255,255,0.5)',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 600,
                fontSize: 'var(--fs-base)',
                textDecoration: 'none',
              }}
            >
              Se connecter
            </Link>
          </div>
        </div>
      </section>

      {/* ---- Catalogue public — visible sans connexion ---- */}
      <CataloguePage />
    </div>
  );
}
