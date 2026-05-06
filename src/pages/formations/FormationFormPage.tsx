// Formulaire de création et d'édition d'une formation.
// Accessible aux formateurs (leurs formations) et Admins (toutes).
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { formationService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Button, Field, inputStyle } from '../../components/common';
import type { FormationCreatePayload } from '../../types';
import { NIVEAUX, LANGUES, MEDIA_TYPES, MODES_DIFFUSION } from '../../types';

export function FormationFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const formationId = parseInt(id ?? '0', 10);

  const [form, setForm] = useState<FormationCreatePayload>({
    titre: '',
    description: '',
    mediaType: '',
    modeDiffusion: '',
    langue: '',
    niveau: '',
    prerequis: '',
    imageUrl: '',
    dureeMinutes: undefined,
    estPublique: true,
  });

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Chargement de la formation existante (mode édition)
  useEffect(() => {
    if (!isEdit) return;
    setLoadingData(true);
    formationService.getById(formationId)
      .then((r) => {
        const f = r.data;
        setForm({
          titre: f.titre,
          description: f.description ?? '',
          mediaType: f.mediaType ?? '',
          modeDiffusion: f.modeDiffusion ?? '',
          langue: f.langue ?? '',
          niveau: f.niveau ?? '',
          prerequis: f.prerequis ?? '',
          imageUrl: f.imageUrl ?? '',
          dureeMinutes: f.dureeMinutes ?? undefined,
          estPublique: f.estPublique,
        });
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoadingData(false));
  }, [isEdit, formationId]);

  const update = (field: keyof FormationCreatePayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value = field === 'dureeMinutes'
        ? e.target.value === '' ? undefined : parseInt(e.target.value, 10)
        : field === 'estPublique'
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
      setForm((f) => ({ ...f, [field]: value }));
    };

  // Soumission du formulaire 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.titre.trim()) { setError('Le titre est obligatoire.'); return; }

    setLoading(true);
    try {
      const payload: FormationCreatePayload = {
        ...form,
        titre: form.titre.trim(),
        description: form.description?.trim() || null,
        mediaType: form.mediaType || null,
        modeDiffusion: form.modeDiffusion || null,
        langue: form.langue || null,
        niveau: form.niveau || null,
        prerequis: form.prerequis?.trim() || null,
        imageUrl: form.imageUrl?.trim() || null,
      };

      if (isEdit) {
        await formationService.update(formationId, payload);
        setSuccess('Formation mise à jour avec succès.');
        setTimeout(() => navigate(`/formations/${formationId}`), 1500);
      } else {
        await formationService.create(payload);
        setSuccess('Formation créée avec succès !');
        setTimeout(() => navigate('/mes-formations'), 1500);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: 'var(--space-16)' }}>
        <p>Chargement de la formation…</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '760px', margin: '0 auto' }}>
      {/* En-tête */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
          {isEdit ? ' Modifier la formation' : ' Créer une formation'}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
          {isEdit ? 'Modifiez les informations de votre formation.' : 'Remplissez les informations pour créer une nouvelle formation.'}
        </p>
      </div>

      {error && <div style={{ marginBottom: 'var(--space-5)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}
      {success && <div style={{ marginBottom: 'var(--space-5)' }}><Alert type="success">{success}</Alert></div>}

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-5)',
        }}
      >
        {/* Titre */}
        <Field label="Titre de la formation" htmlFor="titre" required>
          <input id="titre" type="text" value={form.titre} onChange={update('titre')}
            placeholder="Ex : Introduction au développement web" style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
        </Field>

        {/* Description */}
        <Field label="Description" htmlFor="description">
          <textarea id="description" value={form.description ?? ''} onChange={update('description')}
            placeholder="Décrivez les objectifs, le contenu et le public cible de cette formation…"
            rows={4}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
        </Field>

        {/* Ligne : niveau + langue */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <Field label="Niveau" htmlFor="niveau">
            <select id="niveau" value={form.niveau ?? ''} onChange={update('niveau')}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="">Sélectionner…</option>
              {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>

          <Field label="Langue" htmlFor="langue">
            <select id="langue" value={form.langue ?? ''} onChange={update('langue')}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="">Sélectionner…</option>
              {LANGUES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </Field>
        </div>

        {/* Ligne : type média + mode diffusion */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <Field label="Type de média" htmlFor="mediaType">
            <select id="mediaType" value={form.mediaType ?? ''} onChange={update('mediaType')}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="">Sélectionner…</option>
              {MEDIA_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>

          <Field label="Mode de diffusion" htmlFor="modeDiffusion">
            <select id="modeDiffusion" value={form.modeDiffusion ?? ''} onChange={update('modeDiffusion')}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              <option value="">Sélectionner…</option>
              {MODES_DIFFUSION.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
        </div>

        {/* Durée en minutes */}
        <Field label="Durée (en minutes)" htmlFor="duree" hint="La durée sera affichée en minutes et en format HH-MM">
          <input id="duree" type="number" min="1" value={form.dureeMinutes ?? ''} onChange={update('dureeMinutes')}
            placeholder="Ex : 90 → affichera « 90 min — 01h30 »"
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
        </Field>

        {/* Prérequis textuels */}
        <Field label="Prérequis (description libre)" htmlFor="prerequis" hint="Prérequis textuels affichés sur la page de détail">
          <textarea id="prerequis" value={form.prerequis ?? ''} onChange={update('prerequis')}
            placeholder="Ex : Notions de base en HTML, CSS et JavaScript…" rows={2}
            style={{ ...inputStyle, resize: 'vertical' }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
        </Field>

        {/* url image */}
        <Field label="URL de l'image de couverture" htmlFor="imageUrl" hint="Laissez vide pour une image automatique">
          <input id="imageUrl" type="url" value={form.imageUrl ?? ''} onChange={update('imageUrl')}
            placeholder="https://exemple.be/image.jpg"
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
        </Field>

        {/* Visibilité */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            padding: 'var(--space-4)',
            background: 'var(--color-bg-subtle)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
          }}
        >
          <input
            id="estPublique"
            type="checkbox"
            checked={form.estPublique}
            onChange={(e) => setForm((f) => ({ ...f, estPublique: e.target.checked }))}
            style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
          />
          <div>
            <label htmlFor="estPublique" style={{ fontWeight: 600, cursor: 'pointer' }}>
              Formation publique
            </label>
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
              {form.estPublique
                ? 'Visible par tous les visiteurs, même non connectés.'
                : 'Visible uniquement par vous et les administrateurs.'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
          <Button variant="secondary" type="button" onClick={() => navigate(-1)}>
            Annuler
          </Button>
          <Button variant="primary" type="submit" loading={loading}>
            {isEdit ? 'Enregistrer les modifications' : 'Créer la formation'}
          </Button>
        </div>
      </form>
    </div>
  );
}
