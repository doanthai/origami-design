/**
 * Coin store · Profile · Language · Appearance — features/store, features/profile, features/appearance.
 * App is light-only (CLAUDE.md), so Appearance is Text size only.
 */
import { useState } from 'react';
import { AppTopBar, Group, Row, ScrollScreen, Segmented, Switch, TimeWheel, formatTime } from '../components/Screen';
import { Button } from '../components/Primitives';
import { HeroCard, ModelCard } from '../components/Cards';
import { AppPortal, Dialog } from '../components/Overlays';
import { Icon } from '../components/Icon';
import { isListAdSlotAfter, LIST_AD, modelById, papers, pastelFor, type PaperTheme } from '../data/content';
import { useBackHandler, useStore, TEXT_SIZE_SCALE } from '../data/store';
import { S } from '../data/strings';
import { ThemeTile, useThemePicker } from './GameScreens';

/* ═════════════ Coin store ═════════════ */
export function CoinStoreScreen() {
  const st = useStore();
  const { player } = st.s;
  const [elevated, setElevated] = useState(false);
  const picker = useThemePicker();
  // adsHost 4.7 — leaving the Coin store (app-bar back or system back): inter first.
  const leave = () => st.withInter(() => st.pop());
  useBackHandler(true, leave);
  const cells: (PaperTheme | null)[] = [];
  const listAd = st.adsOn && papers.length >= LIST_AD.min;
  papers.forEach((p, i) => { cells.push(p); if (listAd && isListAdSlotAfter(i + 1) && i !== papers.length - 1) cells.push(null); });

  return (
    <ScrollScreen onElevated={setElevated}>
      <AppTopBar title={S.a_coin_store} onBack={leave} elevated={elevated} />
      <div className="screen__pad">
        <section className="wallet-card paper-ear paper-grain">
          <div>
            <span className="t-badge" style={{ color: 'var(--c-warning)' }}>{S.a_your_coins}</span>
            <div className="wallet-card__count tabular"><Icon name="coin" size={34} />{player.coins.toLocaleString('en-US')}</div>
          </div>
          <img src="assets/ui/coin_stack.webp" alt="" className="wallet-card__art" />
        </section>
        <h2 className="t-section" style={{ margin: '24px 0 12px' }}>{S.a_earn_coins}</h2>
        <div className="earn-list">
          <EarnRow art="assets/ui/gift_paper.webp" bg="var(--c-pastel-pink)" title={S.a_daily_bonus} sub={S.rc_row_sub}
            action={st.canClaimDaily ? <Button size="sm" variant="reward" icon="gift" onClick={() => st.open({ kind: 'calendar' })}>{S.a_claim}</Button> : <span className="status-pill t-meta">{S.a_tomorrow}</span>} />
          {st.adsOn && (
            <EarnRow icon="adPlay" bg="var(--c-pastel-lavender)" title={S.a_watch_coins_t} sub={S.a_watch_coins_sub(100)}
              action={<Button size="sm" variant="reward" onClick={() => st.withReward(() => { st.addCoins(100); st.toast(S.a_plus_coins(100)); })}>{S.a_watch}</Button>} />
          )}
          <EarnRow icon="crane" bg="var(--c-pastel-mint)" title={S.a_play_mini} sub={S.a_play_mini_sub}
            action={<Button size="sm" variant="tonal" onClick={() => st.navigate({ name: 'minifold' })}>{S.a_play}</Button>} />
          <EarnRow icon="star" bg="var(--c-pastel-yellow)" title={S.a_rate_app} sub={S.a_rate_app_sub}
            action={player.ratedClaimed ? <span className="status-pill status-pill--done t-meta">{S.a_claimed}</span> : <Button size="sm" variant="tonal" onClick={() => st.open({ kind: 'rate' })}>{S.a_rate}</Button>} />
        </div>
        <div className="section-head" style={{ marginTop: 24 }}>
          <h2 className="section-head__title t-section">{S.a_paper_themes}</h2>
          <span className="t-meta c-secondary">{S.a_for_mini}</span>
        </div>
        <div className="theme-grid" style={{ marginTop: 8 }}>
          {cells.map((p, i) => p ? <ThemeTile key={p.id} p={p} onPick={picker.pick} /> : (
            <aside key={`ad${i}`} className="theme-tile native-tile" aria-label="Advertisement" title="native · native_list_coin_store">
              <span className="native-tile__media"><Icon name="adPlay" size={24} /></span>
              <span className="ad-badge">Ad</span>
              <span className="t-meta clamp-1" style={{ color: 'var(--c-text-primary)' }}>Ad headline</span>
            </aside>
          ))}
        </div>
      </div>
      <div style={{ height: 32 }} />
      {picker.dialogs}
    </ScrollScreen>
  );
}

