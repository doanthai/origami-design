/**
 * Developer-only review panel. Lives OUTSIDE the device viewport; never rendered inside the app UI.
 * Every toggle is mirrored into the URL hash so a configured view can be shared as a link.
 */
import { useEffect, useReducer, useState } from 'react';
import { DEFAULT_REVIEW, freshPlayer, returningPlayer, useStore, type RouteName } from '../data/store';
import { paperGame, type PaperRC } from '../papergame/game';
import { TokenInspector } from './TokenInspector';
import { NO_ADS, THEME } from '../variant';

type ScreenLink = { label: string; route: RouteName; params?: Record<string, string> };
const SCREEN_GROUPS: { title: string; items: ScreenLink[] }[] = [
  { title: 'Tabs', items: [
    { label: 'Home', route: 'home' }, { label: 'Discover', route: 'discover' }, { label: 'Game', route: 'game' },
    { label: 'Creations', route: 'creations' }, { label: 'Profile', route: 'profile' },
  ] },
  { title: 'Folding', items: [
    { label: 'Viewer · Penguin (real steps)', route: 'viewer', params: { id: 'origami_1' } },
    { label: 'Viewer · Cute Cat step 6', route: 'viewer', params: { id: 'origami_98', step: '5' } },
    { label: 'Congrats', route: 'congrats', params: { id: 'origami_3' } },
    { label: 'Camera', route: 'camera', params: { id: 'origami_98' } },
    { label: 'Photo preview', route: 'preview', params: { id: 'origami_98' } },
  ] },
  { title: 'Picture Fold · Shape Fold', items: [
    { label: 'Picture Fold', route: 'paper', params: { id: 'reveal' } }, { label: 'Shape Fold', route: 'paper', params: { id: 'fit' } },
    { label: 'Picture Fold album', route: 'paper', params: { id: 'reveal', view: 'album' } }, { label: 'Shape Fold album', route: 'paper', params: { id: 'fit', view: 'album' } },
  ] },
  { title: 'Mini Fold & coins', items: [
    { label: 'Mini Fold map', route: 'minifold' },
    { label: 'Level 1', route: 'level', params: { id: '1' } }, { label: 'Level 16', route: 'level', params: { id: '16' } },
    { label: 'Coin store', route: 'store' },
  ] },
  { title: 'Settings', items: [{ label: 'Language', route: 'language' }, { label: 'Appearance', route: 'appearance' }] },
  { title: 'Funnel', items: [
    { label: 'Splash', route: 'splash' }, { label: 'Language (1st run)', route: 'lang-select' }, { label: 'Onboarding', route: 'onboarding' },
    { label: 'Welcome back', route: 'welcome' }, { label: 'Uninstall', route: 'uninstall' }, { label: 'Uninstall reason', route: 'uninstall-reason' },
  ] },
];
const WIDTHS = [320, 360, 375, 393, 412, 430];

function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="rp-seg" role="radiogroup">
      {options.map((o) => (
        <button key={String(o.v)} type="button" role="radio" aria-checked={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>{o.l}</button>
      ))}
    </div>
  );
}

