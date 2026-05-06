//src/pages/qcm/QcmPage.tsx
// Page pour passer le qcm d'un module.
// Affiche les questions, collecte les réponses, calcule le score.
// Historique des tentatives affiché après soumission.

import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { qcmService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Button, ProgressBar, Spinner } from '../../components/common';
import type { Question, ResultatQcm, TentativeQcm } from '../../types';
import { formatDate } from '../../utils';

export function QcmPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const mid = parseInt(moduleId ?? '0', 10);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Réponses sélectionnées : { questionId --> reponseId }
  const [selected, setSelected] = useState<Record<number, number>>({});

  // Résultat après soumission
  const [resultat, setResultat] = useState<ResultatQcm | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Historique des tentatives
  const [tentatives, setTentatives] = useState<TentativeQcm[]>([]);

  // Chargement des questions
  useEffect(() => {
    if (!mid) return;
    setLoading(true);
    Promise.all([
      qcmService.getQuestions(mid),
      qcmService.getTentatives(mid),
    ])
      .then(([qRes, tRes]) => {
        setQuestions(qRes.data);
        setTentatives(tRes.data);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [mid]);

  // Sélectionner une réponse
  const handleSelect = (questionId: number, reponseId: number) => {
    setSelected((s) => ({ ...s, [questionId]: reponseId }));
  };

  // Soumettre le QCM
  const handleSubmit = useCallback(async () => {
    setSubmitError(null);

    // Vérifier que toutes les questions ont une réponse
    const unanswered = questions.filter((q) => !selected[q.id]);
    if (unanswered.length > 0) {
      setSubmitError(`Répondez à toutes les questions avant de valider (${unanswered.length} sans réponse).`);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        reponses: Object.entries(selected).map(([qId, rId]) => ({
          questionId: parseInt(qId, 10),
          reponseId: rId,
        })),
      };
      const res = await qcmService.validerQcm(mid, payload);
      setResultat(res.data);

      // Recharger l'historique
      const tRes = await qcmService.getTentatives(mid);
      setTentatives(tRes.data);
    } catch (err) {
      setSubmitError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [mid, questions, selected]);

  // Recommencer
  const handleReset = () => {
    setSelected({});
    setResultat(null);
    setSubmitError(null);
  };

  if (loading) return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  if (error) return (
    <div className="container" style={{ maxWidth: '600px', paddingTop: 'var(--space-8)' }}>
      <Alert type="error">{error}</Alert>
    </div>
  );

  if (questions.length === 0) return (
    <div className="container" style={{ paddingTop: 'var(--space-8)' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>Aucune question disponible pour ce module.</p>
      <Link to="/" style={{ color: 'var(--color-primary)', marginTop: 'var(--space-3)', display: 'inline-block' }}>
        ← Retour au catalogue
      </Link>
    </div>
  );

  //  Affichage du résultat 
  if (resultat) {
    const reussiColor = resultat.reussi ? 'var(--color-success)' : 'var(--color-error)';
    const reussiBg = resultat.reussi ? 'var(--color-success-bg)' : 'var(--color-error-bg)';

    return (
      <div className="container" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div
          style={{
            background: reussiBg,
            border: `2px solid ${reussiColor}`,
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-8)',
            textAlign: 'center',
            marginBottom: 'var(--space-8)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>
            {resultat.reussi ? '🏆' : '📖'}
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', color: reussiColor }}>
            {resultat.reussi ? 'QCM réussi !' : 'QCM non réussi'}
          </h1>
          <p style={{ fontSize: 'var(--fs-lg)', color: reussiColor, marginTop: 'var(--space-2)', fontWeight: 700 }}>
            {resultat.score} / {resultat.total} bonnes réponses — {resultat.pourcentage}%
          </p>
          <div style={{ marginTop: 'var(--space-4)' }}>
            <ProgressBar value={resultat.pourcentage} color={reussiColor} />
          </div>
          <p style={{ marginTop: 'var(--space-3)', color: 'var(--color-text-muted)' }}>
            {resultat.reussi
              ? 'Félicitations ! Vous pouvez passer au module suivant.'
              : 'Seuil de réussite : 60%. Révisez le contenu et réessayez.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', marginBottom: 'var(--space-8)' }}>
          <Button variant="primary" onClick={handleReset}>Recommencer le QCM</Button>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', padding: '0.625rem 1.25rem', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text)', fontWeight: 600, textDecoration: 'none' }}>
            Retour au catalogue
          </Link>
        </div>

        {/* Historique des tentatives */}
        {tentatives.length > 0 && (
          <section>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', marginBottom: 'var(--space-4)' }}>
              Historique de vos tentatives
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {tentatives.slice().reverse().map((t, i) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: 'var(--space-3) var(--space-4)',
                    background: t.reussi ? 'var(--color-success-bg)' : 'var(--color-bg-subtle)',
                    border: `1px solid ${t.reussi ? 'var(--color-success-border)' : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)' }}>
                    Tentative #{tentatives.length - i} — {formatDate(t.dateTentative)}
                  </span>
                  <span style={{ fontWeight: 700, color: t.reussi ? 'var(--color-success)' : 'var(--color-error)' }}>
                    {t.score}/{t.total} — {Math.round((t.score / t.total) * 100)}%
                    {t.reussi ? ' ✓' : ' ✗'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  //  Formulaire qcm 
  const answered = Object.keys(selected).length;
  const progression = Math.round((answered / questions.length) * 100);

  return (
    <div className="container" style={{ maxWidth: '720px', margin: '0 auto' }}>
      {/* En-tête */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
          QCM du module
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          {questions.length} question{questions.length > 1 ? 's' : ''} — Seuil de réussite : 60%
        </p>
      </div>

      {/* Barre de progression */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <ProgressBar value={progression} label={`${answered} / ${questions.length} réponse${answered > 1 ? 's' : ''}`} />
      </div>

      {submitError && (
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <Alert type="error" onClose={() => setSubmitError(null)}>{submitError}</Alert>
        </div>
      )}

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {questions.map((q, qi) => (
          <fieldset
            key={q.id}
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-5)',
              background: 'var(--color-bg-card)',
            }}
          >
            <legend
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--fs-base)',
                fontWeight: 600,
                padding: '0 var(--space-2)',
                color: 'var(--color-text)',
              }}
            >
              Question {qi + 1} / {questions.length}
            </legend>

            <p style={{ marginTop: 'var(--space-3)', fontSize: 'var(--fs-lg)', lineHeight: 1.5, marginBottom: 'var(--space-4)' }}>
              {q.texte}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {q.reponses.map((r) => {
                const isSelected = selected[q.id] === r.id;
                return (
                  <label
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3) var(--space-4)',
                      border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--color-primary-light)' : 'var(--color-bg)',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={r.id}
                      checked={isSelected}
                      onChange={() => handleSelect(q.id, r.id)}
                      style={{ flexShrink: 0, width: '1.1rem', height: '1.1rem', accentColor: 'var(--color-primary)' }}
                    />
                    <span style={{ color: isSelected ? 'var(--color-primary)' : 'var(--color-text)', fontWeight: isSelected ? 600 : 400 }}>
                      {r.texte}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      {/* Bouton soumettre */}
      <div style={{ marginTop: 'var(--space-8)', display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="primary"
          size="lg"
          loading={submitting}
          onClick={handleSubmit}
          disabled={answered < questions.length}
        >
          Valider le QCM ({answered}/{questions.length})
        </Button>
      </div>

      {/* Historique (si tentatives précédentes) */}
      {tentatives.length > 0 && !resultat && (
        <div style={{ marginTop: 'var(--space-8)', padding: 'var(--space-5)', background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
            Vos tentatives précédentes
          </h2>
          {tentatives.slice(-3).reverse().map((t, i) => (
            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)', padding: 'var(--space-1) 0' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>{formatDate(t.dateTentative)}</span>
              <span style={{ fontWeight: 600, color: t.reussi ? 'var(--color-success)' : 'var(--color-error)' }}>
                {t.score}/{t.total} {t.reussi ? '✓' : '✗'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
