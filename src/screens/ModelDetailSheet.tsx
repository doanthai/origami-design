/**
 * Model detail — features/modeldetail/ModelDetailSheet.kt (+ NeedCoinsToUnlockDialog from ModelUnlockUi.kt).
 * Large art on the category pastel, favourite + close discs, title, meta pills, paper specifications,
 * “You stopped at step N · Start over”, sticky footer: Unlock · price (locked) / Start fold / Resume · step N.
 * Bottom ad slot is suppressed while this sheet is open (MainScreen `suppressed = detailId != null`).
 */
import { useState } from 'react';
import { Button, DifficultyBadge, ModelArt, ProgressBar, Blob } from '../components/Primitives';
import { MetaPill } from '../components/Screen';
import { BottomSheet, Dialog, useSheetDismiss } from '../components/Overlays';
import { Icon } from '../components/Icon';
import { CATALOGS, estimatedMin, modelById, PAPER_SPEC, pastelFor, priceOf, type Model } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';

export function ModelDetailSheet({ id }: { id: string }) {
  const st = useStore();
  const m = modelById(id);
  if (!m) return null;
  return (
    <BottomSheet bare className="detail" label={m.name} onDismiss={() => st.close('modelSheet')}>
      <DetailBody id={id} />
    </BottomSheet>
  );
}

function DetailBody({ id }: { id: string }) {
  const st = useStore();
  const m = modelById(id);
  const dismiss = useSheetDismiss();
  const [need, setNeed] = useState(false);
  useBackHandler(need, () => setNeed(false));
  if (!m) return null;
  const { player } = st.s;
  const fav = player.favourites.includes(m.id);
  const locked = st.isLocked(m.id);
  const saved = player.progress[m.id];
  const savedStep = saved != null ? saved + 1 : null;
  const price = priceOf(m);
  const spec = PAPER_SPEC[m.catalog];
  const close = dismiss;
  const start = () => {
    st.close('modelSheet');
    // adsHost 4.7 — Detail → Viewer: inter before navigating.
    st.withInter(() => st.navigate({ name: 'viewer', params: { id: m.id, ...(saved != null ? { step: String(saved) } : {}) } }));
  };
  const buy = () => {
    if (player.coins >= price) {
      st.updatePlayer((p) => ({ coins: p.coins - price, unlocked: [...p.unlocked, m.id] }));
      st.toast(S.rw_unlocked);
    } else setNeed(true);
  };

  return (
    <>
          <div className="detail__scroll">
            <div className="detail__art" data-sheet-grab style={{ background: pastelFor(m.category, m.categoryId) }}>
              <div className="sheet__handle sheet__handle--on-art" aria-hidden />
              <Blob className="detail__blob" variant={1} />
              <ModelArt model={m} className="detail__img" />
              <button type="button" className="icon-btn detail__fav" aria-pressed={fav} aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
                onClick={() => { st.toggleFav(m.id); st.toast(fav ? S.a_removed_fav : S.a_saved_fav); }}>
                <span className="icon-btn__disc" style={fav ? { color: 'var(--c-error)' } : undefined}><Icon name={fav ? 'heartFilled' : 'heart'} size={22} /></span>
              </button>
              <button type="button" className="icon-btn detail__close" aria-label="Close" onClick={close}>
                <span className="icon-btn__disc"><Icon name="close" size={22} /></span>
              </button>
            </div>
            <div className="detail__body">
              <span className="t-badge c-strong">{CATALOGS.find((c) => c.id === m.catalog)?.label}</span>
              <h2 className="t-screen" style={{ marginTop: 4 }}>{m.name}</h2>
              <div className="detail__pills">
                <DifficultyBadge model={m} />
                {m.category && <MetaPill>{m.category}</MetaPill>}
                <MetaPill>{S.a_n_steps(m.stepCount)}</MetaPill>
                {m.clipCount > 0 ? <MetaPill icon="play" tone="strong">{S.a_n_clips(m.clipCount)}</MetaPill> : <MetaPill tone="muted">{S.a_no_video}</MetaPill>}
                <MetaPill icon="clock">{S.a_approx_min(estimatedMin(m))}</MetaPill>
              </div>
              <h3 className="t-section" style={{ marginTop: 24 }}>{S.a_paper_specs}</h3>
              <div className="spec-grid">
                {[[S.a_paper_size, spec.size], [S.a_aspect_ratio, spec.ratio], [S.a_gsm, spec.gsm], [S.a_paper_type, spec.type]].map(([l, v]) => (
                  <div key={l} className="spec-cell"><span className="t-meta c-secondary">{l}</span><span className="t-card">{v}</span></div>
                ))}
              </div>
              {savedStep != null && (
                <div className="detail__saved">
                  <span className="t-support c-secondary" style={{ flex: 1 }}>{S.a_stopped_at(savedStep)}</span>
                  <Button variant="text" size="md" icon="refresh" onClick={() => st.updatePlayer((p) => { const pr = { ...p.progress }; delete pr[m.id]; return { progress: pr }; })}>{S.a_start_over}</Button>
                </div>
              )}
            </div>
          </div>
          <div className="detail__footer">
            {locked ? (
              <>
                <p className="t-meta c-secondary detail__coins"><Icon name="coin" size={16} />{S.shop_your_coins(player.coins.toLocaleString('en-US'))}</p>
                <Button full icon="lock" onClick={buy}>{S.shop_unlock_for(price.toLocaleString('en-US'))}</Button>
              </>
            ) : (
              <Button full icon="play" onClick={start}>{savedStep != null ? S.a_resume_step(savedStep) : S.a_start_fold}</Button>
            )}
          </div>
      {need && <NeedCoinsDialog model={m} onDismiss={() => setNeed(false)} />}
    </>
  );
}

