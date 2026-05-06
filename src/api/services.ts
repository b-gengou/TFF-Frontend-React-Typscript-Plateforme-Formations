// ============================================================
// src/api/services.ts
//
// Services API — VERSION COMPLÈTE avec toutes les features.
//
// MODIFICATIONS :
//   - SoumissionQcmPayload → SoumettreQcmPayload (DTO fusionné)
//   - ResultatQcm étendu (pourcentage, formationTerminee, message)
//   - Ajout : noteService, commentaireService, signalementService
//             suiviFormateurService, attestationService
//   - progressionService.completeModule : route corrigée
//     (/ModuleProgression/terminer et non /complete)
//   - formationService.getAll : dureeMin + dureeMax dans les filtres
// ============================================================

import apiClient from './client';
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  ChangePasswordPayload,
  UserProfile,
  UpdateProfilPayload,
  Formation,
  FormationCreatePayload,
  FormationUpdatePayload,
  Module,
  ModuleCreatePayload,
  ModuleUpdatePayload,
  Inscription,
  InscriptionCreatePayload,
  ModuleProgression,
  Question,
  QuestionAdmin,
  QuestionCreatePayload,
  SoumettreQcmPayload,        // ← DTO unique fusionné (plus SoumissionQcmPayload)
  ResultatQcm,
  TentativeQcm,
  FormationPrerequis,
  UtilisateurAdmin,
  UtilisateurCreatePayload,
  Role,
  FormationFilters,
  NoteFormationResume,
  NoteFormationCreatePayload,
  CommentaireRead,
  CommentaireCreatePayload,
  SignalementRead,
  SignalementCreatePayload,
  FormateurSuiviRead,
  AttestationRead,
} from '../types';

// ============================================================
// AUTH
// ============================================================

export const authService = {
  /** POST /api/auth/login */
  login: (payload: LoginPayload) =>
    apiClient.post<LoginResponse>('/auth/login', payload),

  /** POST /api/auth/register */
  register: (payload: RegisterPayload) =>
    apiClient.post<string>('/auth/register', payload),

  /** POST /api/auth/changer-mot-de-passe */
  changerMotDePasse: (payload: ChangePasswordPayload) =>
    apiClient.post<string>('/auth/changer-mot-de-passe', payload),

  /** GET /api/auth/me */
  me: () =>
    apiClient.get<UserProfile>('/auth/me'),

  /** PATCH /api/auth/profil */
  updateProfil: (payload: UpdateProfilPayload) =>
    apiClient.patch<string>('/auth/profil', payload),
};

// ============================================================
// FORMATIONS
// ============================================================

export const formationService = {
  /** GET /api/Formation — filtres optionnels : q, niveau, langue, dureeMin, dureeMax */
  getAll: (filters?: FormationFilters) =>
    apiClient.get<Formation[]>('/Formation', { params: filters }),

  /** GET /api/Formation/:id */
  getById: (id: number) =>
    apiClient.get<Formation>(`/Formation/${id}`),

  /** POST /api/Formation */
  create: (payload: FormationCreatePayload) =>
    apiClient.post<string>('/Formation', payload),

  /** PUT /api/Formation/:id */
  update: (id: number, payload: FormationUpdatePayload) =>
    apiClient.put<string>(`/Formation/${id}`, payload),

  /** DELETE /api/Formation/:id */
  delete: (id: number) =>
    apiClient.delete<void>(`/Formation/${id}`),

  /** GET /api/Formation/:formationId/modules */
  getModules: (formationId: number) =>
    apiClient.get<Module[]>(`/Formation/${formationId}/modules`),

  /** POST /api/Formation/:formationId/modules */
  createModule: (formationId: number, payload: ModuleCreatePayload) =>
    apiClient.post<string>(`/Formation/${formationId}/modules`, payload),

  /** PUT /api/Formation/module/:id */
  updateModule: (moduleId: number, payload: ModuleUpdatePayload) =>
    apiClient.put<string>(`/Formation/module/${moduleId}`, payload),

  /** DELETE /api/Formation/module/:id */
  deleteModule: (moduleId: number) =>
    apiClient.delete<void>(`/Formation/module/${moduleId}`),
};

// ============================================================
// INSCRIPTIONS
// ============================================================

