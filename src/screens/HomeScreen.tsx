/**
 * Home — Dreamy Paper reskin of features/home/HomeScreen.kt.
 * Section order, data and routes are the app's; only the visual treatment changes (plus the NEW greeting, flagged).
 *
 *   top bar (wordmark · search · gift · coins)
 *   greeting (NEW)
 *   hero: Start your first fold / Continue folding / Fold again
 *   native_small_home
 *   Explore — catalog switch · 2×2 categories · chips (review B4; replaces Fold for real + Categories)
 *   Categories — 2×2 pastel cards (first four, real order) + chip row for the rest (Hot first) · See all → filter
 *   Beginner picks rail · With step-by-step clips rail
 *   Mini Fold banner · Daily bonus row
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { HomeTopBar } from '../components/Chrome';
import { GameModeCard, HeroCard, HeroCarousel, ModeCard, ModelCard, PromoCard } from '../components/Cards';
import { LockBadge, ModelArt, SectionHeader } from '../components/Primitives';
import { NativeSmallAd } from '../components/Ads';
import { Skeleton, StateView, type CoachStep } from '../components/Overlays';
import {
  beginnerPicks, catalogArt, CATALOGS, GAME_LEVEL_COUNT,
  difficultyOf, modelById, models, modelsIn, pastelFor, priceOf, withClips, type Model,
} from '../data/content';
import { resolveHero, useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenDiscover, useOpenViewer } from './flows';
import { THEME } from '../variant';

/** Vibrant Dreamy Paper: visible “Explore” header + yellow 3D card (four distinct content colours). */
const VIBRANT = THEME === 'vibrant';

const idNum = (id: string) => Number(id.split('_').pop()) || 0;


function untilMidnight(now: number) {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.floor((d.getTime() - now) / 60000));
  return S.a_back_in(Math.floor(mins / 60), mins % 60);
}

export const HOME_COACH_STEPS: CoachStep[] = [
  { key: 'home_hero', shape: 'rect', title: S.a_coach[0][0], body: S.a_coach[0][1] },
  { key: 'home_tile_origami', shape: 'rect', title: S.a_coach[1][0], body: S.a_coach[1][1] },
  { key: 'home_tile_kirigami', shape: 'rect', title: S.a_coach[2][0], body: S.a_coach[2][1] },
  { key: 'tab_game', shape: 'circle', title: S.a_coach[3][0], body: S.a_coach[3][1] },
  { key: 'home_coins', shape: 'pill', title: S.a_coach[4][0], body: S.a_coach[4][1] },
];

