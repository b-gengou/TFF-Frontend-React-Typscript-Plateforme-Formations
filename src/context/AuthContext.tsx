// src/context/AuthContext.tsx
// Contexte React gérant l'état d'authentification global.
// Stockage JWT dans localStorage
// Exposition de l'utilisateur connecté et de son rôle
//  Login / Logout


import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AuthUser, LoginResponse, RoleId } from '../types';
import { ROLE_ADMIN, ROLE_FORMATEUR, ROLE_APPRENANT } from '../types';

// --- Clés localStorage -
const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'auth_user';

// Type du contexte --
interface AuthContextValue {
  /** Utilisateur connecté, null si non authentifié */
  user: AuthUser | null;
  /** true si un utilisateur est connecté */
  isAuthenticated: boolean;
  /** Helpers de rôle */
  isAdmin: boolean;
  isFormateur: boolean;
  isApprenant: boolean;
  /** Connexion : stocke le token et les infos user */
  login: (response: LoginResponse) => void;
  /** Déconnexion : nettoie le stockage */
  logout: () => void;
  /** Vérifie si l'utilisateur possède au moins un des rôles donnés */
  hasRole: (...roles: RoleId[]) => boolean;
}

// Création du contexte 
const AuthContext = createContext<AuthContextValue | null>(null);

// Provider 
export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Initialisation depuis localStorage (persiste entre rechargements)
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      // Données corrompues → nettoyer
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
  });

  /** Connexion : stocke le token JWT et les informations utilisateur */
  const login = useCallback((response: LoginResponse) => {
    const authUser: AuthUser = {
      token: response.token,
      utilisateurId: response.utilisateurId,
      nom: response.nom,
      prenom: response.prenom,
      roleId: response.roleId,
      roleNom: response.roleNom,
    };

    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
    setUser(authUser);
  }, []);

  /** Déconnexion : supprime toutes les données d'authentification */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  /** Écouter l'événement 401 émis par l'intercepteur Axios */
  useEffect(() => {
    const handleLogout = () => logout();
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, [logout]);

  /** Vérifie si l'utilisateur a l'un des rôles spécifiés */
  const hasRole = useCallback(
    (...roles: RoleId[]) => {
      if (!user) return false;
      return roles.includes(user.roleId);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.roleId === ROLE_ADMIN,
      isFormateur: user?.roleId === ROLE_FORMATEUR,
      isApprenant: user?.roleId === ROLE_APPRENANT,
      login,
      logout,
      hasRole,
    }),
    [user, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook d'utilisation 
/* Hook pour accéder au contexte d'authentification.
 * Lance une erreur si utilisé en dehors de AuthProvider. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de <AuthProvider>');
  }
  return ctx;
}
