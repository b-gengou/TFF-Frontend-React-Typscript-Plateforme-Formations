// ============================================================
// src/components/layout/Header.tsx — VERSION RESPONSIVE
// Hamburger mobile + drawer + breakpoints responsive globaux
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  label: string;
  to?: string;
  children?: NavItem[];
}

const menuCommun: NavItem[] = [
  { label: 'Formations', children: [{ label: 'Catalogue', to: '/' }, { label: 'Mes inscriptions', to: '/mes-inscriptions' }] },
];
const menuApprenant: NavItem[] = [...menuCommun, { label: 'Mon espace', children: [{ label: 'Mon profil', to: '/profil' }, { label: 'Ma progression', to: '/progression' }] }];
const menuFormateur: NavItem[] = [
  { label: 'Formations', children: [{ label: 'Catalogue', to: '/' }, { label: 'Mes formations', to: '/mes-formations' }, { label: 'Créer une formation', to: '/formations/creer' }] },
  { label: 'Mon espace', children: [{ label: 'Tableau de bord', to: '/espace-formateur' }, { label: 'Mon profil', to: '/profil' }, { label: 'Mes inscriptions', to: '/mes-inscriptions' }] },
];
const menuAdmin: NavItem[] = [
  { label: 'Formations', children: [{ label: 'Catalogue', to: '/' }, { label: 'Créer une formation', to: '/formations/creer' }] },
  { label: 'Administration', children: [{ label: 'Tableau de bord', to: '/admin' }, { label: 'Utilisateurs', to: '/admin/utilisateurs' }, { label: 'Rôles', to: '/admin/roles' }] },
  { label: 'Mon espace', children: [{ label: 'Mon profil', to: '/profil' }, { label: 'Mes inscriptions', to: '/mes-inscriptions' }] },
];

