/**
 * Viewer — features/viewer/ViewerScreen.kt (+ StepFrame, StepClipDialog, FoldsGuideSheet, hint, leave, select-step).
 * DESIGN.md §6 (highest priority): minimal header, “Step X of Y” + lavender progress, white canvas r24 that keeps the
 * whole diagram visible (aspect kept, no decoration behind it), Previous outlined / Next primary at the bottom.
 * Instruction images are shown untouched — arrows, creases and paper faces are never recoloured.
 */
import { useEffect, useRef, useState } from 'react';
import { AppTopBar, RoundIcon } from '../components/Screen';
import { Button, ModelArt } from '../components/Primitives';
import { Icon } from '../components/Icon';
import { BottomSheet, Dialog, ScreenCoach, StateView, useSheetDismiss } from '../components/Overlays';
import { modelById, type Model } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';

const fmt = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function ViewerScreen() {
  const st = useStore();
  const m = modelById(st.route.params?.id ?? '');
  if (!m) {
    return (
      <div className="screen">
        <AppTopBar />
        <StateView art="assets/ui/state_offline.webp" title="This model isn't available" body="Check your connection and try again." action={S.retry} onAction={() => st.pop()} />
      </div>
    );
  }
  return <Viewer m={m} />;
}

function Viewer({ m }: { m: Model }) {
  const st = useStore();
  const n = Math.max(1, m.stepCount);
  const [idx, setIdx] = useState(() => Math.min(n - 1, Math.max(0, Number(st.route.params?.step ?? 0))));
  const [dir, setDir] = useState(1);
  const [dlg, setDlg] = useState<null | 'leave' | 'hintAd' | 'hint' | 'guide' | 'clip' | 'select'>(null);
  const [confetti, setConfetti] = useState(0);
  const isLast = idx === n - 1;
  const fav = st.s.player.favourites.includes(m.id);
  const clipMs = m.clipMs[idx] ?? 0;
  const halfway = Math.floor(n / 2);

  const goTo = (i: number) => {
    if (i < 0) { st.toast(S.viewer_first_step); return; }
    if (i > n - 1) return;
    setDir(i > idx ? 1 : -1);
    setIdx(i);
    if (i === halfway && i > idx && n >= 6) { st.toast(S.viewer_halfway); setConfetti((c) => c + 1); }
  };
  const exit = () => st.pop();
  const onBack = () => (idx > 0 ? setDlg('leave') : exit());
  useBackHandler(true, () => (dlg && dlg !== 'select' && dlg !== 'guide' ? setDlg(null) : !dlg ? onBack() : undefined));

  // keyboard ←/→ for reviewers
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') goTo(idx + 1); if (e.key === 'ArrowLeft') goTo(idx - 1); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  const finish = () => {
    st.updatePlayer((p) => { const pr = { ...p.progress }; delete pr[m.id]; return { progress: pr, completed: [...p.completed.filter((x) => x !== m.id), m.id] }; });
    st.navigate({ name: 'congrats', params: { id: m.id } }, { replace: true });
  };
  const openHint = () => setDlg(st.adsOn ? 'hintAd' : 'hint');

  return (
    <div className="screen viewer">
      {/* Review B7: no “Step X of Y” subtitle — the numeral + progress already say it. */}
      <AppTopBar center title={m.name} onBack={onBack}
        trailing={<>
          <RoundIcon icon="lightbulb" label="Hint" plain onClick={openHint} />
          <RoundIcon icon="help" label="Basic folds guide" plain onClick={() => setDlg('guide')} />
          <button type="button" className="icon-btn press" aria-label="Coin store" onClick={() => st.navigate({ name: 'store' })}>
            <span className="icon-btn__disc icon-btn__disc--plain"><Icon name="coin" size={24} /></span>
          </button>
        </>} />

      <div className="viewer__body">
        <SegmentedProgress n={n} value={idx + 1} label={S.viewer_step_of(idx + 1, n)} />
        <div className="viewer__numrow" data-coach="viewer_numeral">
          <span className="viewer__num tabular" key={idx}>{idx + 1}</span>
          <span className="t-card c-secondary viewer__of">{S.viewer_of_n(n)}</span>
          <span style={{ flex: 1 }} />
          <RoundIcon icon={fav ? 'heartFilled' : 'heart'} active={fav} label={fav ? 'Remove from favourites' : 'Add to favourites'}
            onClick={() => { st.toggleFav(m.id); st.toast(fav ? S.viewer_removed_fav : S.viewer_added_fav); }} />
        </div>

        <div className={`step-stage ${m.clipCount > 0 ? 'step-stage--chip' : ''}`}>
          <StepFrame m={m} idx={idx} dir={dir} onSwipe={(d) => (d > 0 ? !isLast && goTo(idx + 1) : goTo(idx - 1))} />
          {/* Review B7: clip entry is a compact chip inside the canvas corner, not a row below it. */}
          {clipMs > 0 ? (
            <button type="button" className="watch-chip press" data-coach="viewer_watch" onClick={() => setDlg('clip')} aria-label={`${S.viewer_watch_step}, ${fmt(clipMs)}`}>
              <span className="watch-chip__play"><Icon name="play" size={12} strokeWidth={2.8} /></span>
              <span className="t-meta">{S.viewer_watch_step}</span>
              <span className="t-meta tabular watch-chip__time">{fmt(clipMs)}</span>
            </button>
          ) : m.clipCount > 0 ? <span className="watch-chip watch-chip--none t-meta">{S.viewer_no_clip}</span> : null}
        </div>
        {confetti > 0 && <img key={confetti} className="viewer__confetti" src="assets/ui/paper_confetti_burst.webp" alt="" />}
      </div>

      <div className="viewer__dock">
        <div className="step-rail-row" data-coach="viewer_rail">
          <StepRail m={m} idx={idx} onSelect={goTo} />
          <button type="button" className="icon-btn press" aria-label={S.viewer_select_step} onClick={() => setDlg('select')}>
            <span className="icon-btn__disc"><Icon name="grid" size={20} /></span>
          </button>
        </div>
        <div className="viewer__nav">
          <button type="button" className="round-btn press" aria-label="Previous step" aria-disabled={idx === 0} data-coach="viewer_prev" onClick={() => goTo(idx - 1)}>
            <Icon name="chevronLeft" size={24} />
          </button>
          <span data-coach="viewer_next" style={{ flex: 1, display: 'flex' }}>
            {isLast ? (
              <Button full icon="crane" onClick={finish}>{S.viewer_finish}</Button>
            ) : (
              <Button full trailing="chevronRight" onClick={() => goTo(idx + 1)}>{S.viewer_next_step}</Button>
            )}
          </span>
        </div>
      </div>

      <ScreenCoach coachKey="viewer" steps={[
        { key: 'viewer_numeral', shape: 'rect', title: S.viewer_coach[0][0], body: S.viewer_coach[0][1] },
        ...(clipMs > 0 ? [{ key: 'viewer_watch', shape: 'pill' as const, title: S.viewer_coach[1][0], body: S.viewer_coach[1][1] }] : []),
        { key: 'viewer_rail', shape: 'rect', title: S.viewer_coach[2][0], body: S.viewer_coach[2][1] },
        { key: 'viewer_prev', shape: 'circle', title: S.viewer_coach[3][0], body: S.viewer_coach[3][1] },
        { key: 'viewer_next', shape: 'pill', title: S.viewer_coach[4][0], body: S.viewer_coach[4][1] },
      ]} />

      {dlg === 'leave' && (
        <Dialog onDismiss={() => setDlg(null)} label={S.viewer_leave_title} closeButton={false}>
          <span className="dialog__art" style={{ background: 'var(--c-hero)', width: 88, height: 88 }}><Icon name="bookmark" size={36} style={{ color: 'var(--c-primary-strong)' }} /></span>
          <h2 className="dialog__title t-screen">{S.viewer_leave_title}</h2>
          <p className="dialog__body t-body">{S.viewer_leave_body(idx + 1)}</p>
          <div className="dialog__actions">
            <Button full onClick={() => setDlg(null)}>{S.viewer_keep_folding}</Button>
            <Button full variant="secondary" size="md" onClick={() => {
              st.updatePlayer((p) => { const pr = { ...p.progress }; delete pr[m.id]; pr[m.id] = idx; return { progress: pr }; });
              setDlg(null);
              // adsHost 4.7 — leaving the viewer (Save & exit → Home): inter first.
              st.withInter(() => st.goto({ name: 'home' }));
            }}>{S.viewer_save_exit}</Button>
          </div>
        </Dialog>
      )}
      {dlg === 'hintAd' && (
        <Dialog onDismiss={() => setDlg(null)} label={S.a_hint_ad_title}>
          <span className="dialog__art" style={{ background: 'var(--c-pastel-yellow)', width: 88, height: 88 }}><Icon name="lightbulb" size={40} style={{ color: 'var(--c-warning)' }} /></span>
          <h2 className="dialog__title t-screen">{S.a_hint_ad_title}</h2>
          <p className="dialog__body t-body">{S.a_hint_ad_body}</p>
          <div className="dialog__actions">
            <Button full icon="adPlay" onClick={() => { setDlg(null); st.withReward(() => setDlg('hint')); }}>{S.a_watch_ad}</Button>
            <Button full variant="secondary" size="md" onClick={() => setDlg(null)}>{S.a_not_now}</Button>
          </div>
        </Dialog>
      )}
      {dlg === 'hint' && (
        <Dialog onDismiss={() => setDlg(null)} label={S.a_hint_title}>
          <h2 className="dialog__title t-screen">{S.a_hint_title}</h2>
          <div className="hint-frame">
            {isLast ? <ModelArt model={m} /> : m.stepImages[idx + 1] ? <img src={m.stepImages[idx + 1]!} alt={`Step ${idx + 2}`} /> : <MissingStep m={m} n={idx + 2} small />}
          </div>
          <p className="dialog__body t-body">{isLast ? S.a_hint_body_last : S.a_hint_body}</p>
          <div className="dialog__actions"><Button full onClick={() => setDlg(null)}>{S.ok}</Button></div>
        </Dialog>
      )}
      {dlg === 'guide' && <FoldsGuide onDismiss={() => setDlg(null)} />}
      {dlg === 'clip' && <StepClip m={m} idx={idx} ms={clipMs} onDismiss={() => setDlg(null)} />}
      {dlg === 'select' && (
        <BottomSheet onDismiss={() => setDlg(null)} label={S.viewer_select_step}>
          <SelectStepBody m={m} n={n} idx={idx} goTo={goTo} />
        </BottomSheet>
      )}
    </div>
  );
}

