import image1 from '../../assets/pictures/1.jpg';
import image2 from '../../assets/pictures/2.jpg';
import image3 from '../../assets/pictures/3.jpg';
import image4 from '../../assets/pictures/4.jpg';
import image5 from '../../assets/pictures/5.jpg';
import image6 from '../../assets/pictures/6.jpg';
import image7 from '../../assets/pictures/7.jpg';
import image8 from '../../assets/pictures/8.jpg';
import image9 from '../../assets/pictures/9.jpg';
import image10 from '../../assets/pictures/10.jpg';
import image11 from '../../assets/pictures/11.jpg';
import image12 from '../../assets/pictures/12.jpg';
import image13 from '../../assets/pictures/13.jpg';
import image14 from '../../assets/pictures/14.jpg';
import image15 from '../../assets/pictures/15.jpg';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Formation, FormationFilters } from '../../types';
import { NIVEAUX, LANGUES } from '../../types';
import { formatDuree, getFormationImage, getNiveauStyle, truncate } from '../../utils';
import { Badge, Button, SearchInput } from '../common';

// Mapping des images locales
const localImages: Record<string, string> = {
  '1': image1,
  '2': image2,
  '3': image3,
  '4': image4,
  '5': image5,
  '6': image6,
  '7': image7,
  '8': image8,
  '9': image9,
  '10': image10,
  '11': image11,
  '12': image12,
  '13': image13,
  '14': image14,
  '15': image15,
};

// ============================================================
// FORMATION CARD
// ============================================================
interface FormationCardProps {
  formation: Formation;
  inscrit?: boolean;
}

export function FormationCard({ formation, inscrit = false }: FormationCardProps) {
  const duree = formatDuree(formation.dureeMinutes);
  const niveauStyle = getNiveauStyle(formation.niveau);

  return (
    <article
      style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-sm)',
        transition: 'box-shadow var(--transition-base), transform var(--transition-base)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.boxShadow = 'var(--shadow-md)';
        el.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.boxShadow = 'var(--shadow-sm)';
        el.style.transform = 'translateY(0)';
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: '180px', flexShrink: 0 }}>
        <img
          src={getFormationImage(formation.imageUrl, formation.id)}
          alt={`Image de la formation : ${formation.titre}`}
          onError={(e) => {
            const imgElement = e.target as HTMLImageElement;
            imgElement.src = localImages[formation.id] || `https://picsum.photos/seed/f${formation.id}/800/450`;
          }}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Badges superposés sur l'image */}
        <div style={{ position: 'absolute', top: '0.625rem', left: '0.625rem', display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
          {formation.niveau && (
            <Badge bg={niveauStyle.bg} color={niveauStyle.color}>{niveauStyle.label}</Badge>
          )}
          {!formation.estPublique && (
            <Badge bg="#263238" color="#B0BEC5">🔒 Privée</Badge>
          )}
        </div>
        {/* Badge inscrit */}
        {inscrit && (
          <div
            style={{
              position: 'absolute', top: '0.625rem', right: '0.625rem',
              background: 'var(--color-primary)', color: '#fff',
              fontSize: 'var(--fs-xs)', fontWeight: 700,
              padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)',
            }}
          >
            ✓ Inscrit
          </div>
        )}
      </div>

      {/* Corps */}
      <div
        style={{
          padding: 'var(--space-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)',
          flex: 1,
        }}
      >
        {/* Titre */}
        <h2
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'var(--fs-lg)',
            fontWeight: 600,
            lineHeight: 1.3,
            color: 'var(--color-text)',
          }}
        >
          {formation.titre}
        </h2>

        {/* Description */}
        {formation.description && (
          <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
            {truncate(formation.description, 110)}
          </p>
        )}

        {/* Métadonnées */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'auto' }}>
          {/* Durée : affichée en minutes ET en HH-MM */}
          {formation.dureeMinutes && (
            <span
              title={`Durée : ${duree.long}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: 'var(--fs-xs)',
                color: 'var(--color-text-muted)',
              }}
            >
              <span aria-hidden="true">⏱</span>
              <span>{duree.court}</span>
              <span style={{ opacity: 0.6 }}>({formation.dureeMinutes} min)</span>
            </span>
          )}

          {/* Langue */}
          {formation.langue && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
              <span aria-hidden="true">🌐</span> {formation.langue}
            </span>
          )}

          {/* Mode diffusion */}
          {formation.modeDiffusion && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>
              <span aria-hidden="true">📡</span> {formation.modeDiffusion}
            </span>
          )}
        </div>

        {/* Bouton Voir les détails */}
        <Link
          to={`/formations/${formation.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            marginTop: 'var(--space-2)',
            padding: '0.6rem 1rem',
            background: 'var(--color-primary)',
            color: '#fff',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            fontSize: 'var(--fs-sm)',
            textDecoration: 'none',
            transition: 'background var(--transition-fast)',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--color-primary-dark)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--color-primary)'; }}
          aria-label={`Voir les détails de la formation : ${formation.titre}`}
        >
          Voir les détails →
        </Link>
      </div>
    </article>
  );
}

// ============================================================
// FORMATION FILTERS
// ============================================================
interface FormationFiltersProps {
  filters: FormationFilters;
  onChange: (filters: FormationFilters) => void;
  onSearch: () => void;
  loading?: boolean;
}

export function FormationFiltersPanel({ filters, onChange, onSearch, loading }: FormationFiltersProps) {
  const update = (key: keyof FormationFilters) => (value: string) =>
    onChange({ ...filters, [key]: value || undefined });

  const reset = () => onChange({});

  const hasActiveFilters = !!(filters.q || filters.niveau || filters.langue);

  return (
    <div
      style={{
        background: 'var(--color-bg-subtle)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-base)', fontWeight: 600, color: 'var(--color-text)' }}>
        🔍 Filtres de recherche
      </h2>

      {/* Recherche mot-clé */}
      <div>
        <label htmlFor="search-q" style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
          Mot-clé
        </label>
        <SearchInput
          value={filters.q ?? ''}
          onChange={update('q')}
          placeholder="Titre, description…"
          onSearch={onSearch}
        />
      </div>

      {/* Niveau */}
      <div>
        <label htmlFor="filter-niveau" style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
          Niveau
        </label>
        <select
          id="filter-niveau"
          value={filters.niveau ?? ''}
          onChange={(e) => update('niveau')(e.target.value)}
          style={{
            width: '100%',
            padding: '0.625rem 0.875rem',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-bg)',
            color: 'var(--color-text)',
            fontSize: 'var(--fs-sm)',
            cursor: 'pointer',
          }}
        >
          <option value="">Tous les niveaux</option>
          {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>

      {/* Langue */}
      <div>
        <label htmlFor="filter-langue" style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
          Langue
        </label>
        <select
          id="filter-langue"
          value={filters.langue ?? ''}
          onChange={(e) => update('langue')(e.target.value)}
          style={{
            width: '100%',
            padding: '0.625rem 0.875rem',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-bg)',
            color: 'var(--color-text)',
            fontSize: 'var(--fs-sm)',
            cursor: 'pointer',
          }}
        >
          <option value="">Toutes les langues</option>
          {LANGUES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Boutons */}
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <Button
          variant="primary"
          onClick={onSearch}
          loading={loading}
          style={{ flex: 1, justifyContent: 'center' }}
        >
          Rechercher
        </Button>
        {hasActiveFilters && (
          <Button variant="ghost" onClick={reset} title="Effacer les filtres">
            ✕ Réinitialiser
          </Button>
        )}
      </div>
    </div>
  );
}