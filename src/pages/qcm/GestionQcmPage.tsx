// src/pages/qcm/GestionQcmPage.tsx
//
// Gestion des questions et réponses d'un QCM (Formateur/Admin).
//
// MODIFICATION :
//   - Utilise le nouvel endpoint GET /api/Qcm/{moduleId}/questions/admin
//     qui renvoie EstCorrecte → la bonne réponse est affichée en vert
//   - Les apprenants continuent d'utiliser /questions (sans EstCorrecte)

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { qcmService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Button, ConfirmModal, Field, inputStyle, Spinner } from '../../components/common';
import type { QuestionAdmin, QuestionCreatePayload } from '../../types';

export function GestionQcmPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const mid = parseInt(moduleId ?? '0', 10);

  const [questions, setQuestions] = useState<QuestionAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Formulaire nouvelle question
  const [showForm, setShowForm] = useState(false);
  const [questionTexte, setQuestionTexte] = useState('');
  const [reponses, setReponses] = useState([
    { texte: '', estCorrecte: false },
    { texte: '', estCorrecte: false },
    { texte: '', estCorrecte: false },
    { texte: '', estCorrecte: false },
  ]);
  const [saving, setSaving] = useState(false);

  // ── Chargement via l'endpoint admin (avec EstCorrecte) ──────────────────
  const loadQuestions = async () => {
    try {
      const r = await qcmService.getQuestionsAdmin(mid);
      setQuestions(r.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    if (!mid) return;
    loadQuestions().finally(() => setLoading(false));
  }, [mid]);

  const updateReponse = (
    index: number,
    field: 'texte' | 'estCorrecte',
    value: string | boolean
  ) => {
    setReponses((prev) => prev.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  const setCorrecte = (index: number) => {
    setReponses((prev) => prev.map((r, i) => ({ ...r, estCorrecte: i === index })));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!questionTexte.trim()) { setError('Le texte de la question est obligatoire.'); return; }
    const filled = reponses.filter((r) => r.texte.trim());
    if (filled.length < 2) { setError('Ajoutez au moins 2 réponses.'); return; }
    if (!filled.some((r) => r.estCorrecte)) { setError('Marquez au moins une réponse comme correcte.'); return; }

    setSaving(true);
    try {
      const payload: QuestionCreatePayload = {
        texte: questionTexte.trim(),
        ordre: questions.length + 1,
        reponses: filled.map((r) => ({ texte: r.texte.trim(), estCorrecte: r.estCorrecte })),
      };
      await qcmService.createQuestion(mid, payload);
      await loadQuestions();
      setQuestionTexte('');
      setReponses([
        { texte: '', estCorrecte: false },
        { texte: '', estCorrecte: false },
        { texte: '', estCorrecte: false },
        { texte: '', estCorrecte: false },
      ]);
      setShowForm(false);
      setSuccess('Question ajoutée.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await qcmService.deleteQuestion(deleteId);
      setQuestions((prev) => prev.filter((q) => q.id !== deleteId));
      setDeleteId(null);
      setSuccess('Question supprimée.');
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
        to="/"
        style={{
          color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 600,
          textDecoration: 'none', display: 'inline-block', marginBottom: 'var(--space-5)',
        }}
      >
        ← Retour
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 700 }}>
            Gestion du QCM
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
            Module #{mid} — {questions.length} question{questions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Annuler' : 'Ajouter une question'}
        </Button>
      </div>

      {error && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert type="error" onClose={() => setError(null)}>{error}</Alert>
        </div>
      )}
      {success && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert type="success" onClose={() => setSuccess(null)}>{success}</Alert>
        </div>
      )}

      {/* Formulaire ajout question */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          noValidate
          style={{
            background: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-primary)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            marginBottom: 'var(--space-6)',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Nouvelle question
          </h2>

          <Field label="Texte de la question" htmlFor="q-texte" required>
            <textarea
              id="q-texte"
              value={questionTexte}
              onChange={(e) => setQuestionTexte(e.target.value)}
              rows={2}
              placeholder="Ex : Quelle est la syntaxe d'un composant fonctionnel React ?"
              style={{ ...inputStyle, resize: 'vertical' }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </Field>

          <div style={{ marginTop: 'var(--space-4)' }}>
            <label style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, display: 'block', marginBottom: 'var(--space-2)' }}>
              Réponses — cliquez sur ● pour marquer la bonne réponse
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {reponses.map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <input
                    type="radio"
                    name="correcte"
                    checked={r.estCorrecte}
                    onChange={() => setCorrecte(i)}
                    title={`Réponse ${i + 1} : correcte ?`}
                    style={{ width: '1.1rem', height: '1.1rem', flexShrink: 0, accentColor: 'var(--color-primary)' }}
                  />
                  <input
                    type="text"
                    value={r.texte}
                    onChange={(e) => updateReponse(i, 'texte', e.target.value)}
                    placeholder={`Réponse ${i + 1}`}
                    style={{ ...inputStyle, flex: 1 }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
            <Button type="submit" variant="primary" loading={saving}>Ajouter la question</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Annuler</Button>
          </div>
        </form>
      )}

      {/* Liste des questions */}
      {questions.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 'var(--space-8)' }}>
          Aucune question. Ajoutez la première question ci-dessus.
        </p>
      ) : (
        <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {questions.map((q, qi) => (
            <li
              key={q.id}
              style={{
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontFamily: 'var(--font-heading)', marginBottom: 'var(--space-3)' }}>
                    Q{qi + 1}. {q.texte}
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    {q.reponses.map((r) => (
                      <li
                        key={r.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: 'var(--fs-sm)',
                          // ← Bonne réponse en vert, mauvaises en gris
                          color: r.estCorrecte ? 'var(--color-success)' : 'var(--color-text-muted)',
                          fontWeight: r.estCorrecte ? 600 : 400,
                          padding: '0.2rem 0.4rem',
                          borderRadius: 'var(--radius-sm)',
                          background: r.estCorrecte ? 'var(--color-success-bg)' : 'transparent',
                        }}
                      >
                        <span aria-hidden="true">{r.estCorrecte ? '✓' : '○'}</span>
                        {r.texte}
                        {r.estCorrecte && (
                          <span style={{ fontSize: 'var(--fs-xs)', opacity: 0.8, marginLeft: '0.25rem' }}>
                            (bonne réponse)
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteId(q.id)}
                  style={{ color: 'var(--color-error)', flexShrink: 0 }}
                >
                  Supprimer
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <ConfirmModal
        isOpen={deleteId !== null}
        title="Supprimer la question"
        message="Cette question et toutes ses réponses seront supprimées définitivement."
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </div>
  );
}
