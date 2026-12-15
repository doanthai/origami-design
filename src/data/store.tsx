/**
 * Prototype state: navigation stack + simulated PlayerRepo + review-tool toggles.
 * Player state persists in localStorage; review toggles and the current route are mirrored into the URL hash
 * (e.g. `#/home?hero=resume&ads=0`, `#/viewer/origami_1?step=4`) so any screen/state can be shared as a link.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { beginnerPicks, modelById } from './content';
import { NO_ADS, THEME } from '../variant';

export type RouteName =
  // MainActivity NavHost
  | 'home' | 'discover' | 'game' | 'creations' | 'profile'
  | 'store' | 'viewer' | 'congrats' | 'level' | 'camera' | 'preview' | 'photo' | 'language' | 'appearance'
  // Tab Game = hub of three games; Mini Fold map and the two paper games (src/papergame) are pushed screens
  | 'minifold' | 'paper'
  // Funnel activities (XML)
  | 'splash' | 'lang-select' | 'onboarding' | 'welcome' | 'uninstall' | 'uninstall-reason';

export const FUNNEL: RouteName[] = ['splash', 'lang-select', 'onboarding', 'welcome', 'uninstall', 'uninstall-reason'];

export interface Route {
  name: RouteName;
  params?: Record<string, string>;
}

export const TABS: RouteName[] = ['home', 'discover', 'game', 'creations', 'profile'];

export type HeroState = 'auto' | 'first' | 'resume' | 'again';
export type ScreenState = 'default' | 'loading' | 'error' | 'empty';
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

export interface Photo { id: string; modelId: string; modelName: string; src: string; createdAt: number }

export interface Settings {
  music: boolean;
  sound: boolean;
  vibrate: boolean;
  keepAwake: boolean;
  reminder: { enabled: boolean; hour: number; minute: number };
  language: string; // BCP-47 tag or 'system'
  textSize: 0 | 1 | 2 | 3; // Small · Default · Large · Extra large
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
  /** Per-screen first-run coach tours (viewer, congrats, camera). */
  coaches: string[];
  /** Mini Fold */
  gameLevel: number;
  completedLevels: number[];
  ownedThemes: string[];
  selectedTheme: string;
  photos: Photo[];
  settings: Settings;
  cameraRationaleSeen: boolean;
  /** Finished the funnel (Language + Onboarding) once — Splash then goes straight Home. */
  onboarded: boolean;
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
  toast: { msg: string; seq: number; action?: string } | null;
  coachIndex: number;
  sessionCalendarShown: boolean;
  reselect: { tab: RouteName; seq: number } | null;
}

// Ads start OFF in every build (2026-12-15): the prototype opens like the app with ads disabled. Review panel
// "Ads enabled" or `?ads=1` turns the simulated placements on.
export const DEFAULT_REVIEW: Review = {
  width: 393, ads: false, premium: false, hero: 'auto', screen: 'default', bottomAd: 'auto', cta: 'strong', daily: 'auto', fontScale: 1,
};

const DEFAULT_SETTINGS: Settings = {
  music: false, sound: true, vibrate: true, keepAwake: true,
  reminder: { enabled: true, hour: 19, minute: 0 }, language: 'en', textSize: 1,
};

export const freshPlayer = (): Player => ({
  coins: 0, favourites: [], progress: {}, completed: [], unlocked: [], lastDailyDay: null,
  calendarClaims: 0, ratedClaimed: false, coachSeen: false, coaches: [], gameLevel: 1, completedLevels: [],
  ownedThemes: ['paper_1'], selectedTheme: 'paper_1', photos: [], settings: DEFAULT_SETTINGS, cameraRationaleSeen: false,
  onboarded: false,
});

