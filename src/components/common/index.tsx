// src/components/common/index.tsx
// Composants UI réutilisables : Button, Alert, Spinner, Badge,
// EmptyState, ConfirmModal, SearchInput, Pagination.


import React, { useEffect, useRef } from 'react';


// Bouton

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    border: '2px solid transparent',
    borderRadius: 'var(--radius-md)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.65 : 1,
    transition: 'all var(--transition-fast)',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
  };

  const sizeStyle: React.CSSProperties = {
    sm: { padding: '0.375rem 0.875rem', fontSize: 'var(--fs-sm)' },
    md: { padding: '0.625rem 1.25rem', fontSize: 'var(--fs-base)' },
    lg: { padding: '0.875rem 1.75rem', fontSize: 'var(--fs-lg)' },
  }[size];

  const variantStyle: React.CSSProperties = {
    primary: {
      background: 'var(--color-primary)',
      color: 'var(--color-text-inverse)',
      borderColor: 'var(--color-primary)',
    },
    secondary: {
      background: 'var(--color-bg-subtle)',
      color: 'var(--color-text)',
      borderColor: 'var(--color-border)',
    },
    danger: {
      background: 'var(--color-error)',
      color: 'var(--color-text-inverse)',
      borderColor: 'var(--color-error)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--color-primary)',
      borderColor: 'transparent',
    },
    outline: {
      background: 'transparent',
      color: 'var(--color-primary)',
      borderColor: 'var(--color-primary)',
    },
  }[variant];

  return (
    <button
      disabled={disabled || loading}
      style={{ ...baseStyle, ...sizeStyle, ...variantStyle, ...style }}
      {...props}
    >
      {loading ? <Spinner size={14} color="currentColor" /> : icon}
      {children}
    </button>
  );
}


// Alerte — messages d'erreur en orange (daltonien-friendly)

interface AlertProps {
  type: 'error' | 'success' | 'info' | 'warning';
  children: React.ReactNode;
  onClose?: () => void;
}

export function Alert({ type, children, onClose }: AlertProps) {
  const styles: Record<string, React.CSSProperties> = {
    error: {
      background: 'var(--color-error-bg)',
      borderColor: 'var(--color-error-border)',
      color: 'var(--color-error)',
    },
    success: {
      background: 'var(--color-success-bg)',
      borderColor: 'var(--color-success-border)',
      color: 'var(--color-success)',
    },
    info: {
      background: 'var(--color-primary-light)',
      borderColor: 'var(--color-primary)',
      color: 'var(--color-primary-dark)',
    },
    warning: {
      background: 'var(--color-warning-bg)',
      borderColor: 'var(--color-warning)',
      color: 'var(--color-warning)',
    },
  };

  const icons: Record<string, string> = {
    error: '⚠️',
    success: 'ℹ️',
    info: 'ℹ️',
    warning: '⚠️',
  };

  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        padding: '0.875rem 1rem',
        border: '1.5px solid',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--fs-sm)',
        fontWeight: 500,
        ...styles[type],
      }}
    >
      <span aria-hidden="true" style={{ fontSize: '1rem', flexShrink: 0 }}>
        {icons[type]}
      </span>
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Fermer"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'currentColor',
            fontSize: '1.1rem',
            lineHeight: 1,
            opacity: 0.7,
            padding: '0 0.25rem',
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}


// spinner

interface SpinnerProps {
  size?: number;
  color?: string;
}

export function Spinner({ size = 32, color = 'var(--color-primary)' }: SpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: 'spin 0.8s linear infinite' }}
      aria-label="Chargement…"
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}


// Badge — étiquettes colorées

interface BadgeProps {
  children: React.ReactNode;
  bg?: string;
  color?: string;
}

export function Badge({ children, bg = 'var(--color-primary-light)', color = 'var(--color-primary)' }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.2rem 0.65rem',
        borderRadius: 'var(--radius-full)',
        background: bg,
        color,
        fontSize: 'var(--fs-xs)',
        fontWeight: 600,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}


// Empty State

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = '', title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-16) var(--space-8)',
        textAlign: 'center',
        gap: 'var(--space-4)',
      }}
    >
      <span style={{ fontSize: '3.5rem' }}>{icon}</span>
      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', color: 'var(--color-text)' }}>
        {title}
      </h3>
      {description && (
        <p style={{ color: 'var(--color-text-muted)', maxWidth: '40ch' }}>{description}</p>
      )}
      {action}
    </div>
  );
}


// Confirmer Modal

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
  danger = false,
}: ConfirmModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Fermer sur Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onCancel(); }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(2px)',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        style={{
          background: 'var(--color-bg-card)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          maxWidth: '440px',
          width: '90%',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <h2
          id="modal-title"
          style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--fs-xl)', marginBottom: 'var(--space-3)' }}
        >
          {title}
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>{message}</p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}


// Entrée de recherche

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSearch?: () => void;
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher…', onSearch }: SearchInputProps) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', left: '0.875rem',
          color: 'var(--color-text-muted)', fontSize: '1rem', pointerEvents: 'none',
        }}
      >
        
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && onSearch) onSearch(); }}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '0.625rem 0.875rem 0.625rem 2.5rem',
          border: '1.5px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-bg)',
          color: 'var(--color-text)',
          fontSize: 'var(--fs-base)',
          transition: 'border-color var(--transition-fast)',
          outline: 'none',
        }}
        onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary)'; }}
        onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)'; }}
      />
    </div>
  );
}


// Form field wrapper

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, required, error, hint, children }: FieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <label
        htmlFor={htmlFor}
        style={{
          fontSize: 'var(--fs-sm)',
          fontWeight: 600,
          color: error ? 'var(--color-error)' : 'var(--color-text)',
        }}
      >
        {label}
        {required && <span style={{ color: 'var(--color-error)', marginLeft: '0.25rem' }}>*</span>}
      </label>
      {children}
      {hint && !error && (
        <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-text-muted)' }}>{hint}</span>
      )}
      {error && (
        <span role="alert" style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-error)', fontWeight: 500 }}>
          ⚠ {error}
        </span>
      )}
    </div>
  );
}


// INPUT STYLE HELPER (réutilisable dans les formulaires)// aide au style d'entrée - input style helper (réutilisable dans les formulaires)

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.625rem 0.875rem',
  border: '1.5px solid var(--color-border)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--color-bg)',
  color: 'var(--color-text)',
  fontSize: 'var(--fs-base)',
  transition: 'border-color var(--transition-fast)',
  outline: 'none',
};


// squelette des cards(chargement)

export function CardSkeleton() {
  return (
    <div
      style={{
        background: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
          border-radius: 4px;
        }
      `}</style>
      <div className="skeleton" style={{ height: '180px' }} />
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="skeleton" style={{ height: '20px', width: '75%' }} />
        <div className="skeleton" style={{ height: '14px', width: '100%' }} />
        <div className="skeleton" style={{ height: '14px', width: '60%' }} />
        <div className="skeleton" style={{ height: '36px', width: '40%', marginTop: '0.5rem' }} />
      </div>
    </div>
  );
}


// barre de progression

interface ProgressBarProps {
  value: number; // 0–100
  label?: string;
  color?: string;
}

export function ProgressBar({ value, label, color = 'var(--color-primary)' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
          <span style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)' }}>{label}</span>
          <span style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color }}>{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          height: '8px',
          background: 'var(--color-border)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${clamped}%`,
            background: color,
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.6s ease',
          }}
        />
      </div>
    </div>
  );
}
