import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { Blob, Button, DifficultyBadge, FavButton, LinkAction, LockBadge, ModelArt, ProgressBar } from './Primitives';
import { difficultyOf, priceOf, type Model } from '../data/content';
import { S } from '../data/strings';

/* ── HeroCard: 3 states (first fold · resume · fold again) — HomeScreen.HeroCard ── */
export function HeroCard({
  kind, model, step, onPrimary, onSecondary, onArt, slim,
}: {
  /** Carousel slide: thin layout (no secondary link, compact CTA). */
  slim?: boolean;
  kind: 'first' | 'resume' | 'again';
  model: Model;
  step: number;
  onPrimary: () => void;
  onSecondary: () => void;
  onArt: () => void;
}) {
  const total = Math.max(1, model.stepCount);
  const cur = Math.min(total, step + 1);
  const eyebrow = kind === 'resume' ? S.a_continue_folding : kind === 'again' ? S.congrats_fold_again : S.a_start_first_fold;
  const cta = kind === 'resume' ? S.a_resume : kind === 'again' ? S.congrats_fold_again : S.a_start_folding;
  return (
    <PromoCard slim={slim} coach="home_hero" tone="var(--c-hero)"
      badge={{ icon: kind === 'resume' ? 'play' : kind === 'again' ? 'refresh' : 'sparkles', text: eyebrow }}
      title={model.name}
      meta={slim ? <span>{kind === 'resume' ? S.a_step_of(cur, total) : S.a_n_steps(model.stepCount)} · {S[difficultyOf(model)]}</span> : <><span>{kind === 'resume' ? S.a_step_of(cur, total) : S.a_n_steps(model.stepCount)}</span><DifficultyBadge model={model} /></>}
      progress={kind === 'resume' ? cur / total : undefined}
      art={<ModelArt model={model} className="hero__img" />} artLabel={model.name}
      cta={{ label: cta, icon: 'play' }} onPrimary={onPrimary} onArt={onArt}
      secondary={{ label: kind === 'first' ? S.a_browse_all : S.a_details, onClick: onSecondary }} />
  );
}

/**
 * PromoCard — one paper card for every hero-carousel slide (featured fold, new, hot, sale, daily gift).
 * Paper layer (tone fill, folded corner, grain, crease) sits behind; the art pops out above the top edge.
 */
export function PromoCard({
  tone, badge, title, meta, progress, art, artLabel, cta, onPrimary, onArt, secondary, chip, coach, photo, slim,
}: {
  /** Thin carousel layout (~150dp): one-line title, plain meta line, 40dp CTA, no secondary link. */
  slim?: boolean;
  tone: string;
  badge: { icon: IconName; text: string; tone?: 'reward' | 'hot' | 'new' };
  title: string;
  meta?: ReactNode;
  progress?: number;
  art: ReactNode;
  artLabel: string;
  cta: { label: string; icon?: IconName; variant?: 'primary' | 'reward' };
  onPrimary: () => void;
  onArt?: () => void;
  secondary?: { label: string; onClick: () => void };
  /** Small chip on the art (e.g. lock price, “−40%”). */
  chip?: ReactNode;
  coach?: string;
  /** Art is a full-bleed illustration rather than a cutout (no pop-out). */
  photo?: boolean;
}) {
  return (
    <article className={`hero press ${photo ? 'hero--photo' : ''} ${slim ? 'hero--slim' : ''}`} onClick={onPrimary} data-coach={coach} aria-label={`${badge.text}: ${title}`}>
      <div className="hero__paper paper-ear paper-grain" style={{ background: tone }} aria-hidden>
        <svg className="crease" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="54" y1="0" x2="100" y2="58" /></svg>
      </div>
      <div className="hero__text">
        <span className={`hero__eyebrow t-meta ${badge.tone ? `hero__eyebrow--${badge.tone}` : ''}`}>
          <Icon name={badge.icon} size={12} strokeWidth={2.4} />
          {badge.text}
        </span>
        <h2 className={`hero__title t-feature ${slim ? 'clamp-1' : 'clamp-2'}`}>{title}</h2>
        {meta && <div className="hero__meta t-support">{meta}</div>}
        {progress != null && <div className="hero__progress"><ProgressBar value={progress} label={title} /></div>}
      </div>
      <div className="hero__art">
        <Blob className="hero__blob" />
        <button type="button" className="hero__art-btn" onClick={(e) => { e.stopPropagation(); (onArt ?? onPrimary)(); }} aria-label={artLabel}>
          {art}
        </button>
        {chip && <span className="hero__chip">{chip}</span>}
      </div>
      <div className="hero__actions">
        <span className="hero__cta"><Button size={slim ? 'sm' : 'lg'} icon={cta.icon} variant={cta.variant ?? 'primary'} onClick={onPrimary}>{cta.label}</Button></span>
        {secondary && !slim && <span className="hero__link"><LinkAction onClick={secondary.onClick}>{secondary.label}</LinkAction></span>}
      </div>
    </article>
  );
}