export const inscriptionService = {
  /** POST /api/Inscription */
  inscrire: (payload: InscriptionCreatePayload) =>
    apiClient.post<string>('/Inscription', payload),

  /** GET /api/Inscription/mes-inscriptions */
  getMesInscriptions: () =>
    apiClient.get<Inscription[]>('/Inscription/mes-inscriptions'),
};

// ============================================================
// PROGRESSION MODULES
// ============================================================

export const progressionService = {
  /**
   * POST /api/ModuleProgression/terminer
   * Marque un module comme terminé.
   * Retourne un message indiquant si la formation est terminée.
   */
  completeModule: (moduleId: number) =>
    apiClient.post<string>('/ModuleProgression/terminer', { moduleId }),

  /** GET /api/ModuleProgression/formation/:formationId */
  getProgression: (formationId: number) =>
    apiClient.get<ModuleProgression[]>(`/ModuleProgression/formation/${formationId}`),
};

// ============================================================
// QCM
// ============================================================

export const qcmService = {
  /**
   * GET /api/Qcm/:moduleId/questions
   * Retourne les questions avec réponses (sans EstCorrecte).
   */
  getQuestions: (moduleId: number) =>
    apiClient.get<Question[]>(`/Qcm/${moduleId}/questions`),

  /**
   * GET /api/Qcm/:moduleId/questions/admin
   * Retourne les questions AVEC EstCorrecte — réservé Formateurs/Admins.
   * Utilisé par GestionQcmPage pour afficher la bonne réponse en vert.
   */
  getQuestionsAdmin: (moduleId: number) =>
    apiClient.get<QuestionAdmin[]>(`/Qcm/${moduleId}/questions/admin`),

  /** POST /api/Qcm/:moduleId/questions — créer une question (Formateur/Admin) */
  createQuestion: (moduleId: number, payload: QuestionCreatePayload) =>
    apiClient.post<string>(`/Qcm/${moduleId}/questions`, payload),

  /** PUT /api/Qcm/questions/:id — modifier texte/ordre (Formateur/Admin) */
  updateQuestion: (questionId: number, payload: { texte: string; ordre?: number }) =>
    apiClient.put<string>(`/Qcm/questions/${questionId}`, payload),

  /** DELETE /api/Qcm/questions/:id — supprimer (Formateur/Admin) */
  deleteQuestion: (questionId: number) =>
    apiClient.delete<void>(`/Qcm/questions/${questionId}`),

  /**
   * POST /api/Qcm/:moduleId/valider
   * Soumet les réponses via SoumettreQcmPayload (DTO unique fusionné).
   * Retourne ResultatQcm avec pourcentage, message et formationTerminee.
   */
  validerQcm: (moduleId: number, payload: SoumettreQcmPayload) =>
    apiClient.post<ResultatQcm>(`/Qcm/${moduleId}/valider`, payload),

  /** GET /api/Qcm/:moduleId/tentatives — historique des tentatives */
  getTentatives: (moduleId: number) =>
    apiClient.get<TentativeQcm[]>(`/Qcm/${moduleId}/tentatives`),
};

// ============================================================
// PRÉREQUIS
// ============================================================

export const prerequisService = {
  /** GET /api/FormationPrerequis/:formationId */
  getPrerequis: (formationId: number) =>
    apiClient.get<FormationPrerequis[]>(`/FormationPrerequis/${formationId}`),

  /** POST /api/FormationPrerequis */
  addPrerequis: (formationId: number, formationRequiseId: number) =>
    apiClient.post<string>('/FormationPrerequis', { formationId, formationRequiseId }),

  /** DELETE /api/FormationPrerequis */
  removePrerequis: (formationId: number, formationRequiseId: number) =>
    apiClient.delete<void>('/FormationPrerequis', {
      data: { formationId, formationRequiseId },
    }),
};

// ============================================================
// NOTATION
// ============================================================

export const noteService = {
  /**
   * GET /api/NoteFormation/:formationId/resume
   * Retourne la moyenne, le nombre de notes et la note de l'utilisateur connecté.
   */
  getResume: (formationId: number) =>
    apiClient.get<NoteFormationResume>(`/NoteFormation/${formationId}/resume`),

  /**
   * POST /api/NoteFormation
   * Crée ou met à jour la note (UPSERT).
   * Note de 0.5 à 5.0 par pas de 0.5.
   */
  noter: (payload: NoteFormationCreatePayload) =>
    apiClient.post<string>('/NoteFormation', payload),
};

