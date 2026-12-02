/** Dialog · BottomSheet · Toast · CoachOverlay · StateView · Skeleton */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useAppRoot } from '../data/appRoot';
import { Icon, type IconName } from './Icon';
import { Button } from './Primitives';
import { S } from '../data/strings';
import { useBackHandler, useStore as useStoreLazy } from '../data/store';

/**
 * Dialogs and sheets always render at the app root (portal), never inside a screen: a screen is a scroll container,
 * so an overlay inside it would be positioned against the scrolled content and stop short of the system bars.
 */
export function Dialog({ children, onDismiss, label, closeButton = true }: { children: ReactNode; onDismiss: () => void; label: string; closeButton?: boolean }) {
  return (
    <AppPortal>
      <div className="scrim" onClick={onDismiss} />
      <div className="dialog-wrap" onClick={onDismiss}>
        <section className="dialog" role="dialog" aria-modal aria-label={label} onClick={(e) => e.stopPropagation()}>
          {closeButton && (
            <button type="button" className="icon-btn dialog__close" aria-label="Close" onClick={onDismiss}>
              <Icon name="close" size={22} />
            </button>
          )}
          {children}
        </section>
      </div>
    </AppPortal>
  );
}

/** Animated dismiss of the enclosing BottomSheet (slide down, then unmount). Falls back to a no-op outside a sheet. */
const SheetDismissCtx = createContext<() => void>(() => undefined);
export const useSheetDismiss = () => useContext(SheetDismissCtx);

const SHEET_EXIT_MS = 220;

/**
 * Bottom sheet (ModalBottomSheet). Rises from the bottom; every close path — scrim, X/“Got it” via useSheetDismiss(),
 * system Back, or dragging the top area down past 96dp — slides it back down before it unmounts.
 * Compose: ModalBottomSheet / AnimatedVisibility(slideInVertically { it } + fadeIn scrim, slideOutVertically { it }),
 * drag via anchoredDraggable.
 */
export function BottomSheet({ children, onDismiss, label, className = '', bare = false }: {
  children: ReactNode; onDismiss: () => void; label: string; className?: string;
  /** No default handle (the content supplies its own grab area via data-sheet-grab). */
  bare?: boolean;
}) {
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState(0);
  const sheetRef = useRef<HTMLElement>(null);
  const start = useRef<{ y: number; t: number } | null>(null);
  const dismiss = useCallback(() => {
    setClosing((c) => {
      if (!c) setTimeout(onDismiss, prefersReduced() ? 0 : SHEET_EXIT_MS);
      return true;
    });
  }, [onDismiss]);
  useBackHandler(true, dismiss);

  const onDown = (e: React.PointerEvent) => {
    const grab = (e.target as HTMLElement).closest('[data-sheet-grab], .sheet__handle-zone');
    const sheet = sheetRef.current;
    if (!grab && !(sheet && sheet.scrollTop <= 0 && (e.target as HTMLElement).closest('.sheet__head'))) return;
    start.current = { y: e.clientY, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const scale = sheetRef.current ? sheetRef.current.getBoundingClientRect().width / sheetRef.current.offsetWidth || 1 : 1;
    setDrag(Math.max(0, (e.clientY - start.current.y) / scale));
  };
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dt = performance.now() - start.current.t;
    const velocity = drag / Math.max(1, dt); // px per ms
    start.current = null;
    if (drag > 96 || (drag > 24 && velocity > 0.6)) dismiss();
    else setDrag(0);
    void e;
  };

  return (
    <AppPortal>
      <div className={`scrim ${closing ? 'scrim--closing' : ''}`} onClick={dismiss} />
      <div className="sheet-wrap" onClick={dismiss}>
        <section ref={sheetRef} className={`sheet ${className} ${closing ? 'sheet--closing' : ''} ${drag ? 'sheet--dragging' : ''}`}
          role="dialog" aria-modal aria-label={label} onClick={(e) => e.stopPropagation()}
          style={drag && !closing ? { transform: `translateY(${drag}px)` } : closing && drag ? { ['--from' as string]: `${drag}px` } : undefined}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          {!bare && <div className="sheet__handle-zone" aria-hidden><div className="sheet__handle" /></div>}
          <SheetDismissCtx.Provider value={dismiss}>{children}</SheetDismissCtx.Provider>
        </section>
      </div>
    </AppPortal>
  );
}

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Toast({ msg, seq, action, lifted }: { msg: string; seq: number; action?: { label: string; run: () => void }; lifted?: boolean }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), action ? 4000 : 2400);
    return () => clearTimeout(t);
  }, [seq, action]);
  if (!visible) return null;
  return (
    <div key={seq} className={`toast t-support ${action ? 'toast--action' : ''}`} role="status" style={{ bottom: lifted ? undefined : 24, animationDuration: action ? '4000ms' : undefined }}>
      <span className="clamp-1">{msg}</span>
      {action && <button type="button" className="toast__action" onClick={() => { action.run(); setVisible(false); }}>{action.label}</button>}
    </div>
  );
}