/** A lived-in player: used by the review tool's "returning user" preset. */
export const returningPlayer = (): Player => ({
  ...freshPlayer(),
  coins: 450, favourites: ['origami_98', 'origami_3', 'origami_92'], progress: { origami_1: 4 }, completed: ['origami_5', 'origami_3'],
  unlocked: ['origami_1', 'origami_3', 'origami_5', 'origami_98'], calendarClaims: 2, coachSeen: true,
  coaches: ['viewer', 'congrats', 'camera'], onboarded: true, gameLevel: 16, completedLevels: Array.from({ length: 15 }, (_, i) => i + 1),
  ownedThemes: ['paper_1', 'paper_3'], selectedTheme: 'paper_1', cameraRationaleSeen: true,
  photos: [
    { id: 'p1', modelId: 'origami_98', modelName: 'Cute Cat', src: 'assets/photos/cat_user.jpg', createdAt: Date.now() - 86400000 * 2 },
    { id: 'p2', modelId: 'kirigami_1', modelName: 'Sapphire Crystal', src: 'assets/photos/crystal_user.jpg', createdAt: Date.now() - 86400000 * 5 },
  ],
});

const today = () => new Date().toISOString().slice(0, 10);
export const TEXT_SIZE_SCALE = [0.85, 1, 1.15, 1.3];

type Action =
  | { t: 'navigate'; route: Route; replace?: boolean; popToHome?: boolean }
  | { t: 'tab'; tab: RouteName }
  | { t: 'back' }
  | { t: 'reset-route'; route: Route }
  | { t: 'review'; patch: Partial<Review> }
  | { t: 'player'; patch: Partial<Player> }
  | { t: 'playerFn'; fn: (p: Player) => Partial<Player> }
  | { t: 'toggleFav'; id: string }
  | { t: 'addCoins'; n: number }
  | { t: 'open'; overlay: Overlay }
  | { t: 'close'; kind?: Overlay['kind'] }
  | { t: 'toast'; msg: string; action?: string }
  | { t: 'coach'; index: number }
  | { t: 'calendarShown' }
  | { t: 'resetAll'; player: Player };

function stackFor(route: Route): Route[] {
  if (route.name === 'home' || FUNNEL.includes(route.name)) return [route];
  return [{ name: 'home' }, route];
}

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'navigate': {
      let base = a.popToHome ? [{ name: 'home' as const }] : s.stack;
      if (a.replace) base = base.slice(0, -1);
      if (FUNNEL.includes(a.route.name) || (a.route.name === 'home' && a.popToHome)) base = [];
      return { ...s, stack: [...base, a.route], overlays: [] };
    }
    case 'tab': {
      const cur = s.stack[s.stack.length - 1];
      if (cur.name === a.tab) return { ...s, reselect: { tab: a.tab, seq: (s.reselect?.seq ?? 0) + 1 } };
      // Tabs pop to the start destination (home) then push — same as MainScreen's popUpTo(startDestination).
      return { ...s, stack: a.tab === 'home' ? [{ name: 'home' }] : [{ name: 'home' }, { name: a.tab }], overlays: [] };
    }
    case 'back':
      if (s.overlays.length) return { ...s, overlays: s.overlays.slice(0, -1) };
      if (s.stack.length > 1) return { ...s, stack: s.stack.slice(0, -1) };
      if (FUNNEL.includes(s.stack[0].name)) return s;
      return { ...s, overlays: [{ kind: 'exit' }] };
    case 'reset-route':
      return { ...s, stack: stackFor(a.route), overlays: [] };
    case 'review':
      return { ...s, review: { ...s.review, ...a.patch } };
    case 'player':
      return { ...s, player: { ...s.player, ...a.patch } };
    case 'playerFn':
      return { ...s, player: { ...s.player, ...a.fn(s.player) } };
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
      return { ...s, toast: { msg: a.msg, seq: (s.toast?.seq ?? 0) + 1, action: a.action } };
    case 'coach':
      return { ...s, coachIndex: a.index, player: a.index < 0 ? { ...s.player, coachSeen: true } : s.player };
    case 'calendarShown':
      return { ...s, sessionCalendarShown: true };
    case 'resetAll':
      return { ...s, player: a.player, overlays: [], coachIndex: -1, sessionCalendarShown: false, stack: [{ name: 'home' }] };
  }
}

