/**
 * Congrats — features/congrats/CongratsScreen.kt (+ RatePromptDialog).
 * DESIGN.md §6: mint success surface, the model's own artwork, restrained paper confetti.
 * Order: polaroid → Well folded / You folded X! / meta → native_small_congrats → Take photo · From gallery →
 * Up next → Fold again → Explore more (Origami · Kirigami · Mini Game) → You may like rail.
 * System back returns Home (not the viewer); first visit shows a 1-step coach on “Take photo”; the rate prompt
 * appears after ≥ 2 completions, once.
 */
import { useEffect, useState } from 'react';
import { AppTopBar, Polaroid, RoundIcon, ScrollScreen } from '../components/Screen';
import { Blob, Button, DifficultyBadge, ModelArt } from '../components/Primitives';
import { ModelCard, Tile } from '../components/Cards';
import { NativeSmallAd } from '../components/Ads';
import { Dialog, ScreenCoach } from '../components/Overlays';
import { Icon } from '../components/Icon';
import { catalogArt, CATALOG_PASTEL, difficultyOf, estimatedMin, modelById, nextModel, pastelFor, related } from '../data/content';
import { useBackHandler, useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenDiscover, useOpenModel, useOpenViewer } from './flows';

export function CongratsScreen() {
  const st = useStore();
  const m = modelById(st.route.params?.id ?? '') ?? modelById('origami_3')!;
  const openModel = useOpenModel();
  const openViewer = useOpenViewer();
  const openDiscover = useOpenDiscover();
  const next = nextModel(m.id);
  const may = related(m.id, 8);
  const coachSeen = st.s.player.coaches.includes('congrats');
  const [rate, setRate] = useState(false);
  const home = () => st.goto({ name: 'home' });
  useBackHandler(true, () => (rate ? setRate(false) : home()));

  useEffect(() => {
    const want = st.s.player.completed.length >= 2 && !st.s.player.coaches.includes('ratePrompt');
    if (!want || !coachSeen) return;
    const t = setTimeout(() => { setRate(true); st.markCoach('ratePrompt'); }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coachSeen]);

  const fav = (id: string) => { const was = st.s.player.favourites.includes(id); st.toggleFav(id); st.toast(was ? S.viewer_removed_fav : S.viewer_added_fav); };
  const takePhoto = () => st.navigate({ name: 'camera', params: { id: m.id } });
  const gallery = () => st.navigate({ name: 'preview', params: { id: m.id, src: 'gallery' } });

  return (
    <ScrollScreen className="congrats">
      <AppTopBar onBack={home} transparent trailing={<RoundIcon icon="home" label="Go to Home" onClick={home} />} />
      <section className="congrats__hero paper-grain">
        <svg className="crease" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><line x1="0" y1="30" x2="100" y2="88" /></svg>
        <Blob className="congrats__blob" />
        <img className="congrats__confetti" src="assets/ui/paper_confetti_burst.webp" alt="" />
        {/* Review B12: the result card unfolds from its middle crease — the one hero moment of this screen. */}
        <div className="congrats__polaroid">
          <PaperUnfold>
            <Polaroid caption={m.name} rotate={-3}><ModelArt model={m} style={{ width: '84%', height: '84%', objectFit: 'contain' }} /></Polaroid>
          </PaperUnfold>
        </div>
      </section>
      <div className="screen__pad congrats__text">
        <span className="t-badge" style={{ color: 'var(--c-success)' }}><Icon name="check" size={14} strokeWidth={3} style={{ verticalAlign: '-2px', marginRight: 4 }} />{S.congrats_eyebrow}</span>
        <h1 className="t-display">{S.congrats_title(m.name)}</h1>
        <p className="t-support c-secondary">{S.congrats_meta(m.stepCount, estimatedMin(m), S[difficultyOf(m)])}</p>
      </div>
      <div className="screen__pad">
        {st.adsOn && coachSeen && <div style={{ marginTop: 16 }}><NativeSmallAd placement="native_small_congrats" /></div>}
        <div className="congrats__actions">
          <span data-coach="congrats_take_photo" style={{ flex: 1, display: 'flex' }}><Button full icon="camera" onClick={takePhoto}>{S.congrats_take_photo}</Button></span>
          <Button variant="secondary" icon="image" onClick={gallery} className="congrats__gallery">{S.congrats_from_gallery}</Button>
        </div>
        {next && (
          <button type="button" className="row-card press up-next" onClick={() => openModel(next.id)}>
            <span className="row-card__art" style={{ background: pastelFor(next.category, next.categoryId), width: 64, height: 64 }}><ModelArt model={next} /></span>
            <span className="row-card__body">
              <span className="t-badge c-secondary" style={{ display: 'block' }}>{S.congrats_up_next}</span>
              <span className="t-card clamp-1" style={{ display: 'block' }}>{next.name}</span>
              <span className="model-card__meta t-meta"><DifficultyBadge model={next} />{S.a_n_steps(next.stepCount)}{next.clipCount > 0 && <Icon name="video" size={16} />}</span>
            </span>
            <Icon name="chevronRight" size={22} className="c-muted" />
          </button>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
          <Button variant="text" size="md" icon="refresh" onClick={() => openViewer(m.id)}>{S.congrats_fold_again}</Button>
        </div>
      </div>

      <section className="screen__pad home__section">
        <h2 className="t-section" style={{ marginBottom: 12 }}>{S.congrats_explore_more}</h2>
        <div className="catalog-row">
          <Tile title={S.congrats_tile_origami} count={-1} art={catalogArt('origami')} color={CATALOG_PASTEL.origami} onClick={() => openDiscover({ catalog: 'origami' })} />
          <Tile title={S.congrats_tile_kirigami} count={-1} art={catalogArt('kirigami')} color={CATALOG_PASTEL.kirigami} blobVariant={1} onClick={() => openDiscover({ catalog: 'kirigami' })} />
          <Tile title={S.congrats_tile_game} count={-1} art="assets/ui/banner_minifold.webp" color="var(--c-pastel-mint)" photo onClick={() => st.tab('game')} />
        </div>
      </section>
      {may.length > 0 && (
        <section className="home__section">
          <div className="screen__pad section-head">
            <h2 className="section-head__title t-section">{S.congrats_you_may_like}</h2>
            <Button variant="text" size="md" onClick={() => openDiscover({ catalog: m.catalog, ...(m.categoryId != null ? { category: String(m.categoryId) } : {}) })}>{S.congrats_view_all}</Button>
          </div>
          <div className="rail">
            {may.map((x) => (
              <ModelCard key={x.id} model={x} fav={st.s.player.favourites.includes(x.id)} locked={st.isLocked(x.id)}
                artColor={pastelFor(x.category, x.categoryId)} onClick={() => openModel(x.id)} onFav={() => fav(x.id)} />
            ))}
          </div>
        </section>
      )}
      <div style={{ height: 32 }} />

      <ScreenCoach coachKey="congrats" steps={[{ key: 'congrats_take_photo', shape: 'pill', title: S.congrats_coach_t, body: S.congrats_coach_b }]} />
      {rate && (
        <Dialog onDismiss={() => setRate(false)} label={S.rate_prompt_title}>
          <span className="dialog__art" style={{ background: 'var(--c-pastel-pink)' }}><img src="assets/ui/rate_gift.webp" alt="" /></span>
          <span className="reward-chip tabular" style={{ marginTop: 0, marginBottom: 12, height: 32, fontSize: 16 }}><Icon name="coin" size={18} />{S.rate_prompt_reward}</span>
          <h2 className="dialog__title t-screen">{S.rate_prompt_title}</h2>
          <p className="dialog__body t-body">{S.rate_prompt_body}</p>
          <div className="stars" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" className="stars__star press" aria-label={`${i} stars`}><Icon name="starFilled" size={32} /></button>)}
          </div>
          <div className="dialog__actions">
            <Button full icon="star" onClick={() => {
              if (!st.s.player.ratedClaimed) { st.addCoins(300); st.setPlayer({ ratedClaimed: true }); st.toast(S.a_plus_coins(300)); }
              setRate(false);
            }}>{S.a_rate_now}</Button>
            <Button full variant="text" size="md" onClick={() => setRate(false)}>{S.a_maybe_later}</Button>
          </div>
        </Dialog>
      )}
    </ScrollScreen>
  );
}

/**
 * Paper unfold: the card is rendered twice and clipped at its middle crease; the top half starts folded down over the
 * bottom (rotationX −180°, back face hidden) and swings open. Compose: two Boxes with
 * Modifier.clip(TopHalf/BottomHalf) and graphicsLayer { transformOrigin = TransformOrigin(0.5f, 0.5f); rotationX = …;
 * cameraDistance = 12 * density }.
 */
function PaperUnfold({ children }: { children: React.ReactNode }) {
  return (
    <div className="unfold">
      <div className="unfold__half unfold__half--bottom">{children}</div>
      <div className="unfold__half unfold__half--top" aria-hidden>{children}</div>
      <span className="unfold__crease" aria-hidden />
    </div>
  );
}
