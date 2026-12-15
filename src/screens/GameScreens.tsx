/**
 * Mini Fold — features/game/*: GameMapScreen, LevelPlayScreen (+FoldPaper), LevelCompleteDialog, ThemeSheet, CollectSheet.
 * Mechanic 1:1 with the app: diamond paper on the theme; swiping folds the OPPOSITE corner into the centre square;
 * each corner's back face carries ¼ of the hidden picture; 4 corners ⇒ picture fades in ⇒ Level complete (+10 coins
 * first time) ⇒ next level. Re-folding the last corner unfolds it; others ⇒ “Unfold the last corner first”.
 * Art direction change: the painted warm hills (map_hills_tile / map_far_layer) are replaced by one pastel paper sheet per chapter.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTopBar, ScrollScreen } from '../components/Screen';
import { Button, ModelArt, ProgressBar } from '../components/Primitives';
import { CoinPill } from '../components/Chrome';
import { Icon } from '../components/Icon';
import { AppPortal, BottomSheet, Dialog, useSheetDismiss } from '../components/Overlays';
import { GAME_LEVEL_COUNT, levelArt, levelModel, papers, THEME_PRICE, type PaperTheme } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';

const COINS_PER_LEVEL = 10;

/* ═════════════ shared header (GameCommon.GameHeader) ═════════════ */
function GameHeader({ level, onTheme, onCollect }: { level: number; onTheme: () => void; onCollect: () => void }) {
  return (
    <div className="game-header">
      <div className="game-header__info">
        <div className="game-header__row">
          <span className="t-badge c-strong">{S.game_level_eyebrow(level)}</span>
          <span className="t-card c-secondary num">{S.game_level_of(level, GAME_LEVEL_COUNT)}</span>
        </div>
        <ProgressBar onSurface tone="game" value={level / GAME_LEVEL_COUNT} label={`Level ${level} of ${GAME_LEVEL_COUNT}`} />
      </div>
      <div className="game-header__actions">
        <Button size="sm" variant="tonal" icon="layers" onClick={onTheme}>{S.game_theme}</Button>
        <Button size="sm" variant="tonal" icon="image" onClick={onCollect}>{S.game_collect}</Button>
      </div>
    </div>
  );
}

function useGameSheets() {
  const [sheet, setSheet] = useState<null | 'theme' | 'collect'>(null);
  const el = sheet === 'theme' ? <ThemeSheet onDismiss={() => setSheet(null)} /> : sheet === 'collect' ? <CollectSheet onDismiss={() => setSheet(null)} /> : null;
  return { open: setSheet, el };
}

/* ═════════════ Map ═════════════ */
/**
 * “Paper Trail” map (redesign 2026-12-02). Geometry is laid out in real dp (no % stretching), so the trail is a smooth
 * Catmull-Rom curve. Each chapter (10 levels) has its own paper-cut scene (meadow, forest, lake, blossom, dunes); a
 * ribbon banner opens every chapter. Compose: Canvas drawPath (cubicTo) for the trail + absolutely offset node composables.
 */
const CH = 10;                 // levels per chapter (GameCommon)
const MAP_TOP = 4;
const MAP_BANNER = 96;         // ribbon banner band at the start of each chapter
const MAP_GAP = 108;           // vertical distance between two levels
const CHAPTER_H = MAP_BANNER + CH * MAP_GAP;
const CHAPTER_TONES = ['lavender', 'mint', 'blue', 'pink', 'yellow'] as const;
const SCENE_OVERLAP = 14;    // torn top edge of each chapter scene

type Pt = { x: number; y: number };
const chapterOf = (l: number) => Math.floor((l - 1) / CH);
const bannerY = (c: number) => MAP_TOP + c * CHAPTER_H + MAP_BANNER / 2;
function levelPos(l: number, w: number): Pt {
  const amp = Math.min(w * 0.26, 104);
  const c = chapterOf(l), j = (l - 1) % CH;
  return { x: w / 2 + Math.sin((l - 1) * 0.78) * amp, y: MAP_TOP + c * CHAPTER_H + MAP_BANNER + j * MAP_GAP + MAP_GAP / 2 };
}
/** Catmull-Rom → cubic Bézier segments (one per gap) so the cleared prefix matches the full trail exactly. */
function trailSegments(p: Pt[]): string[] {
  const f = (n: number) => n.toFixed(1);
  return p.slice(0, -1).map((p1, i) => {
    const p0 = p[i - 1] ?? p1, p2 = p[i + 1], p3 = p[i + 2] ?? p2;
    return ` C${f(p1.x + (p2.x - p0.x) / 6)},${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)},${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)},${f(p2.y)}`;
  });
}