/** “Need X more coins”: each rewarded ad +100; the dialog stays and counts down; enough ⇒ auto-buy + close. */
export function NeedCoinsDialog({ model, onDismiss }: { model: Model; onDismiss: () => void }) {
  const st = useStore();
  const coins = st.s.player.coins;
  const price = priceOf(model);
  const need = Math.max(0, price - coins);
  const watch = () => st.withReward(() => {
    st.updatePlayer((p) => {
      const c = p.coins + 100;
      if (c >= price) return { coins: c - price, unlocked: [...p.unlocked, model.id] };
      return { coins: c };
    });
    if (coins + 100 >= price) { st.toast(S.rw_unlocked); onDismiss(); } else st.toast(S.a_plus_coins(100));
  });
  return (
    <Dialog onDismiss={onDismiss} label={S.a_need_more(String(need))}>
      <span className="dialog__art" style={{ background: pastelFor(model.category, model.categoryId) }}><ModelArt model={model} /></span>
      <h2 className="dialog__title t-screen">{S.a_need_more(need.toLocaleString('en-US'))}</h2>
      <p className="t-card" style={{ marginTop: 2 }}>{model.name}</p>
      <div style={{ width: '100%', marginTop: 16 }}><ProgressBar onSurface value={coins / price} label={S.shop_need_progress(String(coins), String(price))} /></div>
      <p className="t-meta tabular" style={{ marginTop: 6, color: 'var(--c-warning)' }}>{S.shop_need_progress(coins.toLocaleString('en-US'), price.toLocaleString('en-US'))}</p>
      <p className="dialog__body t-body">{st.adsOn ? S.shop_need_body(100) : S.a_need_more_body}</p>
      <div className="dialog__actions">
        {st.adsOn ? (
          <Button full variant="reward" icon="adPlay" onClick={watch}>{S.rw_watch_plus_coins(100)}</Button>
        ) : (
          <Button full icon="play" onClick={() => { onDismiss(); st.close('modelSheet'); st.tab('game'); }}>{S.a_play_levels}</Button>
        )}
        <Button full variant="text" size="md" onClick={onDismiss}>{S.a_not_now}</Button>
      </div>
    </Dialog>
  );
}
