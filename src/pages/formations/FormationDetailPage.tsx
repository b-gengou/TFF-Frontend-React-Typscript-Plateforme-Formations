// FormationDetailPage.tsx = page détail d'une formation
// Logique :
// 1 - Catalogue + détails : visibles par toutes et tous(connecté.e.s ou non)
// 2 - Modules listés : visibles par toutes et touspour les formations publiques
// 3 - Bouton "S'inscrire" : visible par toutes et tous --> redirige vers /connexion
//     si non connecté.e, sinon inscrit.e directement
// 4 - Progression / QCM : uniquement si inscrit.e et connecté.e
// 5 - Gestion (modifier, modules, prérequis) : Formateur/Admin seulement


import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  formationService,
  inscriptionService,
  progressionService,
  prerequisService,
} from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  ProgressBar,
  Spinner,
} from '../../components/common';
import type { Formation, Module, Inscription, ModuleProgression, FormationPrerequis } from '../../types';
import { formatDate, formatDuree, getFormationImage, getNiveauStyle, calcProgression } from '../../utils';
import { ROLE_ADMIN, ROLE_FORMATEUR } from '../../types';

export function FormationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user, isApprenant, hasRole } = useAuth();

  const formationId = parseInt(id ?? '0', 10);

  // Données
  const [formation, setFormation] = useState<Formation | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [inscription, setInscription] = useState<Inscription | null>(null);
  const [progressions, setProgressions] = useState<ModuleProgression[]>([]);
  const [prerequis, setPrerequis] = useState<FormationPrerequis[]>([]);
  const [prerequisFormations, setPrerequisFormations] = useState<Map<number, string>>(new Map());

  // États UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inscriptionError, setInscriptionError] = useState<string | null>(null);
  const [inscriptionSuccess, setInscriptionSuccess] = useState<string | null>(null);
  const [inscripting, setInscripting] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Chargement initial : accessible à toutes et tous sans connexion
  useEffect(() => {
    if (!formationId) return;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Formation + modules + prérequis : accessibles sans JWT
        const [formRes, modRes, prereqRes] = await Promise.all([
          formationService.getById(formationId),
          formationService.getModules(formationId),
          prerequisService.getPrerequis(formationId),
        ]);
        setFormation(formRes.data);
        setModules(modRes.data);
        setPrerequis(prereqRes.data);

        // Charger les titres des formations prérequises pour affichage
        if (prereqRes.data.length > 0) {
          const titlesMap = new Map<number, string>();
          await Promise.allSettled(
            prereqRes.data.map((p) =>
              formationService.getById(p.formationRequiseId).then((r) => {
                titlesMap.set(p.formationRequiseId, r.data.titre);
              })
            )
          );
          setPrerequisFormations(titlesMap);
        }

        // Données personnalisées uniquement si connecté.e
        if (isAuthenticated) {
          const [inscRes, progRes] = await Promise.allSettled([
            inscriptionService.getMesInscriptions(),
            progressionService.getProgression(formationId),
          ]);

          if (inscRes.status === 'fulfilled') {
            const found = inscRes.value.data.find((i) => i.formationId === formationId);
            setInscription(found ?? null);
          }
          if (progRes.status === 'fulfilled') {
            setProgressions(progRes.value.data);
          }
        }
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [formationId, isAuthenticated]);

  // S'inscrire à la formation
  // Si non connecté.e --> rediriger vers /connexion
  // Si connecté.e --> inscrire directement
  const handleInscrire = useCallback(async () => {
    if (!isAuthenticated) {
      // Mémorisation de la page pour y revenir après connexion
      navigate(`/connexion?retour=/formations/${formationId}`);
      return;
    }

    setInscripting(true);
    setInscriptionError(null);
    setInscriptionSuccess(null);

    try {
      await inscriptionService.inscrire({ formationId });
      setInscriptionSuccess('Inscription réussie ! ');
      // Recharger l'inscription
      const res = await inscriptionService.getMesInscriptions();
      const found = res.data.find((i) => i.formationId === formationId);
      setInscription(found ?? null);
    } catch (err) {
      // Backend renvoie un message explicite sur les prérequis non satisfaits
      setInscriptionError(extractErrorMessage(err));
    } finally {
      setInscripting(false);
    }
  }, [formationId, isAuthenticated, navigate]);

  // Compléter un module (inscrit.e uniquement)
  const handleCompleteModule = useCallback(async (moduleId: number) => {
    try {
      await progressionService.completeModule(moduleId);
      const res = await progressionService.getProgression(formationId);
      setProgressions(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, [formationId]);

  //  États de chargement
  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
        <Spinner size={48} />
      </div>
    );
  }

  if (error && !formation) {
    return (
      <div className="container" style={{ maxWidth: '600px', paddingTop: 'var(--space-8)' }}>
        <Alert type="error">{error}</Alert>
        <div style={{ marginTop: 'var(--space-4)' }}>
          <Button variant="ghost" onClick={() => navigate('/')}>← Retour au catalogue</Button>
        </div>
      </div>
    );
  }

  if (!formation) {
    return <EmptyState icon="🔍" title="Formation introuvable" description="Cette formation n'existe pas ou n'est pas accessible." />;
  }

  const duree = formatDuree(formation.dureeMinutes);
  const niveauStyle = getNiveauStyle(formation.niveau);
  const completedIds = new Set(progressions.map((p) => p.moduleId));
  const progression = calcProgression(completedIds.size, modules.length);
  const canManage = hasRole(ROLE_ADMIN) || (hasRole(ROLE_FORMATEUR) && formation.createurId === user?.utilisateurId);

  // Le bouton d'inscription est visible par toutes et tous  sauf :
  // - Si déjà inscrit.e
  // - Si formateur/admin (Elles et ils ne s'inscrivent pas)
  const dejainscrit = !!inscription;
  const estGestionnaire = hasRole(ROLE_FORMATEUR) || hasRole(ROLE_ADMIN);
  const afficherBoutonInscription = !dejainscrit && !estGestionnaire;

  return (
    <div className="container">
      {/* Retour au catalogue */}
      <Link
        to="/"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
          color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 600,
          marginBottom: 'var(--space-5)', textDecoration: 'none',
        }}
      >
        ← Retour au catalogue
      </Link>

      <div className="detail-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 'var(--space-8)', alignItems: 'start' }}>

        {/* Colonne principale  */}
        <div>
          {/* Image hero */}
          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 'var(--space-6)', height: '320px' }}>
            <img
              src={imgError ? `https://picsum.photos/seed/f${formation.id}/1200/600` : getFormationImage(formation.imageUrl, formation.id)}
              alt={`Image : ${formation.titre}`}
              onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            {formation.niveau && <Badge bg={niveauStyle.bg} color={niveauStyle.color}>{niveauStyle.label}</Badge>}
            {formation.langue && <Badge>{formation.langue}</Badge>}
            {formation.mediaType && <Badge bg="#F3E5F5" color="#6A1B9A">{formation.mediaType}</Badge>}
            {formation.modeDiffusion && <Badge bg="#E8F5E9" color="#1B5E20">{formation.modeDiffusion}</Badge>}
            {!formation.estPublique && <Badge bg="#263238" color="#B0BEC5">🔒 Formation privée</Badge>}
          </div>

          {/* Titre */}
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
            {formation.titre}
          </h1>

          {/* Description */}
          {formation.description && (
            <p style={{ fontSize: 'var(--fs-lg)', color: 'var(--color-text-muted)', lineHeight: 1.7, marginBottom: 'var(--space-6)' }}>
              {formation.description}
            </p>
          )}

          {/* Prérequis textuels */}
          {formation.prerequis && (
            <div
              style={{
                background: 'var(--color-primary-light)',
                border: '1px solid var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                marginBottom: 'var(--space-4)',
              }}
            >
              <strong style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                📋 Prérequis :
              </strong>
              <p style={{ marginTop: 'var(--space-2)', color: 'var(--color-primary-dark)' }}>{formation.prerequis}</p>
            </div>
          )}

          {/* Prérequis formations structurés — toujours visibles */}
          {prerequis.length > 0 && (
            <div
              style={{
                background: 'var(--color-warning-bg)',
                border: '1px solid var(--color-warning)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                marginBottom: 'var(--space-6)',
              }}
            >
              <strong style={{ color: 'var(--color-warning)', fontFamily: 'var(--font-heading)' }}>
                ⚠ Formations à terminer avant de s'inscrire :
              </strong>
              <ul style={{ listStyle: 'none', marginTop: 'var(--space-2)', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                {prerequis.map((p) => (
                  <li key={p.formationRequiseId} style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text)' }}>
                    →{' '}
                    <Link
                      to={`/formations/${p.formationRequiseId}`}
                      style={{ color: 'var(--color-primary)', fontWeight: 600 }}
                    >
                      {prerequisFormations.get(p.formationRequiseId) ?? `Formation #${p.formationRequiseId}`}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/*  Modules — toujours visibles  */}
          <section aria-label="Modules de la formation">
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
              Contenu de la formation
            </h2>

            {/* Barre de progression si inscrit.e et connecté.e */}
            {inscription && modules.length > 0 && (
              <div style={{ marginBottom: 'var(--space-5)' }}>
                <ProgressBar
                  value={progression}
                  label={`Progression : ${completedIds.size} / ${modules.length} module${modules.length > 1 ? 's' : ''} terminé${completedIds.size > 1 ? 's' : ''}`}
                />
              </div>
            )}

            {modules.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)' }}>Aucun module ajouté pour l'instant.</p>
            ) : (
              <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {modules.map((mod, index) => {
                  const completed = completedIds.has(mod.id);
                  const modDuree = formatDuree(mod.dureeMinutes);
                  return (
                    <li
                      key={mod.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-4)',
                        padding: 'var(--space-4)',
                        background: completed ? 'var(--color-success-bg)' : 'var(--color-bg-subtle)',
                        border: `1px solid ${completed ? 'var(--color-success-border)' : 'var(--color-border)'}`,
                        borderRadius: 'var(--radius-md)',
                      }}
                    >
                      {/* Numéro / check */}
                      <div
                        style={{
                          width: '2rem', height: '2rem',
                          borderRadius: '50%',
                          background: completed ? 'var(--color-success)' : 'var(--color-border)',
                          color: completed ? '#fff' : 'var(--color-text-muted)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 'var(--fs-sm)', flexShrink: 0,
                        }}
                        aria-hidden="true"
                      >
                        {completed ? '✓' : index + 1}
                      </div>

                      {/* Contenu */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontFamily: 'var(--font-heading)' }}>{mod.titre}</div>
                        {mod.description && (
                          <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                            {mod.description}
                          </div>
                        )}
                        {/* Supports de cours */}
                        {(mod.videoUrl || mod.pdfUrl || mod.lienWeb) && (
                          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)', flexWrap: 'wrap' }}>
                            {mod.videoUrl && (
                              <a
                                href={mod.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: 'var(--fs-xs)', padding: '0.2rem 0.6rem', background: '#EDE7F6', color: '#4527A0', borderRadius: 'var(--radius-sm)', fontWeight: 600, textDecoration: 'none' }}
                              >
                                ▶ Vidéo
                              </a>
                            )}
                            {mod.pdfUrl && (
                              <a
                                href={mod.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: 'var(--fs-xs)', padding: '0.2rem 0.6rem', background: '#FFF3E0', color: '#E65100', borderRadius: 'var(--radius-sm)', fontWeight: 600, textDecoration: 'none' }}
                              >
                                PDF
                              </a>
                            )}
                            {mod.lienWeb && (
                              <a
                                href={mod.lienWeb}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: 'var(--fs-xs)', padding: '0.2rem 0.6rem', background: '#E3F2FD', color: '#1565C0', borderRadius: 'var(--radius-sm)', fontWeight: 600, textDecoration: 'none' }}
                              >
                                Lien web
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Durée */}
                      {mod.dureeMinutes && (
                        <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                          ⏱ {modDuree.court} <span style={{ opacity: 0.6 }}>({mod.dureeMinutes} min)</span>
                        </span>
                      )}

                      {/* Bouton compléter (apprenant inscrit) */}
                      {inscription && isApprenant && !completed && (
                        <Button variant="outline" size="sm" onClick={() => handleCompleteModule(mod.id)}>
                          Marquer terminé
                        </Button>
                      )}

                      {/* Lien QCM (inscrit) */}
                      {inscription && (
                        <Link
                          to={`/modules/${mod.id}/qcm`}
                          style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
                        >
                          QCM →
                        </Link>
                      )}

                      {/* Lien gestion QCM (formateur/admin) */}
                      {canManage && (
                        <Link
                          to={`/modules/${mod.id}/qcm/gestion`}
                          style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
                        >
                           QCM
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        {/*  Colonne latérale — inscription  */}
        <aside style={{ position: 'sticky', top: 'calc(var(--header-height) + 1rem)' }}>
          <div
            style={{
              background: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-6)',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
            }}
          >
            {/* Durée totale */}
            {formation.dureeMinutes && (
              <div style={{ textAlign: 'center', padding: 'var(--space-4) 0', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: 'var(--fs-3xl)', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {duree.court}
                </div>
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                  {formation.dureeMinutes} min — {duree.court}
                </div>
              </div>
            )}

            {/* Métadonnées */}
            <dl style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {[
                { label: '🪜 Modules', value: `${modules.length} module${modules.length !== 1 ? 's' : ''}` },
                { label: '📅 Créée le', value: formatDate(formation.dateCreation) },
                ...(formation.niveau ? [{ label: '🏋️‍♀️ Niveau', value: formation.niveau }] : []),
                ...(formation.langue ? [{ label: '🌐 Langue', value: formation.langue }] : []),
                ...(formation.mediaType ? [{ label: '🎬 Média', value: formation.mediaType }] : []),
                ...(formation.modeDiffusion ? [{ label: '📡 Mode', value: formation.modeDiffusion }] : []),
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)' }}>
                  <dt style={{ color: 'var(--color-text-muted)' }}>{label}</dt>
                  <dd style={{ fontWeight: 600 }}>{value}</dd>
                </div>
              ))}
            </dl>

            {/* Messages inscription */}
            {inscriptionError && <Alert type="error" onClose={() => setInscriptionError(null)}>{inscriptionError}</Alert>}
            {inscriptionSuccess && <Alert type="success">{inscriptionSuccess}</Alert>}

            {/* ---- Zone d'action selon état ---- */}

            {/* Déjà inscrit */}
            {dejainscrit && (
              <div>
                <div style={{
                  textAlign: 'center', padding: 'var(--space-3)',
                  background: 'var(--color-success-bg)', border: '1px solid var(--color-success-border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--color-success)',
                  fontWeight: 600, fontSize: 'var(--fs-sm)',
                }}>
                  ✓ Inscrit — Statut : {inscription!.statut}
                </div>
                {modules.length > 0 && <ProgressBar value={progression} label="Progression" />}
              </div>
            )}

            {/* Bouton inscription — visible par toutes et tous les non-inscrit.e.s non-gestionnaires */}
            {afficherBoutonInscription && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <Button
                  variant="primary"
                  size="lg"
                  loading={inscripting}
                  onClick={handleInscrire}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {isAuthenticated ? "S'inscrire à cette formation" : "S'inscrire à cette formation"}
                </Button>

                {/* Message informatif pour les personnes non connecté.es */}
                {!isAuthenticated && (
                  <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                    Un compte est nécessaire pour s'inscrire.{' '}
                    <Link to="/inscription" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                      Créer un compte gratuit
                    </Link>
                  </p>
                )}
              </div>
            )}

            {/* Actions Formateur / Admin */}
            {canManage && (
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Gestion
                </p>
                <Link to={`/formations/${formation.id}/modifier`} style={{ display: 'block', textAlign: 'center', padding: '0.6rem', border: '1.5px solid var(--color-primary)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 'var(--fs-sm)', textDecoration: 'none' }}>
                  Modifier la formation
                </Link>
                <Link to={`/formations/${formation.id}/modules`} style={{ display: 'block', textAlign: 'center', padding: '0.6rem', border: '1.5px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 'var(--fs-sm)', textDecoration: 'none' }}>
                  Gérer les modules
                </Link>
                <Link to={`/formations/${formation.id}/prerequis`} style={{ display: 'block', textAlign: 'center', padding: '0.6rem', border: '1.5px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 'var(--fs-sm)', textDecoration: 'none' }}>
                   Gérer les prérequis
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
