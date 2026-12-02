/**
 * Funnel (XML activities in funnel/, copy-mode bbl1) re-skinned: Splash · Language · Onboarding · Welcome back ·
 * Uninstall warning / reason. Onboarding = 4 feature pages (Library · Steps · Mini Fold · Creations) in a swipeable pager. Ad placements
 * extend OnboardingActivity: content 1 (native_ob1) · FULL native (native_full_ob_1, 3-2-1 countdown) · content 2
 * (native_ob2 — NEW placement) · content 3 (native_ob3) · FULL native (native_full_ob_2) · content 4 (native_ob4);
 * leaving (Get started) ⇒ inter_onboarding ⇒ Home.
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Primitives';
import { NativeSmallAd } from '../components/Ads';
import { AppPortal } from '../components/Overlays';
import { Icon } from '../components/Icon';
import { Blob } from '../components/Primitives';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';
import { LangRow } from './SettingsScreens';

/* ═════════════ Splash ═════════════ */
export function SplashScreen() {
  const st = useStore();
  const [p, setP] = useState(0);
  // Time-based (≈2.3 s) so throttled/background timers can't stall it.
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setP(Math.min(1, (Date.now() - t0) / 2300)), 90);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (p < 1) return;
    // inter_splash / app-open after load, then first run ⇒ Language, else Home.
    st.withInter(() => st.navigate({ name: st.route.params?.next === 'home' || st.s.player.onboarded ? 'home' : 'lang-select' }, { popToHome: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p >= 1]);
  return (
    <div className="screen funnel splash paper-grain" aria-busy={p < 1} aria-label={S.app_name}>
      {/* Background = a crafting desk: faint cutting-mat grid, big pastel sheets peeking in from the edges,
          a few small folded paper bits around the stack. All decorative, all from the palette. */}
      <div className="splash__mat" aria-hidden />
      {DESK_SHEETS.map((d) => (
        <span key={d.k} className={`desk-sheet desk-sheet--${d.k} paper-grain`} aria-hidden style={{ background: `var(${d.c})` }} />
      ))}
      {BITS.map((b, i) => (
        <span key={i} className={`paper-bit paper-bit--${b.shape}`} aria-hidden
          style={{ left: b.x, top: b.y, width: b.s, height: b.s, background: `var(${b.c})`, ['--rot' as string]: `${b.r}deg`, ['--d' as string]: `${b.d}ms` }} />
      ))}
      <div className="splash__center">
      {/* A fanned stack of origami paper in the four category colours; the brand sheet lands on top. */}
      <div className="splash__stage" aria-hidden>
        <span className="splash__halo" />
        <span className="splash__shadow" />
        <div className="paper-stack">
          {SHEETS.map((sh) => (
            <span key={sh.c} className="splash-sheet" style={{ background: `var(${sh.c})`, ['--r' as string]: `${sh.r}deg`, ['--x' as string]: `${sh.x}px`, ['--y' as string]: `${sh.y}px`, ['--d' as string]: `${sh.d}ms` }} />
          ))}
          <span className="splash-sheet splash-sheet--brand paper-ear paper-ear--sm">
            <span className="splash-sheet__glyph"><Icon name="crane" size={78} /></span>
          </span>
        </div>
      </div>
      <div className="splash__text">
        <h1 className="splash__name">{S.app_name}</h1>
        <p className="t-body c-secondary">{S.splash_tagline}</p>
      </div>
      </div>
      {/* Loader: a paper strip that fills while a small crane glides along it. */}
      <div className={`splash__loader ${st.adsOn ? 'splash__loader--above-ad' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-label="Loading">
        <div className="splash__track"><div className="splash__fill" style={{ width: `${p * 100}%` }} /></div>
        <span className="splash__rider" style={{ left: `${p * 100}%` }}><Icon name="crane" size={18} /></span>
      </div>
      {st.adsOn && <div className="funnel__ad"><NativeSmallAd placement="native_splash" /></div>}
    </div>
  );
}

/** Big sheets lying at the desk edges (positions/rotations in CSS). */
const DESK_SHEETS = [
  { k: 'tr', c: '--c-pastel-lavender' },
  { k: 'l', c: '--c-pastel-yellow' },
  { k: 'bl', c: '--c-pastel-pink' },
  { k: 'br', c: '--c-pastel-mint' },
];
/** Small folded paper bits scattered around the stack (shape: diamond | tri | square). */
const BITS = [
  { shape: 'diamond', x: '16%', y: '17%', s: 18, c: '--c-primary', r: 12, d: 520 },
  { shape: 'tri', x: '78%', y: '27%', s: 22, c: '--c-pastel-pink', r: -18, d: 600 },
  { shape: 'square', x: '12%', y: '47%', s: 16, c: '--c-pastel-blue', r: 24, d: 680 },
  { shape: 'tri', x: '84%', y: '50%', s: 18, c: '--c-pastel-yellow', r: 40, d: 760 },
  { shape: 'diamond', x: '70%', y: '12%', s: 12, c: '--c-pastel-mint', r: 0, d: 840 },
  { shape: 'square', x: '28%', y: '9%', s: 10, c: '--c-pastel-yellow', r: -14, d: 900 },
  { shape: 'diamond', x: '88%', y: '38%', s: 10, c: '--c-primary-strong', r: 20, d: 960 },
];

/** Splash paper stack: category pastels, fanned (rotation / offset / entrance delay). */
const SHEETS = [
  { c: '--c-pastel-mint', r: -24, x: -46, y: 22, d: 0 },
  { c: '--c-pastel-yellow', r: 18, x: 48, y: 26, d: 70 },
  { c: '--c-pastel-pink', r: -10, x: -22, y: -14, d: 140 },
  { c: '--c-pastel-blue', r: 28, x: 30, y: -18, d: 210 },
];

/* ═════════════ Language (first run) ═════════════ */
const FUNNEL_LANGS: { name: string; tag: string; flag: string; variants?: [string, string, string][] }[] = [
  { name: 'English', tag: 'en', flag: 'en_us', variants: [['United States', 'en-US', 'en_us'], ['United Kingdom', 'en-GB', 'en_gb'], ['India', 'en-IN', 'en_in'], ['Australia', 'en-AU', 'en_au'], ['Canada', 'en-CA', 'en_ca']] },
  { name: 'Español', tag: 'es', flag: 'es', variants: [['España', 'es-ES', 'es'], ['México', 'es-MX', 'es_mx'], ['Argentina', 'es-AR', 'es_ar']] },
  { name: 'Português', tag: 'pt', flag: 'pt', variants: [['Portugal', 'pt-PT', 'pt'], ['Brasil', 'pt-BR', 'pt_br']] },
  { name: 'Français', tag: 'fr', flag: 'fr', variants: [['France', 'fr-FR', 'fr'], ['Canada', 'fr-CA', 'en_ca']] },
  { name: 'Deutsch', tag: 'de', flag: 'de', variants: [['Deutschland', 'de-DE', 'de'], ['Österreich', 'de-AT', 'de_at'], ['Schweiz', 'de-CH', 'de_ch']] },
  { name: 'Tiếng Việt', tag: 'vi', flag: 'vi' },
  { name: '日本語', tag: 'ja', flag: 'ja' },
  { name: '한국어', tag: 'ko', flag: 'ko' },
  { name: '中文', tag: 'zh', flag: 'zh', variants: [['简体', 'zh-CN', 'zh'], ['繁體', 'zh-TW', 'zh_tw']] },
  { name: 'हिन्दी', tag: 'hi', flag: 'hi' },
  { name: 'Русский', tag: 'ru', flag: 'ru' },
  { name: 'العربية', tag: 'ar', flag: 'ar' },
];

export function LanguageSelectScreen() {
  const st = useStore();
  const [sel, setSel] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pick = (tag: string) => { setSel(tag); setBusy(true); setTimeout(() => setBusy(false), 700); };
  return (
    <div className="screen funnel">
      <header className="top-bar">
        <h1 className="t-screen" style={{ flex: 1 }}>{S.language}</h1>
        <Button size="sm" className="btn--funnel" disabled={!sel || busy} trailing="arrowRight" onClick={() => { st.setSettings({ language: sel!.split('-')[0] }); st.navigate({ name: 'onboarding' }); }}>{S.next}</Button>
      </header>
      <div className="screen__pad lang-list" role="radiogroup" style={{ paddingBottom: 120 }}>
        {FUNNEL_LANGS.map((l) => (
          <div key={l.tag}>
            <LangRow name={l.name} flag={l.flag} on={sel === l.tag || (!!sel && sel.startsWith(l.tag + '-'))}
              onClick={() => (l.variants ? setOpen(open === l.tag ? null : l.tag) : pick(l.tag))} />
            {l.variants && open === l.tag && (
              <div className="lang-variants">
                {l.variants.map(([label, tag, flag]) => <LangRow key={tag} name={label} sub={tag} flag={flag} on={sel === tag} onClick={() => pick(tag)} />)}
              </div>
            )}
          </div>
        ))}
      </div>
      {st.adsOn && <div className="funnel__ad funnel__ad--floating"><NativeSmallAd placement="native_language1" /></div>}
      {busy && <AppPortal><div className="busy"><span className="spinner" /><span className="t-card">{S.translating}</span></div></AppPortal>}
    </div>
  );
}

/* ═════════════ Onboarding ═════════════ */
type Page = { kind: 'content'; i: number; ad: string } | { kind: 'full'; ad: string };

/** One static image per feature (scripts/render-onboarding-art.mjs). Art in the top ~60 %, plain fade below. */
const OB_ART = ['ob_1_library', 'ob_2_steps', 'ob_3_minifold', 'ob_4_creations'];
/** Page tone = the image's own top colour, so the art can slide down without a seam. */
const OB_TONE = ['#D2D0FC', '#CDC2FC', '#CFC1FC', '#CFC5FD'];
const OB_COUNT = OB_ART.length;

export function OnboardingScreen() {
  const st = useStore();
  const pages: Page[] = st.adsOn
    ? [
        { kind: 'content', i: 0, ad: 'native_ob1' }, { kind: 'full', ad: 'native_full_ob_1' },
        { kind: 'content', i: 1, ad: 'native_ob2' }, { kind: 'content', i: 2, ad: 'native_ob3' },
        { kind: 'full', ad: 'native_full_ob_2' }, { kind: 'content', i: 3, ad: 'native_ob4' },
      ]
    : OB_ART.map((_, i) => ({ kind: 'content', i, ad: '' }));
  const last = pages.length - 1;
  const [idx, setIdx] = useState(0);
  // Full natives can't be left (either way) until their 3-2-1 countdown has finished.
  const [ready, setReady] = useState<Record<number, boolean>>({});
  const locked = pages[idx].kind === 'full' && !ready[idx];
  const finish = () => { st.setPlayer({ onboarded: true }); st.withInter(() => st.goto({ name: 'home' })); };
  const next = () => (idx >= last ? finish() : setIdx(idx + 1));
  const prev = () => { if (idx > 0 && !locked) setIdx(idx - 1); };
  // Android back = previous page (first page: system default).
  useBackHandler(idx > 0, prev);

  /* Pager (ViewPager2-like): the track follows the finger horizontally; release past 25 % of the width or with a
     flick (> 0.4 px/ms over the last 100 ms) snaps to the neighbour, otherwise springs back. Ends and locked pages rubber-band (× 0.3).
     Swiping past the last page does nothing — “Get started” is the only exit. Vertical gestures are left alone. */
  const trackRef = useRef<HTMLDivElement>(null);
  const [dx, setDx] = useState<number | null>(null);
  const g = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number; trail: { x: number; t: number }[] } | null>(null);
  const suppressClick = useRef(false);
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    g.current = { x: e.clientX, y: e.clientY, axis: null, dx: 0, trail: [{ x: e.clientX, t: performance.now() }] };
  };
  const onMove = (e: React.PointerEvent) => {
    const s = g.current;
    if (!s) return;
    const mx = e.clientX - s.x, my = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) { s.axis = 'x'; trackRef.current?.setPointerCapture(e.pointerId); }
      else if (Math.abs(my) > 8) s.axis = 'y';
      else return;
    }
    if (s.axis !== 'x') return;
    const now = performance.now();
    s.trail.push({ x: e.clientX, t: now });
    while (s.trail.length > 2 && now - s.trail[0].t > 100) s.trail.shift();
    const blocked = locked || (mx > 0 && idx === 0) || (mx < 0 && idx === last);
    s.dx = blocked ? mx * 0.3 : mx;
    setDx(s.dx);
  };
  const onUp = () => {
    const s = g.current;
    g.current = null;
    if (!s || s.axis !== 'x') return;
    suppressClick.current = true;
    const w = trackRef.current?.clientWidth ?? 393;
    // Release velocity over the last ~100 ms (a short fast flick counts even if the finger travelled < 25 %).
    const a = s.trail[0], z = s.trail[s.trail.length - 1];
    const v = (z.x - a.x) / Math.max(16, z.t - a.t);
    if (!locked && (s.dx < -w * 0.25 || v < -0.4) && idx < last) setIdx(idx + 1);
    else if (!locked && (s.dx > w * 0.25 || v > 0.4) && idx > 0) setIdx(idx - 1);
    setDx(null);
  };

  return (
    <div className="screen funnel onboarding">
      <div ref={trackRef} className={`ob-track ${dx == null ? 'ob-track--settle' : ''}`}
        style={{ transform: `translateX(calc(${-idx * 100}% + ${dx ?? 0}px))` }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onClickCapture={(e) => { if (suppressClick.current) { e.stopPropagation(); e.preventDefault(); suppressClick.current = false; } }}
        onDragStart={(e) => e.preventDefault()}>
        {pages.map((p, k) => (
          <div key={k} className="ob-slide" aria-hidden={k !== idx} {...(k !== idx ? { inert: '' } as object : {})}>
            {p.kind === 'full'
              ? <FullNative placement={p.ad} active={k === idx} onReady={() => setReady((r) => ({ ...r, [k]: true }))} onClose={next} />
              : <OnboardingPage i={p.i} ad={p.ad} onNext={next} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function OnboardingPage({ i, ad, onNext }: { i: number; ad: string; onNext: () => void }) {
  // Centre the art in the free space above the text block (more room without the inline ad → art moves down/grows).
  const overlayRef = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail(el.offsetTop + 56));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const lastPage = i === OB_COUNT - 1;
  return (
    <div className="ob-page">
      <div className="ob-page__art ob-page__art--full ob-page__art--feature"
        style={{ background: OB_TONE[i], ['--ob-avail' as string]: `${avail || 600}px` }}>
        <img src={`assets/onboarding/${OB_ART[i]}.webp`} alt="" draggable={false} />
      </div>
      <div ref={overlayRef} className="ob-page__overlay ob-page__overlay--soft">
        <div className="ob-page__text screen__pad">
          <h1 className="t-display"><Highlight text={S.ob[i][0]} hi={S.ob[i][1]} /></h1>
          <p className="t-body c-secondary">{S.ob[i][2]}</p>
        </div>
        <div className="ob-page__nav screen__pad">
          <div className="ob-steps" role="img" aria-label={`Page ${i + 1} of ${OB_COUNT}`}>
            {OB_ART.map((_, d) => <span key={d} className={`${d <= i ? 'on' : ''} ${d === i ? 'ob-steps__cur' : ''}`} />)}
          </div>
          <Button size="md" className="btn--funnel" trailing={lastPage ? undefined : 'arrowRight'} onClick={onNext}>
            {lastPage ? S.onboarding_start : S.next}
          </Button>
        </div>
        {ad && <div className="ob-page__ad screen__pad"><NativeSmallAd placement={ad} /></div>}
      </div>
    </div>
  );
}

function Highlight({ text, hi }: { text: string; hi: string }) {
  const i = text.toLowerCase().indexOf(hi.toLowerCase());
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<span className="hl">{text.slice(i, i + hi.length)}</span>{text.slice(i + hi.length)}</>;
}

/** Full-screen native page with 3-2-1 countdown before the close button appears. */
function FullNative({ placement, active, onReady, onClose }: { placement: string; active: boolean; onReady: () => void; onClose: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (!active) return;
    if (n <= 0) { onReady(); return; }
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n, active]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="full-native" title={`native · ${placement}`}>
      <div className="fullscreen-ad__bar">
        <span className="ad-badge">Ad</span>
        {n > 0 ? <span className="countdown t-meta tabular">{n}</span> : (
          <button type="button" className="icon-btn" aria-label="Close ad" onClick={onClose}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
        )}
      </div>
      <div className="full-native__media"><Icon name="adPlay" size={56} /></div>
      <div className="full-native__info">
        <span className="native-ad__icon" style={{ width: 56, height: 56 }}><Icon name="grid" size={24} /></span>
        <div><div className="t-section">Ad headline goes here</div><div className="t-support c-secondary">Advertiser · Short body text for the full-screen native.</div></div>
      </div>
      <button type="button" className="btn btn--full t-button full-native__cta">Install</button>
    </div>
  );
}

/* ═════════════ Welcome back ═════════════ */
export function WelcomeBackScreen() {
  const st = useStore();
  return (
    <div className="screen funnel welcome">
      <div className="ob-page__art lavender-tint" style={{ flex: 'none', height: 300 }}>
        <Blob className="ob-page__blob" variant={1} />
        <img src="assets/ui/ob_hero_1.webp" alt="" />
      </div>
      <div className="screen__pad" style={{ textAlign: 'center' }}>
        <h1 className="t-display">{S.welcome_back_title}</h1>
        <p className="t-body c-secondary" style={{ marginTop: 8 }}>{S.welcome_back_sub}</p>
        <div style={{ marginTop: 24 }}><Button full onClick={() => st.withInter(() => st.goto({ name: 'home' }))}>{S.welcome_back_continue}</Button></div>
      </div>
      {st.adsOn && <div className="funnel__ad"><NativeSmallAd placement="native_welcome_back" /></div>}
    </div>
  );
}

/* ═════════════ Uninstall warning / reason ═════════════ */
export function UninstallScreen() {
  const st = useStore();
  return (
    <div className="screen funnel">
      <header className="top-bar app-bar">
        <button type="button" className="icon-btn press" aria-label="Back" onClick={() => st.goto({ name: 'profile' })}><span className="icon-btn__disc"><Icon name="arrowLeft" size={22} /></span></button>
        <h1 className="t-card" style={{ flex: 1 }}>{S.funnel_uninstall_shortcut}</h1>
      </header>
      <div className="screen__pad">
        <div className="uninstall-hero lavender-tint lavender-tint--round">
          <img src="assets/ui/empty_creations.webp" alt="" />
        </div>
        <h2 className="t-screen" style={{ textAlign: 'center' }}>{S.funnel_uninstall_caution_title}</h2>
        <ul className="caution-list">
          {S.funnel_uninstall_cautions.map((c, i) => (
            <li key={i}><span className="caution-list__icon"><Icon name={i === 1 ? 'images' : i === 2 ? 'refresh' : 'coin'} size={20} /></span><span className="t-body">{c}</span></li>
          ))}
        </ul>
        <div className="dialog__actions">
          <Button full icon="heart" onClick={() => st.goto({ name: 'home' })}>{S.funnel_uninstall_keep}</Button>
          <Button full variant="text" size="md" onClick={() => st.navigate({ name: 'uninstall-reason' })}>{S.funnel_uninstall_continue}</Button>
        </div>
        {st.adsOn && <div style={{ marginTop: 16 }}><NativeSmallAd placement="native_delete_app_1" /></div>}
      </div>
    </div>
  );
}

export function UninstallReasonScreen() {
  const st = useStore();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="screen funnel">
      <header className="top-bar app-bar">
        <button type="button" className="icon-btn press" aria-label="Back" onClick={() => st.goto({ name: 'uninstall' })}><span className="icon-btn__disc"><Icon name="arrowLeft" size={22} /></span></button>
        <h1 className="t-card" style={{ flex: 1 }}>{S.funnel_uninstall_shortcut}</h1>
      </header>
      <div className="screen__pad">
        <h2 className="t-screen" style={{ margin: '8px 0 16px' }}>{S.funnel_uninstall_reason_prompt}</h2>
        <div className="radio-card" role="radiogroup">
          {S.funnel_uninstall_reasons.map((r, i) => (
            <button key={r} type="button" role="radio" aria-checked={sel === i} className="radio-row" onClick={() => setSel(i)}>
              <span className={`radio ${sel === i ? 'radio--on' : ''}`} /><span className="t-body">{r}</span>
            </button>
          ))}
        </div>
        <div className="dialog__actions">
          <Button full icon="heart" onClick={() => st.goto({ name: 'home' })}>{S.funnel_uninstall_keep}</Button>
          <Button full variant="text" size="md" disabled={sel == null} onClick={() => st.withInter(() => { st.toast('System uninstall screen would open'); st.goto({ name: 'home' }); })}>{S.funnel_uninstall_continue}</Button>
        </div>
        {st.adsOn && <div style={{ marginTop: 16 }}><NativeSmallAd placement="native_delete_app_2" /></div>}
      </div>
    </div>
  );
}
