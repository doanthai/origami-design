/**
 * Mini Fold — features/game/*: GameMapScreen, LevelPlayScreen (+FoldPaper), LevelCompleteDialog, ThemeSheet, CollectSheet.
 * Mechanic 1:1 with the app: diamond paper on the theme; swiping folds the OPPOSITE corner into the centre square;
 * each corner's back face carries ¼ of the hidden picture; 4 corners ⇒ picture fades in ⇒ Level complete (+10 coins
 * first time) ⇒ next level. Re-folding the last corner unfolds it; others ⇒ “Unfold the last corner first”.
 * Art direction change: the painted warm hills (map_hills_tile / map_far_layer) are replaced by pastel paper blobs.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { AppTopBar, TabTitleBar, ScrollScreen } from '../components/Screen';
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
const NODE_GAP = 96;
const nodeX = (lvl: number) => 50 + Math.sin(lvl * 0.9) * 28; // % of width

export function GameMapScreen() {
  const st = useStore();
  const { player } = st.s;
  const current = Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel));
  const sheets = useGameSheets();
  const scroller = useRef<HTMLDivElement>(null);
  const [elevated, setElevated] = useState(false);
  const last = Math.min(GAME_LEVEL_COUNT, current + 30);
  const levels = useMemo(() => Array.from({ length: last }, (_, i) => i + 1), [last]);

  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-level="${current}"]`);
    el?.scrollIntoView({ block: 'center' });
  }, [current]);

  const play = (n: number) => {
    if (n > current) { st.toast(S.game_finish_to_unlock(current)); return; }
    // adsHost 4.7 — Map → Level: inter before navigating.
    st.withInter(() => st.navigate({ name: 'level', params: { id: String(n) } }));
  };
  const h = levels.length * NODE_GAP + 120;
  const pts = levels.map((l) => [nodeX(l), 60 + (l - 1) * NODE_GAP] as const);
  const [scrollY, setScrollY] = useState(0);
  // Chapter signs (GameCommon: 10 levels per chapter) sit between level 10c and 10c+1, on the side away from the trail.
  const chapters = levels.filter((l) => l > 1 && (l - 1) % 10 === 0).map((l) => {
    const y = 60 + (l - 1.5) * NODE_GAP;
    const x = (nodeX(l) + nodeX(l - 1)) / 2;
    return { n: (l - 1) / 10 + 1, from: l, to: Math.min(GAME_LEVEL_COUNT, l + 9), y, left: x > 50 };
  });

  return (
    <div className="screen-stack">
      <ScrollScreen onElevated={setElevated} onScrollY={setScrollY} scrollKey="game" className="game-map">
        <div className="game-map__top">
          <TabTitleBar title={S.game_title} elevated={elevated} />
          <div className="screen__pad"><GameHeader level={current} onTheme={() => sheets.open('theme')} onCollect={() => sheets.open('collect')} /></div>
        </div>
        <div className="map" ref={scroller} style={{ height: h }}>
          {/* Review B9: three layers of pastel paper hills (back → front) with gentle parallax. */}
          <PaperHills height={h} scrollY={scrollY} />
          <svg className="map__path" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" aria-hidden>
            {/* trail = a white paper strip with a dashed crease; the cleared part turns mint */}
            <polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} className="map__strip-edge" vectorEffect="non-scaling-stroke" />
            <polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} className="map__strip" vectorEffect="non-scaling-stroke" />
            <polyline points={pts.slice(0, current).map(([x, y]) => `${x},${y}`).join(' ')} className="map__strip map__strip--done" vectorEffect="non-scaling-stroke" />
            <polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} className="map__crease" vectorEffect="non-scaling-stroke" />
          </svg>
          {chapters.map((c) => (
            <div key={c.n} className={`chapter-sign ${c.left ? 'chapter-sign--left' : 'chapter-sign--right'}`} style={{ top: c.y }}>
              <span className="chapter-sign__flag"><span className="t-badge">Chapter {c.n}</span><span className="t-meta c-secondary num">{c.from}–{c.to}</span></span>
              <span className="chapter-sign__stick" aria-hidden />
            </div>
          ))}
          {levels.map((l, i) => {
            const state = player.completedLevels.includes(l) ? 'done' : l === current ? 'current' : l < current ? 'done' : 'locked';
            const art = state === 'done' ? levelArt(l) : null;
            return (
              <button key={l} type="button" data-level={l} className={`level-node level-node--${state} press`} style={{ left: `${pts[i][0]}%`, top: pts[i][1] }}
                aria-label={state === 'locked' ? `Level ${l}, locked` : `Level ${l}`} onClick={() => play(l)}>
                <span className="level-node__disc">
                  {state === 'done' && art ? <img src={art} alt="" /> : state === 'current' ? <Icon name="crane" size={30} /> : state === 'locked' ? <Icon name="lock" size={18} /> : <span className="t-card">{l}</span>}
                </span>
                {state === 'done' && <span className="level-node__check"><Icon name="check" size={12} strokeWidth={3} /></span>}
                <span className="level-node__num t-meta num">{l}</span>
              </button>
            );
          })}
        </div>
        <div style={{ height: 180 }} />
      </ScrollScreen>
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
      <div className="screen__pad"><GameHeader level={level} onTheme={() => sheets.open('theme')} onCollect={() => sheets.open('collect')} /></div>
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
          <span className="corner-dots" aria-label={`${folded.length} of 4 corners folded`}>{[0, 1, 2, 3].map((i) => <span key={i} className={i < folded.length ? 'on' : ''} />)}</span>
        </div>
        <div className="fold-pad__btns">
          {([['arrowLeft', 'right', 'Fold the right corner'], ['arrowUp', 'bottom', 'Fold the bottom corner'], ['arrowDown', 'top', 'Fold the top corner'], ['arrowRight', 'left', 'Fold the left corner']] as const).map(([ic, c, l]) => (
            <button key={c} type="button" className="round-btn press" aria-label={l} onClick={() => fold(c)} aria-pressed={folded.includes(c)}><Icon name={ic} size={22} /></button>
          ))}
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
            {hint && !on && <span className="board__arrow" aria-hidden><Icon name="arrowDown" size={22} /></span>}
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

