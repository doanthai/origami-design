/**
 * The mobile app itself (what lives inside the device frame / fullscreen on a phone).
 * Mirrors MainActivity: NavHost + floating bottom nav on tab routes + ONE bottom ad slot under the nav
 * (BottomAdsHost; shrinks the viewport, never overlays content). Funnel routes are separate activities (no nav/slot).
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { BottomNav } from './components/Chrome';
import { BottomAdSlot, FullscreenAd } from './components/Ads';
import { CoachOverlay, Toast } from './components/Overlays';
import { Icon } from './components/Icon';
import { HomeScreen, HOME_COACH_STEPS } from './screens/HomeScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { BalancePlusDialog, CalendarDialog, ExitDialog, RateDialog } from './screens/HomeDialogs';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { ModelDetailSheet } from './screens/ModelDetailSheet';
import { ViewerScreen } from './screens/ViewerScreen';
import { CongratsScreen } from './screens/CongratsScreen';
import { GameMapScreen, LevelPlayScreen } from './screens/GameScreens';
import { GameHubScreen, PaperGameScreen } from './screens/PaperGames';
import { CameraScreen, CreationsScreen, PhotoPreviewScreen, PhotoViewerScreen } from './screens/MediaScreens';
import { AppearanceScreen, CoinStoreScreen, LanguageScreen, ProfileScreen } from './screens/SettingsScreens';
import { LanguageSelectScreen, OnboardingScreen, SplashScreen, UninstallReasonScreen, UninstallScreen, WelcomeBackScreen } from './screens/FunnelScreens';
import { adCallbacks, FUNNEL, TABS, useStore, type RouteName } from './data/store';
import { AppRootCtx } from './data/appRoot';
import { S } from './data/strings';

/** Routes.BOTTOM_AD_GROUPS — home = native_collapse_home ↔ banner_all · function = native_collapse_function ↔ banner_all · banner = banner_all only · null = no slot. */
const AD_GROUP: Partial<Record<RouteName, 'home' | 'function' | 'banner' | null>> = {
  home: 'home', discover: 'home', game: 'home', creations: 'home',
  store: 'function', viewer: 'function', congrats: 'function', preview: 'function', photo: 'function',
  level: 'banner', camera: 'banner',
  minifold: 'home', paper: 'function',
  profile: null, language: null, appearance: null,
};

const SCREENS: Partial<Record<RouteName, () => ReactElement>> = {
  home: () => <HomeScreen />,
  discover: () => <DiscoverScreen />,
  game: () => <GameHubScreen />,
  minifold: () => <GameMapScreen />,
  paper: () => <PaperGameScreen />,
  creations: () => <CreationsScreen />,
  profile: () => <ProfileScreen />,
  store: () => <CoinStoreScreen />,
  viewer: () => <ViewerScreen />,
  congrats: () => <CongratsScreen />,
  level: () => <LevelPlayScreen />,
  camera: () => <CameraScreen />,
  preview: () => <PhotoPreviewScreen />,
  photo: () => <PhotoViewerScreen />,
  language: () => <LanguageScreen />,
  appearance: () => <AppearanceScreen />,
  splash: () => <SplashScreen />,
  'lang-select': () => <LanguageSelectScreen />,
  onboarding: () => <OnboardingScreen />,
  welcome: () => <WelcomeBackScreen />,
  uninstall: () => <UninstallScreen />,
  'uninstall-reason': () => <UninstallReasonScreen />,
};