function Toggle({ label, on, onChange, hint }: { label: string; on: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="rp-toggle">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** Picture Fold + Shape Fold: simulated Remote Config, progress and shortcuts (the web prototype had them in its sound sheet). */
function PaperReview() {
  const st = useStore();
  const g = paperGame().review;
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => g.onLog(bump), [g]);
  const rc = g.rc;
  const knob = (k: keyof PaperRC, label: string, hint: string, options: { v: number; l: string }[]) => (
    <>
      <div className="rp-label">{label} <small>{hint}</small></div>
      <Seg value={rc[k]} options={options} onChange={(v) => { g.set(k, v); bump(); }} />
    </>
  );
  const n = (...v: number[]) => v.map((x) => ({ v: x, l: String(x) }));
  const inGame = st.route.name === 'paper';
  return (
    <section>
      <h3>Picture Fold · Shape Fold <small>simulated Remote Config</small></h3>
      {knob('gap', 'Plain claims between two ×N offers', 'rw_level_multi_gap', n(0, 1, 2, 3))}
      {knob('multi', 'Multiplier', 'rw_level_multi', [{ v: 2, l: '×2' }, { v: 3, l: '×3' }])}
      {!NO_ADS && knob('ad', 'Rewarded ad for ×N / re-spin / hint coins', 'ads on only', [{ v: 1, l: 'Fill' }, { v: 0, l: 'No fill' }])}
      {!NO_ADS && knob('grant', 'Rewarded ad closed early', 'rw_grant_on_close', [{ v: 0, l: 'No reward' }, { v: 1, l: 'Reward' }])}
      {knob('rerolls', 'Chapter gift re-spins', 'rw_chapter_rerolls', n(0, 1, 3))}
      {knob('roll', 'Gift spin lands on', 'test only', [{ v: 0, l: 'Random' }, { v: 1, l: 'Coins' }, { v: 2, l: 'Item' }])}
      {knob('ask', 'Difficulty survey after N levels played', 'survey_min_levels · 0 = off', n(0, 3, 5))}
      <div className="rp-label">Progress <small>levels done in both games</small></div>
      <div className="rp-grid">
        {[0, 4, 25, 120].map((x) => <button key={x} type="button" className="rp-chip" onClick={() => g.jump(x)}>{x} done</button>)}
      </div>
      <div className="rp-grid" style={{ marginTop: 8 }}>
        <button type="button" className="rp-chip" disabled={!inGame} onClick={() => g.win()}>Win current level</button>
        <button type="button" className="rp-chip" disabled={!inGame} onClick={() => g.gift()}>Chapter gift now</button>
        <button type="button" className="rp-chip" onClick={() => st.addCoins(-st.s.player.coins)}>Wallet to 0</button>
        <button type="button" className="rp-chip" onClick={() => { if (st.route.name !== 'paper' && st.route.name !== 'game') st.goto({ name: 'game' }); setTimeout(() => g.ask(), 0); }}>Difficulty survey</button>
      </div>
      <div className="rp-label" style={{ marginTop: 8 }}>Firebase events <small>newest first</small></div>
      <pre className="rp-log">{g.logs.length ? g.logs.map((l) => `${l.name}\n${Object.entries(l.p).map(([k, v]) => `  ${k} = ${v}`).join('\n')}`).join('\n') : 'No events yet.'}</pre>
    </section>
  );
}

export function ReviewPanel() {
  const st = useStore();
  const { review } = st.s;
  const [tab, setTab] = useState<'state' | 'tokens'>('state');
  const [copied, setCopied] = useState(false);

  const fire = (k: 'rate' | 'balancePlus' | 'calendar' | 'exit') => { if (st.route.name !== 'home') st.goto({ name: 'home' }); st.open({ kind: k }); };

  return (
    <aside className="rp" aria-label="Prototype review tools">
      <header className="rp-head">
        <div>
          <div className="rp-title">Origami Lab · Dreamy Paper</div>
          <div className="rp-sub">{NO_ADS ? <><b>No-ads build</b> · full onboarding on first visit · </> : null}{THEME === 'vibrant' ? <><b>Vibrant Dreamy Paper</b> · </> : null}Design prototype — review tools (not part of the app)</div>
        </div>
        <Seg value={tab} onChange={setTab} options={[{ v: 'state', l: 'Review' }, { v: 'tokens', l: 'Tokens' }]} />
      </header>

      {tab === 'tokens' ? <TokenInspector /> : (
        <div className="rp-body">
          <section>
            <h3>Screens</h3>
            {SCREEN_GROUPS.map((g) => (
              <div key={g.title} style={{ marginBottom: 8 }}>
                <div className="rp-label" style={{ marginTop: 4 }}>{g.title}</div>
                <div className="rp-grid">
                  {g.items.map((s) => {
                    const on = st.route.name === s.route && (!s.params?.id || st.route.params?.id === s.params.id) && (s.route !== 'paper' || st.route.params?.view === s.params?.view);
                    return <button key={s.label} type="button" className={`rp-chip ${on ? 'on' : ''}`} onClick={() => st.goto({ name: s.route, params: s.params })}>{s.label}</button>;
                  })}
                </div>
              </div>
            ))}
          </section>

          <section>
            <h3>Device width <small>{review.width}px × 852</small></h3>
            <Seg value={review.width} onChange={(w) => st.setReview({ width: w })} options={WIDTHS.map((w) => ({ v: w, l: String(w) }))} />
            <h3 style={{ marginTop: 12 }}>Font scale <small>Android sp</small></h3>
            <Seg value={review.fontScale} onChange={(f) => st.setReview({ fontScale: f })} options={[{ v: 0.85, l: '0.85' }, { v: 1, l: '1.0' }, { v: 1.15, l: '1.15' }, { v: 1.3, l: '1.3' }]} />
          </section>

          {!NO_ADS && (<section>
            <h3>Monetization</h3>
            <Toggle label="Ads enabled" hint="native_small_home · bottom slot · inter · rewarded" on={review.ads} onChange={(v) => st.setReview({ ads: v })} />
            <Toggle label="Premium (ad-free)" hint="weekly / monthly / lifetime entitlement ⇒ no ads, models unlocked" on={review.premium} onChange={(v) => st.setReview({ premium: v })} />
            <h3 style={{ marginTop: 10 }}>Bottom ad slot</h3>
            <Seg value={review.bottomAd} onChange={(v) => st.setReview({ bottomAd: v })}
              options={[{ v: 'auto', l: 'Auto' }, { v: 'native', l: 'Native' }, { v: 'banner', l: 'Banner' }, { v: 'off', l: 'No fill' }]} />
          </section>)}

          <PaperReview />

          <section>
            <h3>Screen states</h3>
            <div className="rp-label">Hero</div>
            <Seg value={review.hero} onChange={(v) => st.setReview({ hero: v })}
              options={[{ v: 'auto', l: 'From data' }, { v: 'first', l: 'First fold' }, { v: 'resume', l: 'Resume' }, { v: 'again', l: 'Completed' }]} />
            <div className="rp-label">Data state <small>(Home · Discover · Creations)</small></div>
            <Seg value={review.screen} onChange={(v) => st.setReview({ screen: v })}
              options={[{ v: 'default', l: 'Loaded' }, { v: 'loading', l: 'Loading' }, { v: 'empty', l: 'Empty' }, { v: 'error', l: 'Offline / error' }]} />
            <div className="rp-label">Daily bonus</div>
            <Seg value={review.daily} onChange={(v) => st.setReview({ daily: v })}
              options={[{ v: 'auto', l: 'From data' }, { v: 'claimable', l: 'Claimable' }, { v: 'claimed', l: 'Claimed' }]} />
            <div className="rp-label">Primary CTA colour <small>(DESIGN.md §2 contrast)</small></div>
            <Seg value={review.cta} onChange={(v) => st.setReview({ cta: v })}
              options={[{ v: 'strong', l: 'Strong + white · 6.3:1' }, { v: 'lavender', l: 'Lavender + dark · 4.46:1' }]} />
          </section>

          <section>
            <h3>Open dialog</h3>
            <div className="rp-grid">
              <button type="button" className="rp-chip" onClick={() => fire('calendar')}>Reward calendar</button>
              <button type="button" className="rp-chip" onClick={() => fire('rate')}>Rate reward</button>
              {!NO_ADS && <button type="button" className="rp-chip" onClick={() => fire('balancePlus')}>Free coins</button>}
              <button type="button" className="rp-chip" onClick={() => fire('exit')}>Exit confirm</button>
              <button type="button" className="rp-chip" onClick={() => { st.goto({ name: 'home' }); st.setPlayer({ coachSeen: false }); st.setCoach(0); }}>Coach tour</button>
            </div>
          </section>

          <section>
            <h3>User data</h3>
            <div className="rp-grid">
              <button type="button" className="rp-chip" onClick={() => st.resetAll(freshPlayer())}>New user (reset)</button>
              <button type="button" className="rp-chip" onClick={() => st.resetAll(returningPlayer())}>Returning user</button>
              <button type="button" className="rp-chip" onClick={() => { st.resetAll({ ...freshPlayer() }); st.goto({ name: 'splash' }); }}>Restart onboarding (from Splash)</button>
              <button type="button" className="rp-chip" onClick={() => st.addCoins(500)}>+500 coins</button>
              <button type="button" className="rp-chip" onClick={() => st.setPlayer({ coachSeen: true })}>Skip coach</button>
            </div>
            <p className="rp-note">Coins {st.s.player.coins} · favourites {st.s.player.favourites.length} · unlocked {st.s.player.unlocked.length} · calendar day {(st.s.player.calendarClaims % 7) + 1}</p>
          </section>

          <section>
            <button type="button" className="rp-primary" onClick={async () => {
              await navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
              setCopied(true); setTimeout(() => setCopied(false), 1500);
            }}>{copied ? 'Link copied' : 'Copy link to this view'}</button>
            <button type="button" className="rp-link" onClick={() => { st.setReview(DEFAULT_REVIEW); }}>Reset review toggles</button>
            <p className="rp-note">Shortcuts: <kbd>Esc</kbd> = Android Back. Routes: <code>#/home</code>, <code>#/home?hero=resume&amp;ads=1</code>.</p>
          </section>
        </div>
      )}
    </aside>
  );
}
