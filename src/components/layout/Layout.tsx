// src/components/layout/Layout.tsx
// Layout principal : Header + <Outlet> + Footer.
// ProtectedRoute : redirige vers /connexion si non authentifié,
// ou si le rôle ne correspond pas.


import { Navigate, Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAuth } from '../../context/AuthContext';
import type { RoleId } from '../../types';


// Layout global

export function Layout() {
  return (
    <>
      <Header />
      <main
        style={{
          flex: 1,
          paddingTop: 'var(--space-8)',
          paddingBottom: 'var(--space-12)',
          minHeight: 'calc(100vh - var(--header-height) - 220px)',
        }}
      >
        <Outlet />
      </main>
      <Footer />
    </>
  );
}


// ProtectedRoute — garde les routes privées

interface ProtectedRouteProps {
  /** Rôles autorisés. Si absent, tout utilisateur connecté est autorisé. */
  roles?: RoleId[];
  /** Redirection si non autorisé (défaut : /connexion) */
  redirectTo?: string;
}

export function ProtectedRoute({
  roles,
  redirectTo = '/connexion',
}: ProtectedRouteProps) {
  const { isAuthenticated, hasRole } = useAuth();

  // Pas connecté → page de connexion
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Connecté mais rôle insuffisant → accueil
  if (roles && !hasRole(...roles)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
