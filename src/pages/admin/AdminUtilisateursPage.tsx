// src/pages/admin/AdminUtilisateursPage.tsx
// Gestion des users par l'admin 
// CRUD complet : liste, créer, modifier rôle, supprimer.


import React, { useEffect, useState } from 'react';
import { utilisateurService, roleService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Badge, Button, ConfirmModal, Field, inputStyle, Spinner } from '../../components/common';
import type { Role, RoleId, UtilisateurAdmin, UtilisateurCreatePayload } from '../../types';


// Page liste users

export function AdminUtilisateursPage() {
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurAdmin[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal création
  const [showCreate, setShowCreate] = useState(false);

  // Modal suppression
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Recherche locale
  const [search, setSearch] = useState('');

  // Chargement initial
  useEffect(() => {
    Promise.all([utilisateurService.getAll(), roleService.getAll()])
      .then(([uRes, rRes]) => {
        setUtilisateurs(uRes.data);
        setRoles(rRes.data);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await utilisateurService.delete(deleteId);
      setUtilisateurs((prev) => prev.filter((u) => u.id !== deleteId));
      setSuccess('Utilisateur supprimé.');
      setDeleteId(null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleCreated = (newUser: UtilisateurAdmin) => {
    setUtilisateurs((prev) => [...prev, newUser]);
    setShowCreate(false);
    setSuccess('Utilisateur créé avec succès.');
  };

  // Filtrage local par nom/email
  const filtered = utilisateurs.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.nom.toLowerCase().includes(q) ||
      u.prenom.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const getRoleBadge = (roleNom: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      Admin: { bg: '#FCE4EC', color: '#880E4F' },
      Formateur: { bg: '#E3F2FD', color: '#0D47A1' },
      Apprenant: { bg: '#F1F8E9', color: '#33691E' },
    };
    const s = styles[roleNom] ?? { bg: '#F5F5F5', color: '#616161' };
    return <Badge bg={s.bg} color={s.color}>{roleNom}</Badge>;
  };

  if (loading) return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}>
      <Spinner size={48} />
    </div>
  );

  return (
    <div className="container">
      {/* En-tête */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>
            Gestion des utilisateurs
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
            {utilisateurs.length} utilisateur{utilisateurs.length !== 1 ? 's' : ''} enregistré{utilisateurs.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowCreate(true)}>Nouvel utilisateur</Button>
      </div>

      {error && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}
      {success && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="success" onClose={() => setSuccess(null)}>{success}</Alert></div>}

      {/* Recherche */}
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Rechercher par nom ou email…"
          style={{ ...inputStyle, maxWidth: '400px' }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
        />
      </div>

      {/* Tableau */}
      <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--color-bg-card)' }}>
          <thead>
            <tr style={{ background: 'var(--color-bg-subtle)', borderBottom: '2px solid var(--color-border)' }}>
              {['Nom', 'Prénom', 'Email', 'Rôle', 'Portfolio', 'Actions'].map((col) => (
                <th key={col} style={{ padding: 'var(--space-3) var(--space-4)', textAlign: 'left', fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  Aucun utilisateur trouvé.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr
                  key={u.id}
                  style={{ borderBottom: '1px solid var(--color-border)', transition: 'background var(--transition-fast)' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--color-bg-subtle)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent'; }}
                >
                  <td style={{ padding: 'var(--space-3) var(--space-4)', fontWeight: 600 }}>{u.nom}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{u.prenom}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)', color: 'var(--color-text-muted)', fontSize: 'var(--fs-sm)' }}>{u.email}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>{getRoleBadge(u.roleNom)}</td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    {u.lienPortfolio ? (
                      <a href={u.lienPortfolio} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', fontSize: 'var(--fs-xs)' }}>
                        🔗 Voir
                      </a>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--fs-xs)' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: 'var(--space-3) var(--space-4)' }}>
                    <button
                      onClick={() => setDeleteId(u.id)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--color-error)', fontSize: 'var(--fs-sm)', fontWeight: 600,
                      }}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal suppression */}
      <ConfirmModal
        isOpen={deleteId !== null}
        title="Supprimer l'utilisateur"
        message="Cette action est irréversible. L'utilisateur perdra l'accès à la plateforme."
        confirmLabel={deleting ? 'Suppression…' : 'Supprimer'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />

      {/* Modal création */}
      {showCreate && (
        <CreateUserModal
          roles={roles}
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}


// Modal create users

interface CreateUserModalProps {
  roles: Role[];
  onClose: () => void;
  onCreated: (user: UtilisateurAdmin) => void;
}

function CreateUserModal({ roles, onClose, onCreated }: CreateUserModalProps) {
  const [form, setForm] = useState<UtilisateurCreatePayload>({
    nom: '',
    prenom: '',
    email: '',
    motDePasse: '',
    roleId: 3 as RoleId,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof UtilisateurCreatePayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({
        ...f,
        [field]: field === 'roleId' ? parseInt(e.target.value, 10) as RoleId : e.target.value,
      }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.nom || !form.prenom || !form.email || !form.motDePasse) {
      setError('Tous les champs obligatoires doivent être remplis.');
      return;
    }
    if (form.motDePasse.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    try {
      await utilisateurService.create(form);
      // Rafraîchir la liste
      const all = await utilisateurService.getAll();
      const nouveau = all.data.find((u) => u.email === form.email.toLowerCase());
      if (nouveau) onCreated(nouveau);
      else onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(2px)',
      }}
    >
      <div
        role="dialog" aria-modal="true" aria-label="Créer un utilisateur"
        style={{
          background: 'var(--color-bg-card)', borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)', maxWidth: '480px', width: '90%',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', fontWeight: 700, marginBottom: 'var(--space-5)' }}>
          Créer un utilisateur
        </h2>

        {error && <div style={{ marginBottom: 'var(--space-4)' }}><Alert type="error" onClose={() => setError(null)}>{error}</Alert></div>}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <Field label="Nom" htmlFor="c-nom" required>
              <input id="c-nom" type="text" value={form.nom} onChange={update('nom')} placeholder="Dupont" style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>
            <Field label="Prénom" htmlFor="c-prenom" required>
              <input id="c-prenom" type="text" value={form.prenom} onChange={update('prenom')} placeholder="Jean" style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
            </Field>
          </div>

          <Field label="Email" htmlFor="c-email" required>
            <input id="c-email" type="email" value={form.email} onChange={update('email')} placeholder="jean.dupont@exemple.com" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Mot de passe" htmlFor="c-mdp" required hint="Minimum 8 caractères">
            <input id="c-mdp" type="password" value={form.motDePasse} onChange={update('motDePasse')} placeholder="••••••••" style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }} />
          </Field>

          <Field label="Rôle" htmlFor="c-role" required>
            <select id="c-role" value={form.roleId} onChange={update('roleId')} style={{ ...inputStyle, cursor: 'pointer' }}>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
            </select>
          </Field>

          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" type="button" onClick={onClose}>Annuler</Button>
            <Button variant="primary" type="submit" loading={loading}>Créer</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
