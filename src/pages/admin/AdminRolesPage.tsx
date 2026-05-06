// src/pages/admin/AdminRolesPage.tsx
// Gestion des rôles par l'admin
// Affiche la liste des rôles, permet création/modification/suppression


import React, { useEffect, useState } from 'react';
import { roleService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import apiClient from '../../api/client';
import {
  Alert,
  Badge,
  Button,
  ConfirmModal,
  Field,
  inputStyle,
  Spinner,
} from '../../components/common';
import type { Role } from '../../types';

export function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Formulaire création/édition
  const [editRole, setEditRole] = useState<Role | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [nomRole, setNomRole] = useState('');
  const [saving, setSaving] = useState(false);

  // Suppression
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Chargement initial
  useEffect(() => {
    chargerRoles();
  }, []);

  const chargerRoles = async () => {
    setLoading(true);
    try {
      const res = await roleService.getAll();
      setRoles(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const ouvrirCreation = () => {
    setEditRole(null);
    setNomRole('');
    setShowForm(true);
  };

  const ouvrirEdition = (role: Role) => {
    setEditRole(role);
    setNomRole(role.nom);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nomRole.trim()) {
      setError('Le nom du rôle est obligatoire.');
      return;
    }

    setSaving(true);
    try {
      if (editRole) {
        // PUT /api/Role/:id
        await apiClient.put(`/Role/${editRole.id}`, { id: editRole.id, nom: nomRole.trim() });
        setSuccess(`Rôle "${nomRole}" mis à jour.`);
      } else {
        // POST /api/Role
        await apiClient.post('/Role', { nom: nomRole.trim() });
        setSuccess(`Rôle "${nomRole}" créé.`);
      }
      await chargerRoles();
      setShowForm(false);
      setNomRole('');
      setEditRole(null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/Role/${deleteId}`);
      setRoles((prev) => prev.filter((r) => r.id !== deleteId));
      setDeleteId(null);
      setSuccess('Rôle supprimé.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  // Couleurs de badge selon le nom du rôle
  const getRoleBadgeStyle = (nom: string): { bg: string; color: string } => {
    switch (nom) {
      case 'Admin':
        return { bg: '#FCE4EC', color: '#880E4F' };
      case 'Formateur':
        return { bg: '#E3F2FD', color: '#0D47A1' };
      case 'Apprenant':
        return { bg: '#F1F8E9', color: '#33691E' };
      default:
        return { bg: '#F5F5F5', color: '#616161' };
    }
  };

  if (loading) {
    return (
      <div
        className="container"
        style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--space-16)' }}
      >
        <Spinner size={48} />
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '720px', margin: '0 auto' }}>
      {/* En-tête */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-6)',
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--fs-3xl)',
              fontWeight: 700,
            }}
          >
             Gestion des rôles
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
            {roles.length} rôle{roles.length !== 1 ? 's' : ''} défini{roles.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button variant="primary" onClick={ouvrirCreation}>
          Nouveau rôle
        </Button>
      </div>

      {/* Messages */}
      {error && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert type="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}
      {success && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert type="success" onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        </div>
      )}

      {/* Avertissement rôles système */}
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <Alert type="warning">
           Les rôles <strong>Admin (1)</strong>, <strong>Formateur (2)</strong> et{' '}
          <strong>Apprenant (3)</strong> sont des rôles système. Les modifier ou les
          supprimer peut rendre l'application instable.
        </Alert>
      </div>

      {/* Formulaire inline */}
      {showForm && (
        <div
          style={{
            background: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-primary)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            marginBottom: 'var(--space-5)',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 600,
              marginBottom: 'var(--space-4)',
            }}
          >
            {editRole ? `Modifier « ${editRole.nom} »` : 'Nouveau rôle'}
          </h2>
          <form
            onSubmit={handleSave}
            noValidate
            style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-end' }}
          >
            <Field label="Nom du rôle" htmlFor="role-nom" required style={{ flex: 1 } as React.CSSProperties}>
              <input
                id="role-nom"
                type="text"
                value={nomRole}
                onChange={(e) => setNomRole(e.target.value)}
                placeholder="Ex : Modérateur"
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-primary)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--color-border)';
                }}
              />
            </Field>
            <Button type="submit" variant="primary" loading={saving}>
              {editRole ? 'Enregistrer' : 'Créer'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowForm(false);
                setEditRole(null);
                setNomRole('');
              }}
            >
              Annuler
            </Button>
          </form>
        </div>
      )}

      {/* Liste des rôles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {roles.map((role) => {
          const badgeStyle = getRoleBadgeStyle(role.nom);
          const estSysteme = role.id <= 3;

          return (
            <div
              key={role.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-4)',
                padding: 'var(--space-4) var(--space-5)',
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {/* ID */}
              <div
                style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '50%',
                  background: 'var(--color-bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: 'var(--fs-sm)',
                  color: 'var(--color-text-muted)',
                  flexShrink: 0,
                }}
                aria-label={`ID : ${role.id}`}
              >
                #{role.id}
              </div>

              {/* Nom + badge */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontWeight: 600,
                      fontSize: 'var(--fs-base)',
                    }}
                  >
                    {role.nom}
                  </span>
                  <Badge bg={badgeStyle.bg} color={badgeStyle.color}>
                    {role.nom}
                  </Badge>
                  {estSysteme && (
                    <Badge bg="#FFF3E0" color="#E65100">
                      Système
                    </Badge>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <Button variant="outline" size="sm" onClick={() => ouvrirEdition(role)}>
                   Modifier
                </Button>
                {!estSysteme && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(role.id)}
                    style={{ color: 'var(--color-error)' }}
                  >
                    🗑 Supprimer
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal confirmation suppression */}
      <ConfirmModal
        isOpen={deleteId !== null}
        title="Supprimer le rôle"
        message="Cette action est irréversible. Les utilisateurs ayant ce rôle devront être réassignés manuellement."
        confirmLabel={deleting ? 'Suppression…' : 'Supprimer'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </div>
  );
}
