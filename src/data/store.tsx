/**
 * Prototype state: navigation stack + simulated PlayerRepo + review-tool toggles.
 * Player state persists in localStorage; review toggles and the current route are mirrored into the URL hash
 * (e.g. `#/home?hero=resume&ads=0`) so any screen/state can be shared as a link.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { beginnerPicks, modelById } from './content';

export type RouteName =
  | 'home' | 'discover' | 'game' | 'creations' | 'profile'
  | 'store' | 'viewer' | 'congrats' | 'onboarding';

export interface Route {
  name: RouteName;
  params?: Record<string, string>;
}

export const TABS: RouteName[] = ['home', 'discover', 'game', 'creations', 'profile'];

export type HeroState = 'auto' | 'first' | 'resume' | 'again';
export type ScreenState = 'default' | 'loading' | 'error';
export type BottomAd = 'auto' | 'native' | 'banner' | 'off';
export type CtaStyle = 'strong' | 'lavender';

export interface Review {
  width: number;
  ads: boolean;
  premium: boolean;
  hero: HeroState;
  screen: ScreenState;
  bottomAd: BottomAd;
  cta: CtaStyle;
  daily: 'auto' | 'claimable' | 'claimed';
  fontScale: number;
}

export interface Player {
  coins: number;
  favourites: string[];
  /** modelId → last step index (0-based), insertion order = recency (PlayerRepo.progress). */
  progress: Record<string, number>;
  completed: string[];
  unlocked: string[];
  lastDailyDay: string | null;
  calendarClaims: number;
  ratedClaimed: boolean;
  coachSeen: boolean;
  gameLevel: number;
}

export interface Overlay {
  kind: 'rate' | 'balancePlus' | 'calendar' | 'exit' | 'modelSheet' | 'interstitial' | 'rewarded';
  data?: Record<string, string>;
}

interface State {
  stack: Route[];
  player: Player;
  review: Review;
  overlays: Overlay[];
  toast: { msg: string; seq: number } | null;
  coachIndex: number;
  sessionCalendarShown: boolean;
  reselect: { tab: RouteName; seq: number } | null;
}

export const DEFAULT_REVIEW: Review = {
  width: 393, ads: true, premium: false, hero: 'auto', screen: 'default', bottomAd: 'auto', cta: 'strong', daily: 'auto', fontScale: 1,
};

export const freshPlayer = (): Player => ({
  coins: 0, favourites: [], progress: {}, completed: [], unlocked: [], lastDailyDay: null,
  calendarClaims: 0, ratedClaimed: false, coachSeen: false, gameLevel: 1,
});

/** A lived-in player: used by the review tool's "returning user" preset. */
export const returningPlayer = (): Player => ({
  coins: 450, favourites: ['origami_98', 'origami_3'], progress: { origami_3: 2 }, completed: ['origami_5'],
  unlocked: ['origami_3', 'origami_5', 'origami_98'], lastDailyDay: null, calendarClaims: 2, ratedClaimed: false,
  coachSeen: true, gameLevel: 12,
});

const today = () => new Date().toISOString().slice(0, 10);

