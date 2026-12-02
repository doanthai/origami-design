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
import { HeroCard, ModelCard, PlayEarnCard, Tile } from '../components/Cards';
import { Chip, ModelArt, SectionHeader } from '../components/Primitives';
import { NativeSmallAd } from '../components/Ads';
import { Skeleton, StateView, type CoachStep } from '../components/Overlays';
import {
  beginnerPicks, catalogArt, categories, categoryArt, CATALOG_PASTEL, CATALOGS, GAME_LEVEL_COUNT, HOT_CATEGORY,
  models, modelsIn, pastelFor, withClips, type CatalogId, type Model,
} from '../data/content';
import { resolveHero, useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenDiscover, useOpenViewer } from './flows';

function greeting(h: number) {
  if (h >= 5 && h < 12) return S.home_greeting_morning;
  if (h >= 12 && h < 18) return S.home_greeting_afternoon;
  if (h >= 18 && h < 22) return S.home_greeting_evening;
  return S.home_greeting_title;
}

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
  const [catalog, setCatalog] = useState<CatalogId>('origami');
  // Tiles animate only when the user switches catalog (review B12: 1–2 purposeful animations per view).
  const [switched, setSwitched] = useState(false);
  const cats = useMemo(() => categories(catalog), [catalog]);
  // 2×2 grid: the catalog's first four categories (real order). A catalog with a single category (3D Origami) shows
  // its first four models instead, so the grid is never one lonely card.
  const exploreTiles = useMemo(() => {
    if (cats.length >= 2) {
      return cats.slice(0, 4).map((c) => ({
        key: `c${c.id}`, title: c.label, count: c.count, art: categoryArt(catalog, c.id), color: pastelFor(c.label, c.id),
        onClick: () => openDiscover(catalog, String(c.id)),
      }));
    }
    return modelsIn(catalog).slice(0, 4).map((m) => ({
      key: m.id, title: m.name, count: -1, art: m.thumb, color: pastelFor(m.category, m.categoryId), onClick: () => openModel(m),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, cats]);
  const chipCats = useMemo(() => {
    const out: { key: string; id: number; label: string; hot?: boolean }[] = [];
    if (modelsIn(catalog).some((m) => m.isHot)) out.push({ key: `hot`, id: HOT_CATEGORY, label: S.a_hot, hot: true });
    if (cats.length >= 2) cats.slice(4).forEach((c) => out.push({ key: `c${c.id}`, id: c.id, label: c.label }));
    return out;
  }, [catalog, cats]);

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
        {/* Review B11: time-aware greeting (NEW copy — needs translation) */}
        <p className="t-display">{greeting(Number(st.route.params?.hour ?? new Date().getHours()))}</p>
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

          {/* Explore (review B4): catalog switch → 2×2 categories of that catalog → chips for the rest.
              Merges the app's “Fold for real” tiles and “Categories” chips into the DESIGN.md §5 reference layout. */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 2 }} aria-labelledby="h-explore">
            <SectionHeader title={S.home_explore} id="h-explore" seeAllLabel={S.a_see_all}
              onSeeAll={() => goDiscover({ catalog, ...(catalog === 'origami' ? { filter: 'categories' } : {}) })} />
            <div className="catalog-switch" role="tablist" aria-label="Catalog">
              {CATALOGS.map((c) => (
                <button key={c.id} type="button" role="tab" aria-selected={catalog === c.id}
                  className={`catalog-switch__item press ${catalog === c.id ? 'catalog-switch__item--on' : ''}`}
                  style={{ ['--tint' as string]: CATALOG_PASTEL[c.id] }}
                  data-coach={c.id === 'origami' ? 'home_tile_origami' : c.id === 'kirigami' ? 'home_tile_kirigami' : undefined}
                  onClick={() => { setCatalog(c.id); setSwitched(true); }}>
                  <span className="catalog-switch__art"><ModelArt src={catalogArt(c.id)} alt="" /></span>
                  <span className="catalog-switch__text">
                    <span className="t-card clamp-1">{c.label}</span>
                    <span className="t-meta c-secondary num">{counts[c.id]}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className={`category-grid ${switched ? 'category-grid--switched' : ''}`} key={catalog}>
              {exploreTiles.map((t, i) => (
                <Tile key={t.key} title={t.title} count={t.count} art={t.art} color={t.color} blobVariant={i + 1} onClick={t.onClick}
                  style={{ animationDelay: `${i * 40}ms` }} />
              ))}
            </div>
            {chipCats.length > 0 && (
              <div className="chip-row" style={{ marginTop: 12 }}>
                {chipCats.map((c) => (
                  <Chip key={c.key} label={c.label} lead={c.hot ? 'flame' : undefined} onClick={() => openDiscover(catalog, String(c.id))} />
                ))}
              </div>
            )}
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
                  <ModelCard key={m.id} size="lg" model={m} fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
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
                  <ModelCard key={m.id} size="sm" model={m} clips fav={player.favourites.includes(m.id)} locked={isLocked(m.id)}
                    artColor={pastelFor(m.category, m.categoryId)} onClick={() => openModel(m)} onFav={() => toggleFav(m.id)} />
                ))}
              </div>
            </section>
          )}

          {/* Play & earn: Mini Fold + Daily bonus in one folded card (review B4) */}
          <section className="screen__pad home__section" style={{ ['--i' as string]: 6 }}>
            <PlayEarnCard level={Math.min(GAME_LEVEL_COUNT, Math.max(1, player.gameLevel))} total={GAME_LEVEL_COUNT} onPlay={() => st.tab('game')}
              canClaim={canClaimDaily} countdown={untilMidnight(now)} giftDay={(player.calendarClaims % 7) + 1}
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
        <div className="catalog-switch">{[0, 1, 2].map((i) => <Skeleton key={i} h={56} r={16} />)}</div>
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
