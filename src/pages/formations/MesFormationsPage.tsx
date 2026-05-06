// src/pages/formations/MesFormationsPage.tsx & MesInscriptionsPage.tsx
// Espace personnel : formations créées (Formatrice & Formateur) &
// formations rejointes (Apprenant.e/tous).


import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formationService, inscriptionService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, Badge, Button, ConfirmModal, EmptyState, Spinner } from '../../components/common';
import type { Formation, Inscription } from '../../types';
import { formatDate, formatDuree, getFormationImage } from '../../utils';


// Mes formations — espace Formatrice & Formateur

export function MesFormationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Charger toutes les formations et filtrer par créatrice & créateur
  useEffect(() => {
    setLoading(true);
    formationService.getAll()
      .then((r) => {
        // Filtre côté client : formations dont l'utilisateur est le créateur
        const miennes = r.data.filter((f) => f.createurId === user?.utilisateurId);
        setFormations(miennes);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await formationService.delete(deleteId);
      setFormations((prev) => prev.filter((f) => f.id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
            Mes formations
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
            {formations.length} formation{formations.length !== 1 ? 's' : ''} créée{formations.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/formations/creer')}>
          Nouvelle formation
        </Button>
      </div>

      {error && <div style={{ marginBottom: 'var(--space-5)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}

      {formations.length === 0 ? (
        <EmptyState
          icon=""
          title="Aucune formation créée"
          description="Commencez dès maintenant à partager vos connaissances."
          action={<Button variant="primary" onClick={() => navigate('/formations/creer')}>Créer ma première formation</Button>}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {formations.map((f) => {
            const duree = formatDuree(f.dureeMinutes);
            return (
              <div
                key={f.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr auto',
                  gap: 'var(--space-4)',
                  alignItems: 'center',
                  background: 'var(--color-bg-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-4)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {/* Miniature */}
                <img
                  src={getFormationImage(f.imageUrl, f.id)}
                  alt=""
                  aria-hidden="true"
                  style={{ width: '120px', height: '75px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                />

                {/* Infos */}
                <div>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-lg)', fontWeight: 600 }}>{f.titre}</h2>
                  <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-1)', flexWrap: 'wrap' }}>
                    {f.niveau && <Badge>{f.niveau}</Badge>}
                    {f.langue && <Badge>{f.langue}</Badge>}
                    {!f.estPublique && <Badge bg="#263238" color="#B0BEC5">🔒 Privée</Badge>}
                    {f.dureeMinutes && (
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
                        ⏱ {duree.long}
                      </span>
                    )}
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
                      Créée le {formatDate(f.dateCreation)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', alignItems: 'flex-end' }}>
                  <Link
                    to={`/formations/${f.id}`}
                    style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
                  >
                    Voir
                  </Link>
                  <Link
                    to={`/formations/${f.id}/modifier`}
                    style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', textDecoration: 'none' }}
                  >
                    Modifier
                  </Link>
                  <button
                    onClick={() => setDeleteId(f.id)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 'var(--fs-sm)', color: 'var(--color-error)',
                    }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal confirmation suppression */}
      <ConfirmModal
        isOpen={deleteId !== null}
        title="Supprimer la formation"
        message="Cette action est irréversible. Tous les modules et inscriptions associés seront supprimés."
        confirmLabel={deleting ? 'Suppression…' : 'Supprimer'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </div>
  );
}


// Mes inscriptions — espace Apprenant.e (et autres)

export function MesInscriptionsPage() {
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [formations, setFormations] = useState<Map<number, Formation>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const inscRes = await inscriptionService.getMesInscriptions();
        setInscriptions(inscRes.data);

        // Charger les détails de chaque formation inscrite
        const formMap = new Map<number, Formation>();
        await Promise.allSettled(
          inscRes.data.map((insc) =>
            formationService.getById(insc.formationId).then((r) => {
              formMap.set(r.data.id, r.data);
            })
          )
        );
        setFormations(formMap);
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
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
          Mes inscriptions
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          {inscriptions.length} formation{inscriptions.length !== 1 ? 's' : ''} suivie{inscriptions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {error && <div style={{ marginBottom: 'var(--space-5)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}

      {inscriptions.length === 0 ? (
        <EmptyState
          icon=""
          title="Aucune inscription"
          description="Parcourez le catalogue et rejoignez votre première formation."
          action={<Link to="/" style={{ display: 'inline-flex', alignItems: 'center', padding: '0.625rem 1.25rem', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: 600, textDecoration: 'none' }}>Voir le catalogue</Link>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-5)' }}>
          {inscriptions.map((insc) => {
            const f = formations.get(insc.formationId);
            const duree = formatDuree(f?.dureeMinutes);
            const statusColor = insc.statut === 'Terminé' ? 'var(--color-success)' : 'var(--color-primary)';
            const statusBg = insc.statut === 'Terminé' ? 'var(--color-success-bg)' : 'var(--color-primary-light)';

            return (
              <Link
                key={insc.id}
                to={`/formations/${insc.formationId}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div
                  style={{
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'box-shadow var(--transition-base)',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-sm)'; }}
                >
                  {f && (
                    <img
                      src={getFormationImage(f.imageUrl, f.id)}
                      alt=""
                      aria-hidden="true"
                      style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ padding: 'var(--space-4)' }}>
                    <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-base)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                      {f?.titre ?? `Formation #${insc.formationId}`}
                    </h2>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {/* Statut */}
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.2rem 0.75rem',
                          background: statusBg,
                          color: statusColor,
                          borderRadius: 'var(--radius-full)',
                          fontSize: 'var(--fs-xs)',
                          fontWeight: 700,
                        }}
                      >
                        {insc.statut === 'Terminé' ? '✓ Terminé' : '▶ En cours'}
                      </span>

                      {/* Durée */}
                      {f?.dureeMinutes && (
                        <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
                          ⏱ {duree.long}
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                      Inscrit le {formatDate(insc.dateInscription)}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
