// ============================================================
// src/pages/formations/CataloguePage.tsx
//
// Page principale : liste des formations en cards avec filtres.
// C'est la page d'accueil de l'application.
// ============================================================

import React, { useCallback, useEffect, useState } from 'react';
import { formationService, inscriptionService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { FormationCard } from '../../components/formations/FormationCard';
import { FormationFiltersPanel } from '../../components/formations/FormationCard';
import { Alert, CardSkeleton, EmptyState } from '../../components/common';
import type { Formation, FormationFilters, Inscription } from '../../types';

export function CataloguePage() {
  const { isAuthenticated } = useAuth();

  // État des formations
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // État des filtres
  const [filters, setFilters] = useState<FormationFilters>({});
  const [pendingFilters, setPendingFilters] = useState<FormationFilters>({});

  // Inscriptions de l'utilisateur (pour afficher le badge "Inscrit")
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);

  // ---- Chargement formations ----------------------------------
  const loadFormations = useCallback(async (activeFilters: FormationFilters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await formationService.getAll(activeFilters);
      setFormations(response.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- Chargement inscriptions (uniquement si connecté) -------
  useEffect(() => {
    if (!isAuthenticated) return;
    inscriptionService.getMesInscriptions()
      .then((r) => setInscriptions(r.data))
      .catch(() => {/* silencieux — non critique */});
  }, [isAuthenticated]);

  // ---- Chargement initial ------------------------------------
  useEffect(() => {
    loadFormations({});
  }, [loadFormations]);

  // ---- Lancer la recherche -----------------------------------
  const handleSearch = useCallback(() => {
    setFilters(pendingFilters);
    loadFormations(pendingFilters);
  }, [pendingFilters, loadFormations]);

  // Ensemble des formations auxquelles l'utilisateur est inscrit
  const inscritIds = new Set(inscriptions.map((i) => i.formationId));

  return (
    <div className="container">
      {/* En-tête de page */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--fs-3xl)',
            fontWeight: 700,
            color: 'var(--color-text)',
            marginBottom: 'var(--space-2)',
          }}
        >
          Catalogue des formations
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--fs-lg)' }}>
          {loading ? 'Chargement…' : `${formations.length} formation${formations.length !== 1 ? 's' : ''} disponible${formations.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      {/* Layout deux colonnes : filtres | grille de cards */}
      <div
        className="catalogue-layout"
        style={{
          gap: 'var(--space-8)',
        }}
      >
        {/* Panneau de filtres */}
        <aside>
          <FormationFiltersPanel
            filters={pendingFilters}
            onChange={setPendingFilters}
            onSearch={handleSearch}
            loading={loading}
          />
        </aside>

        {/* Contenu principal */}
        <section aria-label="Liste des formations">
          {/* Message d'erreur global */}
          {error && (
            <div style={{ marginBottom: 'var(--space-5)' }}>
              <Alert type="error" onClose={() => setError(null)}>{error}</Alert>
            </div>
          )}

          {/* Skeletons de chargement */}
          {loading && (
            <div
              className="formations-grid"
              style={{
                gap: 'var(--space-5)',
              }}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Aucune formation */}
          {!loading && !error && formations.length === 0 && (
            <EmptyState
              icon="🔍"
              title="Aucune formation trouvée"
              description="Essayez d'élargir vos critères de recherche ou revenez plus tard."
            />
          )}

          {/* Grille de cards */}
          {!loading && formations.length > 0 && (
            <div
              className="formations-grid"
              style={{
                gap: 'var(--space-5)',
              }}
            >
              {formations.map((f) => (
                <FormationCard
                  key={f.id}
                  formation={f}
                  inscrit={inscritIds.has(f.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Styles responsive intégrés */}
      <style>{`
        @media (max-width: 768px) {
          .catalogue-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