export interface CoachStep { key: string; title: string; body: string; shape: 'rect' | 'circle' | 'pill' }

export function CoachOverlay({ root, step, index, total, onNext, onSkip }: {
  root: RefObject<HTMLElement>;
  step: CoachStep;
  index: number;
  total: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const r = root.current;
      const el = r?.querySelector<HTMLElement>(`[data-coach="${step.key}"]`);
      if (!r || !el) return setRect(null);
      el.scrollIntoView({ block: 'nearest' });
      const rr = r.getBoundingClientRect();
      const scale = rr.width / r.offsetWidth || 1;
      const er = el.getBoundingClientRect();
      setRect({ x: (er.left - rr.left) / scale, y: (er.top - rr.top) / scale, w: er.width / scale, h: er.height / scale });
    };
    measure();
    const t = setTimeout(measure, 320);
    return () => clearTimeout(t);
  }, [root, step.key]);
  if (!rect || !root.current) return null;
  const pad = step.shape === 'rect' ? 6 : 4;
  const hostH = root.current?.offsetHeight ?? 800;
  const below = rect.y + rect.h / 2 < hostH / 2;
  const cardStyle = below ? { top: rect.y + rect.h + pad + 16 } : { bottom: hostH - rect.y + pad + 16 };
  return createPortal(
    <div className="coach" onClick={onNext} role="dialog" aria-label={step.title}>
      <div className={`coach__hole coach__hole--${step.shape}`}
        style={{ left: rect.x - pad, top: rect.y - pad, width: rect.w + pad * 2, height: rect.h + pad * 2 }}>
        <span className="coach__ring" />
      </div>
      <div className="coach__card" style={cardStyle} key={index}>
        <h2 className="t-section">{step.title}</h2>
        <p className="t-body c-secondary" style={{ marginTop: 4 }}>{step.body}</p>
        <div className="coach__foot">
          <span className="t-meta c-muted">{S.coach_tap_continue(index + 1, total)}</span>
          <Button variant="text" size="md" onClick={() => onSkip()}>{S.a_skip}</Button>
        </div>
      </div>
    </div>,
    root.current,
  );
}

/** Screen-level coach tour (viewer / congrats / camera) using the app root from context. */
export function ScreenCoach({ steps, coachKey }: { steps: CoachStep[]; coachKey: string }) {
  const root = useAppRoot();
  const st = useStoreLazy();
  const seen = st.s.player.coaches.includes(coachKey);
  const [i, setI] = useState(-1);
  useEffect(() => {
    if (seen) return;
    const t = setTimeout(() => setI(0), 700);
    return () => clearTimeout(t);
  }, [seen]);
  if (seen || i < 0 || !root) return null;
  const done = () => { setI(-1); st.markCoach(coachKey); };
  return <CoachOverlay root={root} step={steps[i]} index={i} total={steps.length} onNext={() => (i >= steps.length - 1 ? done() : setI(i + 1))} onSkip={done} />;
}

/** Full-bleed portal (covers status bar, nav and bottom ad) for screen-owned dialogs like the Level complete card. */
export function AppPortal({ children }: { children: ReactNode }) {
  const root = useAppRoot();
  return root?.current ? createPortal(children, root.current) : <>{children}</>;
}

export function StateView({ art, title, body, action, onAction, icon = 'refresh' }: { art: string; title: string; body: string; action?: string; onAction?: () => void; icon?: IconName }) {
  return (
    <div className="state-view">
      <span className="state-view__art lavender-tint lavender-tint--round"><img src={art} alt="" /></span>
      <h2 className="t-screen">{title}</h2>
      <p className="state-view__body t-body">{body}</p>
      {action && <div style={{ marginTop: 24 }}><Button icon={icon} onClick={onAction}>{action}</Button></div>}
    </div>
  );
}

export function Skeleton({ w = '100%', h, r, line, style }: { w?: number | string; h?: number | string; r?: number | string; line?: boolean; style?: React.CSSProperties }) {
  return <div className={`skel ${line ? 'skel--line' : ''}`} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden />;
}