export function GameMapScreen() {
  const st = useStore();
  const { player } = st.s;
  const current = Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel));
  const sheets = useGameSheets();
  const scroller = useRef<HTMLDivElement>(null);
  const [elevated, setElevated] = useState(false);
  const [w, setW] = useState(360);
  const last = Math.min(GAME_LEVEL_COUNT, current + 30);
  const levels = useMemo(() => Array.from({ length: last }, (_, i) => i + 1), [last]);

  useLayoutEffect(() => {
    const el = scroller.current; if (!el) return;
    const measure = () => setW(el.offsetWidth || 360);
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-level="${current}"]`);
    el?.scrollIntoView({ block: 'center' });
  }, [current]);

  const play = (n: number) => {
    if (n > current) { st.toast(S.game_finish_to_unlock(current)); return; }
    // adsHost 4.7 — Map → Level: inter before navigating.
    st.withInter(() => st.navigate({ name: 'level', params: { id: String(n) } }));
  };

  const pts = levels.map((l) => levelPos(l, w));
  const start: Pt = { x: w / 2, y: bannerY(0) };            // the trail comes out of the first ribbon
  const segs = trailSegments([start, ...pts]);
  const head = `M${start.x},${start.y}`;
  const full = head + segs.join('');
  const done = head + segs.slice(0, current).join('');
  const h = pts[pts.length - 1].y + MAP_GAP;
  const done_ = new Set(player.completedLevels);
  const chapters = Array.from({ length: chapterOf(last) + 1 }, (_, c) => {
    const from = c * CH + 1, to = Math.min(GAME_LEVEL_COUNT, from + CH - 1);
    const cleared = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((l) => done_.has(l) || l < current).length;
    return { c, n: c + 1, from, to, cleared, total: to - from + 1, tone: CHAPTER_TONES[c % CHAPTER_TONES.length] };
  });

  return (
    <div className="screen-stack">
      <ScrollScreen onElevated={setElevated} scrollKey="game" className="game-map">
        <div className="game-map__top">
          {/* Pushed from the Game hub (Routes.MINI_FOLD): back arrow + coin pill. */}
          <AppTopBar title={S.game_title} elevated={elevated}
            trailing={<CoinPill coins={player.coins} showPlus={st.adsOn} onStore={() => st.navigate({ name: 'store' })} onPlus={() => st.open({ kind: 'balancePlus' })} />} />
          <div className="screen__pad"><GameHeader level={current} onTheme={() => sheets.open('theme')} onCollect={() => sheets.open('collect')} /></div>
        </div>
        <div className="map" ref={scroller} style={{ height: h }}>
          {/* One paper-cut scene per chapter (scripts/gen_map_backdrops.py); its torn top edge overlaps the previous one. */}
          {chapters.map((c) => {
            const top = MAP_TOP + c.c * CHAPTER_H + MAP_BANNER / 2 - SCENE_OVERLAP;
            return (
              <div key={`scene-${c.c}`} className={`map-scene map-scene--${c.tone}`} aria-hidden
                style={{ top, height: Math.min(CHAPTER_H + SCENE_OVERLAP, h - top), backgroundImage: `url(assets/ui/map_chapter_${c.tone}.webp)` }} />
            );
          })}
          <svg className="trail" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
            <path d={full} className="trail__shadow" />
            <path d={full} className="trail__base" />
            <path d={done} className="trail__done" />
            <path d={full} className="trail__stitch" />
            <path d={done} className="trail__stitch trail__stitch--done" />
          </svg>
          {chapters.map((c) => (
            <div key={`ch-${c.c}`} className={`map-chapter map-chapter--${c.tone}`} style={{ top: bannerY(c.c) }}>
              <div className="map-chapter__ribbon">
                <span className="map-chapter__tail map-chapter__tail--l" aria-hidden />
                <span className="map-chapter__tail map-chapter__tail--r" aria-hidden />
                <span className="map-chapter__face">
                  <span className="map-chapter__text">
                    <span className="t-badge c-strong">Chapter {c.n}</span>
                    <span className="map-chapter__title num">Levels {c.from}–{c.to}</span>
                  </span>
                  <span className={`map-chapter__count num ${c.cleared === c.total ? 'map-chapter__count--done' : ''}`}>
                    {c.cleared === c.total && <Icon name="check" size={12} strokeWidth={3} />}{c.cleared}/{c.total}
                  </span>
                </span>
              </div>
            </div>
          ))}
          {levels.map((l, i) => {
            const state = done_.has(l) || l < current ? 'done' : l === current ? 'current' : 'locked';
            const art = state === 'done' ? levelArt(l) : null;
            return (
              <button key={l} type="button" data-level={l} className={`map-node map-node--${state} press`} style={{ left: pts[i].x, top: pts[i].y }}
                aria-label={state === 'locked' ? `Level ${l}, locked` : state === 'current' ? `Level ${l}, play now` : `Level ${l}, completed`}
                aria-current={state === 'current' ? 'step' : undefined} onClick={() => play(l)}>
                {state === 'current' && <span className="map-node__halo" aria-hidden />}
                <span className="map-node__disc">
                  {state === 'done' ? (art ? <img src={art} alt="" /> : <span className="map-node__num num">{l}</span>)
                    : state === 'current' ? <Icon name="crane" size={34} />
                      : <span className="map-node__num num">{l}</span>}
                </span>
                {state !== 'locked' && <span className="map-node__tag num">{l}</span>}
                {state === 'done' && <span className="map-node__badge map-node__badge--done" aria-hidden><Icon name="check" size={11} strokeWidth={3.5} /></span>}
                {state === 'locked' && <span className="map-node__badge map-node__badge--lock" aria-hidden><Icon name="lock" size={11} strokeWidth={2.5} /></span>}
              </button>
            );
          })}
          <div className="map__more" aria-hidden />
        </div>
        <div style={{ height: 150 }} />
      </ScrollScreen>
      <div className="game-map__fade" aria-hidden />
      <div className="game-map__cta">
        <Button icon="play" onClick={() => play(current)}>{S.game_play_level(current)}</Button>
      </div>
      {sheets.el}
    </div>
  );
}

/* ═════════════ Level play ═════════════ */
type Corner = 'top' | 'right' | 'bottom' | 'left';
const ROT: Record<Corner, number> = { top: 0, right: 90, bottom: 180, left: 270 };

export function LevelPlayScreen() {
  const st = useStore();
  const level = Math.min(GAME_LEVEL_COUNT, Math.max(1, Number(st.route.params?.id ?? st.s.player.gameLevel)));
  const sheets = useGameSheets();
  const [folded, setFolded] = useState<Corner[]>([]);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(level === 1);
  const art = levelArt(level);
  const theme = papers.find((p) => p.id === st.s.player.selectedTheme) ?? papers[0];
  // Was this level already cleared when it was opened? (read once per level, before completing it saves progress)
  const [replay, setReplay] = useState(() => st.s.player.completedLevels.includes(level));

  useEffect(() => { setFolded([]); setDone(false); setHint(level === 1); setReplay(st.s.player.completedLevels.includes(level)); }, [level]); // eslint-disable-line react-hooks/exhaustive-deps

  const fold = (c: Corner) => {
    if (done) return;
    setHint(false);
    if (folded.includes(c)) {
      if (folded[folded.length - 1] === c) setFolded(folded.slice(0, -1));
      else st.toast(S.game_unfold_last_first);
      return;
    }
    const nf = [...folded, c];
    setFolded(nf);
    if (nf.length === 4) {
      setTimeout(() => {
        setDone(true);
        if (!replay) st.updatePlayer((p) => ({
          coins: p.coins + COINS_PER_LEVEL,
          completedLevels: [...p.completedLevels, level],
          gameLevel: Math.max(p.gameLevel, Math.min(GAME_LEVEL_COUNT, level + 1)),
        }));
      }, 900);
    }
  };
  // Swipe direction folds the OPPOSITE corner toward the centre (swipe right ⇒ left corner).
  const swipe = (dx: number, dy: number) => {
    if (Math.abs(dx) > Math.abs(dy)) fold(dx > 0 ? 'left' : 'right'); else fold(dy > 0 ? 'top' : 'bottom');
  };
  const start = useRef<{ x: number; y: number } | null>(null);

  return (
    <div className="screen level" style={{ background: 'var(--c-background)' }}>
      <AppTopBar title={S.game_level_title(level)} onBack={() => st.pop()}
        trailing={<CoinPill coins={st.s.player.coins} showPlus={st.adsOn} onStore={() => st.navigate({ name: 'store' })} onPlus={() => st.open({ kind: 'balancePlus' })} />} />
      <div className="screen__pad"><LevelGoal folded={folded.length} onTheme={() => sheets.open('theme')} onCollect={() => sheets.open('collect')} /></div>
      <div className="level__stage">
        {hint && <p className="level__hint t-support">{S.game_hint}</p>}
        <div className="fold-board" role="img" aria-label={`Paper with ${folded.length} of 4 corners folded. Swipe to fold a corner toward the centre.`}
          onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => {
            const s0 = start.current; start.current = null; if (!s0) return;
            const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
            if (Math.hypot(dx, dy) > 24) { swipe(dx, dy); return; }
            // tap: fold the corner that was tapped
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            if (Math.abs(x) + Math.abs(y) > 0.25) fold(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'bottom' : 'top'));
          }}>
          <FoldBoard art={art} theme={theme} folded={folded} reveal={folded.length === 4} hint={hint} />
        </div>
      </div>
      <div className="fold-pad">
        <div className="fold-pad__head">
          <span className="t-support c-secondary" style={{ flex: 1 }}>{S.game_pad_caption}</span>
          <button type="button" className="icon-btn fold-pad__undo press" aria-label={S.game_unfold_last} disabled={folded.length === 0 || done}
            onClick={() => folded.length && fold(folded[folded.length - 1])}>
            <span className="icon-btn__disc"><Icon name="undo" size={20} /></span>
          </button>
        </div>
        {/* One button per corner; the glyph shows WHICH corner folds (no more “left arrow folds the right corner”). */}
        <div className="fold-pad__btns">
          {(['left', 'top', 'bottom', 'right'] as const).map((c) => {
            const on = folded.includes(c);
            return (
              <button key={c} type="button" className={`corner-btn press ${on ? 'corner-btn--on' : ''}`} aria-label={S.game_fold_corner(c)} aria-pressed={on} onClick={() => fold(c)}>
                <CornerGlyph corner={c} folded={on} />
              </button>
            );
          })}
        </div>
      </div>
      {sheets.el}
      {done && (
        <LevelComplete level={level} art={art} replay={replay}
          onNext={() => { setDone(false); if (level >= GAME_LEVEL_COUNT) st.pop(); else st.navigate({ name: 'level', params: { id: String(level + 1) } }, { replace: true }); }}
          onMap={() => st.pop()} />
      )}
    </div>
  );
}

/** Level goal strip (replaces the 250-level header on the play screen): what to do + 4-step progress + tools. */
function LevelGoal({ folded, onTheme, onCollect }: { folded: number; onTheme: () => void; onCollect: () => void }) {
  return (
    <div className="level-goal">
      <div className="level-goal__info">
        <span className="t-card level-goal__title">{S.game_goal}</span>
        <span className="level-goal__steps" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={folded} aria-label={`${folded} of 4 corners folded`}>
          {[0, 1, 2, 3].map((i) => <span key={i} className={i < folded ? 'on' : ''} />)}
          <span className="level-goal__count num">{folded}/4</span>
        </span>
      </div>
      <div className="level-goal__tools">
        <Button size="sm" variant="tonal" icon="layers" onClick={onTheme}>{S.game_theme}</Button>
        <Button size="sm" variant="tonal" icon="image" onClick={onCollect}>{S.game_collect}</Button>
      </div>
    </div>
  );
}

/** Mini diamond: the target corner is filled (unfolded) or tucked into the centre square (folded). */
function CornerGlyph({ corner, folded }: { corner: Corner; folded: boolean }) {
  return (
    <svg className="corner-glyph" width="36" height="36" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2 22 12 12 22 2 12Z" className="corner-glyph__paper" />
      <path d="M7 7h10v10H7Z" className="corner-glyph__square" />
      <g transform={`rotate(${ROT[corner]} 12 12)`}>
        {folded
          ? <path d="M7 7h10l-5 5Z" className="corner-glyph__flap corner-glyph__flap--in" />
          : <><path d="M12 2l5 5H7Z" className="corner-glyph__flap" /><path d="M12 5.2v4.6M10.2 8.2 12 10l1.8-1.8" className="corner-glyph__arrow" /></>}
      </g>
    </svg>
  );
}

/**
 * FoldPaper: diamond in an S×S box = centre square (S/2) + 4 corner triangles. Each corner is the TOP flap rotated by
 * 0/90/180/270°; folding = scaleY 1 → −1 about the fold line (y = 25 %), i.e. rotationX 0 → 180° on Android.
 * Past halfway the back face shows its quarter of the hidden picture (pre-mirrored so it lands upright).
 */
function FoldBoard({ art, theme, folded, reveal, hint }: { art: string | null; theme: PaperTheme; folded: Corner[]; reveal: boolean; hint: boolean }) {
  const paper = theme.image ? `url(${theme.image})` : undefined;
  return (
    <div className="board">
      <div className="board__square" style={{ backgroundImage: paper }}>
        {art && <img className="board__ghost" src={art} alt="" />}
      </div>
      {(Object.keys(ROT) as Corner[]).map((c) => {
        const on = folded.includes(c);
        return (
          <div key={c} className="board__wrap" style={{ transform: `rotate(${ROT[c]}deg)` }}>
            <div className={`flap ${on ? 'flap--folded' : ''}`}>
              <div className="flap__front" style={{ backgroundImage: paper }} />
              <div className="flap__back">
                <div className="flap__mirror">
                  {art && <div className="flap__img" style={{ transform: `rotate(${-ROT[c]}deg)` }}><img src={art} alt="" /></div>}
                </div>
              </div>
            </div>
            {!on && <span className={`board__handle ${hint ? 'board__handle--hint' : ''}`} aria-hidden><Icon name="chevronDown" size={16} strokeWidth={3} /></span>}
          </div>
        );
      })}
      <div className={`board__reveal ${reveal ? 'board__reveal--on' : ''}`}>{art && <img src={art} alt="" />}</div>
    </div>
  );
}

function LevelComplete({ level, art, replay, onNext, onMap }: { level: number; art: string | null; replay: boolean; onNext: () => void; onMap: () => void }) {
  const st = useStore();
  const [shown, setShown] = useState(0);
  const [doubled, setDoubled] = useState(false);
  useBackHandler(true, onNext);
  useEffect(() => {
    if (replay) return;
    let v = 0; const id = setInterval(() => { v += 1; setShown(v); if (v >= COINS_PER_LEVEL) clearInterval(id); }, 45);
    return () => clearInterval(id);
  }, [replay]);
  return (
    <AppPortal>
      <div className="scrim" onClick={onNext} />
      <div className="dialog-wrap" onClick={onNext}>
        <section className="dialog level-done" role="dialog" aria-label={S.game_complete_title(level)} onClick={(e) => e.stopPropagation()}>
          <img className="level-done__confetti" src="assets/ui/paper_confetti_burst.webp" alt="" />
          <div className="level-done__polaroid">
            <div className="polaroid" style={{ transform: 'rotate(-4deg)' }}>
              <div className="polaroid__photo" style={{ background: 'var(--c-pastel-yellow)' }}>{art && <img src={art} alt="" style={{ objectFit: 'contain', width: '86%', height: '86%' }} />}</div>
              <div className="polaroid__cap" style={{ justifyContent: 'center' }}><span className="t-meta c-secondary">{S.game_level_title(level)}</span></div>
            </div>
          </div>
          <button type="button" className="icon-btn dialog__close" aria-label="Close" onClick={onNext}><Icon name="close" size={22} /></button>
          <h2 className="dialog__title t-screen" style={{ marginTop: 8 }}>{level >= GAME_LEVEL_COUNT ? S.game_all_done : S.game_complete_title(level)}</h2>
          {replay ? (
            <p className="dialog__body t-support">{S.game_complete_replay}</p>
          ) : (
            <span className="reward-chip tabular"><Icon name="coin" size={24} />+{doubled ? shown * 2 : shown}</span>
          )}
          <div className="dialog__actions">
            {!replay && st.adsOn && !doubled && (
              <Button full variant="reward" icon="adPlay" onClick={() => st.withReward(() => { st.addCoins(COINS_PER_LEVEL); setDoubled(true); st.toast(S.a_plus_coins(COINS_PER_LEVEL)); })}>{S.rw_watch_double_coins}</Button>
            )}
            <Button full icon="arrowRight" onClick={onNext}>{S.game_next_level}</Button>
            <Button full variant="secondary" size="md" onClick={onMap}>{S.game_back_to_map}</Button>
          </div>
        </section>
      </div>
    </AppPortal>
  );
}

/* ═════════════ Theme sheet (also used by the Coin store) ═════════════ */
export function ThemeTile({ p, onPick }: { p: PaperTheme; onPick: (p: PaperTheme) => void }) {
  const { s } = useStore();
  const inUse = s.player.selectedTheme === p.id;
  const owned = s.player.ownedThemes.includes(p.id);
  return (
    <button type="button" className={`theme-tile press ${inUse ? 'theme-tile--on' : ''}`} onClick={() => onPick(p)}
      aria-label={`${p.name}, ${inUse ? S.game_theme_in_use : owned ? S.game_theme_owned : `${THEME_PRICE} coins`}`}>
      <span className="theme-tile__paper" style={{ backgroundImage: p.image ? `url(${p.image})` : undefined }} />
      {inUse ? <span className="theme-tile__badge theme-tile__badge--on t-meta"><Icon name="check" size={12} strokeWidth={3} />{S.game_theme_in_use}</span>
        : owned ? <span className="theme-tile__badge t-meta">{S.game_theme_owned}</span>
          : <span className="theme-tile__badge t-meta tabular"><Icon name="coin" size={14} />{THEME_PRICE}</span>}
    </button>
  );
}

export function useThemePicker(after?: () => void) {
  const st = useStore();
  const [buy, setBuy] = useState<PaperTheme | null>(null);
  const [need, setNeed] = useState<PaperTheme | null>(null);
  useBackHandler(buy != null || need != null, () => { setBuy(null); setNeed(null); });
  const pick = (p: PaperTheme) => {
    const { player } = st.s;
    if (player.selectedTheme === p.id) { st.toast(S.a_in_use); return; }
    if (player.ownedThemes.includes(p.id)) { st.setPlayer({ selectedTheme: p.id }); st.toast(S.game_theme_applied); after?.(); return; }
    if (player.coins >= THEME_PRICE) setBuy(p); else setNeed(p);
  };
  const dialogs = (
    <>
      {buy && (
        <Dialog onDismiss={() => setBuy(null)} label={S.game_buy_title}>
          <span className="dialog__art" style={{ backgroundImage: buy.image ? `url(${buy.image})` : undefined, backgroundSize: 'cover' }} />
          <h2 className="dialog__title t-screen">{S.game_buy_title}</h2>
          <p className="dialog__body t-body tabular">{S.game_buy_body(String(THEME_PRICE), st.s.player.coins.toLocaleString('en-US'))}</p>
          <div className="dialog__actions">
            <Button full icon="coin" onClick={() => {
              st.updatePlayer((p) => ({ coins: p.coins - THEME_PRICE, ownedThemes: [...p.ownedThemes, buy.id], selectedTheme: buy.id }));
              st.toast(S.game_theme_applied); setBuy(null); after?.();
            }}>{S.game_buy_cta(String(THEME_PRICE))}</Button>
            <Button full variant="text" size="md" onClick={() => setBuy(null)}>{S.a_not_now}</Button>
          </div>
        </Dialog>
      )}
      {need && (
        <Dialog onDismiss={() => setNeed(null)} label={S.a_need_more('')}>
          <span className="dialog__art" style={{ background: 'var(--c-pastel-yellow)' }}><img src="assets/ui/coin_stack.webp" alt="" /></span>
          <h2 className="dialog__title t-screen">{S.a_need_more((THEME_PRICE - st.s.player.coins).toLocaleString('en-US'))}</h2>
          <p className="dialog__body t-body">{S.a_need_more_body}</p>
          <div className="dialog__actions">
            {st.adsOn && <Button full variant="reward" icon="adPlay" onClick={() => st.withReward(() => { st.addCoins(100); st.toast(S.a_plus_coins(100)); })}>{S.rw_watch_plus_coins(100)}</Button>}
            <Button full variant={st.adsOn ? 'secondary' : 'primary'} size={st.adsOn ? 'md' : 'lg'} icon="play" onClick={() => { setNeed(null); st.tab('game'); }}>{S.a_play_levels}</Button>
            <Button full variant="text" size="md" onClick={() => setNeed(null)}>{S.a_not_now}</Button>
          </div>
        </Dialog>
      )}
    </>
  );
  return { pick, dialogs };
}

function ThemeSheet({ onDismiss }: { onDismiss: () => void }) {
  return <BottomSheet onDismiss={onDismiss} label={S.game_themes_title}><ThemeSheetBody /></BottomSheet>;
}

function ThemeSheetBody() {
  const st = useStore();
  const dismiss = useSheetDismiss();
  const picker = useThemePicker(dismiss);
  return (
    <>
        <div className="sheet__head">
          <div style={{ flex: 1 }}><h2 className="t-screen">{S.game_themes_title}</h2><p className="t-support c-secondary">{S.game_themes_sub}</p></div>
          <CoinPill coins={st.s.player.coins} showPlus={false} onStore={() => { dismiss(); st.navigate({ name: 'store' }); }} onPlus={() => undefined} />
          <button type="button" className="icon-btn" aria-label="Close" onClick={dismiss}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
        </div>
        <div className="theme-grid">{papers.map((p) => <ThemeTile key={p.id} p={p} onPick={picker.pick} />)}</div>
      {picker.dialogs}
    </>
  );
}

function CollectSheet({ onDismiss }: { onDismiss: () => void }) {
  return <BottomSheet onDismiss={onDismiss} label={S.game_collection_title}><CollectSheetBody /></BottomSheet>;
}

function CollectSheetBody() {
  const st = useStore();
  const dismiss = useSheetDismiss();
  const [open, setOpen] = useState<number | null>(null);
  const revealed = new Set(st.s.player.completedLevels);
  return (
    <>
      <div className="sheet__head">
        <div style={{ flex: 1 }}>
          <h2 className="t-screen">{open ? S.game_level_title(open) : S.game_collection_title}</h2>
          {!open && <p className="t-support c-secondary tabular">{S.game_revealed(revealed.size, GAME_LEVEL_COUNT)}</p>}
        </div>
        <button type="button" className="icon-btn" aria-label="Close" onClick={dismiss}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
      </div>
      {open ? (
        <div className="collect-big">
          <div className="collect-big__art"><ModelArt src={levelArt(open)} alt={levelModel(open).name} /></div>
          <Button variant="secondary" size="md" icon="arrowLeft" onClick={() => setOpen(null)}>{S.game_back_to_grid}</Button>
        </div>
      ) : (
        <>
          <ProgressBar onSurface value={revealed.size / GAME_LEVEL_COUNT} />
          <div className="collect-grid">
            {Array.from({ length: GAME_LEVEL_COUNT }, (_, i) => i + 1).map((l) => {
              const on = revealed.has(l);
              return (
                <button key={l} type="button" className={`collect-cell press ${on ? 'collect-cell--on' : ''}`} aria-label={on ? `Level ${l}` : `Level ${l}, locked`}
                  onClick={() => (on ? setOpen(l) : st.toast(S.game_finish_to_reveal(l)))}>
                  <span className="collect-cell__n t-meta num">{l}</span>
                  {on ? <ModelArt src={levelArt(l)} alt="" /> : <Icon name="lock" size={16} />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
