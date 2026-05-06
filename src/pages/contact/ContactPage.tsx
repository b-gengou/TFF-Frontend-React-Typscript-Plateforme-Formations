// ============================================================
// src/pages/contact/ContactPage.tsx
//
// Formulaire de contact SÉCURISÉ.
//
// ARCHITECTURE DE SÉCURITÉ :
//   L'adresse destinataire (minix.ada@gmail.com) n'est JAMAIS
//   exposée côté client. Elle est stockée uniquement dans une
//   variable d'environnement côté SERVEUR.
//
// DEUX OPTIONS D'ENVOI (choisir une) :
//
//   OPTION A — Resend via API Route (recommandé)
//     Avantages : clé API serveur uniquement, 3000 emails/mois gratuits,
//                 SPF/DKIM intégré, logs, webhooks.
//     Stack     : Vite + Express backend OU Next.js API route
//     Voir      : src/api/contact.ts (à créer côté serveur)
//
//   OPTION B — Brevo (ex-Sendinblue) via API Route
//     Avantages : plan gratuit 300 emails/jour, RGPD européen.
//     Stack     : idem Option A
//
//   OPTION C — EmailJS (frontend only, déconseillé)
//     Inconvénient : la clé publique est exposée dans le bundle JS.
//     À n'utiliser qu'en prototype / sans données sensibles.
//
// ENDPOINT ATTENDU (côté serveur) :
//   POST /api/contact
//   Body JSON : { objet, message, email, envoyerCopie }
//   Réponse   : { success: true } ou { error: "..." }
//
// SETUP RESEND (Option A recommandée) :
//   1. Créer un compte sur https://resend.com (gratuit)
//   2. Générer une clé API → la mettre dans .env côté serveur :
//        RESEND_API_KEY=re_xxxxxxxxxxxx
//        CONTACT_RECIPIENT=minix.ada@gmail.com   ← jamais dans le code
//   3. Créer l'endpoint Express :
//        app.post('/api/contact', async (req, res) => {
//          const { Resend } = require('resend');
//          const resend = new Resend(process.env.RESEND_API_KEY);
//          await resend.emails.send({
//            from: 'contact@votre-domaine.com',
//            to: process.env.CONTACT_RECIPIENT,
//            replyTo: req.body.email,
//            subject: req.body.objet,
//            text: req.body.message,
//          });
//          res.json({ success: true });
//        });
//   4. Jamais de npm install resend côté React — uniquement côté serveur.
// ============================================================

import React, { useRef, useState } from 'react';
import { Alert, Button, Field, inputStyle } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

// ============================================================
// TYPES
// ============================================================

interface ContactFormState {
  objet: string;
  message: string;
  email: string;
  pasUnRobot: boolean;
  envoyerCopie: boolean;
}

interface ContactFormErrors {
  objet?: string;
  message?: string;
  email?: string;
  pasUnRobot?: string;
}

// ============================================================
// CONSTANTES
// ============================================================

const MESSAGE_MIN_LENGTH = 20;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// URL de l'endpoint backend (proxy sécurisé)
// En développement : http://localhost:3001/api/contact
// En production    : /api/contact (même domaine → pas de CORS)
const CONTACT_API_URL = import.meta.env.VITE_CONTACT_API_URL ?? '/api/contact';

// ============================================================
// FONCTION D'ENVOI SÉCURISÉE
// L'adresse destinataire est exclusivement sur le serveur.
// ============================================================

