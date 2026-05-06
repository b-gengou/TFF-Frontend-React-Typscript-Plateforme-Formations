// ============================================================
// src/utils/index.ts
//
// Utilitaires partagés : formatage durée, dates, classes CSS.
// ============================================================
//✨👉 import { FormationCard, FormationFiltersPanel } from './FormationComponents';
/**
 * Formate une durée en minutes sous la forme "Xh YYmin" et "XX min".
 * Retourne les deux représentations demandées par le cahier des charges.
 * Ex : 90 → { court: "1h 30min", long: "90 min — 1h 30min" }
 */
export function formatDuree(minutes: number | null | undefined): {
  court: string;
  long: string;
} {
  if (!minutes || minutes <= 0) return { court: '—', long: '—' };

  const heures = Math.floor(minutes / 60);
  const mins = minutes % 60;

  const court =
    heures > 0
      ? `${heures}h${mins > 0 ? ` ${mins}min` : ''}`
      : `${mins} min`;

  // Format "HH-MM" demandé : affichage heures et minutes
  const hhMm = `${String(heures).padStart(2, '0')}h${String(mins).padStart(2, '0')}`;

  const long = `${minutes} min — ${hhMm}`;

  return { court, long };
}

/**
 * Formate une date ISO en date lisible en français.
 * Ex : "2026-03-27T10:00:00" --> "27 mars 2026"
 */
export function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/**
 * Retourne l'image de remplacement si l'URL de la formation est vide.
 * Utilise picsum.photos avec un seed basé sur l'ID pour une image stable.
 */
export function getFormationImage(
  imageUrl: string | null | undefined,
  formationId: number
): string {
  if (imageUrl && imageUrl.startsWith('http')) return imageUrl;
  // Image placeholder stable par ID de formation
  return `https://picsum.photos/seed/formation${formationId}/800/450`;
}

/**
 * Retourne un badge de couleur CSS selon le niveau de difficulté.
 * Palette adaptée aux daltoniens (pas de vert/rouge).
 */
export function getNiveauStyle(niveau: string | null | undefined): {
  bg: string;
  color: string;
  label: string;
} {
  switch (niveau) {
    case 'Débutant':
      return { bg: '#E8F4FD', color: '#1565C0', label: 'Débutant' };
    case 'Intermédiaire':
      return { bg: '#FFF3E0', color: '#E65100', label: 'Intermédiaire' };
    case 'Avancé':
      return { bg: '#EDE7F6', color: '#4527A0', label: 'Avancé' };
    default:
      return { bg: '#F5F5F5', color: '#616161', label: niveau ?? 'N/A' };
  }
}

/**
 * Tronque un texte à une longueur maximale et ajoute "…".
 */
export function truncate(text: string | null | undefined, maxLength = 120): string {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
}

/**
 * Calcule le pourcentage de progression.
 */
export function calcProgression(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
