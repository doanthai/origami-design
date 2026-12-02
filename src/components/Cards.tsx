import type { CSSProperties } from 'react';
import { Icon } from './Icon';
import { Blob, Button, DifficultyBadge, FavButton, LinkAction, LockBadge, ModelArt, ProgressBar } from './Primitives';
import { priceOf, type Model } from '../data/content';
import { S } from '../data/strings';

/* ── HeroCard: 3 states (first fold · resume · fold again) — HomeScreen.HeroCard ── */
export function HeroCard({
  kind, model, step, onPrimary, onSecondary, onArt,
}: {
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
  const secondary = kind === 'first' ? S.a_browse_all : S.a_details;
  return (
    <article className="hero press" onClick={onPrimary} data-coach="home_hero" aria-label={`${eyebrow}: ${model.name}`}>
      {/* Paper surface on its own layer (fill, folded corner, grain, crease) so the art can pop out above the card (review B4). */}
      <div className="hero__paper paper-ear paper-grain" aria-hidden>
        <svg className="crease" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="54" y1="0" x2="100" y2="58" /></svg>
      </div>
      <div className="hero__text">
        <span className="hero__eyebrow t-meta">
          <Icon name={kind === 'resume' ? 'play' : kind === 'again' ? 'refresh' : 'sparkles'} size={12} strokeWidth={2.4} />
          {eyebrow}
        </span>
        <h2 className="hero__title t-feature clamp-2">{model.name}</h2>
        <div className="hero__meta t-support">
          <span>{kind === 'resume' ? S.a_step_of(cur, total) : S.a_n_steps(model.stepCount)}</span>
          <DifficultyBadge model={model} />
        </div>
        {kind === 'resume' && (
          <div className="hero__progress"><ProgressBar value={cur / total} label={S.a_step_of(cur, total)} /></div>
        )}
      </div>
      <div className="hero__art">
        <Blob className="hero__blob" />
        <button type="button" className="hero__art-btn" onClick={(e) => { e.stopPropagation(); onArt(); }} aria-label={model.name}>
          <ModelArt model={model} className="hero__img" />
        </button>
      </div>
      <div className="hero__actions">
        <span className="hero__cta"><Button icon="play" onClick={onPrimary}>{cta}</Button></span>
        <span className="hero__link"><LinkAction onClick={onSecondary}>{secondary}</LinkAction></span>
      </div>
    </article>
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