export function HomeScreen() {
  const st = useStore();
  const { s, adsOn, isLocked, canClaimDaily } = st;
  const { player, review } = s;
  const openViewer = useOpenViewer();
  const scroller = useRef<HTMLDivElement>(null);
  const [elevated, setElevated] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);

  // `scroll=N` deep link (review screenshots of lower sections)
  useEffect(() => {
    const y = Number(st.route.params?.scroll ?? 0);
    if (y) requestAnimationFrame(() => scroller.current?.scrollTo({ top: y }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tab re-select ⇒ scroll to top (tabReselects)
  useEffect(() => {
    if (s.reselect?.tab === 'home') scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [s.reselect]);

  const loading = review.screen === 'loading';
  const error = review.screen === 'error';

  // ── data (same queries as HomeScreen.kt) ──
  const hero = resolveHero(player, review.hero);
  const beginner = useMemo(() => beginnerPicks(8), []);
  const clips = useMemo(() => withClips(10), []);
  const counts = useMemo(() => Object.fromEntries(CATALOGS.map((c) => [c.id, modelsIn(c.id).length])), []);
  const easyCount = useMemo(() => modelsIn('origami').filter((m) => difficultyOf(m) === 'easy').length, []);
  const giftDay = (player.calendarClaims % 7) + 1;
  const slides = useMemo(() => {
    const used = new Set<string>(hero.model ? [hero.model.id] : []);
    const pick = (list: Model[]) => { const m = list.find((x) => x.thumb && !used.has(x.id)); if (m) used.add(m.id); return m ?? null; };
    const newest = pick(models.slice().sort((a, b) => idNum(b.id) - idNum(a.id)));
    const hot = pick(models.filter((m) => m.isHot).sort((a, b) => a.order - b.order));
    const sale = pick(modelsIn('origami-3d'));
    const out: { key: string; label: string; node: React.ReactNode }[] = [];
    if (hero.model) out.push({ key: 'featured', label: hero.model.name, node: (
      <HeroCard slim kind={hero.kind} model={hero.model} step={hero.step}
        onPrimary={() => (hero.kind === 'first' ? openModel(hero.model!) : openViewer(hero.model!.id, hero.kind === 'resume' ? hero.step : undefined))}
        onSecondary={() => (hero.kind === 'first' ? openDiscover('origami') : openModel(hero.model!))}
        onArt={() => (hero.kind === 'first' ? openModel(hero.model!) : openViewer(hero.model!.id, hero.kind === 'resume' ? hero.step : undefined))} />
    ) });
    if (newest) out.push({ key: 'new', label: `${S.home_badge_new}: ${newest.name}`, node: (
      <PromoCard slim tone="var(--c-pastel-blue)" badge={{ icon: 'sparkles', text: S.home_badge_new, tone: 'new' }} title={newest.name}
        meta={<span>{S.a_n_steps(newest.stepCount)} · {S[difficultyOf(newest)]}</span>}
        art={<ModelArt model={newest} className="hero__img" />} artLabel={newest.name}
        chip={isLocked(newest.id) ? <LockBadge price={priceOf(newest)} /> : undefined}
        cta={{ label: S.home_view, icon: 'arrowRight' }} onPrimary={() => openModel(newest)} />
    ) });
    if (hot) out.push({ key: 'hot', label: `${S.home_badge_hot}: ${hot.name}`, node: (
      <PromoCard slim tone="var(--c-pastel-pink)" badge={{ icon: 'flame', text: S.home_badge_hot, tone: 'hot' }} title={hot.name}
        meta={<span>{S.a_n_steps(hot.stepCount)} · {S[difficultyOf(hot)]}</span>}
        art={<ModelArt model={hot} className="hero__img" />} artLabel={hot.name}
        chip={isLocked(hot.id) ? <LockBadge price={priceOf(hot)} /> : undefined}
        cta={{ label: S.home_view, icon: 'arrowRight' }} onPrimary={() => openModel(hot)} />
    ) });
    // Coin deal only means something while models are locked (ads on, not premium).
    if (sale && adsOn) out.push({ key: 'sale', label: S.home_sale_title, node: (
      <PromoCard slim tone="var(--c-reward-container)" badge={{ icon: 'clock', text: S.home_badge_sale, tone: 'reward' }} title={S.home_sale_title}
        meta={<span>{S.home_sale_meta}</span>}
        art={<ModelArt model={sale} className="hero__img" />} artLabel={sale.name}
        chip={<span className="sale-chip num">−40%</span>}
        cta={{ label: S.home_see_deal, icon: 'arrowRight' }} onPrimary={() => openDiscover('origami-3d')} />
    ) });
    out.push({ key: 'gift', label: S.home_gift_title(giftDay), node: (
      <PromoCard slim tone="var(--c-pastel-mint)" badge={{ icon: 'gift', text: S.home_badge_gift, tone: 'reward' }} title={S.home_gift_title(giftDay)}
        meta={<span>{S.rc_row_sub}</span>}
        art={<img src="assets/ui/gift_paper.webp" alt="" className="hero__img" />} artLabel={S.a_daily_bonus}
        cta={canClaimDaily ? { label: S.a_claim, icon: 'gift', variant: 'reward' } : { label: untilMidnight(now), icon: 'clock' }}
        onPrimary={() => (canClaimDaily ? st.open({ kind: 'calendar' }) : st.toast(S.a_already_claimed))} />
    ) });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hero.kind, hero.model?.id, hero.step, adsOn, isLocked, canClaimDaily, giftDay, now]);

  const openModel = (m: Model) => st.open({ kind: 'modelSheet', data: { id: m.id } });
  const goDiscover = useOpenDiscover();
  const openDiscover = (catalog?: string, category?: string) =>
    goDiscover({ ...(catalog ? { catalog } : {}), ...(category ? { category } : {}) });
  const toggleFav = (id: string) => {
    const was = player.favourites.includes(id);
    st.toggleFav(id);
    st.toast(was ? S.a_removed_fav : S.a_saved_fav);
  };

  // ── first-run coach tour (5 steps; rendered by AppShell above everything), then Reward Calendar once per session ──
  useEffect(() => {
    if (player.coachSeen || loading || error || s.coachIndex >= 0) return;
    const t = setTimeout(() => { scroller.current?.scrollTo({ top: 0 }); st.setCoach(0); }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.coachSeen, loading, error]);
  useEffect(() => {
    if (!player.coachSeen || s.sessionCalendarShown || !canClaimDaily || loading || error || models.length === 0) return;
    const t = setTimeout(() => { st.markCalendarShown(); st.open({ kind: 'calendar' }); }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.coachSeen, s.sessionCalendarShown, canClaimDaily, loading, error]);

  const topBar = (
    <HomeTopBar
      elevated={elevated}
      coins={player.coins}
      giftDot={!player.ratedClaimed}
      showPlus={adsOn}
      onSearch={() => goDiscover({ focus: 'search' })}
      onGift={() => st.open({ kind: 'rate' })}
      onStore={() => st.navigate({ name: 'store' })}
      onPlus={() => st.open({ kind: 'balancePlus' })}
    />
  );

  return (
    <div className="screen home" ref={scroller} onScroll={(e) => setElevated(e.currentTarget.scrollTop > 8)}>
      {topBar}

      {error ? (
        <StateView art="assets/ui/state_offline.webp" title={S.a_offline_title} body={S.a_offline_body} action={S.retry}
          onAction={() => st.setReview({ screen: 'loading' })} />
      ) : loading ? (
        <HomeSkeleton />
      ) : (
        <div className="anim-stagger">
          {/* Hero carousel (reference Home): featured fold · new · hot · deal · daily gift */}
          <section style={{ ['--i' as string]: 0 }}>
            <HeroCarousel slides={slides} hold={s.coachIndex >= 0 || s.overlays.length > 0} />
          </section>

          {/* native_small_home — scrolls with content; no-fill ⇒ takes no space */}
          {adsOn && (
            <section className="screen__pad home__ad" style={{ ['--i' as string]: 1 }}>
              <NativeSmallAd placement="native_small_home" />
            </section>
          )}

          {/* Modes (reference Home): four paper cards — three catalogs + Easy folds (the Beginner picks filter) */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 2 }} aria-label={S.home_explore}>
            {VIBRANT && <SectionHeader title={S.home_explore} id="h-explore" />}
            <div className="mode-grid">
              <ModeCard title={S.congrats_tile_origami} sub={S.model_count(counts.origami)} art={catalogArt('origami')} tone="var(--c-pastel-blue)"
                coach="home_tile_origami" onClick={() => openDiscover('origami')} />
              <ModeCard title={CATALOGS[2].label} sub={S.model_count(counts['origami-3d'])} art={catalogArt('origami-3d')} tone={VIBRANT ? 'var(--c-pastel-yellow)' : 'var(--c-pastel-lavender)'}
                onClick={() => openDiscover('origami-3d')} />
              <ModeCard title={S.congrats_tile_kirigami} sub={S.model_count(counts.kirigami)} art={catalogArt('kirigami')} tone="var(--c-pastel-mint)"
                coach="home_tile_kirigami" onClick={() => openDiscover('kirigami')} />
              <ModeCard title={S.home_easy_folds} sub={S.model_count(easyCount)} art={modelById('origami_1')?.thumb ?? null} tone="var(--c-pastel-pink)"
                onClick={() => goDiscover({ catalog: 'origami', sort: 'difficulty', difficulty: 'easy' })} />
            </div>
          </section>

          {/* Game mode: Mini Fold with level strip */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 3 }}>
            <GameModeCard level={Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel))} completed={player.completedLevels} total={GAME_LEVEL_COUNT}
              onOpen={() => st.navigate({ name: 'minifold' })}
              onPlay={() => st.withInter(() => st.navigate({ name: 'level', params: { id: String(Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel))) } }))} />
          </section>

          {/* Beginner picks (ContentRepo.beginnerPicks: Easy origami, fewest steps first) — primary rail, large cards */}
          {beginner.length > 0 && (
            <section className="home__section" style={{ ['--i' as string]: 4 }} aria-labelledby="h-beg">
              <div className="screen__pad">
                <SectionHeader title={S.a_beginner_picks} id="h-beg" seeAllLabel={S.a_see_all}
                  onSeeAll={() => goDiscover({ catalog: 'origami', sort: 'difficulty', difficulty: 'easy' })} />
              </div>
              <div className="rail">
                {beginner.map((m) => (
                  <ModelCard key={m.id} size="lg" model={m} fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
                    artColor={pastelFor(m.category, m.categoryId)} onClick={() => openModel(m)} onFav={() => toggleFav(m.id)} />
                ))}
              </div>
            </section>
          )}

          {/* With step-by-step clips */}
          {clips.length > 0 && (
            <section className="home__section" style={{ ['--i' as string]: 5 }} aria-labelledby="h-clips">
              <div className="screen__pad"><SectionHeader title={S.a_with_clips} id="h-clips" /></div>
              <div className="rail">
                {clips.map((m) => (
                  <ModelCard key={m.id} size="sm" model={m} clips fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
                    artColor={pastelFor(m.category, m.categoryId)} onClick={() => openModel(m)} onFav={() => toggleFav(m.id)} />
                ))}
              </div>
            </section>
          )}

        </div>
      )}
      <div className="home__bottom-spacer" />

    </div>
  );
}

function HomeSkeleton() {
  return (
    <div aria-busy aria-label="Loading">
      <div className="screen__pad" style={{ paddingTop: 28 }}><Skeleton h={200} r={28} /></div>
      <div className="screen__pad home__section"><div className="mode-grid">{[0, 1, 2, 3].map((i) => <Skeleton key={i} h={156} r={24} />)}</div></div>
      <div className="screen__pad home__section"><Skeleton h={220} r={28} /></div>
    </div>
  );
}
