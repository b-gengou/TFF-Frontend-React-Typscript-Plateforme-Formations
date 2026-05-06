// src/pages/profile/ProfilPage.tsx
// Page de profil : informations personnelles, bio, lien portfolio,
// changement de mot de passe.

import React, { useEffect, useState } from 'react';
import { authService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, Button, Field, inputStyle, Spinner } from '../../components/common';
import type { UserProfile } from '../../types';

export function ProfilPage() {
  const { user } = useAuth();

  const [profil, setProfil] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Formulaire profil
  const [bio, setBio] = useState('');
  const [lienPortfolio, setLienPortfolio] = useState('');
  const [savingProfil, setSavingProfil] = useState(false);
  const [profilSuccess, setProfilSuccess] = useState<string | null>(null);
  const [profilError, setProfilError] = useState<string | null>(null);

  // Formulaire mot de passe
  const [ancienMdp, setAncienMdp] = useState('');
  const [nouveauMdp, setNouveauMdp] = useState('');
  const [confirmMdp, setConfirmMdp] = useState('');
  const [savingMdp, setSavingMdp] = useState(false);
  const [mdpSuccess, setMdpSuccess] = useState<string | null>(null);
  const [mdpError, setMdpError] = useState<string | null>(null);

  // Chargement du profil complet
  useEffect(() => {
    authService.me()
      .then((r) => {
        setProfil(r.data);
        setBio(r.data.bio ?? '');
        setLienPortfolio(r.data.lienPortfolio ?? '');
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Sauvegarder profil
  const handleSaveProfil = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfilError(null);
    setProfilSuccess(null);
    setSavingProfil(true);
    try {
      await authService.updateProfil({
        bio: bio.trim() || null,
        lienPortfolio: lienPortfolio.trim() || null,
      });
      setProfilSuccess('Profil mis à jour avec succès.');
      // Mettre à jour l'affichage local
      if (profil) setProfil({ ...profil, bio: bio.trim() || null, lienPortfolio: lienPortfolio.trim() || null });
    } catch (err) {
      setProfilError(extractErrorMessage(err));
    } finally {
      setSavingProfil(false);
    }
  };

  // Changer mot de passe
  const handleChangeMdp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMdpError(null);
    setMdpSuccess(null);

    if (!ancienMdp) { setMdpError("L'ancien mot de passe est requis."); return; }
    if (!nouveauMdp) { setMdpError('Le nouveau mot de passe est requis.'); return; }
    if (nouveauMdp.length < 8) { setMdpError('Le nouveau mot de passe doit contenir au moins 8 caractères.'); return; }
    if (nouveauMdp !== confirmMdp) { setMdpError('Les mots de passe ne correspondent pas.'); return; }

    setSavingMdp(true);
    try {
      await authService.changerMotDePasse({ ancienMotDePasse: ancienMdp, nouveauMotDePasse: nouveauMdp });
      setMdpSuccess('Mot de passe changé avec succès.');
      setAncienMdp(''); setNouveauMdp(''); setConfirmMdp('');
    } catch (err) {
      setMdpError(extractErrorMessage(err));
    } finally {
      setSavingMdp(false);
    }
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

  const initiales = `${profil?.prenom?.[0] ?? ''}${profil?.nom?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="container" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700, marginBottom: 'var(--space-8)' }}>
        Mon profil
      </h1>

      {/*  Avatar + informations fixes  */}
      <div
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-6)',
          marginBottom: 'var(--space-6)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-6)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {/* Avatar initiales */}
        <div
          aria-hidden="true"
          style={{
            width: '80px', height: '80px',
            borderRadius: '50%',
            background: 'var(--color-primary)',
            color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-heading)',
            fontWeight: 700, fontSize: 'var(--fs-2xl)',
            flexShrink: 0,
          }}
        >
          {initiales || '?'}
        </div>

        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-2xl)', fontWeight: 700 }}>
            {profil?.prenom} {profil?.nom}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{profil?.email}</p>
          <div style={{ marginTop: 'var(--space-2)' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '0.2rem 0.75rem',
                background: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--fs-xs)',
                fontWeight: 700,
              }}
            >
              {profil?.roleNom}
            </span>
          </div>

          {/* Lien portfolio affiché */}
          {profil?.lienPortfolio && (
            <a
              href={profil.lienPortfolio}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                marginTop: 'var(--space-2)',
                color: 'var(--color-primary)', fontSize: 'var(--fs-sm)', fontWeight: 600,
              }}
            >
              Mon portfolio ↗
            </a>
          )}
        </div>
      </div>

      {/*  Formulaire Profil (Bio + Portfolio)  */}
      <section
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-6)',
          marginBottom: 'var(--space-6)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>
          Informations de profil
        </h2>

        {profilError && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setProfilError(null)}>{profilError}</Alert></div>}
        {profilSuccess && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="success" onClose={() => setProfilSuccess(null)}>{profilSuccess}</Alert></div>}

        <form onSubmit={handleSaveProfil} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Field label="Biographie" htmlFor="bio" hint="Une courte présentation visible sur votre profil">
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Parlez de vous, de votre parcours, de vos spécialités…"
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </Field>

          <Field label="Lien portfolio" htmlFor="portfolio" hint="GitHub, LinkedIn, site personnel…">
            <input
              id="portfolio"
              type="url"
              value={lienPortfolio}
              onChange={(e) => setLienPortfolio(e.target.value)}
              placeholder="https://mon-portfolio.com"
              style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
            />
          </Field>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" variant="primary" loading={savingProfil}>
              Sauvegarder le profil
            </Button>
          </div>
        </form>
      </section>

      {/*  Changement de mot de passe  */}
      <section
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-6)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>
          Changer le mot de passe
        </h2>

        {mdpError && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setMdpError(null)}>{mdpError}</Alert></div>}
        {mdpSuccess && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="success" onClose={() => setMdpSuccess(null)}>{mdpSuccess}</Alert></div>}

        <form onSubmit={handleChangeMdp} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Field label="Mot de passe actuel" htmlFor="ancien-mdp" required>
            <input id="ancien-mdp" type="password" value={ancienMdp} onChange={(e) => setAncienMdp(e.target.value)}
              placeholder="••••••••" autoComplete="current-password" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Nouveau mot de passe" htmlFor="nouveau-mdp" required hint="Minimum 8 caractères">
            <input id="nouveau-mdp" type="password" value={nouveauMdp} onChange={(e) => setNouveauMdp(e.target.value)}
              placeholder="••••••••" autoComplete="new-password" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Confirmer le nouveau mot de passe" htmlFor="confirm-mdp" required>
            <input id="confirm-mdp" type="password" value={confirmMdp} onChange={(e) => setConfirmMdp(e.target.value)}
              placeholder="••••••••" autoComplete="new-password" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" variant="primary" loading={savingMdp}>
              Changer le mot de passe
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
