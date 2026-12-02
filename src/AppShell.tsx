/**
 * The mobile app itself (what lives inside the device frame / fullscreen on a phone).
 * Mirrors MainActivity: NavHost + floating bottom nav on tab routes + ONE bottom ad slot under the nav
 * (BottomAdsHost; shrinks the viewport, never overlays content).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BottomNav } from './components/Chrome';
import { BottomAdSlot, FullscreenAd } from './components/Ads';
import { CoachOverlay, Toast } from './components/Overlays';
import { Icon } from './components/Icon';
import { HomeScreen, HOME_COACH_STEPS } from './screens/HomeScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { BalancePlusDialog, CalendarDialog, ExitDialog, ModelSheetStub, RateDialog } from './screens/HomeDialogs';
import { TABS, useStore, type RouteName } from './data/store';
import { S } from './data/strings';

/** Routes.BOTTOM_AD_GROUPS */
const AD_GROUP: Partial<Record<RouteName, 'home' | 'function' | 'banner' | null>> = {
  home: 'home', discover: 'home', game: 'home', creations: 'home',
  store: 'function', viewer: 'function', congrats: 'function', profile: null,
};

export function AppShell({ simulatedInsets }: { simulatedInsets: boolean }) {
  const st = useStore();
  const { s, route } = st;
  const root = useRef<HTMLDivElement>(null);
  const isTab = TABS.includes(route.name);

  // Central reward handler for coin rewards (dialogs handle their own reward types).
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail as Record<string, string>;
      if (d.reward === 'coins') { const n = Number(d.n ?? 100); st.addCoins(n); st.toast(S.a_plus_coins(n)); }
    };
    window.addEventListener('proto-reward', on);
    return () => window.removeEventListener('proto-reward', on);
  });

  // Hardware back (Esc / Backspace when not typing)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); st.back(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  // Compact layout = narrow phone or large font (Compose: LocalConfiguration.screenWidthDp < 380 || fontScale > 1.1)
  const [width, setWidth] = useState(400);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const compact = width < 380 || s.review.fontScale > 1.1;

  const group = AD_GROUP[route.name];
  const sheetOpen = s.overlays.some((o) => o.kind === 'modelSheet');
  const showBottomAd = st.adsOn && s.review.bottomAd !== 'off' && group && !sheetOpen;
  const fullscreen = s.overlays.find((o) => o.kind === 'interstitial' || o.kind === 'rewarded');

  return (
    <div
      ref={root}
      className="app"
      data-cta={s.review.cta}
      data-compact={compact ? '' : undefined}
      style={{
        ['--fs' as string]: s.review.fontScale,
        ...(simulatedInsets ? { ['--inset-top' as string]: '28px', ['--inset-bottom' as string]: '0px' } : {}),
      }}
    >
      {simulatedInsets && <StatusBar />}
      {!simulatedInsets && <div style={{ height: 'var(--inset-top)', flex: 'none' }} />}

      <div className="app__viewport">
        <div key={route.name + (route.params?.id ?? '')} className={isTab ? 'anim-tab' : 'anim-screen-push'} style={{ position: 'absolute', inset: 0 }}>
          {route.name === 'home' ? <HomeScreen /> : <PlaceholderScreen route={route} isTab={isTab} />}
        </div>
        {isTab && <BottomNav current={route.name} onSelect={st.tab} />}
        {s.toast && <Toast msg={s.toast.msg} seq={s.toast.seq} />}
      </div>

      {showBottomAd && <BottomAdSlot mode={group === 'banner' ? 'banner' : (s.review.bottomAd as 'auto' | 'native' | 'banner')} group={group === 'function' ? 'function' : 'home'} />}

      {simulatedInsets ? <SystemNav onBack={st.back} onHome={() => st.tab('home')} /> : <div style={{ height: 'var(--inset-bottom)', flex: 'none' }} />}

      {/* overlays, stacked in open order (a full-screen ad can sit above a dialog that is waiting for its reward) */}
      {s.overlays.map((o) => {
        switch (o.kind) {
          case 'rate': return <RateDialog key="rate" />;
          case 'balancePlus': return <BalancePlusDialog key="bp" />;
          case 'calendar': return <CalendarDialog key="cal" />;
          case 'exit': return <ExitDialog key="exit" />;
          case 'modelSheet': return <ModelSheetStub key="sheet" id={o.data!.id} />;
          default: return null;
        }
      })}
      {route.name === 'home' && s.coachIndex >= 0 && s.coachIndex < HOME_COACH_STEPS.length && (
        <CoachOverlay root={root} step={HOME_COACH_STEPS[s.coachIndex]} index={s.coachIndex} total={HOME_COACH_STEPS.length}
          onNext={() => st.setCoach(s.coachIndex >= HOME_COACH_STEPS.length - 1 ? -1 : s.coachIndex + 1)}
          onSkip={() => st.setCoach(-1)} />
      )}
      {fullscreen && (
        <FullscreenAd
          key={fullscreen.kind}
          kind={fullscreen.kind as 'interstitial' | 'rewarded'}
          onClose={() => {
            st.close(fullscreen.kind);
            if (fullscreen.kind === 'interstitial' && fullscreen.data?.next === 'viewer') st.navigate({ name: 'viewer', params: { id: fullscreen.data.id } });
          }}
          onDone={() => {
            st.close(fullscreen.kind);
            if (fullscreen.kind === 'rewarded') {
              const d = fullscreen.data ?? {};
              setTimeout(() => window.dispatchEvent(new CustomEvent('proto-reward', { detail: d })), 0);
            }
          }}
        />
      )}
    </div>
  );
}

function StatusBar() {
  return (
    <div style={{ height: 28, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px 0 22px', color: 'var(--c-text-primary)', zIndex: 7 }}
      className="t-meta tabular" aria-hidden>
      <span>9:41</span>
      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5 0.5 3.5a10.6 10.6 0 0 1 15 0z" fill="currentColor" /></svg>
        <svg width="10" height="14" viewBox="0 0 10 14"><rect x="1" y="1.5" width="8" height="12" rx="1.6" fill="currentColor" /><rect x="3" y="0" width="4" height="2" rx="0.6" fill="currentColor" /></svg>
      </span>
    </div>
  );
}

/** Android 3-button nav, so reviewers can exercise system Back (Exit confirm at root, sheet/dialog dismiss). */
function SystemNav({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const btn = { width: 64, height: 40, display: 'grid', placeItems: 'center', color: 'var(--c-text-secondary)' } as const;
  return (
    <div style={{ height: 40, flex: 'none', display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'var(--c-background)', zIndex: 7 }}>
      <button type="button" style={btn} onClick={onBack} aria-label="System back"><Icon name="chevronLeft" size={20} strokeWidth={2.4} /></button>
      <button type="button" style={btn} onClick={onHome} aria-label="System home"><span style={{ width: 16, height: 16, borderRadius: 8, border: '2.2px solid currentColor' }} /></button>
      <span style={{ ...btn }} aria-hidden><span style={{ width: 14, height: 14, borderRadius: 3, border: '2.2px solid currentColor' }} /></span>
    </div>
  );
}