export function AppShell({ simulatedInsets }: { simulatedInsets: boolean }) {
  const st = useStore();
  const { s, route } = st;
  const root = useRef<HTMLDivElement>(null);
  const isTab = TABS.includes(route.name);

  // Mouse drag-to-scroll for horizontal lists (rails, chip rows, tabs, step rail). Touch already swipes natively;
  // this makes the desktop preview behave the same. A drag of > 6px suppresses the click that would follow.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const SEL = '.rail, .chip-row, .tabs, .step-rail, .carousel__track';
    let drag: { box: HTMLElement; x: number; left: number; moved: boolean } | null = null;
    let suppressClick = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const box = (e.target as HTMLElement).closest<HTMLElement>(SEL);
      if (!box || box.scrollWidth <= box.clientWidth) return;
      drag = { box, x: e.clientX, left: box.scrollLeft, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
      const dx = (e.clientX - drag.x) / scale;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; drag.box.classList.add('is-dragging'); }
      if (drag.moved) { drag.box.scrollLeft = drag.left - dx; e.preventDefault(); }
    };
    const up = () => {
      if (drag?.moved) { suppressClick = true; drag.box.classList.remove('is-dragging'); setTimeout(() => { suppressClick = false; }, 0); }
      drag = null;
    };
    const click = (e: MouseEvent) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } };
    const wheel = (e: WheelEvent) => {
      // vertical mouse wheel over a horizontal list scrolls it sideways (trackpads already send deltaX)
      const box = (e.target as HTMLElement).closest<HTMLElement>(SEL);
      if (!box || Math.abs(e.deltaX) > Math.abs(e.deltaY) || box.scrollWidth <= box.clientWidth || !e.shiftKey) return;
      box.scrollLeft += e.deltaY; e.preventDefault();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    el.addEventListener('click', click, true);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('click', click, true);
      el.removeEventListener('wheel', wheel);
    };
  }, []);

  // Hardware back (Esc / Backspace when not typing)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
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
  const compact = width < 380 || st.fontScale > 1.1;
  const funnel = FUNNEL.includes(route.name);

  const group = AD_GROUP[route.name];
  const sheetOpen = s.overlays.some((o) => o.kind === 'modelSheet');
  const showBottomAd = st.adsOn && !funnel && s.review.bottomAd !== 'off' && group && !sheetOpen;
  const fullscreen = s.overlays.find((o) => o.kind === 'interstitial' || o.kind === 'rewarded');

  return (
    <AppRootCtx.Provider value={root}>
    <div
      ref={root}
      className="app"
      data-cta={s.review.cta}
      data-compact={compact ? '' : undefined}
      data-docked={showBottomAd && isTab ? '' : undefined}
      data-route={route.name}
      style={{
        ['--fs' as string]: st.fontScale,
        ['--grain' as string]: 'url(assets/ui/bg_washi_fiber.webp)',
        ...(simulatedInsets ? { ['--inset-top' as string]: '28px', ['--inset-bottom' as string]: '0px', ['--sysnav-h' as string]: '40px', ['--statusbar-h' as string]: '28px' } : {}),
      }}
    >
      {simulatedInsets && <StatusBar />}
      {!simulatedInsets && <div style={{ height: 'var(--inset-top)', flex: 'none' }} />}

      <div className="app__viewport">
        <div key={route.name + (route.params?.id ?? '')} className={isTab ? 'anim-tab' : 'anim-screen-push'} style={{ position: 'absolute', inset: 0 }}>
          {SCREENS[route.name]?.() ?? <PlaceholderScreen route={route} isTab={isTab} />}
        </div>
        {isTab && <BottomNav current={route.name} onSelect={st.tab} />}
        {s.toast && <Toast msg={s.toast.msg} seq={s.toast.seq} lifted={isTab}
          action={s.toast.action?.startsWith('undo-fav:') ? { label: S.creations_undo, run: () => st.toggleFav(s.toast!.action!.slice(9)) } : undefined} />}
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
          case 'modelSheet': return <ModelDetailSheet key={`sheet-${o.data!.id}`} id={o.data!.id} />;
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
            if (fullscreen.kind === 'interstitial') { const f = adCallbacks.afterInter; adCallbacks.afterInter = undefined; f?.(); }
            else { const skip = adCallbacks.onSkip; adCallbacks.onReward = adCallbacks.onSkip = undefined; if (skip) skip(); else st.toast(S.a_reward_failed); }
          }}
          onDone={() => {
            st.close(fullscreen.kind);
            const f = adCallbacks.onReward; adCallbacks.onReward = adCallbacks.onSkip = undefined;
            setTimeout(() => f?.(), 0);
          }}
        />
      )}
    </div>
    </AppRootCtx.Provider>
  );
}

function StatusBar() {
  return (
    <div style={{ height: 28, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px 0 22px', color: 'var(--c-text-primary)', zIndex: 'var(--z-system-bars)' as unknown as number }}
      className="t-meta tabular sys-statusbar" aria-hidden>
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
    <div style={{ height: 40, flex: 'none', display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'var(--c-background)', zIndex: 'var(--z-system-bars)' as unknown as number }}>
      <button type="button" style={btn} onClick={onBack} aria-label="System back"><Icon name="chevronLeft" size={20} strokeWidth={2.4} /></button>
      <button type="button" style={btn} onClick={onHome} aria-label="System home"><span style={{ width: 16, height: 16, borderRadius: 8, border: '2.2px solid currentColor' }} /></button>
      <span style={{ ...btn }} aria-hidden><span style={{ width: 14, height: 14, borderRadius: 3, border: '2.2px solid currentColor' }} /></span>
    </div>
  );
}
