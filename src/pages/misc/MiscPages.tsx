// src/pages/NotFoundPage.tsx & ProgressionPage.tsx


import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inscriptionService, formationService, progressionService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, ProgressBar, Spinner } from '../../components/common';
import type { Formation, Inscription, ModuleProgression, Module } from '../../types';
import { formatDuree, calcProgression } from '../../utils';


// 404 - Page introuvable

export function NotFoundPage() {
  return (
    <div
      className="container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        textAlign: 'center',
        gap: 'var(--space-4)',
      }}
    >
      <div style={{ fontSize: '5rem' }} aria-hidden="true">🔍</div>
      <h1
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'var(--fs-4xl)',
          fontWeight: 700,
          color: 'var(--color-primary)',
        }}
      >
        404
      </h1>
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)' }}>
        Page introuvable
      </h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: '40ch' }}>
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.75rem 1.5rem',
          background: 'var(--color-primary)',
          color: '#fff',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-heading)',
          fontWeight: 600,
          textDecoration: 'none',
          marginTop: 'var(--space-2)',
        }}
      >
        ← Retour à l'accueil
      </Link>
    </div>
  );
}


// Page Progression globale de l'apprenant

interface FormationAvecModules {
  formation: Formation;
  inscription: Inscription;
  modules: Module[];
  progressions: ModuleProgression[];
}

export function ProgressionPage() {
  const [data, setData] = useState<FormationAvecModules[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const inscRes = await inscriptionService.getMesInscriptions();
        const inscriptions = inscRes.data;

        // Charger formation + modules + progression pour chaque inscription
        const results = await Promise.allSettled(
          inscriptions.map(async (insc) => {
            const [fRes, mRes, pRes] = await Promise.all([
              formationService.getById(insc.formationId),
              formationService.getModules(insc.formationId),
              progressionService.getProgression(insc.formationId),
            ]);
            return {
              formation: fRes.data,
              inscription: insc,
              modules: mRes.data,
              progressions: pRes.data,
            };
          })
        );

        const ok = results
          .filter((r): r is PromiseFulfilledResult<FormationAvecModules> => r.status === 'fulfilled')
          .map((r) => r.value);
        setData(ok);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  return (
    <div className="container">
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700, marginBottom: 'var(--space-8)' }}>
         Ma progression
      </h1>

      {error && <Alert type="error">{error}</Alert>}

      {data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-muted)' }}>
          <p style={{ fontSize: 'var(--fs-xl)' }}></p>
          <p>Inscrivez-vous à des formations pour suivre votre progression.</p>
          <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 600, marginTop: 'var(--space-3)', display: 'inline-block' }}>
            Voir le catalogue
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {data.map(({ formation, inscription, modules, progressions }) => {
            const completedIds = new Set(progressions.map((p) => p.moduleId));
            const pct = calcProgression(completedIds.size, modules.length);
            const duree = formatDuree(formation.dureeMinutes);
            const isTermine = inscription.statut === 'Terminé';

            return (
              <div
                key={formation.id}
                style={{
                  background: 'var(--color-bg-card)',
                  border: `1px solid ${isTermine ? 'var(--color-success-border)' : 'var(--color-border)'}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-6)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {/* En-tête de la formation */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                  <div>
                    <Link
                      to={`/formations/${formation.id}`}
                      style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }}
                    >
                      {formation.titre}
                    </Link>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-1)', color: 'var(--color-text-muted)', fontSize: 'var(--fs-sm)' }}>
                      {formation.dureeMinutes && <span> {duree.long}</span>}
                      <span> {modules.length} module{modules.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '0.3rem 0.8rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: 'var(--fs-xs)',
                      fontWeight: 700,
                      background: isTermine ? 'var(--color-success-bg)' : 'var(--color-primary-light)',
                      color: isTermine ? 'var(--color-success)' : 'var(--color-primary)',
                    }}
                  >
                    {isTermine ? '✓ Terminé' : `${pct}% complété`}
                  </span>
                </div>

                {/* Barre de progression */}
                <ProgressBar
                  value={pct}
                  label={`${completedIds.size} / ${modules.length} module${modules.length > 1 ? 's' : ''} terminé${completedIds.size > 1 ? 's' : ''}`}
                  color={isTermine ? 'var(--color-success)' : 'var(--color-primary)'}
                />

                {/* Modules */}
                {modules.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                    {modules.map((m) => {
                      const done = completedIds.has(m.id);
                      return (
                        <div
                          key={m.id}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            padding: 'var(--space-2) var(--space-3)',
                            background: done ? 'var(--color-success-bg)' : 'var(--color-bg-subtle)',
                            border: `1px solid ${done ? 'var(--color-success-border)' : 'var(--color-border)'}`,
                            borderRadius: 'var(--radius-md)',
                            fontSize: 'var(--fs-xs)',
                          }}
                        >
                          <span style={{ color: done ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                            {done ? '✓' : '○'}
                          </span>
                          <span style={{ color: done ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: done ? 600 : 400 }}>
                            {m.titre}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
