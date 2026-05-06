// src/components/layout/Footer.tsx
// Pied de page avec mentions légales et copyright.


import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: 'var(--color-footer-bg)',
        color: 'var(--color-footer-text)',
        marginTop: 'auto',
        padding: 'var(--space-10) 0 var(--space-6)',
      }}
    >
      <div className="container">
        {/* Colonnes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--space-8)',
            marginBottom: 'var(--space-8)',
          }}
        >
          {/* Marque */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 'var(--fs-xl)',
                color: '#fff',
                marginBottom: 'var(--space-3)',
              }}
            >
              FormaPro
            </div>
            <p style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.7 }}>
              La plateforme de formation en ligne pour apprendre à votre rythme,
              où que vous soyez.
            </p>
          </div>

          {/* Liens rapides */}
          <div>
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 600,
                fontSize: 'var(--fs-sm)',
                color: '#fff',
                marginBottom: 'var(--space-3)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Navigation
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {[
                { label: 'Catalogue des formations', to: '/' },
                { label: 'Se connecter', to: '/connexion' },
                { label: "S'inscrire", to: '/inscription' },
				{ label: 'Nous contacter', to: '/contact' },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    style={{
                      color: 'var(--color-footer-text)',
                      fontSize: 'var(--fs-sm)',
                      textDecoration: 'none',
                      transition: 'color var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-footer-text)';
                    }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Accessibilité */}
          <div>
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 600,
                fontSize: 'var(--fs-sm)',
                color: '#fff',
                marginBottom: 'var(--space-3)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Accessibilité
            </h3>
            <p style={{ fontSize: 'var(--fs-sm)', lineHeight: 1.7 }}>
              Palette de couleurs conforme aux recommandations WCAG 2.1.
            </p>
          </div>
        </div>

        {/* Séparateur */}
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: 'var(--space-6)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}
          className="footer-bottom"
        >
          {/* Copyright */}
          <p style={{ fontSize: 'var(--fs-xs)' }}>
            © {year} FormaPro — Plateforme de Formation en Ligne. Tous droits réservés.
          </p>
        
        </div>
      </div>
    </footer>
  );
}