function SegmentedProgress({ n, value, label }: { n: number; value: number; label: string }) {
  if (n > 24) {
    return <div className="progress progress--on-surface" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemax={n}><div className="progress__fill" style={{ width: `${(value / n) * 100}%`, transition: 'width var(--d-state) var(--ease-standard)', animation: 'none' }} /></div>;
  }
  return (
    <div className="seg-progress" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemax={n}>
      {Array.from({ length: n }, (_, i) => <span key={i} className={`seg-progress__seg ${i < value ? 'seg-progress__seg--on' : ''}`} />)}
    </div>
  );
}

function StepFrame({ m, idx, dir, onSwipe }: { m: Model; idx: number; dir: number; onSwipe: (d: number) => void }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const src = m.stepImages[idx];
  return (
    <div className="step-frame"
      onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s0 = start.current; start.current = null; if (!s0) return;
        const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) onSwipe(dx < 0 ? 1 : -1);
      }}>
      <div key={idx} className={`step-frame__inner ${dir > 0 ? 'step-in-next' : 'step-in-prev'}`}>
        {src ? <img src={src} alt={`Step ${idx + 1}`} draggable={false} /> : <MissingStep m={m} n={idx + 1} />}
      </div>
    </div>
  );
}

/** Prototype-only: the CDN step image is not mirrored offline. Clearly labelled so it is never mistaken for design. */
function MissingStep({ m, n, small }: { m: Model; n: number; small?: boolean }) {
  return (
    <div className="missing-step">
      <ModelArt model={m} className="missing-step__art" />
      <span className="placeholder__tag t-badge">{small ? `Step ${n}` : `Step ${n} · image not mirrored offline`}</span>
      {!small && <span className="t-meta c-muted">Full step photos: Penguin (all 8) · Cute Cat (5–10)</span>}
    </div>
  );
}

