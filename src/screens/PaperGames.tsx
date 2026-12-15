/**
 * Tab Game — features/papergame/GameHubScreen.kt: the hub of the app's three games.
 *  - Lộ hình (Picture Fold) and Khớp hình (Shape Fold): two big self-playing demo cards.
 *  - Mini Fold: a mint card that pushes the Mini Fold map (Routes.MINI_FOLD → route `minifold`).
 *
 * The two paper games are NOT re-implemented here. They are the approved web prototype of the games
 * (01n-foldcraft-origami: tools/papergame/web, `python3 build.py` → dist/index.html), copied to
 * public/papergame/index.html and shown in an iframe in embed mode:
 *  - `?embed=hub`  → only the two demo cards (no title bar, transparent background), inside this tab.
 *  - `?embed=play` → album + play + chapter gift of one game, full screen (route `paper/reveal` | `paper/fit`).
 * The app's wallet is passed in (`coins=`) and every change comes back by postMessage; `ads=0` turns off the
 * game's simulated ads (no-ads build, Premium, "Ads enabled" off). The game UI text is Vietnamese, like the prototype.
 */
import { useEffect, useRef, useState } from 'react';
import { TabTitleBar } from '../components/Screen';
import { Icon } from '../components/Icon';
import { GAME_LEVEL_COUNT } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';

type PaperMsg = { pg: 1; open?: 1 | 2; exit?: 1; coins?: number };
const MODE = { 1: 'reveal', 2: 'fit' } as const;
const HASH = { reveal: 'lo-hinh', fit: 'khop-hinh' } as const;

/** Messages from one embedded game frame: wallet sync, open a game, leave the game. */
function usePaperFrame(frame: React.RefObject<HTMLIFrameElement>, on: (m: PaperMsg) => void) {
  const st = useStore();
  const ref = useRef(on);
  ref.current = on;
  const coins = useRef(st.s.player.coins);
  coins.current = st.s.player.coins;
  useEffect(() => {
    const got = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data || e.data.pg !== 1) return;
      const m = e.data as PaperMsg;
      if (typeof m.coins === 'number' && m.coins !== coins.current) st.addCoins(m.coins - coins.current);
      ref.current(m);
    };
    window.addEventListener('message', got);
    return () => window.removeEventListener('message', got);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Query string for the game page; read once per frame so the frame does not reload when coins change. */
function useFrameQuery(embed: 'hub' | 'play') {
  const st = useStore();
  const [q] = useState(() => `embed=${embed}&coins=${st.s.player.coins}&ads=${st.adsOn ? 1 : 0}`);
  return q;
}

export function GameHubScreen() {
  const st = useStore();
  const frame = useRef<HTMLIFrameElement>(null);
  const q = useFrameQuery('hub');
  const [elevated, setElevated] = useState(false);
  const { player } = st.s;
  const level = Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel));
  usePaperFrame(frame, (m) => { if (m.open) st.navigate({ name: 'paper', params: { id: MODE[m.open] } }); });

  return (
    <div className="screen paper-hub" onScroll={(e) => setElevated(e.currentTarget.scrollTop > 8)}>
      <TabTitleBar title={S.tab_game} elevated={elevated} />
      <iframe ref={frame} className="paper-hub__frame" src={`papergame/index.html?${q}#sanh`} title="Picture Fold, Shape Fold" />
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
  const frame = useRef<HTMLIFrameElement>(null);
  const q = useFrameQuery('play');
  const mode = st.route.params?.id === 'fit' ? 'fit' : 'reveal';
  const album = st.route.params?.view === 'album';
  // System Back goes to the game first (play → album → out); the game answers `exit` when it has nothing left to close.
  useBackHandler(true, () => frame.current?.contentWindow?.postMessage({ pg: 'back' }, '*'));
  usePaperFrame(frame, (m) => { if (m.exit) st.pop(); });
  useEffect(() => { frame.current?.focus(); }, []);

  return (
    <div className="screen paper-game">
      <iframe ref={frame} className="paper-game__frame" src={`papergame/index.html?${q}#${album ? 'so-' : ''}${HASH[mode]}`}
        title={mode === 'fit' ? 'Shape Fold' : 'Picture Fold'} />
    </div>
  );
}
