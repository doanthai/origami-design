/** Picture Fold (mode 1) + Shape Fold (mode 2): the plain-JS game in game.js, mounted by screens/PaperGames.tsx. */
export type PaperMode = 1 | 2;
export interface PaperHooks {
  /** The wallet changed by [delta] coins (level reward, chapter gift). */
  coins?: (delta: number) => void;
  /** A hub card was tapped. */
  open?: (mode: PaperMode) => void;
  /** Leave the game screen (album back arrow, Back from the album, last level done). */
  exit?: () => void;
  /** Simulated rewarded ad: [earned] after watching to the end, [closed] when closed early. */
  reward?: (earned: () => void, closed: () => void) => void;
  toast?: (text: string) => void;
  /** The difficulty survey opened / closed (it takes Back while open). */
  asking?: (open: boolean) => void;
}
export interface PaperAttach {
  /** hub = the two demo cards (Game tab); book = album; play = the level to play next. */
  view: 'hub' | 'book' | 'play';
  mode?: PaperMode;
  /** Full-screen layer: the whole screen for book/play; over the app for the hub (survey). */
  layer: HTMLElement;
  /** hub only: where the two cards go. */
  cards?: HTMLElement;
  coins: number;
  adsOn: boolean;
  hooks?: PaperHooks;
}
export interface PaperRC { coins: number; gap: number; multi: number; ad: number; grant: number; rerolls: number; roll: number; ask: number }
export interface PaperGame {
  /** Show the game in a screen; returns the detach to call when the screen goes. */
  attach(o: PaperAttach): () => void;
  /** System Back: true = the game handled it. */
  back(): boolean;
  coins(n: number): void;
  ads(on: boolean): void;
  review: {
    readonly rc: PaperRC;
    set(k: keyof PaperRC, v: number): void;
    jump(n: number): void;
    gift(): boolean;
    win(): boolean;
    ask(): boolean;
    readonly logs: { name: string; p: Record<string, string | number> }[];
    onLog(f: () => void): () => void;
  };
}
export function paperGame(): PaperGame;