function EarnRow({ art, icon, bg, title, sub, action }: { art?: string; icon?: 'adPlay' | 'crane' | 'star'; bg: string; title: string; sub: string; action: React.ReactNode }) {
  return (
    <div className="row-card">
      <span className="row-card__art" style={{ background: bg }}>{art ? <img src={art} alt="" /> : <Icon name={icon!} size={26} style={{ color: 'var(--c-primary-strong)' }} />}</span>
      <div className="row-card__body"><div className="t-card">{title}</div><div className="t-support c-secondary">{sub}</div></div>
      {action}
    </div>
  );
}

/* ═════════════ Profile ═════════════ */
const LANGS: { tag: string; name: string; en: string; flag: string }[] = [
  { tag: 'en', name: 'English', en: 'English', flag: 'en_us' },
  { tag: 'es', name: 'Español', en: 'Spanish', flag: 'es' },
  { tag: 'fr', name: 'Français', en: 'French', flag: 'fr' },
  { tag: 'de', name: 'Deutsch', en: 'German', flag: 'de' },
  { tag: 'pt', name: 'Português', en: 'Portuguese', flag: 'pt' },
  { tag: 'vi', name: 'Tiếng Việt', en: 'Vietnamese', flag: 'vi' },
  { tag: 'ja', name: '日本語', en: 'Japanese', flag: 'ja' },
  { tag: 'ko', name: '한국어', en: 'Korean', flag: 'ko' },
  { tag: 'zh', name: '中文', en: 'Chinese', flag: 'zh' },
  { tag: 'hi', name: 'हिन्दी', en: 'Hindi', flag: 'hi' },
  { tag: 'ru', name: 'Русский', en: 'Russian', flag: 'ru' },
  { tag: 'ar', name: 'العربية', en: 'Arabic', flag: 'ar' },
];
export const langName = (tag: string) => (tag === 'system' ? S.system_default : LANGS.find((l) => l.tag === tag)?.name ?? tag);

