// ============================================================
// src/types/index.ts
//
// Types TypeScript mappant exactement les DTOs du backend C#.
//
// MODIFICATIONS APPLIQUÉES :
//   - SoumissionQcmPayload supprimé
//   - SoumettreQcmPayload ajouté (DTO unique fusionné)
//   - ResultatQcm étendu avec pourcentage + formationTerminee
//   - AttestationRead, CommentaireRead, NoteFormationResume,
//     SuiviFormateur, Signalement ajoutés pour les nouvelles features
// ============================================================

// --- Rôles --------------------------------------------------
export type RoleId = 1 | 2 | 3;
export const ROLE_ADMIN     = 1 as RoleId;
export const ROLE_FORMATEUR = 2 as RoleId;
export const ROLE_APPRENANT = 3 as RoleId;

// --- Authentification ---------------------------------------

export interface LoginResponse {
  token: string;
  utilisateurId: number;
  nom: string;
  prenom: string;
  roleId: RoleId;
  roleNom: string;
}

export interface LoginPayload {
  email: string;
  motDePasse: string;
}

export interface RegisterPayload {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
}

export interface ChangePasswordPayload {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

export interface UserProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roleId: RoleId;
  roleNom: string;
  bio?: string | null;
  lienPortfolio?: string | null;
}

export interface UpdateProfilPayload {
  bio?: string | null;
  lienPortfolio?: string | null;
}

export interface AuthUser {
  token: string;
  utilisateurId: number;
  nom: string;
  prenom: string;
  roleId: RoleId;
  roleNom: string;
}

// --- Formations ---------------------------------------------

export interface Formation {
  id: number;
  titre: string;
  description?: string | null;
  dateCreation: string;
  createurId: number;
  mediaType?: string | null;
  modeDiffusion?: string | null;
  langue?: string | null;
  niveau?: string | null;
  prerequis?: string | null;
  imageUrl?: string | null;
  dureeMinutes?: number | null;
  estPublique: boolean;
}

export interface FormationCreatePayload {
  titre: string;
  description?: string | null;
  mediaType?: string | null;
  modeDiffusion?: string | null;
  langue?: string | null;
  niveau?: string | null;
  prerequis?: string | null;
  imageUrl?: string | null;
  dureeMinutes?: number | null;
  estPublique: boolean;
}

export type FormationUpdatePayload = FormationCreatePayload;

// --- Modules ------------------------------------------------

export interface Module {
  id: number;
  formationId: number;
  titre: string;
  description?: string | null;
  ordre: number;
  dureeMinutes?: number | null;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  videoType?: string | null;  // 'youtube' | 'vimeo' | 'local'
  lienWeb?: string | null;
}

export interface ModuleCreatePayload {
  titre: string;
  description?: string | null;
  ordre: number;
  dureeMinutes?: number | null;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  videoType?: string | null;
  lienWeb?: string | null;
}

export type ModuleUpdatePayload = ModuleCreatePayload;

// --- Inscriptions -------------------------------------------

export interface Inscription {
  id: number;
  formationId: number;
  statut: 'EnCours' | 'Terminé';
  dateInscription: string;
}

export interface InscriptionCreatePayload {
  formationId: number;
}

// --- Progression modules ------------------------------------

export interface ModuleProgression {
  id: number;
  utilisateurId: number;
  moduleId: number;
  dateCompletion: string;
  estTermine: boolean;
}

// --- QCM ----------------------------------------------------

/** Question renvoyée par GET /api/Qcm/{moduleId}/questions */
export interface Question {
  id: number;
  moduleId: number;
  texte: string;
  ordre: number;
  reponses: ReponseRead[];
}

export interface ReponseRead {
  id: number;
  questionId: number;
  texte: string;
  // EstCorrecte volontairement absent — ne jamais exposer avant soumission
}

/** Question renvoyée par GET /api/Qcm/{moduleId}/questions/admin (Formateur/Admin) */
export interface QuestionAdmin {
  id: number;
  ordre: number;
  texte: string;
  reponses: ReponseAdmin[];
}

export interface ReponseAdmin {
  id: number;
  texte: string;
  estCorrecte: boolean; // visible uniquement dans la page de gestion
}

/** DTO pour créer une question (Formateur/Admin) */
export interface QuestionCreatePayload {
  texte: string;
  ordre: number;
  reponses: { texte: string; estCorrecte: boolean }[];
}