function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="true" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 0.875rem', background: open ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: 'var(--color-header-text)', fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: 'var(--fs-sm)', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background var(--transition-fast)', whiteSpace: 'nowrap' }} onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.15)'; }} onMouseLeave={e => { if (!open) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
        {item.label}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--transition-fast)' }}><path d="M6 8L1 3h10L6 8z" /></svg>
      </button>
      {open && (
        <div role="menu" style={{ position: 'absolute', top: 'calc(100% + 0.5rem)', left: 0, minWidth: '200px', background: 'var(--color-header-submenu-bg)', border: '1px solid var(--color-border)', borderTop: '3px solid var(--color-primary)', borderRadius: '0 0 var(--radius-md) var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 100, overflow: 'hidden', animation: 'dropdownSlide 0.15s ease' }}>
          <style>{`@keyframes dropdownSlide { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
          {item.children?.map(child => child.to ? (
            <Link key={child.to} to={child.to} role="menuitem" style={{ display: 'block', padding: '0.625rem 1rem', color: 'var(--color-text)', fontSize: 'var(--fs-sm)', fontWeight: 500, borderBottom: '1px solid var(--color-bg-subtle)', transition: 'background var(--transition-fast)', textDecoration: 'none' }} onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--color-primary-light)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-primary)'; }} onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-text)'; }}>{child.label}</Link>
          ) : null)}
        </div>
      )}
    </div>
  );
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  menuItems: NavItem[];
  isAuthenticated: boolean;
  user: { prenom: string; nom: string; roleNom: string } | null;
  onLogout: () => void;
}

function MobileMenu({ isOpen, onClose, menuItems, isAuthenticated, user, onLogout }: MobileMenuProps) {
  const [openSections, setOpenSections] = useState<string[]>([]);
  const location = useLocation();
  useEffect(() => { onClose(); }, [location.pathname]);
  useEffect(() => { document.body.style.overflow = isOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [isOpen]);
  const toggleSection = (label: string) => setOpenSections(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]);

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 290, opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none', transition: 'opacity 0.25s ease' }} aria-hidden="true" />
      <nav aria-label="Menu mobile" style={{ position: 'fixed', top: 0, right: 0, width: 'min(320px, 85vw)', height: '100dvh', background: '#fff', zIndex: 300, transform: isOpen ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)', display: 'flex', flexDirection: 'column', overflowY: 'auto', boxShadow: '-4px 0 24px rgba(0,0,0,0.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', background: 'var(--color-primary)', color: '#fff', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--fs-lg)' }}>FormaPro</span>
          <button onClick={onClose} aria-label="Fermer le menu" style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
        </div>
        {isAuthenticated && user && (
          <div style={{ padding: '1rem 1.25rem', background: 'var(--color-primary-light)', borderBottom: '1px solid var(--color-border)' }}>
            <Link to="/profil" onClick={onClose} style={{ textDecoration: 'none' }}>
              <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: 'var(--fs-sm)' }}>{user.prenom} {user.nom}</div>
              <div style={{ display: 'inline-block', marginTop: '0.25rem', fontSize: 'var(--fs-xs)', background: 'var(--color-primary)', color: '#fff', padding: '0.1rem 0.5rem', borderRadius: 'var(--radius-full)' }}>{user.roleNom}</div>
            </Link>
          </div>
        )}
        <div style={{ flex: 1, padding: '0.5rem 0' }}>
          {menuItems.map(item => (
            <div key={item.label}>
              {item.children ? (
                <>
                  <button onClick={() => toggleSection(item.label)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1.25rem', background: 'transparent', border: 'none', borderBottom: '1px solid var(--color-border)', fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 'var(--fs-base)', color: 'var(--color-text)', cursor: 'pointer', textAlign: 'left' }}>
                    {item.label}
                    <svg width="14" height="14" viewBox="0 0 12 12" fill="currentColor" style={{ transform: openSections.includes(item.label) ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', color: 'var(--color-primary)', flexShrink: 0 }}><path d="M6 8L1 3h10L6 8z" /></svg>
                  </button>
                  {openSections.includes(item.label) && (
                    <div style={{ background: 'var(--color-bg-subtle)' }}>
                      {item.children.map(child => child.to ? (
                        <Link key={child.to} to={child.to} onClick={onClose} style={{ display: 'block', padding: '0.75rem 1.25rem 0.75rem 2rem', color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 500, textDecoration: 'none', borderBottom: '1px solid var(--color-border)' }}>→ {child.label}</Link>
                      ) : null)}
                    </div>
                  )}
                </>
              ) : item.to ? (
                <Link to={item.to} onClick={onClose} style={{ display: 'block', padding: '0.875rem 1.25rem', color: 'var(--color-text)', fontWeight: 600, fontSize: 'var(--fs-base)', textDecoration: 'none', borderBottom: '1px solid var(--color-border)' }}>{item.label}</Link>
              ) : null}
            </div>
          ))}
          <Link to="/contact" onClick={onClose} style={{ display: 'block', padding: '0.875rem 1.25rem', color: 'var(--color-text)', fontWeight: 600, fontSize: 'var(--fs-base)', textDecoration: 'none', borderBottom: '1px solid var(--color-border)' }}>✉ Nous contacter</Link>
        </div>
        <div style={{ padding: '1rem 1.25rem', borderTop: '2px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '0.625rem', flexShrink: 0 }}>
          {isAuthenticated ? (
            <button onClick={() => { onLogout(); onClose(); }} style={{ width: '100%', padding: '0.75rem', background: 'var(--color-error-bg)', border: '1px solid var(--color-error-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-error)', fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 'var(--fs-sm)', cursor: 'pointer' }}>⬆ Se déconnecter</button>
          ) : (
            <>
              <Link to="/connexion" onClick={onClose} style={{ display: 'block', textAlign: 'center', padding: '0.75rem', border: '1.5px solid var(--color-primary)', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 'var(--fs-sm)', textDecoration: 'none' }}>Se connecter</Link>
              <Link to="/inscription" onClick={onClose} style={{ display: 'block', textAlign: 'center', padding: '0.75rem', background: 'var(--color-primary)', borderRadius: 'var(--radius-md)', color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--fs-sm)', textDecoration: 'none' }}>S'inscrire gratuitement</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

export function Header() {
  const { user, isAuthenticated, isAdmin, isFormateur, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const h = () => { if (window.innerWidth > 768) setMobileOpen(false); };
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  const menuItems: NavItem[] = isAuthenticated
    ? isAdmin ? menuAdmin : isFormateur ? menuFormateur : menuApprenant
    : [{ label: 'Catalogue', to: '/' }];

  const handleLogout = useCallback(() => {
    try { logout(); navigate('/connexion'); } catch (e) { console.error(e); }
  }, [logout, navigate]);

  const isContactActive = location.pathname === '/contact';

  return (
    <>
      <style>{`
        .header-nav-desktop { display: flex; }
        .header-actions-desktop { display: flex; }
        .header-hamburger { display: none !important; }

        @media (max-width: 768px) {
          .header-nav-desktop { display: none !important; }
          .header-actions-desktop { display: none !important; }
          .header-hamburger { display: flex !important; }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .header-logo-text { display: none; }
        }

        /* Catalogue layout */
        .catalogue-layout { display: grid; gap: var(--space-8); align-items: start; grid-template-columns: 280px 1fr; }
        @media (max-width: 900px) { .catalogue-layout { grid-template-columns: 1fr !important; } }

        /* Grille formations */
        .formations-grid { display: grid; gap: var(--space-6); grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
        @media (max-width: 600px) { .formations-grid { grid-template-columns: 1fr !important; } }

        /* Hero responsive */
        @media (max-width: 600px) {
          .hero-section { padding: var(--space-6) 0 !important; }
          .hero-buttons { flex-direction: column !important; align-items: stretch !important; }
          .hero-buttons a, .hero-buttons button { text-align: center !important; }
        }

        /* Container padding mobile */
        @media (max-width: 768px) { .container { padding: 0 var(--space-4) !important; } }
        @media (max-width: 480px) { .container { padding: 0 var(--space-3) !important; } }

        /* Tables admin scrollables */
        @media (max-width: 768px) {
          .admin-table-wrapper { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        }

        /* Footer */
        @media (max-width: 600px) {
          .footer-bottom { flex-direction: column !important; text-align: center !important; }
        }

        /* Auth cards */
        @media (max-width: 600px) {
          .auth-card { margin: var(--space-4) !important; padding: var(--space-6) var(--space-4) !important; }
          .auth-name-grid { grid-template-columns: 1fr !important; }
        }

        /* Formation detail: 2 colonnes → 1 colonne */
        .detail-layout { display: grid; gap: var(--space-8); align-items: start; grid-template-columns: 1fr 360px; }
        @media (max-width: 900px) {
          .detail-layout { grid-template-columns: 1fr !important; }
        }

        /* Catalogue title */
        @media (max-width: 600px) {
          h1 { font-size: var(--fs-2xl) !important; }
        }

        /* Sidebar inscription (colonne droite detail) */
        @media (max-width: 900px) {
          .detail-sidebar { position: static !important; }
        }

        /* Contact page bouton pleine largeur */
        @media (max-width: 600px) {
          .contact-submit { width: 100% !important; justify-content: center !important; }
        }

        /* Profile page */
        @media (max-width: 600px) {
          .profile-grid { grid-template-columns: 1fr !important; }
        }

        /* Formateur dashboard */
        @media (max-width: 768px) {
          .formateur-grid { grid-template-columns: 1fr !important; }
        }

        /* QCM page */
        @media (max-width: 600px) {
          .qcm-options { flex-direction: column !important; }
        }

        /* Padding global du main sur mobile */
        @media (max-width: 600px) {
          main { padding-top: var(--space-5) !important; padding-bottom: var(--space-8) !important; }
        }
      `}</style>

      <header style={{ position: 'sticky', top: 0, zIndex: 200, background: 'var(--color-header-bg)', boxShadow: '0 2px 8px rgba(0,0,0,0.18)', height: 'var(--header-height)' }}>
        <div className="container" style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-header-text)', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--fs-xl)', textDecoration: 'none', flexShrink: 0 }}>
            <span className="header-logo-text">FormaPro</span>
          </Link>

          {/* Nav desktop */}
          <nav aria-label="Navigation principale" className="header-nav-desktop" style={{ alignItems: 'center', gap: 'var(--space-1)', flex: 1 }}>
            {menuItems.map(item => item.children
              ? <NavDropdown key={item.label} item={item} />
              : item.to
                ? <Link key={item.label} to={item.to} style={{ padding: '0.5rem 0.875rem', color: 'var(--color-header-text)', fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: 'var(--fs-sm)', borderRadius: 'var(--radius-md)', textDecoration: 'none', transition: 'background var(--transition-fast)' }}>{item.label}</Link>
                : null
            )}
          </nav>

          {/* Actions desktop */}
          <div className="header-actions-desktop" style={{ alignItems: 'center', gap: 'var(--space-3)', flexShrink: 0, marginLeft: 'auto' }}>
            {isAuthenticated && user ? (
              <>
                <Link to="/profil" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', textDecoration: 'none', gap: '0.1rem' }}>
                  <span style={{ color: 'var(--color-header-text)', fontSize: 'var(--fs-sm)', fontWeight: 600 }}>{user.prenom} {user.nom}</span>
                  <span style={{ fontSize: 'var(--fs-xs)', background: 'rgba(255,255,255,0.2)', color: 'var(--color-header-text)', padding: '0.1rem 0.5rem', borderRadius: 'var(--radius-full)' }}>{user.roleNom}</span>
                </Link>
                <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 0.875rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--color-header-text)', fontSize: 'var(--fs-sm)', fontWeight: 500, cursor: 'pointer', transition: 'background var(--transition-fast)', whiteSpace: 'nowrap' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.2)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.1)'; }}>
                  <span aria-hidden="true">⬆</span> Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/connexion" style={{ padding: '0.5rem 1rem', color: 'var(--color-header-text)', fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: 'var(--fs-sm)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 'var(--radius-md)', textDecoration: 'none', whiteSpace: 'nowrap' }}>Connexion</Link>
                <Link to="/inscription" style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.9)', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--fs-sm)', borderRadius: 'var(--radius-md)', textDecoration: 'none', whiteSpace: 'nowrap' }}>S'inscrire</Link>
              </>
            )}
            <Link to="/contact" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 0.875rem', background: isContactActive ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--color-header-text)', fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: 'var(--fs-sm)', textDecoration: 'none', whiteSpace: 'nowrap' }}>Nous contacter</Link>
          </div>

          {/* Hamburger mobile */}
          <button
            className="header-hamburger"
            onClick={() => setMobileOpen(true)}
            aria-label="Ouvrir le menu"
            aria-expanded={mobileOpen}
            style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: '#fff', width: '2.5rem', height: '2.5rem', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, fontSize: '1.25rem' }}
          >
            ☰
          </button>
        </div>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} menuItems={menuItems} isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout} />
    </>
  );
}
