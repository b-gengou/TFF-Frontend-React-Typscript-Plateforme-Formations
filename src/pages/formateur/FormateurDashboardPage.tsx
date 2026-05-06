// ============================================================
// src/pages/formateur/FormateurDashboardPage.tsx
//
// Tableau de bord du formateur :
// - Résumé de ses formations
// - Accès rapide à la gestion des modules et QCM
// ============================================================

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formationService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, Badge, Button, EmptyState, Spinner } from '../../components/common';
import type { Formation } from '../../types';
import { formatDate, formatDuree, getFormationImage } from '../../utils';

export function FormateurDashboardPage() {
  const { user } = useAuth();
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    formationService.getAll()
      .then((r) => {
        // Filtrer les formations créées par ce formateur
        const miennes = r.data.filter((f) => f.createurId === user?.utilisateurId);
        setFormations(miennes);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  const publiques = formations.filter((f) => f.estPublique).length;
  const privees = formations.length - publiques;
  const dureeTotal = formations.reduce((acc, f) => acc + (f.dureeMinutes ?? 0), 0);
  const dureeFormatee = formatDuree(dureeTotal);

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
        <Spinner size={48} />
      </div>
    );
  }

  return (
    <div className="container">
      {/* En-tête */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
          Espace Formateur
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          Bienvenue {user?.prenom} — gérez vos formations et contenus pédagogiques
        </p>
      </div>

      {error && (
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <Alert type="error" onClose={() => setError(null)}>{error}</Alert>
        </div>
      )}

      {/* Stats synthétiques */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        {[
          { icon: '📋', label: 'Formations créées', value: formations.length, color: '#0D47A1', bg: '#E3F2FD' },
          { icon: '🌐', label: 'Publiques', value: publiques, color: '#1B5E20', bg: '#F1F8E9' },
          { icon: '🔒', label: 'Privées', value: privees, color: '#4527A0', bg: '#EDE7F6' },
          { icon: '⏱', label: 'Durée totale', value: dureeFormatee.court, color: '#E65100', bg: '#FFF3E0' },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.bg,
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-5)',
              border: `1px solid ${s.color}20`,
            }}
          >
            <span style={{ fontSize: '1.75rem' }} aria-hidden="true">{s.icon}</span>
            <div style={{ fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-heading)', fontWeight: 700, color: s.color, marginTop: 'var(--space-2)' }}>
              {s.value}
            </div>
            <div style={{ fontSize: 'var(--fs-xs)', color: s.color, fontWeight: 600, opacity: 0.8 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Bouton créer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', fontWeight: 600 }}>
          Mes formations
        </h2>
        <Link to="/formations/creer">
          <Button variant="primary"> Créer une formation</Button>
        </Link>
      </div>

      {/* Liste formations */}
      {formations.length === 0 ? (
        <EmptyState
          icon=""
          title="Aucune formation créée"
          description="Commencez à partager vos connaissances en créant votre première formation."
          action={
            <Link to="/formations/creer">
              <Button variant="primary">Créer ma première formation</Button>
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {formations.map((f) => {
            const duree = formatDuree(f.dureeMinutes);
            return (
              <div
                key={f.id}
                style={{
                  background: 'var(--color-bg-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-4)',
                  display: 'grid',
                  gridTemplateColumns: 'clamp(60px, 15vw, 100px) 1fr auto',
                  gap: 'var(--space-4)',
                  alignItems: 'center',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {/* Miniature */}
                <img
                  src={getFormationImage(f.imageUrl, f.id)}
                  alt=""
                  aria-hidden="true"
                  style={{ width: '100px', height: '65px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                />

                {/* Infos */}
                <div>
                  <Link
                    to={`/formations/${f.id}`}
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'var(--fs-base)',
                      fontWeight: 600,
                      color: 'var(--color-text)',
                      textDecoration: 'none',
                    }}
                  >
                    {f.titre}
                  </Link>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
                    {f.niveau && <Badge>{f.niveau}</Badge>}
                    {f.langue && <Badge>{f.langue}</Badge>}
                    {!f.estPublique && <Badge bg="#263238" color="#B0BEC5">🔒 Privée</Badge>}
                    {f.dureeMinutes && (
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}>
                        ⏱ {duree.long}
                      </span>
                    )}
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
                      Créée le {formatDate(f.dateCreation)}
                    </span>
                  </div>
                </div>

                {/* Actions rapides */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', alignItems: 'flex-end' }}>
                  <Link to={`/formations/${f.id}/modifier`} style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
                     Modifier
                  </Link>
                  <Link to={`/formations/${f.id}/modules`} style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                     Modules
                  </Link>
                  <Link to={`/formations/${f.id}/prerequis`} style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                     Prérequis
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