type Action =
  | { t: 'navigate'; route: Route }
  | { t: 'tab'; tab: RouteName }
  | { t: 'back' }
  | { t: 'reset-route'; route: Route }
  | { t: 'review'; patch: Partial<Review> }
  | { t: 'player'; patch: Partial<Player> }
  | { t: 'toggleFav'; id: string }
  | { t: 'addCoins'; n: number }
  | { t: 'open'; overlay: Overlay }
  | { t: 'close'; kind?: Overlay['kind'] }
  | { t: 'toast'; msg: string }
  | { t: 'coach'; index: number }
  | { t: 'calendarShown' }
  | { t: 'resetAll'; player: Player };

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'navigate':
      return { ...s, stack: [...s.stack, a.route], overlays: [] };
    case 'tab': {
      const cur = s.stack[s.stack.length - 1];
      if (cur.name === a.tab) return { ...s, reselect: { tab: a.tab, seq: (s.reselect?.seq ?? 0) + 1 } };
      // Tabs pop to the start destination (home) then push — same as MainScreen's popUpTo(startDestination).
      return { ...s, stack: a.tab === 'home' ? [{ name: 'home' }] : [{ name: 'home' }, { name: a.tab }], overlays: [] };
    }
    case 'back':
      if (s.overlays.length) return { ...s, overlays: s.overlays.slice(0, -1) };
      if (s.stack.length > 1) return { ...s, stack: s.stack.slice(0, -1) };
      return { ...s, overlays: [{ kind: 'exit' }] };
    case 'reset-route':
      return { ...s, stack: a.route.name === 'home' ? [a.route] : [{ name: 'home' }, a.route], overlays: [] };
    case 'review':
      return { ...s, review: { ...s.review, ...a.patch } };
    case 'player':
      return { ...s, player: { ...s.player, ...a.patch } };
    case 'toggleFav': {
      const has = s.player.favourites.includes(a.id);
      const favourites = has ? s.player.favourites.filter((x) => x !== a.id) : [...s.player.favourites, a.id];
      return { ...s, player: { ...s.player, favourites } };
    }
    case 'addCoins':
      return { ...s, player: { ...s.player, coins: s.player.coins + a.n } };
    case 'open':
      return { ...s, overlays: [...s.overlays.filter((o) => o.kind !== a.overlay.kind), a.overlay] };
    case 'close':
      return { ...s, overlays: a.kind ? s.overlays.filter((o) => o.kind !== a.kind) : s.overlays.slice(0, -1) };
    case 'toast':
      return { ...s, toast: { msg: a.msg, seq: (s.toast?.seq ?? 0) + 1 } };
    case 'coach':
      return { ...s, coachIndex: a.index, player: a.index < 0 ? { ...s.player, coachSeen: true } : s.player };
    case 'calendarShown':
      return { ...s, sessionCalendarShown: true };
    case 'resetAll':
      return { ...s, player: a.player, overlays: [], coachIndex: -1, sessionCalendarShown: false, stack: [{ name: 'home' }] };
  }
}

// ── URL <-> state ──
const PLAYER_KEY = 'origami-proto-player';
const REVIEW_KEYS: (keyof Review)[] = ['width', 'ads', 'premium', 'hero', 'screen', 'bottomAd', 'cta', 'daily', 'fontScale'];

function parseHash(): { route: Route; review: Partial<Review> } {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const name = (parts[0] as RouteName) || 'home';
  const qs = new URLSearchParams(query);
  const review: Partial<Review> = {};
  for (const k of REVIEW_KEYS) {
    const v = qs.get(k);
    if (v == null) continue;
    const d = DEFAULT_REVIEW[k];
    (review as Record<string, unknown>)[k] = typeof d === 'number' ? Number(v) : typeof d === 'boolean' ? v === '1' || v === 'true' : v;
  }
  const params: Record<string, string> = {};
  if (parts[1]) params.id = parts[1];
  qs.forEach((v, k) => { if (!REVIEW_KEYS.includes(k as keyof Review)) params[k] = v; });
  return { route: { name, params }, review };
}

function toHash(route: Route, review: Review): string {
  const qs = new URLSearchParams();
  for (const k of REVIEW_KEYS) {
    if (review[k] !== DEFAULT_REVIEW[k]) qs.set(k, typeof review[k] === 'boolean' ? (review[k] ? '1' : '0') : String(review[k]));
  }
  const id = route.params?.id;
  Object.entries(route.params ?? {}).forEach(([k, v]) => { if (k !== 'id') qs.set(k, v); });
  const q = qs.toString();
  return `#/${route.name}${id ? `/${id}` : ''}${q ? `?${q}` : ''}`;
}

function loadPlayer(): Player {
  try {
    const p = localStorage.getItem(PLAYER_KEY);
    if (p) return { ...freshPlayer(), ...JSON.parse(p) };
  } catch { /* ignore */ }
  return freshPlayer();
}