// ── URL <-> state ──
const PLAYER_KEY = NO_ADS ? 'origami-proto-player-v2-clean' : THEME === 'vibrant' ? 'origami-proto-player-v2-vibrant' : 'origami-proto-player-v2';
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
  if (parts[1]) params.id = decodeURIComponent(parts[1]);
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
  return `#/${route.name}${id ? `/${encodeURIComponent(id)}` : ''}${q ? `?${q}` : ''}`;
}

function loadPlayer(): Player {
  try {
    const p = localStorage.getItem(PLAYER_KEY);
    if (p) {
      const parsed = JSON.parse(p);
      return { ...freshPlayer(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) } };
    }
  } catch { /* ignore */ }
  return freshPlayer();
}

// ── Android BackHandler equivalent: the most recently registered enabled handler wins ──
type BackFn = () => void;
const backHandlers: { id: number; fn: BackFn }[] = [];
let backSeq = 0;
export function useBackHandler(enabled: boolean, fn: BackFn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return;
    const id = ++backSeq;
    backHandlers.push({ id, fn: () => ref.current() });
    return () => {
      const i = backHandlers.findIndex((h) => h.id === id);
      if (i >= 0) backHandlers.splice(i, 1);
    };
  }, [enabled]);
}

// ── Full-screen ad callbacks (interstitial → continue, rewarded → grant) ──
export const adCallbacks: { afterInter?: () => void; onReward?: () => void; onSkip?: () => void } = {};

