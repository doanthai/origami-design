/** Dialogs reachable from Home: Rate reward · Free coins · Reward Calendar · Exit confirm · Model sheet (Phase-4 stub). */
import { useEffect, useState } from 'react';
import { Dialog, BottomSheet } from '../components/Overlays';
import { Button, DifficultyBadge, LockBadge, ModelArt } from '../components/Primitives';
import { Icon } from '../components/Icon';
import { beginnerPicks, modelById, models, pastelFor, priceOf, type Model } from '../data/content';
import { todayKey, useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenViewer, useRewarded } from './flows';

export function RateDialog() {
  const st = useStore();
  const done = st.s.player.ratedClaimed;
  const close = () => st.close('rate');
  return (
    <Dialog onDismiss={close} label={S.a_rate_title}>
      <span className="dialog__art" style={{ background: 'var(--c-pastel-pink)' }}><img src="assets/ui/rate_gift.webp" alt="" /></span>
      <h2 className="dialog__title t-screen">{S.a_rate_title}</h2>
      <p className="dialog__body t-body">{done ? S.a_rate_done_body : S.a_rate_body}</p>
      {!done && <span className="reward-chip tabular"><Icon name="coin" size={26} />× 300</span>}
      <div className="dialog__actions">
        <Button full icon="star" onClick={() => {
          if (!done) { st.addCoins(300); st.setPlayer({ ratedClaimed: true }); st.toast(S.a_plus_coins(300)); }
          close();
        }}>{done ? S.a_rate_again : S.a_rate_now}</Button>
        <Button full variant="text" size="md" onClick={close}>{S.a_maybe_later}</Button>
      </div>
    </Dialog>
  );
}

export function BalancePlusDialog() {
  const st = useStore();
  const rewarded = useRewarded();
  const close = () => st.close('balancePlus');
  return (
    <Dialog onDismiss={close} label={S.rw_free_coins_title}>
      <span className="dialog__art" style={{ background: 'var(--c-pastel-yellow)' }}><img src="assets/ui/coin_stack.webp" alt="" /></span>
      <h2 className="dialog__title t-screen">{S.rw_free_coins_title}</h2>
      <p className="dialog__body t-body">{S.rw_free_coins_body(100)}</p>
      <div className="dialog__actions">
        <Button full icon="adPlay" onClick={() => { close(); rewarded('coins', { n: '100' }); }}>{S.rw_watch_plus_coins(100)}</Button>
        <Button full variant="secondary" size="md" onClick={() => { close(); st.navigate({ name: 'store' }); }}>{S.a_coin_store}</Button>
        <Button full variant="text" size="md" onClick={close}>{S.a_not_now}</Button>
      </div>
    </Dialog>
  );
}

export function ExitDialog() {
  const st = useStore();
  return (
    <Dialog onDismiss={() => st.close('exit')} label={S.exit_title} closeButton={false}>
      <span className="dialog__art" style={{ background: 'var(--c-hero)' }}><Icon name="crane" size={56} style={{ color: 'var(--c-primary-strong)' }} /></span>
      <h2 className="dialog__title t-screen">{S.exit_title}</h2>
      <p className="dialog__body t-body">{S.exit_body}</p>
      <div className="dialog__actions">
        <Button full onClick={() => st.close('exit')}>{S.exit_stay}</Button>
        <Button full variant="text" size="md" onClick={() => { st.close('exit'); st.toast('App would finish() here'); }}>{S.exit_confirm}</Button>
      </div>
    </Dialog>
  );
}

/* ── Reward Calendar (CalendarDay.WEEK) ── */
const WEEK = [
  { day: 1, coins: 0, model: 200 }, { day: 2, coins: 100, model: 0 }, { day: 3, coins: 150, model: 0 },
  { day: 4, coins: 0, model: 300 }, { day: 5, coins: 200, model: 0 }, { day: 6, coins: 250, model: 0 },
  { day: 7, coins: 500, model: 500 },
];

function giftCandidate(maxPrice: number, unlocked: string[]): Model | null {
  if (unlocked.length === 0) return beginnerPicks(1)[0] ?? models[0] ?? null;
  const c = models.filter((m) => !unlocked.includes(m.id) && priceOf(m) <= maxPrice);
  return c.reduce<Model | null>((best, m) => (!best || priceOf(m) > priceOf(best) ? m : best), null);
}