// ============================================================
// SoumettreQcmPayload — DTO UNIQUE pour POST /api/Qcm/{moduleId}/valider
//
// REMPLACE SoumissionQcmPayload (supprimé).
// Correspond exactement à SoumettreQcmDto + ReponseChoisieQcmDto côté C#.
// ============================================================
export interface SoumettreQcmPayload {
  /** Liste des réponses choisies — une par question. */
  reponses: {
    questionId: number;
    reponseId: number;
  }[];
}

// ============================================================
// ResultatQcm — étendu avec pourcentage et formationTerminee
//
// Correspond à ResultatQcmCompletDto côté C#.
// ============================================================
export interface ResultatQcm {
  score: number;
  total: number;
  reussi: boolean;
  /** Pourcentage de bonnes réponses (entier, ex : 75). */
  pourcentage: number;
  message: string;
  /**
   * true si c'était le dernier module à compléter et que la formation
   * est maintenant entièrement terminée.
   * Quand true : une attestation vient d'être générée automatiquement.
   */
  formationTerminee: boolean;
}

/** Historique d'une tentative QCM */
export interface TentativeQcm {
  id: number;
  utilisateurId: number;
  moduleId: number;
  score: number;
  total: number;
  reussi: boolean;
  dateTentative: string;
}

// --- Prérequis formations -----------------------------------

export interface FormationPrerequis {
  formationId: number;
  formationRequiseId: number;
}

// --- Utilisateurs (Admin) -----------------------------------

export interface UtilisateurAdmin {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roleId: RoleId;
  roleNom: string;
  bio?: string | null;
  lienPortfolio?: string | null;
}

export interface UtilisateurCreatePayload {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  roleId: RoleId;
}

// --- Rôles (Admin) ------------------------------------------

export interface Role {
  id: number;
  nom: string;
}

// --- Filtres de recherche -----------------------------------

export interface FormationFilters {
  q?: string;
  niveau?: string;
  langue?: string;
  /** Durée minimale en minutes (filtre côté serveur). */
  dureeMin?: number;
  /** Durée maximale en minutes (filtre côté serveur). */
  dureeMax?: number;
}

// --- Notation formations ------------------------------------

/** Résumé des notes d'une formation (GET /api/NoteFormation/{formationId}/resume) */
export interface NoteFormationResume {
  /** Moyenne des notes, null si aucune note. */
  moyenne: number | null;
  nombreNotes: number;
  /** Note de l'utilisateur connecté (null s'il n'a pas encore noté). */
  noteUtilisateur: number | null;
}

export interface NoteFormationCreatePayload {
  formationId: number;
  /** Note de 0.5 à 5.0 par pas de 0.5. */
  note: number;
}

// --- Commentaires -------------------------------------------

export interface CommentaireRead {
  id: number;
  auteurId: number;
  nomAuteur: string;
  formationId: number | null;
  formateurId: number | null;
  contenu: string;
  dateCommentaire: string;
  estVisible: boolean;
}

export interface CommentaireCreatePayload {
  formationId?: number | null;
  formateurId?: number | null;
  contenu: string;
}

// --- Signalement --------------------------------------------

export interface SignalementRead {
  id: number;
  signaleurId: number;
  nomSignaleur: string;
  typeCible: 'Commentaire' | 'Formation';
  cibleId: number;
  motif: string;
  dateSignalement: string;
  statut: 'EnAttente' | 'Traité' | 'Rejeté';
}

export interface SignalementCreatePayload {
  typeCible: 'Commentaire' | 'Formation';
  cibleId: number;
  motif: string;
}

// --- Suivi formateur ----------------------------------------

export interface FormateurSuiviRead {
  id: number;
  nom: string;
  prenom: string;
  bio?: string | null;
  lienPortfolio?: string | null;
  dateSuivi: string;
}

// --- Attestation --------------------------------------------

export interface AttestationRead {
  id: number;
  formationId: number;
  titreFormation: string;
  niveauFormation?: string | null;
  dateObtention: string;
  numeroAttestation: string;
}

// --- Constantes métier --------------------------------------

export const NIVEAUX          = ['Débutant', 'Intermédiaire', 'Avancé']       as const;
export const LANGUES           = ['FR', 'EN', 'NL', 'DE', 'ES']               as const;
export const MEDIA_TYPES       = ['Vidéo', 'PDF', 'QCM', 'Lab', 'Mixte']      as const;
export const MODES_DIFFUSION   = ['Présentiel', 'Distanciel', 'Hybride']       as const;
export const NOTES_DISPONIBLES = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0] as const;