// ── Context ──
interface Ctx {
  s: State;
  route: Route;
  navigate: (r: Route, opts?: { replace?: boolean; popToHome?: boolean }) => void;
  tab: (t: RouteName) => void;
  back: () => void;
  /** Pop the screen ignoring BackHandlers (a screen's own “back” arrow after its dialog logic ran). */
  pop: () => void;
  goto: (r: Route) => void;
  setReview: (p: Partial<Review>) => void;
  setPlayer: (p: Partial<Player>) => void;
  updatePlayer: (fn: (p: Player) => Partial<Player>) => void;
  setSettings: (p: Partial<Settings>) => void;
  toggleFav: (id: string) => void;
  addCoins: (n: number) => void;
  open: (o: Overlay) => void;
  close: (kind?: Overlay['kind']) => void;
  toast: (msg: string, action?: string) => void;
  setCoach: (i: number) => void;
  markCoach: (key: string) => void;
  markCalendarShown: () => void;
  resetAll: (p?: Player) => void;
  /** Run [fn] after a simulated interstitial (ads on) — FunctionInter.showThen. */
  withInter: (fn: () => void) => void;
  /** Run [fn] after a simulated rewarded ad is watched to the end (ads off ⇒ grant directly, like RewardGate).
   *  [onSkip]: closed early, instead of the app's "no reward" toast (the paper games say it on their own sheet). */
  withReward: (fn: () => void, onSkip?: () => void) => void;
  /** Derived. */
  adsOn: boolean;
  isLocked: (id: string) => boolean;
  canClaimDaily: boolean;
  fontScale: number;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const init = useMemo(() => {
    const parsed = parseHash();
    const { review } = parsed;
    let { route } = parsed;
    // No-ads build: a visit without a deep link always opens like a cold app start (Splash → funnel or Home).
    if (NO_ADS && !window.location.hash.replace(/^#\/?/, '')) route = { name: 'splash', params: {} };
    // `intro=0` (screenshots / shared links): skip the first-run coach tours and the calendar auto-open.
    const skipIntro = route.params?.intro === '0';
    // `coach=done`: skip only the coach tour (the Reward Calendar still auto-opens, as on a real 2nd launch).
    const coachDone = route.params?.coach === 'done';
    let player = loadPlayer();
    if (route.params?.user === 'returning') player = returningPlayer();
    if (skipIntro) player = { ...player, coachSeen: true, coaches: ['viewer', 'congrats', 'camera'], cameraRationaleSeen: true };
    else if (coachDone) player = { ...player, coachSeen: true };
    return {
      stack: stackFor(route),
      player,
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

  useEffect(() => { localStorage.setItem(PLAYER_KEY, JSON.stringify(s.player)); }, [s.player]);

  // state → URL (replaceState never fires `hashchange`, so no echo guard is needed)
  useEffect(() => {
    const h = toHash(route, s.review);
    if (window.location.hash !== h) history.replaceState(null, '', h);
  }, [route, s.review]);

  // URL → state (manual edits / shared links)
  useEffect(() => {
    const on = () => {
      const { route: r, review } = parseHash();
      d({ t: 'reset-route', route: r });
      d({ t: 'review', patch: { ...DEFAULT_REVIEW, ...review } });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const adsOn = !NO_ADS && s.review.ads && !s.review.premium;
  const isLocked = useCallback(
    // ModelShop.isLocked: locking only applies while rewarded ads are eligible (premium/ads-off ⇒ everything open).
    (id: string) => adsOn && !s.player.unlocked.includes(id),
    [adsOn, s.player.unlocked],
  );
  const canClaimDaily = s.review.daily === 'claimable' ? true : s.review.daily === 'claimed' ? false : s.player.lastDailyDay !== today();
  const fontScale = s.review.fontScale * TEXT_SIZE_SCALE[s.player.settings.textSize];

  const value: Ctx = {
    s, route, adsOn, isLocked, canClaimDaily, fontScale,
    navigate: (r, o) => d({ t: 'navigate', route: r, replace: o?.replace, popToHome: o?.popToHome }),
    tab: (t) => d({ t: 'tab', tab: t }),
    back: () => {
      // Overlays owned by the store close first; then the newest screen-level BackHandler; then pop.
      const top = s.overlays[s.overlays.length - 1];
      if ((s.overlays.length === 0 || top.kind === 'modelSheet') && backHandlers.length) { backHandlers[backHandlers.length - 1].fn(); return; }
      d({ t: 'back' });
    },
    pop: () => d({ t: 'back' }),
    goto: (r) => d({ t: 'reset-route', route: r }),
    setReview: (p) => d({ t: 'review', patch: p }),
    setPlayer: (p) => d({ t: 'player', patch: p }),
    updatePlayer: (fn) => d({ t: 'playerFn', fn }),
    setSettings: (p) => d({ t: 'playerFn', fn: (pl) => ({ settings: { ...pl.settings, ...p } }) }),
    toggleFav: (id) => d({ t: 'toggleFav', id }),
    addCoins: (n) => d({ t: 'addCoins', n }),
    open: (o) => d({ t: 'open', overlay: o }),
    close: (k) => d({ t: 'close', kind: k }),
    toast: (msg, action) => d({ t: 'toast', msg, action }),
    setCoach: (i) => d({ t: 'coach', index: i }),
    markCoach: (key) => d({ t: 'playerFn', fn: (p) => ({ coaches: p.coaches.includes(key) ? p.coaches : [...p.coaches, key] }) }),
    markCalendarShown: () => d({ t: 'calendarShown' }),
    resetAll: (p) => d({ t: 'resetAll', player: p ?? freshPlayer() }),
    withInter: (fn) => {
      if (!adsOn) { fn(); return; }
      adCallbacks.afterInter = fn;
      d({ t: 'open', overlay: { kind: 'interstitial' } });
    },
    withReward: (fn, onSkip) => {
      if (!adsOn) { fn(); return; }
      adCallbacks.onReward = fn;
      adCallbacks.onSkip = onSkip;
      d({ t: 'open', overlay: { kind: 'rewarded' } });
    },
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
    const m = resumeEntry ? modelById(resumeEntry[0]) : modelById('origami_1');
    return { kind: 'resume' as const, model: m, step: resumeEntry ? resumeEntry[1] : 4 };
  }
  if (forced === 'again') return { kind: 'again' as const, model: lastDone ?? modelById('origami_5') ?? suggestion, step: 0 };
  if (resumeEntry) return { kind: 'resume' as const, model: modelById(resumeEntry[0]), step: resumeEntry[1] };
  if (lastDone) return { kind: 'again' as const, model: lastDone, step: 0 };
  return { kind: 'first' as const, model: suggestion, step: 0 };
}