/** Layered paper hills for the Mini Fold map (replaces the painted map_hills_tile / map_far_layer). */
function PaperHills({ height, scrollY }: { height: number; scrollY: number }) {
  const band = 480;
  const n = Math.ceil(height / band) + 1;
  const layer = (offset: number, side0: number, depth: number) =>
    Array.from({ length: n }, (_, k) => {
      const y0 = k * band + offset;
      const left = (k + side0) % 2 === 0;
      const reach = 34 + depth * 8 + ((k * 7) % 3) * 4;
      return left
        ? `M-2,${y0} C${reach * 0.9},${y0 + 30} ${reach},${y0 + 190} ${reach * 0.55},${y0 + 300} S-2,${y0 + 420} -2,${y0 + 470} Z`
        : `M102,${y0} C${100 - reach * 0.9},${y0 + 30} ${100 - reach},${y0 + 190} ${100 - reach * 0.55},${y0 + 300} S102,${y0 + 420} 102,${y0 + 470} Z`;
    }).join(' ');
  const layers = [
    { d: layer(-120, 1, 2), cls: 'hills--back', k: 0.14 },
    { d: layer(40, 0, 1), cls: 'hills--mid', k: 0.07 },
    { d: layer(200, 1, 0), cls: 'hills--front', k: 0 },
  ];
  return (
    <>
      {layers.map((L) => (
        <svg key={L.cls} className={`hills ${L.cls}`} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden
          style={{ transform: `translateY(${(scrollY * L.k).toFixed(1)}px)` }}>
          <path d={L.d} />
        </svg>
      ))}
    </>
  );
}
