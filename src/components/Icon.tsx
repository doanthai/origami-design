/**
 * One icon family: the same Lucide (ISC) paths the app already ships in `ui/icons/PaperIcons.kt`,
 * re-stroked at 2dp with round caps/joins (DESIGN.md §4). Colour comes from `currentColor`.
 * Exceptions (multi-colour / filled): Coin, HeartFilled, Crane — same as Android.
 */
import type { CSSProperties } from 'react';

const c = (cx: number, cy: number, r: number) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r},${y} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(w - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r} v${-(h - 2 * r)} a${r},${r} 0 0 1 ${r},${-r} Z`;

const HEART = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z';
const STAR = 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z';

/** Stroke-only icons (name → path list). */
const STROKES = {
  home: ['M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8', 'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  compass: [c(12, 12, 10), 'm16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z'],
  images: ['M18 22H4a2 2 0 0 1-2-2V6', 'm22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18', c(12, 8, 2), rr(6, 2, 16, 16, 2)],
  user: [c(12, 8, 5), 'M20 21a8 8 0 0 0-16 0'],
  search: [c(11, 11, 8), 'm21 21-4.34-4.34'],
  gift: [rr(3, 8, 18, 4, 1), 'M12 8v13', 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7', 'M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5'],
  heart: [HEART],
  star: [STAR],
  play: ['M6 4.8a1.5 1.5 0 0 1 2.26-1.3l11.25 6.55a1.5 1.5 0 0 1 0 2.6L8.26 19.2A1.5 1.5 0 0 1 6 17.9z'],
  chevronRight: ['m9 18 6-6-6-6'],
  chevronLeft: ['m15 18-6-6 6-6'],
  chevronDown: ['m6 9 6 6 6-6'],
  chevronUp: ['m18 15-6-6-6 6'],
  arrowLeft: ['m12 19-7-7 7-7', 'M19 12H5'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  check: ['M20 6 9 17l-5-5'],
  lock: [rr(3, 11, 18, 11, 2), 'M7 11V7a5 5 0 0 1 10 0v4'],
  flame: ['M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'],
  video: ['m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5', rr(2, 6, 14, 12, 2)],
  plus: ['M5 12h14', 'M12 5v14'],
  sparkles: ['M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z', 'M20 3v4', 'M22 5h-4'],
  adPlay: [rr(2, 3, 20, 14, 2.5), 'M7 21h10', 'M10.2 7.4v5.2l4.4-2.6z'],
  refresh: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
  calendar: [rr(3, 4, 18, 18, 2), 'M16 2v4', 'M8 2v4', 'M3 10h18'],
  clock: [c(12, 12, 10), 'M12 6v6l4 2'],
  info: [c(12, 12, 10), 'M12 16v-4', 'M12 8h.01'],
  grid: [rr(3, 3, 7, 7, 1), rr(14, 3, 7, 7, 1), rr(14, 14, 7, 7, 1), rr(3, 14, 7, 7, 1)],
  scissors: [c(6, 6, 3), c(6, 18, 3), 'M20 4 8.12 15.88', 'M14.47 14.48 20 20', 'M8.12 8.12 12 12'],
  layers: ['m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z', 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65', 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65'],
} as const;

const CRANE = [
  '6.40,15.30 17.60,15.30 12.00,20.50',
  '6.30,15.20 9.60,17.70 3.40,7.10',
  '3.40,7.10 4.70,8.30 0.90,11.30',
  '14.40,17.70 17.70,15.20 22.60,10.10',
  '8.20,14.40 11.70,14.40 6.90,3.00',
  '12.30,14.40 16.70,14.40 18.60,2.80',
];

export type IconName = keyof typeof STROKES | 'heartFilled' | 'starFilled' | 'crane' | 'coin';

export function Icon({ name, size = 24, style, className, strokeWidth = 2 }: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
  className?: string;
  strokeWidth?: number;
}) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', className, style, 'aria-hidden': true as const, focusable: false as const };
  if (name === 'crane') {
    return (
      <svg {...common} fill="currentColor" stroke="currentColor" strokeWidth={0.35} strokeLinejoin="round">
        {CRANE.map((p) => <polygon key={p} points={p} />)}
      </svg>
    );
  }
  if (name === 'coin') {
    // Paper coin, re-coloured into the Dreamy Paper palette (pastel yellow + warning ink).
    return (
      <svg {...common} fill="none" strokeLinejoin="round">
        <path d={c(12, 12, 9.25)} fill="var(--c-pastel-yellow)" stroke="var(--c-warning)" strokeWidth={1.7} />
        <path d="M12 6.9 L16.6 12 L12 17.1 L7.4 12 Z" fill="#fff6dd" stroke="var(--c-warning)" strokeWidth={1.3} />
        <path d="M7.4 12 H16.6" stroke="var(--c-warning)" strokeWidth={1.1} />
      </svg>
    );
  }
  if (name === 'heartFilled' || name === 'starFilled') {
    return (
      <svg {...common} fill="currentColor" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d={name === 'heartFilled' ? HEART : STAR} />
      </svg>
    );
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {STROKES[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