/**
 * Hero carousel (review of the reference Home): full-width paper slides with dots. Auto-advances every 5 s but
 * pauses on touch/hover/focus, while the coach tour runs, and never auto-plays with reduced motion; a pause button and
 * the dots give non-drag control; each slide announces “n of N”. Compose: HorizontalPager + PagerState.animateScrollToPage.
 */
export function HeroCarousel({ slides, hold }: { slides: { key: string; label: string; node: ReactNode }[]; hold?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [touching, setTouching] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const n = slides.length;
  const go = (i: number) => {
    const el = track.current?.children[i] as HTMLElement | undefined;
    const first = track.current?.children[0] as HTMLElement | undefined;
    if (el && first && track.current) track.current.scrollTo({ left: el.offsetLeft - first.offsetLeft, behavior: 'smooth' });
  };
  useEffect(() => {
    if (!playing || touching || hold || n < 2) return;
    const t = setTimeout(() => go((idx + 1) % n), 5000);
    return () => clearTimeout(t);
  }, [playing, touching, hold, idx, n]);
  const onScroll = () => {
    const tr = track.current; if (!tr) return;
    const first = tr.children[0] as HTMLElement | undefined; if (!first) return;
    const step = (tr.children[1] as HTMLElement | undefined)?.offsetLeft ?? first.offsetWidth;
    const i = Math.round(tr.scrollLeft / Math.max(1, step - first.offsetLeft));
    if (i !== idx) setIdx(Math.max(0, Math.min(n - 1, i)));
  };
  return (
    <section className="carousel" aria-roledescription="carousel" aria-label="Featured"
      onPointerEnter={() => setTouching(true)} onPointerLeave={() => setTouching(false)}
      onPointerDown={() => setTouching(true)} onFocus={() => setTouching(true)} onBlur={() => setTouching(false)}>
      <div className="carousel__track" ref={track} onScroll={onScroll} aria-live={playing && !touching ? 'off' : 'polite'}>
        {slides.map((s, i) => (
          <div key={s.key} className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.label}`}>
            {s.node}
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="carousel__controls">
          <div className="carousel__dots" role="tablist" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button key={s.key} type="button" role="tab" aria-selected={i === idx} aria-label={`Slide ${i + 1}: ${s.label}`}
                className={`carousel__dot ${i === idx ? 'carousel__dot--on' : ''}`} onClick={() => go(i)}>
                <span />
              </button>
            ))}
          </div>
          <button type="button" className="carousel__pause" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>
            <Icon name={playing ? 'pause' : 'play'} size={14} strokeWidth={2.4} />
          </button>
        </div>
      )}
    </section>
  );
}

/** Mode card (2×2): pastel paper, title + count top-left, big cutout bottom-right, “Start now” pill. Whole card = one target. */
export function ModeCard({ title, sub, art, tone, onClick, coach }: { title: string; sub: string; art: string | null; tone: string; onClick: () => void; coach?: string }) {
  return (
    <button type="button" className="mode-card press paper-ear paper-ear--sm paper-grain" style={{ background: tone }} onClick={onClick} data-coach={coach} aria-label={`${title}, ${sub}`}>
      <span className="mode-card__title">{title}</span>
      <span className="mode-card__sub t-meta">{sub}</span>
      <span className="mode-card__art" aria-hidden><Blob className="mode-card__blob" variant={1} /><ModelArt src={art} alt="" /></span>
      <span className="mode-card__go t-meta">{S.home_start_now}<Icon name="chevronRight" size={14} strokeWidth={2.6} /></span>
    </button>
  );
}

/** Game mode card: Mini Fold with a 5-node level strip (done · current · locked) and one Play CTA. */
export function GameModeCard({ level, completed, total, onPlay, onOpen }: { level: number; completed: number[]; total: number; onPlay: () => void; onOpen: () => void }) {
  const start = Math.max(1, Math.min(total - 4, level - 2));
  const nodes = Array.from({ length: 5 }, (_, i) => start + i);
  return (
    <section className="game-card paper-grain" aria-labelledby="h-game">
      <Blob className="game-card__cloud game-card__cloud--a" />
      <Blob className="game-card__cloud game-card__cloud--b" variant={1} />
      <button type="button" className="game-card__head" onClick={onOpen}>
        <span className="game-card__icon"><Icon name="crane" size={26} /></span>
        <span className="game-card__titles">
          <span className="t-screen" id="h-game">{S.a_mini_fold}</span>
          <span className="t-meta c-secondary game-card__line"><Icon name="coin" size={14} />{S.a_coins_every_level}</span>
        </span>
        <Icon name="chevronRight" size={20} className="c-muted" />
      </button>
      <ol className="level-strip" aria-label={`Level ${level} of ${total}`}>
        {nodes.map((l) => {
          const state = completed.includes(l) || l < level ? 'done' : l === level ? 'current' : 'locked';
          return (
            <li key={l} className={`level-strip__node level-strip__node--${state}`}>
              <span className="level-strip__dot">{state === 'done' ? <Icon name="check" size={14} strokeWidth={3} /> : state === 'current' ? <span className="num">{l}</span> : <Icon name="lock" size={13} />}</span>
              <span className="level-strip__label t-meta num">{S.a_level_n(l)}</span>
            </li>
          );
        })}
      </ol>
      <div className="game-card__cta"><Button icon="play" onClick={onPlay}>{S.game_play_level(level)}</Button></div>
    </section>
  );
}

/* ── Tile: pastel card with art + title + count (CatalogCard / CategoryCard) ── */
export function Tile({
  title, count, art, color, onClick, coach, blobVariant = 0, style, photo,
}: {
  title: string;
  /** < 0 hides the count line. */
  count: number;
  /** Photographic art (e.g. Mini Fold banner) shown as a rounded inset plate instead of a cutout. */
  photo?: boolean;
  art: string | null;
  color: string;
  onClick: () => void;
  coach?: string;
  blobVariant?: number;
  style?: CSSProperties;
}) {
  return (
    <button type="button" className="tile press paper-ear paper-ear--sm paper-grain" style={{ background: color, ...style }} onClick={onClick} data-coach={coach}>
      <span className="tile__art">
        {photo ? <img src={art ?? ''} alt="" className="tile__photo" /> : <><Blob className="tile__blob" variant={blobVariant} /><ModelArt src={art} alt="" /></>}
      </span>
      <span className="tile__title t-card">{title}</span>
      {count >= 0 && <span className="tile__count t-meta">{S.model_count(count)}</span>}
    </button>
  );
}

/**
 * Card media (review B6): art well with the model anchored to the bottom on a soft contact shadow, a ghost heart as the
 * only control on the top edge, and the lock price as a reward chip sitting on the well's bottom edge.
 */
export function ModelMedia({ model, artColor, fav, locked, onFav, ratio }: {
  model: Model; artColor: string; fav: boolean; locked: boolean; onFav: () => void; ratio?: string;
}) {
  return (
    <div className="model-card__media">
      <div className="model-card__art" style={{ background: artColor, aspectRatio: ratio }}>
        <ModelArt model={model} />
      </div>
      <span className="model-card__fav"><FavButton ghost on={fav} onToggle={onFav} label={fav ? 'Remove from favourites' : 'Add to favourites'} /></span>
      {locked && <span className="model-card__price"><LockBadge price={priceOf(model)} /></span>}
    </div>
  );
}

/* ── ModelCard (rail / grid) — ModelRailCard ── */
export function ModelCard({
  model, fav, locked, clips, artColor, onClick, onFav, size,
}: {
  /** Rail rhythm (review B4): lg = primary rail (180dp), sm = secondary rail (140dp). */
  size?: 'lg' | 'sm';
  model: Model;
  fav: boolean;
  locked: boolean;
  clips?: boolean;
  artColor: string;
  onClick: () => void;
  onFav: () => void;
}) {
  return (
    <article className={`model-card press ${size ? `model-card--${size}` : ''}`} onClick={onClick} role="button" tabIndex={0} aria-label={model.name}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(); }}>
      <ModelMedia model={model} artColor={artColor} fav={fav} locked={locked} onFav={onFav} />
      <div className="model-card__body">
        <h3 className="model-card__name t-card clamp-1">{model.name}</h3>
        <div className="model-card__meta t-meta">
          <DifficultyBadge model={model} />
          <span>{S.a_n_steps(model.stepCount)}</span>
        </div>
        {clips && (
          <span className="model-card__clips t-meta"><Icon name="video" size={16} />{S.a_n_clips(model.clipCount)}</span>
        )}
      </div>
    </article>
  );
}

/* ── Mini Fold banner (MiniFoldBanner) ── */
export function MiniFoldCard({ level, total, onPlay }: { level: number; total: number; onPlay: () => void }) {
  return (
    <article className="minifold press paper-ear paper-ear--sm paper-grain" onClick={onPlay} role="button" tabIndex={0} aria-label={`${S.a_mini_fold}, ${S.a_level_n(level)}`}>
      <img className="minifold__art" src="assets/ui/banner_minifold.webp" alt="" />
      <div className="minifold__body">
        <span className="minifold__eyebrow t-badge">{S.a_mini_fold}</span>
        <h3 className="t-section">{S.a_level_n(level)}</h3>
        <ProgressBar tone="game" value={level / total} label={`${level} / ${total}`} />
        <span className="minifold__reward t-meta"><Icon name="coin" size={16} />{S.a_coins_every_level}</span>
        <Button size="sm" variant="tonal-surface" icon="play" onClick={onPlay}>{S.a_play}</Button>
      </div>
    </article>
  );
}

/* ── DailyBonusRow ── */
export function DailyBonusRow({ canClaim, countdown, onClaim, onClaimed }: { canClaim: boolean; countdown: string; onClaim: () => void; onClaimed: () => void }) {
  return (
    <div className="row-card">
      <span className="row-card__art"><img src="assets/ui/coin_stack.webp" alt="" /></span>
      <div className="row-card__body">
        <div className="row-card__title t-card">{S.a_daily_bonus}</div>
        <div className="row-card__sub t-support">{S.rc_row_sub}</div>
      </div>
      {canClaim ? (
        <Button size="sm" variant="reward" icon="gift" onClick={onClaim}>{S.a_claim}</Button>
      ) : (
        <Button size="sm" variant="tonal" icon="clock" onClick={onClaimed}>{countdown}</Button>
      )}
    </div>
  );
}

/**
 * Play & earn (review B4 + B3): Mini Fold and Daily bonus as the two halves of one folded sheet — mint half (play),
 * butter-yellow half (gift), a dashed crease between them. Replaces MiniFoldBanner + DailyBonusRow on Home.
 */
export function PlayEarnCard({ level, total, onPlay, canClaim, countdown, onClaim, onClaimed, giftDay }: {
  level: number; total: number; onPlay: () => void; canClaim: boolean; countdown: string; onClaim: () => void; onClaimed: () => void;
  /** Reward Calendar day that the next claim gives (1–7). */
  giftDay: number;
}) {
  return (
    <div className="earn-card paper-ear paper-ear--sm">
      <div className="earn-card__half earn-card__half--play paper-grain press" role="button" tabIndex={0} onClick={onPlay} aria-label={`${S.a_mini_fold}, ${S.a_level_n(level)}`}>
        <img className="earn-card__art earn-card__art--photo" src="assets/ui/banner_minifold.webp" alt="" />
        <span className="t-badge" style={{ color: 'var(--c-success)' }}>{S.a_mini_fold}</span>
        <span className="t-section">{S.a_level_n(level)}</span>
        <ProgressBar tone="game" value={level / total} label={`${level} / ${total}`} />
        <span className="t-meta c-secondary earn-card__line"><Icon name="coin" size={14} />{S.a_coins_every_level}</span>
        <Button size="sm" variant="tonal-surface" icon="play" full onClick={onPlay}>{S.a_play}</Button>
      </div>
      <svg className="earn-card__crease" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden><line x1="1" y1="6" x2="1" y2="94" /></svg>
      <div className="earn-card__half earn-card__half--gift paper-grain">
        <img className="earn-card__art" src="assets/ui/coin_stack.webp" alt="" />
        <span className="t-badge" style={{ color: 'var(--c-on-reward)' }}>{S.a_daily_bonus}</span>
        <span className="t-section">{S.rc_day_n(giftDay)}</span>
        <span className="t-meta c-secondary earn-card__line">{S.rc_row_sub}</span>
        <span style={{ flex: 1 }} />
        {canClaim
          ? <Button size="sm" variant="reward" icon="gift" full onClick={onClaim}>{S.a_claim}</Button>
          : <Button size="sm" variant="tonal-surface" icon="clock" full onClick={onClaimed}>{countdown}</Button>}
      </div>
    </div>
  );
}
