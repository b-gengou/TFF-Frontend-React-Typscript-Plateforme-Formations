// ============================================================
// src/pages/admin/AdminDashboardPage.tsx
//
// Tableau de bord administrateur : statistiques générales
// (nombre d'utilisateurs, formations, inscriptions).
// ============================================================

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { utilisateurService, formationService } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { Alert, Spinner } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

interface StatCard {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  bg: string;
  to: string;
}

export function AdminDashboardPage() {
  const { user } = useAuth();

  const [utilisateursCount, setUtilisateursCount] = useState<number | null>(null);
  const [formationsCount, setFormationsCount] = useState<number | null>(null);
  const [formationsPubliques, setFormationsPubliques] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      utilisateurService.getAll(),
      formationService.getAll(),
    ])
      .then(([uRes, fRes]) => {
        setUtilisateursCount(uRes.data.length);
        setFormationsCount(fRes.data.length);
        setFormationsPubliques(fRes.data.filter((f) => f.estPublique).length);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const stats: StatCard[] = [
    {
      icon: '',
      label: 'Utilisateurs',
      value: utilisateursCount ?? '…',
      color: '#0D47A1',
      bg: '#E3F2FD',
      to: '/admin/utilisateurs',
    },
    {
      icon: '',
      label: 'Formations totales',
      value: formationsCount ?? '…',
      color: '#4527A0',
      bg: '#EDE7F6',
      to: '/',
    },
    {
      icon: '',
      label: 'Formations publiques',
      value: formationsPubliques ?? '…',
      color: '#E65100',
      bg: '#FFF3E0',
      to: '/',
    },
    {
      icon: '',
      label: 'Rôles définis',
      value: 3,
      color: '#880E4F',
      bg: '#FCE4EC',
      to: '/admin/roles',
    },
  ];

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
    <div className="container">
      {/* En-tête */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--fs-3xl)',
            fontWeight: 700,
          }}
        >
          🛠 Tableau de bord
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
          Bonjour {user?.prenom} — vue d'ensemble de la plateforme
        </p>
      </div>

      {error && (
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <Alert type="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {/* Cartes statistiques */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-5)',
          marginBottom: 'var(--space-10)',
        }}
      >
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            style={{ textDecoration: 'none' }}
          >
            <div
              style={{
                background: stat.bg,
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-6)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
                border: `1px solid ${stat.color}20`,
                transition: 'transform var(--transition-base), box-shadow var(--transition-base)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-2px)';
                el.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(0)';
                el.style.boxShadow = 'none';
              }}
            >
              <span style={{ fontSize: '2rem' }} aria-hidden="true">
                {stat.icon}
              </span>
              <div
                style={{
                  fontSize: 'var(--fs-3xl)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  color: stat.color,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontSize: 'var(--fs-sm)',
                  fontWeight: 600,
                  color: stat.color,
                  opacity: 0.8,
                }}
              >
                {stat.label}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Actions rapides */}
      <h2
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'var(--fs-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-4)',
        }}
      >
        Actions rapides
      </h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        {[
          {
            icon: '📋',
            label: 'Créer une formation',
            desc: 'Ajouter une nouvelle formation au catalogue',
            to: '/formations/creer',
          },
          {
            icon: '🕺',
            label: 'Gérer les utilisateurs',
            desc: 'Voir, créer, modifier ou supprimer des comptes',
            to: '/admin/utilisateurs',
          },
          {
            icon: '🔐️',
            label: 'Gérer les rôles',
            desc: 'Administrer les rôles de la plateforme',
            to: '/admin/roles',
          },
          {
            icon: '📘',
            label: 'Voir le catalogue',
            desc: 'Parcourir toutes les formations disponibles',
            to: '/',
          },
        ].map((action) => (
          <Link
            key={action.label}
            to={action.to}
            style={{ textDecoration: 'none' }}
          >
            <div
              style={{
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
                transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.borderColor = 'var(--color-primary)';
                el.style.boxShadow = 'var(--shadow-sm)';
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.borderColor = 'var(--color-border)';
                el.style.boxShadow = 'none';
              }}
            >
              <span style={{ fontSize: '1.75rem' }} aria-hidden="true">
                {action.icon}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                }}
              >
                {action.label}
              </span>
              <span
                style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)' }}
              >
                {action.desc}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