function StepRail({ m, idx, onSelect }: { m: Model; idx: number; onSelect: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-current="step"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [idx]);
  return (
    <div className="step-rail" ref={ref}>
      {Array.from({ length: Math.max(1, m.stepCount) }, (_, i) => (
        <button key={i} type="button" className={`step-thumb press ${i === idx ? 'step-thumb--on' : ''} ${i < idx ? 'step-thumb--done' : ''}`}
          aria-current={i === idx ? 'step' : undefined} aria-label={`Step ${i + 1}${i < idx ? ', done' : ''}`} onClick={() => onSelect(i)}>
          {m.stepImages[i] ? <img src={m.stepImages[i]!} alt="" /> : <span className="t-card tabular">{i + 1}</span>}
          {i === idx && <span className="step-thumb__badge t-meta tabular">{i + 1}</span>}
          {i < idx && <span className="step-thumb__done" aria-hidden><Icon name="check" size={10} strokeWidth={3.2} /></span>}
        </button>
      ))}
    </div>
  );
}

function SelectStepBody({ m, n, idx, goTo }: { m: Model; n: number; idx: number; goTo: (i: number) => void }) {
  const dismiss = useSheetDismiss();
  return (
    <>
      <div className="sheet__head"><h2 className="t-screen">{S.viewer_select_step}</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={dismiss}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
      </div>
      <div className="step-grid">
        {Array.from({ length: n }, (_, i) => (
          <button key={i} type="button" className={`step-grid__cell press ${i === idx ? 'step-grid__cell--on' : ''}`} onClick={() => { goTo(i); dismiss(); }} aria-label={`Step ${i + 1}`}>
            <span className="step-thumb">{m.stepImages[i] ? <img src={m.stepImages[i]!} alt="" /> : <span className="t-section c-muted">{i + 1}</span>}</span>
            <span className="t-meta tabular">{S.clip_title(i + 1)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function FoldsGuide({ onDismiss }: { onDismiss: () => void }) {
  return <BottomSheet onDismiss={onDismiss} label={S.folds_title}><FoldsGuideBody /></BottomSheet>;
}

function FoldsGuideBody() {
  const onDismiss = useSheetDismiss();
  return (
    <>
      <div className="sheet__head"><h2 className="t-screen">{S.folds_title}</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onDismiss}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
      </div>
      <div className="folds-list">
        {S.folds.map(([k, t, d]) => (
          <div key={k} className="fold-row">
            {/* Fold diagrams keep their original line styles (dashed = valley, dash-dot = mountain) */}
            <span className="fold-row__art"><img src={`assets/ui/ic_fold_${k}.svg`} alt="" /></span>
            <span><span className="t-card" style={{ display: 'block' }}>{t}</span><span className="t-support c-secondary">{d}</span></span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16 }}><Button full onClick={onDismiss}>{S.folds_got_it}</Button></div>
    </>
  );
}

/** Step clip player (Media3 in the app). Video is CDN-only: simulated with the real poster frame where available. */
function StepClip({ m, idx, ms, onDismiss }: { m: Model; idx: number; ms: number; onDismiss: () => void }) {
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => { const nv = v + 100 * speed; if (nv >= ms) { setPlaying(false); return ms; } return nv; }), 100);
    return () => clearInterval(id);
  }, [playing, speed, ms]);
  const poster = m.id === 'origami_1' && idx === 4 ? 'assets/clips/origami_1_step5_frame.jpg' : m.stepImages[idx] ?? m.thumb;
  return (
    <Dialog onDismiss={onDismiss} label={S.clip_title(idx + 1)}>
      <div style={{ alignSelf: 'stretch', textAlign: 'left' }}>
        <h2 className="t-screen">{S.clip_title(idx + 1)}</h2>
        <p className="t-meta c-secondary tabular">{fmt(m.clipMs.slice(0, idx).reduce((a, b) => a + b, 0))} – {fmt(m.clipMs.slice(0, idx + 1).reduce((a, b) => a + b, 0))}</p>
      </div>
      <div className="clip">
        {poster ? <img src={poster} alt="" className="clip__poster" /> : <Icon name="adPlay" size={40} />}
        <span className="clip__tag t-meta">Clip preview · video is CDN-only</span>
        <div className="clip__bar">
          <span className="t-meta tabular">{fmt(t)}</span>
          <div className="clip__track"><div className="clip__fill" style={{ width: `${(t / ms) * 100}%` }} /></div>
          <span className="t-meta tabular">{fmt(ms)}</span>
        </div>
        <div className="clip__controls">
          <button type="button" className="clip__btn" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (t >= ms) setT(0); setPlaying(!playing); }}><Icon name={playing ? 'pause' : 'play'} size={20} /></button>
          <button type="button" className="clip__btn" aria-label="Replay" onClick={() => { setT(0); setPlaying(true); }}><Icon name="undo" size={20} /></button>
          <span style={{ flex: 1 }} />
          <button type="button" className="clip__btn clip__speed t-meta" aria-label={`Playback speed ${speed}×`} onClick={() => setSpeed(speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1)}>{speed}×</button>
          <button type="button" className="clip__btn" aria-label="Full screen"><Icon name="expand" size={20} /></button>
        </div>
      </div>
      <div className="dialog__actions"><Button full onClick={onDismiss}>{S.clip_got_it}</Button></div>
    </Dialog>
  );
}
