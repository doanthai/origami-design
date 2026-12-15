/**
 * Tab Game — features/papergame/GameHubScreen.kt: the hub of the app's three games.
 *  - Picture Fold and Shape Fold: two big self-playing demo cards.
 *  - Mini Fold: a mint card that pushes the Mini Fold map (Routes.MINI_FOLD → route `minifold`).
 *
 * The two paper games are the approved web prototype of the games, copied into src/papergame (plain JS: game.js) and
 * mounted straight into these screens — one game instance, its DOM moved to the screen that shows it:
 *  - hub: the two cards go into this tab; a full-screen layer over the app holds the difficulty survey.
 *  - `paper/reveal` | `paper/fit` (`?view=album`): album, play and chapter gift of one game, full screen.
 * The app's wallet, simulated rewarded ad, toast and Back are the game's; ads off ⇒ the game shows no ad buttons.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TabTitleBar } from '../components/Screen';
import { Icon } from '../components/Icon';
import { GAME_LEVEL_COUNT } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';
import { paperGame, type PaperAttach, type PaperMode } from '../papergame/game';

const MODE = { 1: 'reveal', 2: 'fit' } as const;

/** Attach the game to this screen while it shows. [where] runs after the screen's DOM is in place. */
function usePaperGame(where: () => Pick<PaperAttach, 'view' | 'mode' | 'layer' | 'cards'> & { done?: () => void },
  on: { open?: (m: PaperMode) => void; exit?: () => void; asking?: (open: boolean) => void }) {
  const st = useStore();
  const app = useRef(st);
  app.current = st;
  const hooks = useRef(on);
  hooks.current = on;
  useLayoutEffect(() => {
    const w = where();
    const detach = paperGame().attach({
      ...w, coins: app.current.s.player.coins, adsOn: app.current.adsOn,
      hooks: {
        coins: (d) => app.current.addCoins(d),
        reward: (earned, closed) => app.current.withReward(earned, closed),
        toast: (t) => app.current.toast(t),
        open: (m) => hooks.current.open?.(m),
        exit: () => hooks.current.exit?.(),
        asking: (o) => hooks.current.asking?.(o),
      },
    });
    return () => { detach(); w.done?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { paperGame().ads(st.adsOn); }, [st.adsOn]);
  useEffect(() => { paperGame().coins(st.s.player.coins); }, [st.s.player.coins]);
}

export function GameHubScreen() {
  const st = useStore();
  const cards = useRef<HTMLDivElement>(null);
  const [elevated, setElevated] = useState(false);
  const [asking, setAsking] = useState(false);
  const { player } = st.s;
  const level = Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel));
  usePaperGame(() => {
    // The survey sheet covers the whole phone screen (bottom nav and ad included), like a dialog of the app.
    const layer = document.createElement('div');
    layer.className = 'paper-layer';
    cards.current!.closest('.app')!.append(layer);
    return { view: 'hub', cards: cards.current!, layer, done: () => layer.remove() };
  }, { open: (m) => st.navigate({ name: 'paper', params: { id: MODE[m] } }), asking: setAsking });
  useBackHandler(asking, () => { paperGame().back(); });

  return (
    <div className="screen paper-hub" onScroll={(e) => setElevated(e.currentTarget.scrollTop > 8)}>
      <TabTitleBar title={S.tab_game} elevated={elevated} />
      <div ref={cards} className="paper-hub__cards" />
      <div className="screen__pad paper-hub__mini">
        <button type="button" className="mini-fold-card press" onClick={() => st.navigate({ name: 'minifold' })}
          aria-label={`${S.a_mini_fold}. ${S.a_level_n(level)}. ${player.completedLevels.length}/${GAME_LEVEL_COUNT}`}>
          <span className="mini-fold-card__icon" aria-hidden><Icon name="crane" size={32} /></span>
          <span className="mini-fold-card__text">
            <span className="mini-fold-card__title">{S.a_mini_fold}</span>
            <span className="mini-fold-card__meta num">{S.a_level_n(level)} · {player.completedLevels.length}/{GAME_LEVEL_COUNT}</span>
          </span>
          <span className="mini-fold-card__play" aria-hidden><Icon name="play" size={22} /></span>
        </button>
      </div>
    </div>
  );
}

/** One paper game full screen: its own album, play screen and chapter gift (PaperPlayScreen / PaperAlbumScreen / PaperGiftScreen). */
export function PaperGameScreen() {
  const st = useStore();
  const host = useRef<HTMLDivElement>(null);
  const mode: PaperMode = st.route.params?.id === 'fit' ? 2 : 1;
  const album = st.route.params?.view === 'album';
  usePaperGame(() => ({ view: album ? 'book' : 'play', mode, layer: host.current! }), { exit: () => st.pop() });
  // System Back goes to the game first (sheet → play → album → out).
  useBackHandler(true, () => { paperGame().back(); });
  return <div ref={host} className="paper-game" />;
}
