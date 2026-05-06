GestionModulesPage & GestionPrerequisPage
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formationService, prerequisService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Button, ConfirmModal, Field, inputStyle, Spinner } from '../../components/common';
import type { Formation, FormationPrerequis, Module, ModuleCreatePayload } from '../../types';
import { formatDuree } from '../../utils';

//  Utilitaire : détecte le type de vidéo depuis l'URL 
function detectVideoType(url: string): 'youtube' | 'vimeo' | 'local' | null {
  if (!url.trim()) return null;
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('vimeo.com')) return 'vimeo';
  return 'local';
}

//  Gestion des modules 

export function GestionModulesPage() {
  const { id } = useParams<{ id: string }>();
  const formationId = parseInt(id ?? '0', 10);

  const [formation, setFormation] = useState<Formation | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editModule, setEditModule] = useState<Module | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ModuleCreatePayload>({
    titre: '', description: '', ordre: 1, dureeMinutes: undefined,
    videoUrl: '', pdfUrl: '', lienWeb: '', videoType: null,
  });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      formationService.getById(formationId),
      formationService.getModules(formationId),
    ])
      .then(([fRes, mRes]) => { setFormation(fRes.data); setModules(mRes.data); })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [formationId]);

  const openCreate = () => {
    setEditModule(null);
    setForm({ titre: '', description: '', ordre: modules.length + 1, dureeMinutes: undefined, videoUrl: '', pdfUrl: '', lienWeb: '', videoType: null });
    setShowForm(true);
  };

  const openEdit = (m: Module) => {
    setEditModule(m);
    setForm({
      titre: m.titre,
      description: m.description ?? '',
      ordre: m.ordre,
      dureeMinutes: m.dureeMinutes ?? undefined,
      videoUrl: m.videoUrl ?? '',
      pdfUrl: m.pdfUrl ?? '',
      lienWeb: m.lienWeb ?? '',
      videoType: m.videoType ?? null,
    });
    setShowForm(true);
  };

  // Mise à jour du champ VideoUrl avec détection automatique du type
  const handleVideoUrlChange = (url: string) => {
    const type = detectVideoType(url);
    setForm(f => ({ ...f, videoUrl: url, videoType: type }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titre.trim()) { setError('Le titre est obligatoire.'); return; }
    setSaving(true);
    setError(null);
    try {
      const payload: ModuleCreatePayload = {
        ...form,
        videoUrl:  form.videoUrl?.trim()  || null,
        pdfUrl:    form.pdfUrl?.trim()    || null,
        lienWeb:   form.lienWeb?.trim()   || null,
        videoType: form.videoUrl?.trim()  ? detectVideoType(form.videoUrl) : null,
      };

      if (editModule) {
        await formationService.updateModule(editModule.id, payload);
      } else {
        await formationService.createModule(formationId, payload);
      }
      const res = await formationService.getModules(formationId);
      setModules(res.data);
      setShowForm(false);
      setSuccess(editModule ? 'Module mis à jour.' : 'Module ajouté.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await formationService.deleteModule(deleteId);
      setModules((prev) => prev.filter((m) => m.id !== deleteId));
      setDeleteId(null);
      setSuccess('Module supprimé.');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return (
    <div className="container" style={{ textAlign: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Link
        to={`/formations/${formationId}`}
        style={{ color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginBottom: 'var(--space-5)' }}
      >
        ← {formation?.titre ?? 'Retour'}
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 700 }}>
          Modules de la formation
        </h1>
        <Button variant="primary" onClick={openCreate}>Ajouter un module</Button>
      </div>

      {error && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}
      {success && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="success" onClose={() => setSuccess(null)}>{success}</Alert></div>}

      {/* ── Formulaire module ── */}
      {showForm && (
        <div style={{ background: 'var(--color-bg-subtle)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', marginBottom: 'var(--space-5)' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            {editModule ? 'Modifier le module' : 'Nouveau module'}
          </h2>
          <form onSubmit={handleSave} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

            {/* Titre + Ordre */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--space-4)' }}>
              <Field label="Titre du module" htmlFor="mod-titre" required>
                <input id="mod-titre" type="text" value={form.titre}
                  onChange={(e) => setForm(f => ({ ...f, titre: e.target.value }))}
                  placeholder="Ex : Introduction à React" style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
              </Field>
              <Field label="Ordre" htmlFor="mod-ordre">
                <input id="mod-ordre" type="number" min="1" value={form.ordre}
                  onChange={(e) => setForm(f => ({ ...f, ordre: parseInt(e.target.value) || 1 }))}
                  style={{ ...inputStyle, width: '80px' }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
              </Field>
            </div>

            {/* Description */}
            <Field label="Description" htmlFor="mod-desc">
              <textarea id="mod-desc" value={form.description ?? ''}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                rows={2} style={{ ...inputStyle, resize: 'vertical' }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>

            {/* Durée */}
            <Field label="Durée (minutes)" htmlFor="mod-duree" hint="Ex : 45 → affiché « 45 min »">
              <input id="mod-duree" type="number" min="1" value={form.dureeMinutes ?? ''}
                onChange={(e) => setForm(f => ({ ...f, dureeMinutes: e.target.value ? parseInt(e.target.value) : undefined }))}
                style={{ ...inputStyle, maxWidth: '200px' }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>

            {/* Séparateur supports */}
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
              <p style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
                Supports de cours (optionnels)
              </p>

              {/* URL Vidéo */}
              <Field
                label="URL de la vidéo"
                htmlFor="mod-video"
                hint={
                  form.videoUrl?.trim()
                    ? `Type détecté : ${detectVideoType(form.videoUrl) ?? '—'}`
                    : "YouTube, Vimeo ou URL directe d'un fichier vidéo"
                }
              >
                <input
                  id="mod-video"
                  type="url"
                  value={form.videoUrl ?? ''}
                  onChange={(e) => handleVideoUrlChange(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... ou https://vimeo.com/..."
                  style={{
                    ...inputStyle,
                    borderColor: form.videoUrl?.trim() ? 'var(--color-success-border)' : 'var(--color-border)',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                  onBlur={(e) => {
                    e.target.style.borderColor = form.videoUrl?.trim()
                      ? 'var(--color-success-border)'
                      : 'var(--color-border)';
                  }}
                />
              </Field>

              {/* URL PDF */}
              <Field
                label="URL du PDF"
                htmlFor="mod-pdf"
                hint="Lien vers un PDF en ligne (Google Drive, dropbox, serveur...)"
              >
                <input
                  id="mod-pdf"
                  type="url"
                  value={form.pdfUrl ?? ''}
                  onChange={(e) => setForm(f => ({ ...f, pdfUrl: e.target.value }))}
                  placeholder="https://exemple.com/support-cours.pdf"
                  style={{
                    ...inputStyle,
                    borderColor: form.pdfUrl?.trim() ? 'var(--color-success-border)' : 'var(--color-border)',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                  onBlur={(e) => {
                    e.target.style.borderColor = form.pdfUrl?.trim()
                      ? 'var(--color-success-border)'
                      : 'var(--color-border)';
                  }}
                />
              </Field>

              {/* Lien Web */}
              <Field
                label="Lien web externe"
                htmlFor="mod-lien"
                hint="Article, documentation, ressource complémentaire..."
              >
                <input
                  id="mod-lien"
                  type="url"
                  value={form.lienWeb ?? ''}
                  onChange={(e) => setForm(f => ({ ...f, lienWeb: e.target.value }))}
                  placeholder="https://developer.mozilla.org/fr/..."
                  style={{
                    ...inputStyle,
                    borderColor: form.lienWeb?.trim() ? 'var(--color-success-border)' : 'var(--color-border)',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                  onBlur={(e) => {
                    e.target.style.borderColor = form.lienWeb?.trim()
                      ? 'var(--color-success-border)'
                      : 'var(--color-border)';
                  }}
                />
              </Field>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Button type="submit" variant="primary" loading={saving}>
                {editModule ? 'Enregistrer' : 'Ajouter'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Annuler
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des modules*/}
      {modules.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 'var(--space-8)' }}>
          Aucun module. Ajoutez le premier !
        </p>
      ) : (
        <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {modules.map((m) => {
            const duree = formatDuree(m.dureeMinutes);
            const hasSupports = m.videoUrl || m.pdfUrl || m.lienWeb;
            return (
              <li
                key={m.id}
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
              >
                {/* Numéro */}
                <span style={{ width: '2rem', height: '2rem', background: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'var(--fs-sm)', flexShrink: 0 }}>
                  {m.ordre}
                </span>

                {/* Titre + supports */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontFamily: 'var(--font-heading)' }}>{m.titre}</div>
                  {m.description && (
                    <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                      {m.description}
                    </div>
                  )}
                  {/* Indicateurs supports */}
                  {hasSupports && (
                    <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                      {m.videoUrl && (
                        <span style={{ fontSize: 'var(--fs-xs)', padding: '0.1rem 0.4rem', background: '#EDE7F6', color: '#4527A0', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                          Vidéo ({m.videoType ?? 'local'})
                        </span>
                      )}
                      {m.pdfUrl && (
                        <span style={{ fontSize: 'var(--fs-xs)', padding: '0.1rem 0.4rem', background: '#FFF3E0', color: '#E65100', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                          PDF
                        </span>
                      )}
                      {m.lienWeb && (
                        <span style={{ fontSize: 'var(--fs-xs)', padding: '0.1rem 0.4rem', background: '#E3F2FD', color: '#1565C0', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                          Lien web
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Durée */}
                {m.dureeMinutes && (
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    ⏱ {duree.long}
                  </span>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                  <Link
                    to={`/modules/${m.id}/qcm/gestion`}
                    style={{ padding: '0.35rem 0.75rem', fontSize: 'var(--fs-xs)', fontWeight: 600, color: 'var(--color-primary)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-md)', textDecoration: 'none', whiteSpace: 'nowrap', transition: 'background var(--transition-fast)' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--color-primary-light)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; }}
                  >
                    QCM
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(m)}></Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteId(m.id)} style={{ color: 'var(--color-error)' }}>🗑</Button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <ConfirmModal
        isOpen={deleteId !== null}
        title="Supprimer le module"
        message="Cette action supprimera le module et toutes les progressions associées."
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </div>
  );
}


//  Gestion des prérequis 

export function GestionPrerequisPage() {
  const { id } = useParams<{ id: string }>();
  const formationId = parseInt(id ?? '0', 10);

  const [formation, setFormation] = useState<Formation | null>(null);
  const [toutesFormations, setToutesFormations] = useState<Formation[]>([]);
  const [prerequis, setPrerequis] = useState<FormationPrerequis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    Promise.all([
      formationService.getById(formationId),
      formationService.getAll(),
      prerequisService.getPrerequis(formationId),
    ])
      .then(([fRes, allRes, prereqRes]) => {
        setFormation(fRes.data);
        setToutesFormations(allRes.data.filter((f) => f.id !== formationId));
        setPrerequis(prereqRes.data);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [formationId]);

  const handleAdd = async () => {
    if (!selectedId) return;
    setAdding(true);
    setError(null);
    try {
      await prerequisService.addPrerequis(formationId, parseInt(selectedId, 10));
      const res = await prerequisService.getPrerequis(formationId);
      setPrerequis(res.data);
      setSelectedId('');
      setSuccess('Prérequis ajouté.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (formationRequiseId: number) => {
    try {
      await prerequisService.removePrerequis(formationId, formationRequiseId);
      setPrerequis((prev) => prev.filter((p) => p.formationRequiseId !== formationRequiseId));
      setSuccess('Prérequis supprimé.');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const prerequisIds = new Set(prerequis.map((p) => p.formationRequiseId));
  const disponibles = toutesFormations.filter((f) => !prerequisIds.has(f.id));

  if (loading) return (
    <div className="container" style={{ textAlign: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  return (
    <div className="container" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <Link
        to={`/formations/${formationId}`}
        style={{ color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 600, textDecoration: 'none', marginBottom: 'var(--space-5)', display: 'inline-block' }}
      >
        ← {formation?.titre}
      </Link>

      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 700, marginBottom: 'var(--space-6)' }}>
        Prérequis de la formation
      </h1>

      {error && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}
      {success && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="success" onClose={() => setSuccess(null)}>{success}</Alert></div>}

      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-6)', alignItems: 'flex-end' }}>
        <Field label="Ajouter une formation prérequise" htmlFor="select-prereq" style={{ flex: 1 } as React.CSSProperties}>
          <select id="select-prereq" value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
            <option value="">Sélectionner une formation…</option>
            {disponibles.map((f) => <option key={f.id} value={f.id}>{f.titre}</option>)}
          </select>
        </Field>
        <Button variant="primary" onClick={handleAdd} loading={adding} disabled={!selectedId}>
          Ajouter
        </Button>
      </div>

      {prerequis.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 'var(--space-8)' }}>
          Aucun prérequis défini. Les apprenants peuvent s'inscrire directement.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {prerequis.map((p) => {
            const f = toutesFormations.find((f) => f.id === p.formationRequiseId);
            return (
              <li key={p.formationRequiseId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4)', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{f?.titre ?? `Formation #${p.formationRequiseId}`}</span>
                  <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                    L'apprenant doit avoir terminé cette formation avant de s'inscrire.
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleRemove(p.formationRequiseId)} style={{ color: 'var(--color-error)' }}>
                  Retirer
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