async function sendContactForm(data: {
  objet: string;
  message: string;
  email: string;
  envoyerCopie: boolean;
}): Promise<void> {
  const response = await fetch(CONTACT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Erreur serveur (${response.status})`);
  }
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export function ContactPage() {
  const { user } = useAuth();

  const [form, setForm] = useState<ContactFormState>({
    objet: '',
    message: '',
    email: user?.email ?? '',
    pasUnRobot: false,
    envoyerCopie: false,
  });

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  // ── Validation ──────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: ContactFormErrors = {};

    if (!form.objet.trim())
      newErrors.objet = "L'objet du message est obligatoire.";
    else if (form.objet.trim().length < 3)
      newErrors.objet = "L'objet doit contenir au moins 3 caractères.";
    else if (form.objet.trim().length > 100)
      newErrors.objet = "L'objet ne peut pas dépasser 100 caractères.";

    if (!form.message.trim())
      newErrors.message = 'Le message est obligatoire.';
    else if (form.message.trim().length < MESSAGE_MIN_LENGTH)
      newErrors.message = `Le message doit contenir au moins ${MESSAGE_MIN_LENGTH} caractères.`;

    if (!form.email.trim())
      newErrors.email = "L'adresse email est obligatoire.";
    else if (!EMAIL_REGEX.test(form.email.trim()))
      newErrors.email = "L'adresse email n'est pas valide.";

    if (!form.pasUnRobot)
      newErrors.pasUnRobot = "Veuillez confirmer que vous n'êtes pas un robot.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Changements de champs ────────────────────────────────────
  const handleChange = (field: keyof ContactFormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // ── Soumission ───────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSuccess(false);

    if (!validate()) return;

    setSending(true);
    try {
      // Appel à l'endpoint backend sécurisé.
      // L'adresse destinataire (minix.ada@gmail.com) est gérée
      // exclusivement côté serveur via variable d'environnement.
      await sendContactForm({
        objet: form.objet.trim(),
        message: form.message.trim(),
        email: form.email.trim(),
        envoyerCopie: form.envoyerCopie,
      });

      setSuccess(true);
      setForm({
        objet: '',
        message: '',
        email: user?.email ?? '',
        pasUnRobot: false,
        envoyerCopie: false,
      });
      setErrors({});
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "L'envoi a échoué. Veuillez réessayer."
      );
    } finally {
      setSending(false);
    }
  };

  // ── État succès ──────────────────────────────────────────────
  if (success) {
    return (
      <div className="container" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div
          style={{
            background: 'var(--color-success-bg)',
            border: '2px solid var(--color-success-border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-10)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-4)' }}>🆗</div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--fs-2xl)',
              color: 'var(--color-success)',
              marginBottom: 'var(--space-3)',
            }}
          >
            Message envoyé !
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
            Votre message a bien été transmis à notre équipe.
            Nous vous répondrons dans les plus brefs délais.
          </p>
          {form.envoyerCopie && form.email && (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--fs-sm)' }}>
              Une copie a été envoyée à <strong>{form.email}</strong>.
            </p>
          )}
          <Button
            variant="outline"
            style={{ marginTop: 'var(--space-6)' }}
            onClick={() => setSuccess(false)}
          >
            Envoyer un autre message
          </Button>
        </div>
      </div>
    );
  }

  // ── Rendu formulaire ─────────────────────────────────────────
  return (
    <div className="container" style={{ maxWidth: '680px', margin: '0 auto' }}>

      {/* En-tête */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--fs-3xl)',
            fontWeight: 700,
            marginBottom: 'var(--space-2)',
          }}
        >
          Nous contacter
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--fs-base)' }}>
          Vous avez une question, une suggestion ou besoin d'aide ?
          Remplissez le formulaire ci-dessous, nous vous répondrons rapidement.
        </p>
      </div>

      {/* Erreur d'envoi */}
      {sendError && (
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <Alert type="error" onClose={() => setSendError(null)}>
            {sendError}
          </Alert>
        </div>
      )}

      {/* Formulaire */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-5)',
        }}
      >

        {/* Objet */}
        <Field
          label="Objet de votre message"
          htmlFor="contact-objet"
          required
          error={errors.objet}
        >
          <input
            id="contact-objet"
            type="text"
            value={form.objet}
            onChange={(e) => handleChange('objet', e.target.value)}
            placeholder="Ex : Problème de connexion, Question sur une formation…"
            maxLength={100}
            autoComplete="off"
            aria-required="true"
            aria-invalid={!!errors.objet}
            style={{
              ...inputStyle,
              borderColor: errors.objet ? 'var(--color-error)' : 'var(--color-border)',
            }}
            onFocus={(e) => {
              if (!errors.objet) e.target.style.borderColor = 'var(--color-primary)';
            }}
            onBlur={(e) => {
              if (!errors.objet) e.target.style.borderColor = 'var(--color-border)';
            }}
          />
          <span style={{
            fontSize: 'var(--fs-xs)',
            color: form.objet.length > 80 ? 'var(--color-warning)' : 'var(--color-text-muted)',
            textAlign: 'right',
          }}>
            {form.objet.length} / 100
          </span>
        </Field>

        {/* Message */}
        <Field
          label="Message"
          htmlFor="contact-message"
          required
          error={errors.message}
          hint={`Minimum ${MESSAGE_MIN_LENGTH} caractères`}
        >
          <textarea
            id="contact-message"
            value={form.message}
            onChange={(e) => handleChange('message', e.target.value)}
            placeholder="Décrivez votre demande en détail…"
            rows={6}
            aria-required="true"
            aria-invalid={!!errors.message}
            style={{
              ...inputStyle,
              resize: 'vertical',
              minHeight: '140px',
              fontFamily: 'inherit',
              lineHeight: 1.6,
              borderColor: errors.message ? 'var(--color-error)' : 'var(--color-border)',
            }}
            onFocus={(e) => {
              if (!errors.message) e.target.style.borderColor = 'var(--color-primary)';
            }}
            onBlur={(e) => {
              if (!errors.message) e.target.style.borderColor = 'var(--color-border)';
            }}
          />
          <span style={{
            fontSize: 'var(--fs-xs)',
            color: form.message.length < MESSAGE_MIN_LENGTH
              ? 'var(--color-text-muted)'
              : 'var(--color-success)',
            textAlign: 'right',
          }}>
            {form.message.length} caractère{form.message.length > 1 ? 's' : ''}
            {form.message.length < MESSAGE_MIN_LENGTH && (
              <span style={{ color: 'var(--color-text-muted)' }}>
                {' '}(encore {MESSAGE_MIN_LENGTH - form.message.length} requis)
              </span>
            )}
          </span>
        </Field>

        {/* Email */}
        <Field
          label="Votre adresse email"
          htmlFor="contact-email"
          required
          error={errors.email}
          hint="Pour que nous puissions vous répondre"
        >
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="votre.email@exemple.com"
            autoComplete="email"
            inputMode="email"
            aria-required="true"
            aria-invalid={!!errors.email}
            style={{
              ...inputStyle,
              borderColor: errors.email ? 'var(--color-error)' : 'var(--color-border)',
            }}
            onFocus={(e) => {
              if (!errors.email) e.target.style.borderColor = 'var(--color-primary)';
            }}
            onBlur={(e) => {
              if (!errors.email) e.target.style.borderColor = 'var(--color-border)';
            }}
          />
        </Field>

        <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: 0 }} />

        {/* Captcha manuel */}
        <div>
          <label
            htmlFor="contact-robot"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              cursor: 'pointer',
              userSelect: 'none',
              padding: 'var(--space-4)',
              border: `2px solid ${errors.pasUnRobot
                ? 'var(--color-error)'
                : form.pasUnRobot
                  ? 'var(--color-success-border)'
                  : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-md)',
              background: form.pasUnRobot ? 'var(--color-success-bg)' : 'var(--color-bg)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <input
              id="contact-robot"
              type="checkbox"
              checked={form.pasUnRobot}
              onChange={(e) => handleChange('pasUnRobot', e.target.checked)}
              aria-required="true"
              aria-invalid={!!errors.pasUnRobot}
              style={{
                width: '1.25rem',
                height: '1.25rem',
                cursor: 'pointer',
                accentColor: 'var(--color-primary)',
                flexShrink: 0,
              }}
            />
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              fontSize: 'var(--fs-base)',
              fontWeight: 500,
              color: form.pasUnRobot ? 'var(--color-success)' : 'var(--color-text)',
            }}>
              {form.pasUnRobot ? '' : '☐'} Je ne suis pas un robot
            </span>
            <span style={{
              marginLeft: 'auto',
              fontSize: 'var(--fs-xs)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.3,
              textAlign: 'right',
            }}>
              Protection<br />anti-spam
            </span>
          </label>
          {errors.pasUnRobot && (
            <span role="alert" style={{
              display: 'block',
              marginTop: 'var(--space-1)',
              fontSize: 'var(--fs-xs)',
              color: 'var(--color-error)',
              fontWeight: 500,
            }}>
              ⚠ {errors.pasUnRobot}
            </span>
          )}
        </div>

        {/* Copie */}
        <label
          htmlFor="contact-copie"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            cursor: 'pointer',
            userSelect: 'none',
            padding: 'var(--space-3) var(--space-4)',
            background: form.envoyerCopie ? 'var(--color-primary-light)' : 'var(--color-bg-subtle)',
            border: `1.5px solid ${form.envoyerCopie ? 'var(--color-primary)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius-md)',
            transition: 'all var(--transition-fast)',
          }}
        >
          <input
            id="contact-copie"
            type="checkbox"
            checked={form.envoyerCopie}
            onChange={(e) => handleChange('envoyerCopie', e.target.checked)}
            style={{
              width: '1.1rem',
              height: '1.1rem',
              cursor: 'pointer',
              accentColor: 'var(--color-primary)',
              flexShrink: 0,
            }}
          />
          <span style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
            <span style={{
              fontSize: 'var(--fs-sm)',
              fontWeight: 600,
              color: form.envoyerCopie ? 'var(--color-primary)' : 'var(--color-text)',
            }}>
              M'envoyer une copie de ce message
            </span>
            {form.envoyerCopie && form.email.trim() && EMAIL_REGEX.test(form.email.trim()) && (
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
                Une copie sera envoyée à <strong>{form.email.trim()}</strong>
              </span>
            )}
            {form.envoyerCopie && (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) && (
              <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-warning)' }}>
                ⚠ Renseignez une adresse email valide pour recevoir la copie
              </span>
            )}
          </span>
        </label>

        {/* Bouton envoi */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 'var(--space-2)' }}>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={sending}
            disabled={sending}
          >
            {sending ? 'Envoi en cours…' : 'Envoyer le message'}
          </Button>
        </div>

      </form>

      {/* Note confidentialité */}
      <p style={{
        marginTop: 'var(--space-4)',
        fontSize: 'var(--fs-xs)',
        color: 'var(--color-text-muted)',
        textAlign: 'center',
        lineHeight: 1.5,
      }}>
        Vos informations sont utilisées uniquement pour répondre à votre demande
        et ne sont jamais partagées avec des tiers.
      </p>

    </div>
  );
}
