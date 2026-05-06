// ============================================================
// src/api/client.ts
//
// Instance Axios centralisée.
// - Injection automatique du token JWT dans chaque requête
// - Interception des erreurs 401 (redirection login)
// - Extraction du message d'erreur depuis la réponse backend
// ============================================================

import axios, { AxiosError } from 'axios';

// Base URL : proxy Vite redirige /api → http://localhost:5000
const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000, // 15 secondes
});

// --- Intercepteur requête : injecte le JWT Bearer ---
apiClient.interceptors.request.use(
  (config) => {
    // Lire le token depuis localStorage (géré par AuthContext)
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Intercepteur réponse : normalise les erreurs ---
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // 401 → token expiré ou invalide : nettoyer le stockage local
    if (error.response?.status === 401) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('auth_user');
      // L'AuthContext détectera le changement via storage event ou rerender
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }

    // Relancer avec un message lisible
    return Promise.reject(error);
  }
);

/**
 * Extrait un message d'erreur lisible depuis une AxiosError.
 * Gère les cas : string, objet avec title/message, ou erreur réseau.
 */
export function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;

    if (typeof data === 'string' && data.length > 0) return data;

    // ASP.NET ValidationProblemDetails
    if (data && typeof data === 'object') {
      if ('title' in data && typeof (data as Record<string, unknown>).title === 'string') {
        const d = data as Record<string, unknown>;
        return String(d.title);
      }
      if ('message' in data) return String((data as Record<string, unknown>).message);
    }

    if (error.message === 'Network Error')
      return 'Impossible de contacter le serveur. Vérifiez votre connexion.';

    if (error.code === 'ECONNABORTED')
      return 'Le serveur met trop de temps à répondre. Réessayez dans un moment.';
  }

  if (error instanceof Error) return error.message;

  return 'Une erreur inattendue s\'est produite.';
}

export default apiClient;
