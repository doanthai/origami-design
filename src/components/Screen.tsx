/** Screen-level building blocks shared by Phase-4 screens. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { CoinPill } from './Chrome';
import { useStore } from '../data/store';
import { S } from '../data/strings';

/** Scroll container that reports elevation (top bar shadow) — LazyColumn + derivedStateOf(scrolled). */
export function ScrollScreen({ children, onElevated, onScrollY, className = '', scrollKey, scrollRef }: {
  children: ReactNode; onElevated?: (e: boolean) => void; onScrollY?: (y: number) => void; className?: string; scrollKey?: string;
  scrollRef?: React.RefObject<HTMLDivElement>;
}) {
  const own = useRef<HTMLDivElement>(null);
  const ref = scrollRef ?? own;
  const st = useStore();
  useEffect(() => {
    const y = Number(st.route.params?.scroll ?? 0);
    if (y) requestAnimationFrame(() => ref.current?.scrollTo({ top: y }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (scrollKey && st.s.reselect?.tab === scrollKey) ref.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [st.s.reselect, scrollKey]);
  return (
    <div ref={ref} className={`screen ${className}`} onScroll={(e) => { onElevated?.(e.currentTarget.scrollTop > 8); onScrollY?.(e.currentTarget.scrollTop); }}>
      {children}
    </div>
  );
}

/** Root-tab title bar: large title + coin pill (Discover, Mini Fold, Creations). */
export function TabTitleBar({ title, elevated, children }: { title: string; elevated?: boolean; children?: ReactNode }) {
  const st = useStore();
  return (
    <header className={`top-bar ${elevated ? 'top-bar--elevated' : ''}`}>
      <h1 className="t-screen clamp-1" style={{ flex: 1 }}>{title}</h1>
      {children}
      <CoinPill coins={st.s.player.coins} showPlus={st.adsOn} onStore={() => st.navigate({ name: 'store' })} onPlus={() => st.open({ kind: 'balancePlus' })} />
    </header>
  );
}

/** Pushed-screen app bar: back · title (+ subtitle) · trailing actions. */
export function AppTopBar({ title, subtitle, onBack, elevated, trailing, center, transparent }: {
  title?: string; subtitle?: string; onBack?: () => void; elevated?: boolean; trailing?: ReactNode; center?: boolean; transparent?: boolean;
}) {
  const st = useStore();
  return (
    <header className={`top-bar app-bar ${elevated ? 'top-bar--elevated' : ''} ${transparent ? 'app-bar--transparent' : ''}`}>
      <RoundIcon icon="arrowLeft" label="Back" onClick={onBack ?? st.back} />
      <div className={`app-bar__titles ${center ? 'app-bar__titles--center' : ''}`}>
        {title && <h1 className="t-card clamp-1" style={{ fontSize: center ? undefined : 'calc(20px * var(--fs))', fontFamily: center ? undefined : 'var(--font-display)', fontWeight: center ? 700 : 600 }}>{title}</h1>}
        {subtitle && <p className="t-meta c-secondary tabular">{subtitle}</p>}
      </div>
      {trailing}
    </header>
  );
}

export function RoundIcon({ icon, label, onClick, active, plain }: { icon: IconName; label: string; onClick?: () => void; active?: boolean; plain?: boolean }) {
  return (
    <button type="button" className="icon-btn press" aria-label={label} onClick={(e) => { e.stopPropagation(); onClick?.(); }} aria-pressed={active}>
      <span className={`icon-btn__disc ${plain ? 'icon-btn__disc--plain' : ''}`} style={active ? { color: 'var(--c-error)' } : undefined}>
        <Icon name={icon} size={22} />
      </span>
    </button>
  );
}

/** Underline tabs (Creations “My photos · 2 | Favourites · 3”; Discover catalog tabs). */
export function Tabs<T extends string>({ value, items, onChange, large }: {
  value: T; items: { v: T; label: string; count?: number }[]; onChange: (v: T) => void; large?: boolean;
}) {
  return (
    <div className={`tabs ${large ? 'tabs--large' : ''}`} role="tablist">
      {items.map((it) => (
        <button key={it.v} type="button" role="tab" aria-selected={value === it.v} className="tabs__tab" onClick={() => onChange(it.v)}>
          <span className={large ? 't-section' : 't-card'}>{it.label}</span>
          {it.count != null && <span className="tabs__count t-meta tabular">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchField({ value, onChange, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) setTimeout(() => ref.current?.focus(), 250); }, [autoFocus]);
  return (
    <label className="search">
      <Icon name="search" size={20} />
      <input ref={ref} className="t-body" aria-label={placeholder} type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} enterKeyHint="search" />
      {value && (
        <button type="button" className="search__clear" aria-label="Clear search" onClick={() => onChange('')}>
          <Icon name="close" size={18} />
        </button>
      )}
    </label>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'switch--on' : ''}`} onClick={(e) => { e.stopPropagation(); onChange(!on); }}>
      <span className="switch__thumb">{on && <Icon name="check" size={14} strokeWidth={3} />}</span>
    </button>
  );
}

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="group">
      {title && <h2 className="group__title t-badge">{title}</h2>}
      <div className="group__card">{children}</div>
    </section>
  );
}

export function Row({ icon, iconBg, title, sub, value, trailing, onClick, danger }: {
  icon?: IconName; iconBg?: string; title: string; sub?: string; value?: string; trailing?: ReactNode | 'chevron'; onClick?: () => void; danger?: boolean;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`row ${onClick ? 'press' : ''}`} onClick={onClick}>
      {icon && <span className="row__icon" style={{ background: iconBg ?? 'var(--c-primary-container)', color: danger ? 'var(--c-error)' : 'var(--c-primary-strong)' }}><Icon name={icon} size={20} /></span>}
      <span className="row__body">
        <span className="t-card" style={danger ? { color: 'var(--c-error)' } : undefined}>{title}</span>
        {sub && <span className="t-support c-secondary">{sub}</span>}
      </span>
      {value && <span className="t-support c-secondary clamp-1 row__value">{value}</span>}
      {trailing === 'chevron' ? <Icon name="chevronRight" size={20} className="c-muted" /> : trailing}
    </Tag>
  );
}

export function Segmented<T extends string | number>({ value, items, onChange, label }: { value: T; items: { v: T; label: ReactNode; aria?: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {items.map((it) => (
        <button key={String(it.v)} type="button" role="radio" aria-checked={value === it.v} aria-label={it.aria}
          className={`segmented__item press ${value === it.v ? 'segmented__item--on' : ''}`} onClick={() => onChange(it.v)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Paper photo frame (PolaroidFrame): white card, square photo, caption row. Kept as the app's signature object. */
export function Polaroid({ src, caption, date, rotate = 0, size, onClick, children }: {
  src?: string; caption?: string; date?: string; rotate?: number; size?: number | string; onClick?: () => void; children?: ReactNode;
}) {
  return (
    <figure className={`polaroid ${onClick ? 'press' : ''}`} style={{ transform: rotate ? `rotate(${rotate}deg)` : undefined, width: size }} onClick={onClick}>
      <div className="polaroid__photo">{children ?? (src && <img src={src} alt={caption ?? ''} />)}</div>
      {(caption || date) && (
        <figcaption className="polaroid__cap">
          <span className="t-card clamp-1">{caption}</span>
          {date && <span className="t-meta c-secondary">{date}</span>}
        </figcaption>
      )}
    </figure>
  );
}

export function MetaPill({ children, icon, tone }: { children: ReactNode; icon?: IconName; tone?: 'strong' | 'muted' }) {
  return (
    <span className={`meta-pill t-meta ${tone ? `meta-pill--${tone}` : ''}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}

/** Time picker (Profile ▸ Reminder time) — custom, like the app's (not the Material clock). */
export function TimeWheel({ hour, minute, onChange }: { hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const pm = hour >= 12;
  const step = (dh: number, dm: number) => {
    let m = (minute + dm + 60) % 60;
    let h = (hour + dh + 24) % 24;
    if (dm && ((dm > 0 && m < minute) || (dm < 0 && m > minute))) h = (h + (dm > 0 ? 1 : -1) + 24) % 24;
    if (dm === 0) m = minute;
    onChange(h, m);
  };
  const Col = ({ v, up, down, label }: { v: string; up: () => void; down: () => void; label: string }) => (
    <div className="time-col">
      <button type="button" className="icon-btn press" aria-label={`Later ${label}`} onClick={up}><Icon name="chevronUp" size={24} /></button>
      <span className="time-col__v tabular">{v}</span>
      <button type="button" className="icon-btn press" aria-label={`Earlier ${label}`} onClick={down}><Icon name="chevronDown" size={24} /></button>
    </div>
  );
  return (
    <div className="time-wheel">
      <Col v={String(h12).padStart(2, '0')} up={() => step(1, 0)} down={() => step(-1, 0)} label="hour" />
      <span className="time-wheel__colon">:</span>
      <Col v={String(minute).padStart(2, '0')} up={() => step(0, 5)} down={() => step(0, -5)} label="minute" />
      <Segmented label="AM or PM" value={pm ? 'pm' : 'am'} onChange={(v) => onChange(v === 'pm' ? (hour % 12) + 12 : hour % 12, minute)}
        items={[{ v: 'am', label: 'AM' }, { v: 'pm', label: 'PM' }]} />
    </div>
  );
}

export function useElevated() {
  return useState(false);
}

export function formatDate(t: number) {
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(h: number, m: number) {
  const d = new Date(); d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export { S };