// ── Context ──
interface Ctx {
  s: State;
  route: Route;
  navigate: (r: Route) => void;
  tab: (t: RouteName) => void;
  back: () => void;
  goto: (r: Route) => void;
  setReview: (p: Partial<Review>) => void;
  setPlayer: (p: Partial<Player>) => void;
  toggleFav: (id: string) => void;
  addCoins: (n: number) => void;
  open: (o: Overlay) => void;
  close: (kind?: Overlay['kind']) => void;
  toast: (msg: string) => void;
  setCoach: (i: number) => void;
  markCalendarShown: () => void;
  resetAll: (p?: Player) => void;
  /** Derived. */
  adsOn: boolean;
  isLocked: (id: string) => boolean;
  canClaimDaily: boolean;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const init = useMemo(() => {
    const { route, review } = parseHash();
    // `intro=0` (screenshots / shared links): skip the first-run coach tour and the calendar auto-open.
    const skipIntro = route.params?.intro === '0';
    // `coach=done`: skip only the coach tour (the Reward Calendar still auto-opens, as on a real 2nd launch).
    const coachDone = route.params?.coach === 'done';
    const player = loadPlayer();
    return {
      stack: route.name === 'home' ? [route] : [{ name: 'home' as const }, route],
      player: skipIntro || coachDone ? { ...player, coachSeen: true } : player,
      review: { ...DEFAULT_REVIEW, ...review },
      overlays: [],
      toast: null,
      coachIndex: -1,
      sessionCalendarShown: skipIntro,
      reselect: null,
    } satisfies State;
  }, []);
  const [s, d] = useReducer(reducer, init);
  const route = s.stack[s.stack.length - 1];

  // persist player
  useEffect(() => { localStorage.setItem(PLAYER_KEY, JSON.stringify(s.player)); }, [s.player]);

  // state → URL
  const writing = useRef(false);
  useEffect(() => {
    const h = toHash(route, s.review);
    if (window.location.hash !== h) {
      writing.current = true;
      history.replaceState(null, '', h);
    }
  }, [route, s.review]);

  // URL → state (manual edits / shared links)
  useEffect(() => {
    const on = () => {
      if (writing.current) { writing.current = false; return; }
      const { route: r, review } = parseHash();
      d({ t: 'reset-route', route: r });
      d({ t: 'review', patch: { ...DEFAULT_REVIEW, ...review } });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const adsOn = s.review.ads && !s.review.premium;
  const isLocked = useCallback(
    // ModelShop.isLocked: locking only applies while rewarded ads are eligible (premium/ads-off ⇒ everything open).
    (id: string) => adsOn && !s.player.unlocked.includes(id),
    [adsOn, s.player.unlocked],
  );
  const canClaimDaily = s.review.daily === 'claimable' ? true : s.review.daily === 'claimed' ? false : s.player.lastDailyDay !== today();

  const value: Ctx = {
    s, route, adsOn, isLocked, canClaimDaily,
    navigate: (r) => d({ t: 'navigate', route: r }),
    tab: (t) => d({ t: 'tab', tab: t }),
    back: () => d({ t: 'back' }),
    goto: (r) => d({ t: 'reset-route', route: r }),
    setReview: (p) => d({ t: 'review', patch: p }),
    setPlayer: (p) => d({ t: 'player', patch: p }),
    toggleFav: (id) => d({ t: 'toggleFav', id }),
    addCoins: (n) => d({ t: 'addCoins', n }),
    open: (o) => d({ t: 'open', overlay: o }),
    close: (k) => d({ t: 'close', kind: k }),
    toast: (msg) => d({ t: 'toast', msg }),
    setCoach: (i) => d({ t: 'coach', index: i }),
    markCalendarShown: () => d({ t: 'calendarShown' }),
    resetAll: (p) => d({ t: 'resetAll', player: p ?? freshPlayer() }),
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}

export const todayKey = today;

/**
 * Hero resolution — HomeScreen.HeroCard's three states. The review tool can force one; forced states
 * synthesise believable data from the real catalogue (never invented models).
 */
export function resolveHero(player: Player, forced: HeroState) {
  const resumeEntry = Object.entries(player.progress).reverse().find(([id]) => modelById(id));
  const lastDone = [...player.completed].reverse().map(modelById).find(Boolean) ?? null;
  const suggestion = beginnerPicks(1)[0] ?? null;
  if (forced === 'first') return { kind: 'first' as const, model: suggestion, step: 0 };
  if (forced === 'resume') {
    const m = resumeEntry ? modelById(resumeEntry[0]) : suggestion;
    return { kind: 'resume' as const, model: m, step: resumeEntry ? resumeEntry[1] : 2 };
  }
  if (forced === 'again') return { kind: 'again' as const, model: lastDone ?? modelById('origami_5') ?? suggestion, step: 0 };
  if (resumeEntry) return { kind: 'resume' as const, model: modelById(resumeEntry[0]), step: resumeEntry[1] };
  if (lastDone) return { kind: 'again' as const, model: lastDone, step: 0 };
  return { kind: 'first' as const, model: suggestion, step: 0 };
}