export function ProfileScreen() {
  const st = useStore();
  const { player } = st.s;
  const set = player.settings;
  const [elevated, setElevated] = useState(false);
  const [time, setTime] = useState<null | { h: number; m: number }>(null);
  useBackHandler(time != null, () => setTime(null));
  const toggleReminder = (v: boolean) => {
    st.setSettings({ reminder: { ...set.reminder, enabled: v } });
    if (v) st.toast(S.a_reminder_enabled(formatTime(set.reminder.hour, set.reminder.minute)));
  };
  return (
    <ScrollScreen onElevated={setElevated} scrollKey="profile">
      <header className={`top-bar ${elevated ? 'top-bar--elevated' : ''}`}><h1 className="t-screen" style={{ flex: 1 }}>{S.a_profile}</h1></header>
      <div className="screen__pad">
        <section className="profile-card paper-grain">
          <span className="profile-card__avatar lavender-tint lavender-tint--round"><img src="assets/ui/avatar_crane.webp" alt="" /></span>
          <h2 className="t-screen">{S.a_paper_folder}</h2>
          <div className="profile-stats">
            {[[player.completed.length, S.a_models_folded], [player.photos.length, S.a_photos], [player.completedLevels.length, S.a_levels]].map(([n, l]) => (
              <div key={l as string}><span className="profile-stats__n tabular">{n}</span><span className="t-meta c-secondary">{l}</span></div>
            ))}
          </div>
        </section>
        <Group title={S.a_playback}>
          <Row icon="music" title={S.a_music} trailing={<Switch label={S.a_music} on={set.music} onChange={(v) => st.setSettings({ music: v })} />} />
          <Row icon="volume" title={S.a_sound} trailing={<Switch label={S.a_sound} on={set.sound} onChange={(v) => st.setSettings({ sound: v })} />} />
          <Row icon="vibrate" title={S.a_vibrate} trailing={<Switch label={S.a_vibrate} on={set.vibrate} onChange={(v) => st.setSettings({ vibrate: v })} />} />
          <Row icon="sun" title={S.a_keep_awake} trailing={<Switch label={S.a_keep_awake} on={set.keepAwake} onChange={(v) => st.setSettings({ keepAwake: v })} />} />
        </Group>
        <Group title={S.a_preferences}>
          <Row icon="language" title={S.language} value={langName(set.language)} trailing="chevron" onClick={() => st.navigate({ name: 'language' })} />
          <Row icon="textSize" title={S.a_appearance} value={S.a_sizes[set.textSize]} trailing="chevron" onClick={() => st.navigate({ name: 'appearance' })} />
          <Row icon="bell" title={S.a_daily_reminder} trailing={<Switch label={S.a_daily_reminder} on={set.reminder.enabled} onChange={toggleReminder} />} />
          {set.reminder.enabled && (
            <Row icon="clock" title={S.a_reminder_time} value={formatTime(set.reminder.hour, set.reminder.minute)} trailing="chevron"
              onClick={() => setTime({ h: set.reminder.hour, m: set.reminder.minute })} />
          )}
        </Group>
        <Group title={S.a_about}>
          <Row icon="mail" title={S.a_feedback} trailing="chevron" onClick={() => st.toast('Opens email: [Origami Lab] Feedback')} />
          <Row icon="star" title={S.a_rate_us} trailing="chevron" onClick={() => st.open({ kind: 'rate' })} />
          <Row icon="share" title={S.a_share_app} trailing="chevron" onClick={() => st.toast('Opens the system share sheet')} />
          <Row icon="shield" title={S.a_privacy} trailing={<Icon name="externalLink" size={18} className="c-muted" />} onClick={() => st.toast('Opens the privacy policy in the browser')} />
          <Row icon="trash" iconBg="var(--c-error-container)" danger title={S.a_delete_app} sub={S.a_delete_row_sub} trailing="chevron"
            onClick={() => st.withInter(() => st.navigate({ name: 'uninstall' }))} />
        </Group>
        <p className="t-meta c-muted" style={{ textAlign: 'center', margin: '24px 0 0' }}>{S.a_version('1.0.7', 8)}</p>
      </div>
      <div className="home__bottom-spacer" />
      {time && (
        <Dialog onDismiss={() => setTime(null)} label={S.a_reminder_time}>
          <h2 className="dialog__title t-screen">{S.a_reminder_time}</h2>
          <TimeWheel hour={time.h} minute={time.m} onChange={(h, m) => setTime({ h, m })} />
          <div className="dialog__actions">
            <Button full onClick={() => { st.setSettings({ reminder: { enabled: true, hour: time.h, minute: time.m } }); st.toast(S.a_reminder_enabled(formatTime(time.h, time.m))); setTime(null); }}>{S.save}</Button>
            <Button full variant="text" size="md" onClick={() => setTime(null)}>{S.cancel}</Button>
          </div>
        </Dialog>
      )}
    </ScrollScreen>
  );
}