// ============================================================
// COMMENTAIRES
// ============================================================

export const commentaireService = {
  /** GET /api/Commentaire/formation/:formationId */
  getByFormation: (formationId: number) =>
    apiClient.get<CommentaireRead[]>(`/Commentaire/formation/${formationId}`),

  /** GET /api/Commentaire/formateur/:formateurId */
  getByFormateur: (formateurId: number) =>
    apiClient.get<CommentaireRead[]>(`/Commentaire/formateur/${formateurId}`),

  /** POST /api/Commentaire */
  create: (payload: CommentaireCreatePayload) =>
    apiClient.post<string>('/Commentaire', payload),

  /** DELETE /api/Commentaire/:id */
  delete: (id: number) =>
    apiClient.delete<void>(`/Commentaire/${id}`),
};

// ============================================================
// SIGNALEMENT
// ============================================================

export const signalementService = {
  /** POST /api/Signalement */
  signaler: (payload: SignalementCreatePayload) =>
    apiClient.post<string>('/Signalement', payload),

  /** GET /api/Signalement — admin uniquement */
  getAll: () =>
    apiClient.get<SignalementRead[]>('/Signalement'),

  /** GET /api/Signalement/en-attente — admin uniquement */
  getEnAttente: () =>
    apiClient.get<SignalementRead[]>('/Signalement/en-attente'),

  /** PATCH /api/Signalement/:id/statut — admin uniquement */
  updateStatut: (id: number, statut: 'Traité' | 'Rejeté') =>
    apiClient.patch<string>(`/Signalement/${id}/statut`, { statut }),
};

// ============================================================
// SUIVI FORMATEUR
// ============================================================

export const suiviFormateurService = {
  /** GET /api/SuiviFormateur/mes-formateurs */
  getMesFormateurs: () =>
    apiClient.get<FormateurSuiviRead[]>('/SuiviFormateur/mes-formateurs'),

  /** POST /api/SuiviFormateur — suivre un formateur */
  suivre: (formateurId: number) =>
    apiClient.post<string>('/SuiviFormateur', { formateurId }),

  /** DELETE /api/SuiviFormateur/:formateurId — se désabonner */
  neplusSuivre: (formateurId: number) =>
    apiClient.delete<void>(`/SuiviFormateur/${formateurId}`),

  /** GET /api/SuiviFormateur/suit/:formateurId — vérifie si on suit déjà */
  suitDeja: (formateurId: number) =>
    apiClient.get<boolean>(`/SuiviFormateur/suit/${formateurId}`),
};

// ============================================================
// ATTESTATION
// ============================================================

export const attestationService = {
  /** GET /api/Attestation — toutes les attestations de l'utilisateur connecté */
  getMesAttestations: () =>
    apiClient.get<AttestationRead[]>('/Attestation'),

  /** GET /api/Attestation/:formationId — attestation pour une formation précise */
  getByFormation: (formationId: number) =>
    apiClient.get<AttestationRead>(`/Attestation/${formationId}`),

  /**
   * GET /api/Attestation/:formationId/pdf
   * Télécharge le PDF de l'attestation.
   * responseType 'blob' : retourne un Blob binaire pour la sauvegarde fichier.
   */
  telechargerPdf: (formationId: number) =>
    apiClient.get(`/Attestation/${formationId}/pdf`, {
      responseType: 'blob',
    }),
};

// ============================================================
// UTILISATEURS (Admin)
// ============================================================

export const utilisateurService = {
  getAll: () =>
    apiClient.get<UtilisateurAdmin[]>('/Utilisateurs'),

  getById: (id: number) =>
    apiClient.get<UtilisateurAdmin>(`/Utilisateurs/${id}`),

  create: (payload: UtilisateurCreatePayload) =>
    apiClient.post<string>('/Utilisateurs', payload),

  update: (id: number, payload: Partial<UtilisateurCreatePayload>) =>
    apiClient.put<string>(`/Utilisateurs/${id}`, payload),

  delete: (id: number) =>
    apiClient.delete<void>(`/Utilisateurs/${id}`),
};

// ============================================================
// RÔLES (Admin)
// ============================================================

export const roleService = {
  getAll: () =>
    apiClient.get<Role[]>('/Role'),
};
