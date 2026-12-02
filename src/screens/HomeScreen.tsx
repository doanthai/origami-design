/**
 * Home — Dreamy Paper reskin of features/home/HomeScreen.kt.
 * Section order, data and routes are the app's; only the visual treatment changes (plus the NEW greeting, flagged).
 *
 *   top bar (wordmark · search · gift · coins)
 *   greeting (NEW)
 *   hero: Start your first fold / Continue folding / Fold again
 *   native_small_home
 *   Fold for real — Origami · Kirigami · 3D Origami
 *   Categories — 2×2 pastel cards (first four, real order) + chip row for the rest (Hot first) · See all → filter
 *   Beginner picks rail · With step-by-step clips rail
 *   Mini Fold banner · Daily bonus row
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { HomeTopBar } from '../components/Chrome';
import { HeroCard, MiniFoldCard, ModelCard, Tile, DailyBonusRow } from '../components/Cards';
import { Chip, SectionHeader } from '../components/Primitives';
import { NativeSmallAd } from '../components/Ads';
import { Skeleton, StateView, type CoachStep } from '../components/Overlays';
import {
  beginnerPicks, catalogArt, categories, categoryArt, CATALOG_PASTEL, CATALOGS, GAME_LEVEL_COUNT, HOT_CATEGORY,
  models, modelsIn, pastelFor, withClips, type Model,
} from '../data/content';
import { resolveHero, useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenDiscover, useOpenViewer } from './flows';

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
  const origamiCats = useMemo(() => categories('origami'), []);
  const gridCats = origamiCats.slice(0, 4);
  const chipCats = useMemo(() => {
    const out: { key: string; label: string; hot?: boolean }[] = [];
    if (modelsIn('origami').some((m) => m.isHot)) out.push({ key: `origami_${HOT_CATEGORY}`, label: S.a_hot, hot: true });
    origamiCats.slice(4).forEach((c) => out.push({ key: `origami_${c.id}`, label: c.label }));
    categories('kirigami').forEach((c) => out.push({ key: `kirigami_${c.id}`, label: S.a_kirigami_suffix(c.label) }));
    return out;
  }, [origamiCats]);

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

      <div className="home__greeting screen__pad">
        <p className="t-display">{S.home_greeting_title}</p>
        <p className="t-body c-secondary">{S.home_greeting_sub}</p>
      </div>

      {error ? (
        <StateView art="assets/ui/state_offline.webp" title={S.a_offline_title} body={S.a_offline_body} action={S.retry}
          onAction={() => st.setReview({ screen: 'loading' })} />
      ) : loading ? (
        <HomeSkeleton />
      ) : (
        <div className="anim-stagger">
          {/* hero */}
          {hero.model && (
            <section className="screen__pad" style={{ ['--i' as string]: 0 }}>
              <HeroCard
                kind={hero.kind}
                model={hero.model}
                step={hero.step}
                onPrimary={() => (hero.kind === 'first' ? openModel(hero.model!) : openViewer(hero.model!.id, hero.kind === 'resume' ? hero.step : undefined))}
                onSecondary={() => (hero.kind === 'first' ? openDiscover('origami') : openModel(hero.model!))}
                onArt={() => (hero.kind === 'first' ? openModel(hero.model!) : openViewer(hero.model!.id, hero.kind === 'resume' ? hero.step : undefined))}
              />
            </section>
          )}

          {/* native_small_home — scrolls with content; no-fill ⇒ takes no space */}
          {adsOn && (
            <section className="screen__pad home__ad" style={{ ['--i' as string]: 1 }}>
              <NativeSmallAd placement="native_small_home" />
            </section>
          )}

          {/* Fold for real */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 2 }} aria-labelledby="h-fold">
            <SectionHeader title={S.a_fold_for_real} id="h-fold" />
            <div className="catalog-row">
              {CATALOGS.map((c, i) => (
                <Tile key={c.id} title={c.label} count={counts[c.id]} art={catalogArt(c.id)} color={CATALOG_PASTEL[c.id]} blobVariant={i}
                  coach={c.id === 'origami' ? 'home_tile_origami' : c.id === 'kirigami' ? 'home_tile_kirigami' : undefined}
                  onClick={() => openDiscover(c.id)} />
              ))}
            </div>
          </section>

          {/* Categories */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 3 }} aria-labelledby="h-cat">
            <SectionHeader title={S.a_categories} id="h-cat" onSeeAll={() => goDiscover({ catalog: 'origami', filter: 'categories' })} seeAllLabel={S.a_see_all} />
            <div className="category-grid">
              {gridCats.map((c, i) => (
                <Tile key={c.id} title={c.label} count={c.count} art={categoryArt('origami', c.id)} color={pastelFor(c.label, c.id)} blobVariant={i + 1}
                  onClick={() => openDiscover('origami', String(c.id))} />
              ))}
            </div>
            <div className="chip-row" style={{ marginTop: 12 }}>
              {chipCats.map((c) => (
                <Chip key={c.key} label={c.label} lead={c.hot ? 'flame' : undefined}
                  onClick={() => { const [cat, id] = c.key.split('_'); openDiscover(cat, id); }} />
              ))}
            </div>
          </section>

          {/* Beginner picks */}
          {beginner.length > 0 && (
            <section className="home__section" style={{ ['--i' as string]: 4 }} aria-labelledby="h-beg">
              <div className="screen__pad">
                <SectionHeader title={S.a_beginner_picks} id="h-beg" seeAllLabel={S.a_see_all}
                  onSeeAll={() => goDiscover({ catalog: 'origami', sort: 'difficulty', difficulty: 'easy' })} />
              </div>
              <div className="rail">
                {beginner.map((m) => (
                  <ModelCard key={m.id} model={m} fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
                    artColor={pastelFor(m.category, m.categoryId)} onClick={() => openModel(m)} onFav={() => toggleFav(m.id)} />
                ))}
              </div>
            </section>
          )}

          {/* With step-by-step clips */}
          {clips.length > 0 && (
            <section className="home__section home__section--tight" style={{ ['--i' as string]: 5 }} aria-labelledby="h-clips">
              <div className="screen__pad"><SectionHeader title={S.a_with_clips} id="h-clips" /></div>
              <div className="rail">
                {clips.map((m) => (
                  <ModelCard key={m.id} model={m} clips fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
                    artColor={pastelFor(m.category, m.categoryId)} onClick={() => openModel(m)} onFav={() => toggleFav(m.id)} />
                ))}
              </div>
            </section>
          )}

          {/* Mini Fold + Daily bonus */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 6 }}>
            <MiniFoldCard level={Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel))} total={GAME_LEVEL_COUNT} onPlay={() => st.tab('game')} />
            <div style={{ height: 12 }} />
            <DailyBonusRow canClaim={canClaimDaily} countdown={untilMidnight(now)}
              onClaim={() => st.open({ kind: 'calendar' })} onClaimed={() => st.toast(S.a_already_claimed)} />
          </section>
        </div>
      )}
      <div className="home__bottom-spacer" />

    </div>
  );
}

function HomeSkeleton() {
  return (
    <div aria-busy aria-label="Loading">
      <div className="screen__pad"><Skeleton h={190} r={28} /></div>
      <div className="screen__pad home__section">
        <Skeleton line w={140} h={20} style={{ margin: '14px 0' }} />
        <div className="catalog-row">{[0, 1, 2].map((i) => <Skeleton key={i} h={148} r={24} />)}</div>
      </div>
      <div className="screen__pad home__section">
        <Skeleton line w={120} h={20} style={{ margin: '14px 0' }} />
        <div className="category-grid">{[0, 1, 2, 3].map((i) => <Skeleton key={i} h={152} r={24} />)}</div>
      </div>
      <div className="screen__pad home__section" style={{ display: 'flex', gap: 12, overflow: 'hidden' }}>
        {[0, 1, 2].map((i) => <Skeleton key={i} w={156} h={200} r={24} style={{ flex: 'none' }} />)}
      </div>
    </div>
  );
}