/* ═════════════ Language (Profile ▸ Language) ═════════════ */
export function LanguageScreen() {
  const st = useStore();
  const [sel, setSel] = useState(st.s.player.settings.language);
  const [busy, setBusy] = useState(false);
  const apply = () => {
    setBusy(true);
    setTimeout(() => { st.setSettings({ language: sel }); setBusy(false); st.pop(); st.toast('Prototype copy stays in English'); }, 900);
  };
  return (
    <div className="screen">
      <header className="top-bar app-bar">
        <Button variant="text" size="md" onClick={() => st.pop()}>{S.cancel}</Button>
        <h1 className="t-card" style={{ flex: 1, textAlign: 'center' }}>{S.language}</h1>
        <Button variant="text" size="md" disabled={sel === st.s.player.settings.language} onClick={apply}>{S.apply}</Button>
      </header>
      <div className="screen__pad lang-list" role="radiogroup">
        <LangRow name={S.system_default} sub={S.device_language('English')} icon on={sel === 'system'} onClick={() => setSel('system')} />
        {LANGS.map((l) => <LangRow key={l.tag} name={l.name} sub={l.en} flag={l.flag} on={sel === l.tag} onClick={() => setSel(l.tag)} />)}
      </div>
      <div style={{ height: 32 }} />
      {busy && <AppPortal><div className="busy"><span className="spinner" /><span className="t-card">{S.translating}</span></div></AppPortal>}
    </div>
  );
}

export function LangRow({ name, sub, flag, icon, on, onClick }: { name: string; sub?: string; flag?: string; icon?: boolean; on: boolean; onClick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={`lang-row press ${on ? 'lang-row--on' : ''}`} onClick={onClick}>
      <span className="lang-row__flag">{flag ? <img src={`assets/flags/flag_${flag}.png`} alt="" /> : icon ? <Icon name="language" size={22} /> : null}</span>
      <span className="row__body"><span className="t-card">{name}</span>{sub && <span className="t-meta c-secondary">{sub}</span>}</span>
      <span className={`radio ${on ? 'radio--on' : ''}`} />
    </button>
  );
}

/* ═════════════ Appearance ═════════════ */
export function AppearanceScreen() {
  const st = useStore();
  const size = st.s.player.settings.textSize;
  const crown = modelById('origami_92')!;
  const car = modelById('origami_1')!;
  return (
    <div className="screen">
      <AppTopBar title={S.a_appearance} />
      <div className="screen__pad">
        <div className="appearance-preview" aria-label="Preview">
          <HeroCard kind="resume" model={crown} step={6} onPrimary={() => undefined} onSecondary={() => undefined} onArt={() => undefined} />
          <div style={{ display: 'flex', gap: 12, marginTop: 12, overflow: 'hidden' }}>
            <ModelCard model={car} fav={false} locked={false} artColor={pastelFor(car.category, car.categoryId)} onClick={() => undefined} onFav={() => undefined} />
            <ModelCard model={modelById('origami_3')!} fav locked={false} artColor="var(--c-pastel-pink)" onClick={() => undefined} onFav={() => undefined} />
          </div>
        </div>
        <h2 className="t-section" style={{ margin: '24px 0 12px' }}>{S.a_text_size}</h2>
        <Segmented label={S.a_text_size} value={size} onChange={(v) => st.setSettings({ textSize: v })}
          items={[
            { v: 0, label: <span style={{ fontSize: 13 }}>A−</span>, aria: S.a_sizes[0] },
            { v: 1, label: <span style={{ fontSize: 16 }}>A</span>, aria: S.a_sizes[1] },
            { v: 2, label: <span style={{ fontSize: 19 }}>A+</span>, aria: S.a_sizes[2] },
            { v: 3, label: <span style={{ fontSize: 22 }}>A++</span>, aria: S.a_sizes[3] },
          ]} />
        <p className="t-support c-secondary" style={{ marginTop: 8 }}>{S.a_sizes[size]} · ×{TEXT_SIZE_SCALE[size]} · {S.a_applies_every}</p>
      </div>
    </div>
  );
}