export function CalendarDialog() {
  const st = useStore();
  const rewarded = useRewarded();
  const { player } = st.s;
  const todayIndex = player.calendarClaims % 7;
  const day = WEEK[todayIndex];
  const [result, setResult] = useState<{ day: number; coins: number; modelId: string | null; doubled: boolean } | null>(null);
  const close = () => st.close('calendar');

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail as Record<string, string>;
      if (d.reward === 'calendar') {
        const gift = day.model ? giftCandidate(day.model, player.unlocked) : null;
        st.setPlayer({
          coins: player.coins + day.coins,
          lastDailyDay: todayKey(),
          calendarClaims: player.calendarClaims + 1,
          unlocked: gift ? [...player.unlocked, gift.id] : player.unlocked,
        });
        setResult({ day: day.day, coins: day.coins, modelId: gift?.id ?? null, doubled: false });
      } else if (d.reward === 'calendarDouble' && result) {
        const bonus = result.coins > 0 ? result.coins : 100;
        st.addCoins(bonus);
        st.toast(S.a_plus_coins(bonus));
        close();
      }
    };
    window.addEventListener('proto-reward', on);
    return () => window.removeEventListener('proto-reward', on);
  });

  if (result) {
    const m = result.modelId ? modelById(result.modelId) : null;
    const bonus = result.coins > 0 ? result.coins : 100;
    return (
      <Dialog onDismiss={close} label={S.rc_title}>
        <span className="t-badge c-strong">{S.rc_you_got(result.day)}</span>
        {m ? (
          <>
            <span className="dialog__art" style={{ background: pastelFor(m.category, m.categoryId), marginTop: 12, width: 140, height: 140 }}>
              <ModelArt model={m} style={{ width: 112, height: 112, objectFit: 'contain' }} />
            </span>
            <h2 className="dialog__title t-screen">{S.rc_new_model}</h2>
            <p className="dialog__body t-body">{S.rc_model_sub(m.name)}</p>
            {result.coins > 0 && <span className="reward-chip tabular"><Icon name="coin" size={26} />+{result.coins}</span>}
          </>
        ) : (
          <>
            <span className="dialog__art" style={{ background: 'var(--c-pastel-yellow)', marginTop: 12 }}><img src="assets/ui/coin_stack.webp" alt="" /></span>
            <span className="reward-chip tabular" style={{ marginTop: 0 }}><Icon name="coin" size={26} />+{result.coins}</span>
            <p className="dialog__body t-body">{S.rc_coins_sub}</p>
          </>
        )}
        {st.adsOn && <p className="t-support c-strong" style={{ marginTop: 16, fontWeight: 700 }}>{S.rc_bonus_title(bonus)}</p>}
        <div className="dialog__actions" style={st.adsOn ? { marginTop: 8 } : undefined}>
          {st.adsOn && <Button full icon="adPlay" onClick={() => rewarded('calendarDouble')}>{S.rw_watch_double_bonus}</Button>}
          <Button full variant={st.adsOn ? 'text' : 'primary'} size={st.adsOn ? 'md' : 'lg'} onClick={close}>{st.adsOn ? S.rc_no_thanks : S.a_got_it}</Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog onDismiss={close} label={S.rc_title}>
      <span className="dialog__art" style={{ background: 'var(--c-pastel-yellow)', width: 96, height: 96, marginBottom: 12 }}>
        <img src="assets/ui/gift_paper.webp" alt="" style={{ width: 76, height: 76 }} />
      </span>
      <h2 className="dialog__title t-screen">{S.rc_title}</h2>
      <p className="dialog__body t-support">{S.rc_explain}</p>
      <div className="calendar">
        {WEEK.map((d, i) => {
          const done = i < todayIndex;
          const today = i === todayIndex && st.canClaimDaily;
          const grand = d.day === 7;
          return (
            <div key={d.day} className={`cal-day ${done ? 'cal-day--done' : ''} ${today ? 'cal-day--today' : ''} ${grand ? 'cal-day--grand' : ''}`}>
              {done && <span className="cal-day__check"><Icon name="check" size={12} strokeWidth={3} /></span>}
              <img src={grand ? 'assets/ui/gift_gold.webp' : d.model ? 'assets/ui/gift_paper.webp' : 'assets/ui/coin_stack.webp'} alt="" />
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: grand ? 'flex-start' : 'center' }}>
                <span className="t-meta">{today ? S.rc_today : grand ? S.rc_grand : S.rc_day_n(d.day)}</span>
                <span className="t-meta tabular" style={{ fontWeight: 700 }}>
                  {d.coins > 0 ? `+${d.coins}` : ''}{d.coins > 0 && d.model ? ' · ' : ''}{d.model ? 'Model' : ''}
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="dialog__actions">
        {st.canClaimDaily ? (
          <Button full icon={st.adsOn ? 'adPlay' : 'gift'} onClick={() => rewarded('calendar')}>{S.rc_claim_cta}</Button>
        ) : (
          <p className="t-support c-secondary">{S.rc_come_back(((player.calendarClaims) % 7) + 1)}</p>
        )}
        <Button full variant="text" size="md" onClick={close}>{S.a_not_now}</Button>
      </div>
    </Dialog>
  );
}

/** Model detail is Phase 4. This stub keeps Home's tap targets testable and previews the sheet component. */
export function ModelSheetStub({ id }: { id: string }) {
  const st = useStore();
  const openViewer = useOpenViewer();
  const m = modelById(id);
  if (!m) return null;
  const locked = st.isLocked(m.id);
  const close = () => st.close('modelSheet');
  return (
    <BottomSheet onDismiss={close} label={m.name}>
      <span className="placeholder__tag t-badge" style={{ display: 'inline-block', marginBottom: 12 }}>Phase 4 · detail not designed yet</span>
      <div style={{ background: pastelFor(m.category, m.categoryId), borderRadius: 24, height: 200, display: 'grid', placeItems: 'center' }}>
        <ModelArt model={m} style={{ height: 160, objectFit: 'contain' }} />
      </div>
      <h2 className="t-screen" style={{ marginTop: 16 }}>{m.name}</h2>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }} className="t-support c-secondary">
        <DifficultyBadge model={m} /> {S.a_n_steps(m.stepCount)} {locked && <LockBadge price={priceOf(m)} />}
      </div>
      <div style={{ marginTop: 24 }}>
        <Button full icon={locked ? 'lock' : 'play'} onClick={() => {
          if (locked) { st.toast('Unlock flow — Phase 4'); return; }
          close(); openViewer(m.id);
        }}>{locked ? `Unlock · ${priceOf(m)} coins` : 'Start fold'}</Button>
      </div>
    </BottomSheet>
  );
}
