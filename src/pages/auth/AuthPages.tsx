// src/pages/auth/LoginPage.tsx & RegisterPage.tsx
// Formulaires d'authentification 

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, Button, Field, inputStyle } from '../../components/common';
import type { LoginResponse } from '../../types';


// page connexion

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  // Récupère la page de retour depuis ?retour=/formations/5 (passé après clic "S'inscrire")
  const retourUrl = searchParams.get('retour') ?? '/';

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation locale avant envoi
    if (!email.trim()) { setError("L'adresse email est obligatoire."); return; }
    if (!motDePasse) { setError('Le mot de passe est obligatoire.'); return; }

    setLoading(true);
    try {
      const response = await authService.login({ email: email.trim(), motDePasse });
      // Stocker les données d'authentification
      login(response.data as LoginResponse);
      // Rediriger vers la page d'origine (ex: détail formation) ou l'accueil
      navigate(retourUrl, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '460px', margin: '0 auto', paddingTop: 'var(--space-12)' }}>
      {/* Carte du formulaire */}
      <div
        className="auth-card"
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-10)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {/* En-tête */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--fs-2xl)',
              fontWeight: 700,
              marginTop: 'var(--space-3)',
              color: 'var(--color-text)',
            }}
          >
            Connexion
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
            Accédez à votre espace de formation
          </p>
        </div>

        {/* Message d'erreur — orange pour les daltoniens */}
        {error && (
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <Alert type="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Field label="Adresse email" htmlFor="email" required>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@exemple.com"
              autoComplete="email"
              style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </Field>

          <Field label="Mot de passe" htmlFor="password" required>
            <input
              id="password"
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-2)' }}
          >
            Se connecter
          </Button>
        </form>

        {/* Lien inscription */}
        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)' }}>
          Pas encore de compte ?{' '}
          <Link to="/inscription" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}


// page inscription

export function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ nom: '', prenom: '', email: '', motDePasse: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations locales
    if (!form.nom.trim()) { setError('Le nom est obligatoire.'); return; }
    if (!form.prenom.trim()) { setError('Le prénom est obligatoire.'); return; }
    if (!form.email.trim()) { setError("L'adresse email est obligatoire."); return; }
    if (!form.motDePasse) { setError('Le mot de passe est obligatoire.'); return; }
    if (form.motDePasse.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    if (form.motDePasse !== form.confirm) { setError('Les mots de passe ne correspondent pas.'); return; }

    setLoading(true);
    try {
      await authService.register({
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        email: form.email.trim(),
        motDePasse: form.motDePasse,
      });
      setSuccess(true);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Affichage après succès
  if (success) {
    return (
      <div className="container" style={{ maxWidth: '460px', margin: '0 auto', paddingTop: 'var(--space-12)' }}>
        <div
          style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-10)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <span style={{ fontSize: '3rem' }} aria-hidden="true">🆗</span>
          <h2 style={{ fontFamily: 'var(--font-heading)', marginTop: 'var(--space-4)', fontSize: 'var(--fs-2xl)' }}>
            Compte créé !
          </h2>
          <p style={{ color: 'var(--color-text-muted)', margin: 'var(--space-3) 0 var(--space-6)' }}>
            Votre compte apprenant a été créé avec succès. Vous pouvez maintenant vous connecter.
          </p>
          <Button variant="primary" onClick={() => navigate('/connexion')} style={{ margin: '0 auto' }}>
            Se connecter
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '520px', margin: '0 auto', paddingTop: 'var(--space-10)' }}>
      <div
        className="auth-card"
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-10)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <span style={{ fontSize: '2.5rem' }} aria-hidden="true"></span>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 700, marginTop: 'var(--space-3)' }}>
            Créer un compte
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
            Rejoignez la plateforme en tant qu'apprenant
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <Alert type="error" onClose={() => setError(null)}>{error}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Ligne nom + prénom */}
          <div className="auth-name-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Field label="Nom" htmlFor="nom" required>
              <input id="nom" type="text" value={form.nom} onChange={update('nom')} placeholder="Dupont" autoComplete="family-name" style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>
            <Field label="Prénom" htmlFor="prenom" required>
              <input id="prenom" type="text" value={form.prenom} onChange={update('prenom')} placeholder="Jean" autoComplete="given-name" style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>
          </div>

          <Field label="Adresse email" htmlFor="reg-email" required>
            <input id="reg-email" type="email" value={form.email} onChange={update('email')} placeholder="jean.dupont@exemple.com" autoComplete="email" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Mot de passe" htmlFor="reg-password" required hint="Minimum 8 caractères">
            <input id="reg-password" type="password" value={form.motDePasse} onChange={update('motDePasse')} placeholder="••••••••" autoComplete="new-password" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Confirmer le mot de passe" htmlFor="confirm" required>
            <input id="confirm" type="password" value={form.confirm} onChange={update('confirm')} placeholder="••••••••" autoComplete="new-password" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Button type="submit" variant="primary" size="lg" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-2)' }}>
            Créer mon compte
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)' }}>
          Déjà un compte ?{' '}
          <Link to="/connexion" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
