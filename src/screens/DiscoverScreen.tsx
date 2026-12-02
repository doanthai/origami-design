/**
 * Discover — features/discover/DiscoverScreen.kt + FilterSheet.kt.
 * Title + coins · search · catalog tabs (Origami · 3D Origami · Kirigami) · chips (Filter, All, Hot, categories) ·
 * count + sort · 2-column card grid with native_list_discover after 3 then every 5 (≥ 8 results) · empty / offline.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollScreen, SearchField, Tabs, TabTitleBar } from '../components/Screen';
import { Chip, LinkAction, DifficultyBadge, Button } from '../components/Primitives';
import { ModelMedia } from '../components/Cards';
import { Icon } from '../components/Icon';
import { BottomSheet, Skeleton, StateView, useSheetDismiss } from '../components/Overlays';
import {
  CATALOGS, categories, DEFAULT_FILTER, discoverResults, filterCount, HOT_CATEGORY, isListAdSlotAfter, LIST_AD,
  modelsIn, pastelFor, type CatalogId, type Difficulty, type FilterState, type Model, type Sort, type TimeBucket,
} from '../data/content';
import { useStore } from '../data/store';
import { S } from '../data/strings';
import { useOpenModel } from './flows';

const TAB_CATALOGS: CatalogId[] = ['origami', 'origami-3d', 'kirigami'];
const SORTS: { v: Sort; l: string }[] = [
  { v: 'popular', l: S.a_sort_popular }, { v: 'newest', l: S.a_sort_newest }, { v: 'time', l: S.a_sort_time }, { v: 'difficulty', l: S.a_sort_difficulty },
];

export function DiscoverScreen() {
  const st = useStore();
  const p = st.route.params ?? {};
  const openModel = useOpenModel();
  const [catalog, setCatalog] = useState<CatalogId>((p.catalog as CatalogId) || 'origami');
  const [chip, setChip] = useState<number | null>(p.category ? Number(p.category) : null);
  const [query, setQuery] = useState(p.q ?? '');
  const [filter, setFilter] = useState<FilterState>(() =>
    p.sort || p.difficulty ? { ...DEFAULT_FILTER, sort: (p.sort as Sort) ?? 'popular', difficulties: p.difficulty ? [p.difficulty as Difficulty] : [] } : DEFAULT_FILTER);
  const [sheet, setSheet] = useState<null | 'sort' | 'categories' | 'top'>(p.filter === 'categories' ? 'categories' : null);
  const [elevated, setElevated] = useState(false);
  const [compactHeader, setCompactHeader] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const results = useMemo(() => discoverResults(catalog, chip, filter, query), [catalog, chip, filter, query]);
  const cats = useMemo(() => categories(catalog), [catalog]);
  const counts = useMemo(() => TAB_CATALOGS.map((c) => modelsIn(c).length), []);
  const withAds = st.adsOn && results.length >= LIST_AD.min;
  const state = st.s.review.screen;

  const toggleFav = (id: string) => {
    const was = st.s.player.favourites.includes(id);
    st.toggleFav(id);
    st.toast(was ? S.a_removed_fav : S.a_saved_fav);
  };
  const resetAll = () => { setFilter(DEFAULT_FILTER); setChip(null); setQuery(''); };
  const nFilters = filterCount(filter);

  // Two-column staggered grid: items fill alternately (LazyVerticalStaggeredGrid keeps visual order per lane).
  const cells: ({ kind: 'model'; m: Model } | { kind: 'ad'; key: string })[] = [];
  results.forEach((m, i) => {
    cells.push({ kind: 'model', m });
    if (withAds && isListAdSlotAfter(i + 1) && i !== results.length - 1) cells.push({ kind: 'ad', key: `ad_${i}` });
  });
  const lanes: typeof cells[] = [[], []];
  const h = [0, 0];
  cells.forEach((c) => { const l = h[0] <= h[1] ? 0 : 1; lanes[l].push(c); h[l] += c.kind === 'ad' ? 1.25 : 1; });

  return (
    <ScrollScreen onElevated={setElevated} onScrollY={(y) => setCompactHeader(y > 64)} scrollKey="discover" className="discover" scrollRef={scroller}>
      {/* Review B8: once the search field has scrolled away it becomes an icon in the title bar. */}
      <TabTitleBar title={S.a_discover}>
        {compactHeader && (
          <button type="button" className="icon-btn press discover__search-btn" aria-label={S.a_cd_search}
            onClick={() => { scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => scroller.current?.querySelector('input')?.focus(), 350); }}>
            <span className="icon-btn__disc"><Icon name="search" size={22} /></span>
          </button>
        )}
      </TabTitleBar>
      <div className="screen__pad">
        <SearchField value={query} onChange={setQuery} placeholder={S.a_search_ph} autoFocus={p.focus === 'search'} />
      </div>
      {/* Review B8: catalog tabs + chips stay pinned under the title bar while the grid scrolls. */}
      <div className={`discover__sticky ${elevated && compactHeader ? 'discover__sticky--stuck' : ''}`}>
      <div style={{ marginTop: 8 }}>
        <Tabs large value={catalog} onChange={(c) => { setCatalog(c); setChip(null); setFilter((f) => ({ ...f, categories: [] })); }}
          items={TAB_CATALOGS.map((c, i) => ({ v: c, label: CATALOGS.find((x) => x.id === c)!.label, count: counts[i] }))} />
      </div>
      <div className="screen__pad">
        <div className="chip-row" style={{ paddingTop: 8, paddingBottom: 4 }}>
          <button type="button" className={`chip press t-support ${nFilters ? 'chip--selected' : ''}`} style={{ fontWeight: 600 }} onClick={() => setSheet('top')}>
            <Icon name="layers" size={16} />{nFilters ? S.a_filter_n(nFilters) : S.a_filter}
          </button>
          <Chip label={S.a_all} selected={chip == null} onClick={() => setChip(null)} />
          {modelsIn(catalog).some((m) => m.isHot) && <Chip label={S.a_hot} lead="flame" selected={chip === HOT_CATEGORY} onClick={() => setChip(chip === HOT_CATEGORY ? null : HOT_CATEGORY)} />}
          {cats.map((c) => <Chip key={c.id} label={c.label} selected={chip === c.id} onClick={() => setChip(chip === c.id ? null : c.id)} />)}
        </div>
      </div>
      </div>

      {state === 'error' ? (
        <StateView art="assets/ui/state_offline.webp" title={S.a_offline_title} body={S.a_offline_body} action={S.retry} onAction={() => st.setReview({ screen: 'default' })} />
      ) : (
        <div className="screen__pad">
          <div className="discover__count">
            <span className="t-support c-secondary" style={{ flex: 1 }}>{S.model_count(results.length)}</span>
            <LinkAction icon="chevronDown" onClick={() => setSheet('sort')}>{SORTS.find((x) => x.v === filter.sort)!.l}</LinkAction>
          </div>
          {state === 'loading' ? (
            <div className="discover__grid">{[0, 1].map((l) => <div key={l} className="discover__lane">{[0, 1, 2].map((i) => <Skeleton key={i} h={l ? 230 - i * 20 : 200 + i * 20} r={24} />)}</div>)}</div>
          ) : results.length === 0 || state === 'empty' ? (
            <StateView art="assets/ui/empty_search.webp" title={S.a_no_match_title} body={S.a_no_match_body} action={S.a_reset_filters} onAction={resetAll} />
          ) : (
            <div className="discover__grid">
              {lanes.map((lane, li) => (
                <div key={li} className="discover__lane">
                  {lane.map((c) => c.kind === 'ad' ? (
                    <NativeCardAd key={c.key} />
                  ) : (
                    <DiscoverCard key={c.m.id} m={c.m} fav={st.s.player.favourites.includes(c.m.id)} locked={st.isLocked(c.m.id)}
                      onClick={() => openModel(c.m.id)} onFav={() => toggleFav(c.m.id)} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="home__bottom-spacer" />

      {sheet && (
        <FilterSheet initial={filter} cats={cats} catalog={catalog} chip={chip} query={query} focus={sheet}
          onApply={(f) => setFilter(f)} onDismiss={() => setSheet(null)} />
      )}
    </ScrollScreen>
  );
}

function DiscoverCard({ m, fav, locked, onClick, onFav }: { m: Model; fav: boolean; locked: boolean; onClick: () => void; onFav: () => void }) {
  return (
    <article className="model-card model-card--grid press" onClick={onClick} role="button" tabIndex={0} aria-label={m.name}>
      <ModelMedia model={m} artColor={pastelFor(m.category, m.categoryId)} fav={fav} locked={locked} onFav={onFav} ratio="1 / 0.92" />
      <div className="model-card__body">
        <h3 className="model-card__name t-card clamp-2">{m.name}</h3>
        <div className="model-card__meta t-meta">
          <DifficultyBadge model={m} />
          <span>{S.a_n_steps(m.stepCount)}</span>
          {m.clipCount > 0 && <Icon name="video" size={16} style={{ color: 'var(--c-primary-strong)', marginLeft: 'auto' }} />}
        </div>
      </div>
    </article>
  );
}

/** native_list_discover — host_native_item_card: same footprint as a model card, clearly marked as an ad. */
function NativeCardAd() {
  return (
    <aside className="model-card model-card--grid native-card" aria-label="Advertisement" title="native · native_list_discover">
      {/* Review B8: same frame as a model card (art well 1:0.92, two text rows) so the grid lanes stay even. */}
      <div className="model-card__media"><div className="model-card__art native-card__media" style={{ aspectRatio: '1 / 0.92' }}><Icon name="adPlay" size={32} /></div></div>
      <div className="model-card__body">
        <h3 className="t-card clamp-2">Ad headline goes here</h3>
        <div className="model-card__meta t-meta">
          <span className="ad-badge">Ad</span><span className="clamp-1 c-secondary">Advertiser</span>
          <button type="button" className="native-ad__cta native-card__cta t-meta">Install</button>
        </div>
      </div>
    </aside>
  );
}

function FilterSheet({ initial, cats, catalog, chip, query, focus, onApply, onDismiss }: {
  initial: FilterState; cats: ReturnType<typeof categories>; catalog: CatalogId; chip: number | null; query: string;
  focus: 'sort' | 'categories' | 'top'; onApply: (f: FilterState) => void; onDismiss: () => void;
}) {
  const [f, setF] = useState(initial);
  const n = discoverResults(catalog, chip, f, query).length;
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  useEffect(() => {
    if (focus === 'categories') setTimeout(() => document.getElementById('fs-cats')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 320);
  }, [focus]);
  const allCats = [{ id: HOT_CATEGORY, label: S.a_hot }, ...cats];
  return (
    <BottomSheet onDismiss={onDismiss} label={S.a_filter_sort}>
      <FilterSheetBody f={f} setF={setF} n={n} cats={cats} allCats={allCats} toggle={toggle} onApply={onApply} />
    </BottomSheet>
  );
}

function FilterSheetBody({ f, setF, n, cats, allCats, toggle, onApply }: {
  f: FilterState; setF: (f: FilterState) => void; n: number; cats: ReturnType<typeof categories>; allCats: { id: number; label: string }[];
  toggle: <T>(arr: T[], v: T) => T[]; onApply: (f: FilterState) => void;
}) {
  const dismiss = useSheetDismiss();
  return (
    <>
      <div className="sheet__head">
        <h2 className="t-screen">{S.a_filter_sort}</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={dismiss}><span className="icon-btn__disc"><Icon name="close" size={20} /></span></button>
      </div>
      <h3 className="sheet__label t-badge">{S.a_sort_by}</h3>
      <div className="radio-card" role="radiogroup">
        {SORTS.map((s) => (
          <button key={s.v} type="button" role="radio" aria-checked={f.sort === s.v} className="radio-row" onClick={() => setF({ ...f, sort: s.v })}>
            <span className={`radio ${f.sort === s.v ? 'radio--on' : ''}`} />
            <span className="t-body">{s.l}</span>
          </button>
        ))}
      </div>
      <h3 className="sheet__label t-badge">{S.a_difficulty}</h3>
      <div className="wrap-chips">
        {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
          <Chip key={d} label={S[d]} selected={f.difficulties.includes(d)} onClick={() => setF({ ...f, difficulties: toggle(f.difficulties, d) })} />
        ))}
      </div>
      <h3 className="sheet__label t-badge">{S.a_est_time}</h3>
      <div className="wrap-chips">
        {([['quick', S.a_time_quick], ['standard', S.a_time_standard], ['long', S.a_time_long]] as [TimeBucket, string][]).map(([v, l]) => (
          <Chip key={v} label={l} selected={f.times.includes(v)} onClick={() => setF({ ...f, times: toggle(f.times, v) })} />
        ))}
      </div>
      <h3 className="sheet__label t-badge" id="fs-cats">{S.a_categories_n(cats.length)}</h3>
      <div className="wrap-chips">
        {allCats.map((c) => (
          <Chip key={c.id} label={c.label} lead={c.id === HOT_CATEGORY ? 'flame' : undefined} selected={f.categories.includes(c.id)}
            onClick={() => setF({ ...f, categories: toggle(f.categories, c.id) })} />
        ))}
      </div>
      <div className="sheet__footer">
        <Button variant="secondary" size="md" onClick={() => setF({ sort: 'popular', difficulties: [], times: [], categories: [] })}>{S.a_reset_all}</Button>
        <Button size="md" disabled={n === 0} onClick={() => { onApply(f); dismiss(); }} className="sheet__footer-main">{n === 0 ? S.a_no_matches : S.a_show_n(n)}</Button>
      </div>
    </>
  );
}

