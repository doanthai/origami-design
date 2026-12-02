import type { ReactNode, CSSProperties, MouseEvent } from 'react';
import { Icon, type IconName } from './Icon';
import { difficultyOf, type Model } from '../data/content';
import { difficultyLabel } from '../data/strings';

/* ── Buttons ── */
/** `reward` = coin / gift earning actions (review B3: warm reward zone). */
type BtnVariant = 'primary' | 'reward' | 'secondary' | 'tonal' | 'tonal-surface' | 'text';
export function Button({
  children, variant = 'primary', size = 'lg', icon, trailing, full, disabled, onClick, className = '', ariaLabel,
}: {
  children: ReactNode;
  variant?: BtnVariant;
  size?: 'lg' | 'md' | 'sm';
  icon?: IconName;
  trailing?: IconName;
  full?: boolean;
  disabled?: boolean;
  onClick?: (e: MouseEvent) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const cls = ['btn', 'press', `btn--${variant}`, size !== 'lg' && `btn--${size}`, full && 'btn--full', disabled && 'btn--disabled', 't-button', className]
    .filter(Boolean).join(' ');
  const isz = size === 'sm' ? 18 : 20;
  return (
    <button type="button" className={cls} disabled={disabled} aria-label={ariaLabel}
      onClick={(e) => { e.stopPropagation(); onClick?.(e); }}>
      {icon && <Icon name={icon} size={isz} />}
      <span>{children}</span>
      {trailing && <Icon name={trailing} size={isz} />}
    </button>
  );
}

export function IconButton({ icon, label, onClick, dot, coach }: { icon: IconName; label: string; onClick?: () => void; dot?: boolean; coach?: string }) {
  return (
    <button type="button" className="icon-btn press" aria-label={label} onClick={onClick} data-coach={coach}>
      <span className="icon-btn__disc"><Icon name={icon} size={22} /></span>
      {dot && <span className="icon-btn__dot" aria-hidden />}
    </button>
  );
}

export function LinkAction({ children, onClick, icon = 'chevronRight' }: { children: ReactNode; onClick: () => void; icon?: IconName }) {
  return (
    <button type="button" className="link-action press t-button" onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <span>{children}</span>
      <Icon name={icon} size={18} />
    </button>
  );
}

export function SectionHeader({ title, onSeeAll, seeAllLabel = 'See all', id }: { title: string; onSeeAll?: () => void; seeAllLabel?: string; id?: string }) {
  return (
    <div className="section-head">
      <h2 className="section-head__title t-section" id={id}>{title}</h2>
      {onSeeAll && <LinkAction onClick={onSeeAll}>{seeAllLabel}</LinkAction>}
    </div>
  );
}

/* ── Organic paper blob (decorative backdrop; content art stays geometric) ── */
const BLOBS = [
  'M43.6,-58.6C56.1,-50.4,65.4,-37.2,70.4,-22.3C75.4,-7.4,76.1,9.2,70.2,22.9C64.3,36.6,51.9,47.4,38.2,55.6C24.5,63.8,9.6,69.4,-5.9,71.2C-21.4,73,-37.5,71,-49.6,62.6C-61.7,54.2,-69.8,39.4,-72.6,24C-75.4,8.6,-72.9,-7.4,-66.3,-21.1C-59.7,-34.8,-49,-46.2,-36.4,-54.4C-23.8,-62.6,-9.4,-67.6,3.6,-71.9C16.6,-76.2,31.1,-66.8,43.6,-58.6Z',
  'M50.5,-63.1C63.6,-52.5,71.1,-35.2,73.6,-17.8C76.1,-0.4,73.6,17.1,65.6,31.3C57.6,45.5,44.1,56.4,28.9,63.5C13.7,70.6,-3.2,73.9,-19.6,70.6C-36,67.3,-51.9,57.4,-62.4,43.1C-72.9,28.8,-78,10.1,-75.4,-7.2C-72.8,-24.5,-62.5,-40.4,-48.7,-51.1C-34.9,-61.8,-17.5,-67.3,0.8,-68.3C19.1,-69.3,37.4,-73.7,50.5,-63.1Z',
];
export function Blob({ variant = 0, className, style }: { variant?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`blob ${className ?? ''}`} style={style} viewBox="-80 -80 160 160" aria-hidden preserveAspectRatio="none">
      <path d={BLOBS[variant % BLOBS.length]} fill="currentColor" />
    </svg>
  );
}

/* ── Model art: transparent cutout; missing thumbnail ⇒ crane glyph (same fallback as ModelThumb.kt) ── */
export function ModelArt({ model, src, alt, className, style }: { model?: Model | null; src?: string | null; alt?: string; className?: string; style?: CSSProperties }) {
  const url = src ?? model?.thumb ?? null;
  if (!url) {
    return (
      <span className={className} style={{ display: 'grid', placeItems: 'center', color: 'var(--c-primary)', opacity: 0.55, ...style }} role="img" aria-label={alt ?? model?.name}>
        <Icon name="crane" size={40} />
      </span>
    );
  }
  return <img src={url} alt={alt ?? model?.name ?? ''} className={className} style={style} loading="lazy" draggable={false} />;
}

/* ── Difficulty: colour + pip count + label (never colour alone) ── */
export function DifficultyBadge({ model }: { model: Model }) {
  const d = difficultyOf(model);
  const on = d === 'easy' ? 1 : d === 'medium' ? 2 : 3;
  return (
    <span className={`diff diff--${d} t-meta`}>
      <span className="diff__pips" aria-hidden>
        {[1, 2, 3].map((i) => <span key={i} className={`diff__pip ${i <= on ? 'diff__pip--on' : ''}`} />)}
      </span>
      {difficultyLabel(d)}
    </span>
  );
}

export function LockBadge({ price }: { price: number }) {
  return (
    <span className="lock-badge t-meta tabular" aria-label={`Locked · ${price} coins`}>
      <Icon name="lock" size={12} strokeWidth={2.4} />
      {price}
      <Icon name="coin" size={14} />
    </span>
  );
}

export function ProgressBar({ value, onSurface, label, tone }: { value: number; onSurface?: boolean; label?: string; tone?: 'game' }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={`progress ${onSurface ? 'progress--on-surface' : ''} ${tone ? `progress--${tone}` : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label}>
      <div className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function FavButton({ on, onToggle, label, ghost }: { on: boolean; onToggle: () => void; label: string; ghost?: boolean }) {
  return (
    <button type="button" className={`fav-btn ${ghost ? 'fav-btn--ghost' : ''}`} aria-pressed={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
      <span className="fav-btn__disc"><Icon name={on ? 'heartFilled' : 'heart'} size={18} /></span>
    </button>
  );
}

export function Chip({ label, selected, lead, onClick }: { label: string; selected?: boolean; lead?: IconName; onClick: () => void }) {
  return (
    <button type="button" className={`chip press t-support ${selected ? 'chip--selected' : ''}`} aria-pressed={selected} onClick={onClick} style={{ fontWeight: 600 }}>
      {selected ? <Icon name="check" size={16} /> : lead && <Icon name={lead} size={16} className="chip__lead" />}
      {label}
    </button>
  );
}
