// ============================================================
// src/hooks/useFormations.ts
//
// Hooks personnalisés pour la gestion des formations.
// Centralisent la logique de chargement et évitent la duplication.
// ============================================================

import { useCallback, useEffect, useState } from 'react';
import { formationService, inscriptionService } from '../api/services';
import { extractErrorMessage } from '../api/client';
import type { Formation, FormationFilters, Inscription } from '../types';

// ============================================================
// useFormations — chargement de la liste des formations
// ============================================================
interface UseFormationsReturn {
  formations: Formation[];
  loading: boolean;
  error: string | null;
  reload: (filters?: FormationFilters) => Promise<void>;
  clearError: () => void;
}

export function useFormations(initialFilters?: FormationFilters): UseFormationsReturn {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async (filters?: FormationFilters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await formationService.getAll(filters ?? initialFilters);
      setFormations(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    reload(initialFilters);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    formations,
    loading,
    error,
    reload,
    clearError: () => setError(null),
  };
}

// ============================================================
// useFormation — chargement d'une formation par ID
// ============================================================
interface UseFormationReturn {
  formation: Formation | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useFormation(id: number): UseFormationReturn {
  const [formation, setFormation] = useState<Formation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await formationService.getById(id);
      setFormation(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { formation, loading, error, reload };
}

// ============================================================
// useInscriptions — inscriptions de l'utilisateur connecté
// ============================================================
interface UseInscriptionsReturn {
  inscriptions: Inscription[];
  loading: boolean;
  error: string | null;
  isInscrit: (formationId: number) => boolean;
  getInscription: (formationId: number) => Inscription | undefined;
  reload: () => Promise<void>;
}

export function useInscriptions(): UseInscriptionsReturn {
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await inscriptionService.getMesInscriptions();
      setInscriptions(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const isInscrit = useCallback(
    (formationId: number) => inscriptions.some((i) => i.formationId === formationId),
    [inscriptions]
  );

  const getInscription = useCallback(
    (formationId: number) => inscriptions.find((i) => i.formationId === formationId),
    [inscriptions]
  );

  return { inscriptions, loading, error, isInscrit, getInscription, reload };
}
