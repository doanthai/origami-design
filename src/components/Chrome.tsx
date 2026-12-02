/** App chrome: top bar, coin pill, bottom navigation. */
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './Icon';
import { IconButton } from './Primitives';
import type { RouteName } from '../data/store';
import { S } from '../data/strings';

export function CoinPill({ coins, showPlus, onStore, onPlus }: { coins: number; showPlus: boolean; onStore: () => void; onPlus: () => void }) {
  const prev = useRef(coins);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (coins > prev.current) setBump((b) => b + 1);
    prev.current = coins;
  }, [coins]);
  return (
    <div className={`coin-pill ${showPlus ? '' : 'coin-pill--no-plus'}`} data-coach="home_coins">
      <button type="button" className="coin-pill__store" onClick={onStore} aria-label={`${coins} coins, open coin store`}>
        <span key={bump} className={bump ? 'anim-coin' : ''} style={{ display: 'grid' }}><Icon name="coin" size={24} /></span>
        <span className="coin-pill__count t-card num">{coins.toLocaleString('en-US')}</span>
      </button>
      {showPlus && (
        <button type="button" className="coin-pill__plus press" aria-label={S.rw_free_coins_title} onClick={onPlus}>
          <Icon name="plus" size={18} strokeWidth={2.4} />
        </button>
      )}
    </div>
  );
}

export function HomeTopBar({
  elevated, coins, giftDot, showPlus, onSearch, onGift, onStore, onPlus,
}: {
  elevated: boolean;
  coins: number;
  giftDot: boolean;
  showPlus: boolean;
  onSearch: () => void;
  onGift: () => void;
  onStore: () => void;
  onPlus: () => void;
}) {
  return (
    <header className={`top-bar ${elevated ? 'top-bar--elevated' : ''}`}>
      <div className="brand">
        <span className="brand__mark" aria-hidden><Icon name="crane" size={22} /></span>
        <h1 className="brand__name clamp-1">{S.app_name}</h1>
      </div>
      <IconButton icon="search" label={S.a_cd_search} onClick={onSearch} />
      <IconButton icon="gift" label={S.a_cd_gift} onClick={onGift} dot={giftDot} />
      <CoinPill coins={coins} showPlus={showPlus} onStore={onStore} onPlus={onPlus} />
    </header>
  );
}

const ITEMS: { tab: RouteName; icon: IconName; label: string }[] = [
  { tab: 'home', icon: 'home', label: S.tab_home },
  { tab: 'discover', icon: 'compass', label: S.tab_discover },
  { tab: 'game', icon: 'crane', label: S.tab_game },
  { tab: 'creations', icon: 'images', label: S.tab_creations },
  { tab: 'profile', icon: 'user', label: S.tab_profile },
];

export function BottomNav({ current, onSelect }: { current: RouteName | null; onSelect: (t: RouteName) => void }) {
  return (
    <>
    <div className="bottom-nav__backdrop" aria-hidden />
    <nav className="bottom-nav" aria-label="Main">
      {ITEMS.map((it) => {
        const active = current === it.tab;
        if (it.tab === 'game') {
          return (
            <button key={it.tab} type="button" className="nav-item nav-item--game press" aria-current={active ? 'page' : undefined}
              onClick={() => onSelect(it.tab)} data-coach="tab_game">
              <span className="nav-item__disc"><Icon name="crane" size={28} /></span>
              <span className="nav-item__label t-nav">{it.label}</span>
            </button>
          );
        }
        return (
          <button key={it.tab} type="button" className="nav-item" aria-current={active ? 'page' : undefined} onClick={() => onSelect(it.tab)}>
            <span className="nav-item__icon"><Icon name={it.icon} size={24} strokeWidth={active ? 2.2 : 2} /></span>
            <span className="nav-item__label t-nav">{it.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
}
