/**
 * Simulated ad containers. No SDK — neutral placeholder creatives with real slot sizes and the same
 * placement rules as the app (AdsPlacementHolder ids shown for reviewers in the `title` attribute).
 */
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { Button } from './Primitives';
import { S } from '../data/strings';

function Choices() {
  return <span className="native-ad__choices" aria-hidden><Icon name="info" size={11} strokeWidth={2.4} /></span>;
}

export function NativeSmallAd({ placement }: { placement: string }) {
  return (
    <aside className="native-ad" title={`native · ${placement}`} aria-label="Advertisement">
      <Choices />
      <span className="native-ad__icon"><Icon name="grid" size={22} /></span>
      <div className="native-ad__body">
        <div className="native-ad__line t-meta"><span className="ad-badge">Ad</span><span className="clamp-1">Advertiser name</span></div>
        <div className="native-ad__headline t-card clamp-1">Ad headline goes here</div>
        <div className="native-ad__line t-meta clamp-1">
          <Icon name="starFilled" size={12} style={{ color: 'var(--c-warning)' }} /> 4.5 · Short body text
        </div>
      </div>
      <button type="button" className="native-ad__cta t-button press" style={{ fontSize: 14 }}>Install</button>
    </aside>
  );
}

function BannerAd({ placement }: { placement: string }) {
  return (
    <div className="banner-ad" title={`banner · ${placement}`} aria-label="Advertisement">
      <span className="ad-badge">Ad</span>
      <span className="native-ad__icon"><Icon name="grid" size={18} /></span>
      <span className="t-meta clamp-1" style={{ color: 'var(--c-text-secondary)' }}>Banner ad · 320×50 adaptive</span>
      <button type="button" className="native-ad__cta t-meta">Open</button>
    </div>
  );
}

/**
 * BottomAdsHost: one slot under the tab bar. Home/function groups = collapsible native ↔ banner_all;
 * closing the native shows the banner and re-opens the native after 15s (adshost v002-default).
 */
export function BottomAdSlot({ mode, group }: { mode: 'auto' | 'native' | 'banner'; group: 'home' | 'function' }) {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    if (!collapsed) return;
    const t = setTimeout(() => setCollapsed(false), 15_000);
    return () => clearTimeout(t);
  }, [collapsed]);
  useEffect(() => { setCollapsed(false); }, [mode]);
  const showBanner = mode === 'banner' || (mode === 'auto' && collapsed);
  const nativeId = group === 'home' ? 'native_collapse_home' : 'native_collapse_function';
  return (
    <div className="bottom-ad">
      {showBanner ? (
        <BannerAd placement="banner_all" />
      ) : (
        <div className="bottom-ad__native">
          <button type="button" className="bottom-ad__collapse t-meta" onClick={() => setCollapsed(true)} aria-label="Collapse ad">
            <Icon name="chevronDown" size={14} strokeWidth={2.4} />
          </button>
          <NativeSmallAd placement={nativeId} />
        </div>
      )}
    </div>
  );
}

/** Interstitial (inter_function) / Rewarded (rewarded_*) full-screen simulation. */
export function FullscreenAd({ kind, onDone, onClose }: { kind: 'interstitial' | 'rewarded'; onDone: () => void; onClose: () => void }) {
  const total = kind === 'rewarded' ? 5 : 3;
  const [left, setLeft] = useState(total);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const done = left <= 0;
  return (
    <div className="fullscreen-ad" role="dialog" aria-label={kind === 'rewarded' ? 'Rewarded ad' : 'Interstitial ad'}>
      <div className="fullscreen-ad__bar">
        <span className="ad-badge">Ad · simulated</span>
        {done ? (
          <button type="button" className="icon-btn" aria-label="Close ad" onClick={kind === 'rewarded' ? onDone : onClose}>
            <span className="icon-btn__disc"><Icon name="close" size={20} /></span>
          </button>
        ) : (
          <span className="countdown t-meta tabular">{kind === 'rewarded' ? `Reward in ${left}s` : `${left}`}</span>
        )}
      </div>
      <div className="fullscreen-ad__body">
        <div className="fullscreen-ad__creative"><Icon name="adPlay" size={48} /></div>
        <p className="t-card" style={{ color: 'var(--c-text-primary)' }}>{kind === 'rewarded' ? 'Rewarded video ad' : 'Interstitial ad'}</p>
        <p className="t-support">Placeholder creative — the real SDK renders here.</p>
        {kind === 'rewarded' && !done && (
          <Button variant="text" size="md" onClick={onClose}>Skip (no reward)</Button>
        )}
        {kind === 'rewarded' && done && <Button onClick={onDone} icon="check">{S.a_claim}</Button>}
      </div>
    </div>
  );
}
