import React, { ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

export const AmbientBackground: React.FC = () => null;


// ── Page Canvas ────────────────────────────────────────────────────────────────
export const PageCanvas: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    className={`page-canvas ${className}`}
    style={{ position: 'relative', zIndex: 2, minHeight: '100vh' }}
  >
    <AmbientBackground />
    <div style={{ position: 'relative', zIndex: 3 }}>
      {children}
    </div>
  </div>
);

// ── Page Header ────────────────────────────────────────────────────────────────
export const PageHeader: React.FC<{
  title: string;
  titleItalic?: string;
  subtitle?: string;
}> = ({ title, titleItalic, subtitle }) => (
  <div style={{ textAlign: 'center', paddingBottom: '48px' }}>
    <h1 style={{
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 400,
      fontSize: 'clamp(36px, 5vw, 68px)',
      lineHeight: 1.1,
      letterSpacing: '-0.03em',
      color: 'var(--text-main)',
      margin: '0 0 4px 0',
    }}>
      {title}
    </h1>
    {titleItalic && (
      <p style={{
        fontFamily: '"Playfair Display", Georgia, serif',
        fontWeight: 400,
        fontStyle: 'italic',
        fontSize: 'clamp(32px, 4.5vw, 60px)',
        lineHeight: 1.1,
        letterSpacing: '-0.03em',
        color: 'var(--text-main)',
        opacity: 0.65,
        margin: '0 0 20px 0',
      }}>
        {titleItalic}
      </p>
    )}
    {subtitle && (
      <p style={{
        fontFamily: '"Inter", system-ui, sans-serif',
        fontWeight: 300,
        fontSize: 'clamp(14px, 1.3vw, 17px)',
        color: 'var(--text-sec)',
        maxWidth: '460px',
        margin: '0 auto',
        lineHeight: 1.7,
      }}>
        {subtitle}
      </p>
    )}
    <div style={{
      width: '32px',
      height: '1px',
      background: 'var(--text-muted)',
      opacity: 0.35,
      margin: '20px auto 0',
    }} />
  </div>
);

// ── Glass Card ────────────────────────────────────────────────────────────────
export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`glass-card p-8 ${className}`}>
    {children}
  </div>
);

// ── Button ────────────────────────────────────────────────────────────────────
export const Button: React.FC<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'tidal' }> = ({
  children,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const base = "relative px-8 py-4 rounded-xl font-medium tracking-wide transition-all duration-500 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: `bg-textMain text-background shadow-[0_4px_14px_-2px_rgba(0,0,0,0.14)] hover:shadow-[0_8px_24px_-4px_rgba(0,0,0,0.20)] hover:-translate-y-[1px] active:scale-[0.99]`,
    tidal: `glass-card text-textMain hover:shadow-[0_12px_24px_-6px_rgba(0,0,0,0.10)] hover:-translate-y-[2px] transition-all duration-700`,
    secondary: `bg-transparent border border-borderDim text-textSec hover:bg-surface hover:text-textMain`,
    ghost: `bg-transparent text-textSec hover:text-textMain hover:bg-surface/50`,
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      <span className="relative z-10 flex items-center gap-2 font-medium">{children}</span>
    </button>
  );
};

// ── Input ─────────────────────────────────────────────────────────────────────
export const Input = React.forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <div className="relative group w-full">
      <input
        ref={ref}
        className={`w-full bg-transparent border-b border-borderDim px-0 py-4 text-textMain text-lg placeholder-textMuted/60 focus:outline-none focus:border-textMain/50 transition-all duration-500 ease-out font-light ${className}`}
        {...props}
      />
    </div>
  )
);

Input.displayName = 'Input';