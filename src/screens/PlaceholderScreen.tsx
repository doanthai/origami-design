/** Screens not designed yet (Phase 4). Keeps navigation testable and shows which route/params Home passed. */
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/Primitives';
import { useStore, type Route } from '../data/store';
import { modelById } from '../data/content';

const META: Record<string, { title: string; icon: IconName }> = {
  discover: { title: 'Discover', icon: 'compass' },
  game: { title: 'Mini Fold', icon: 'crane' },
  creations: { title: 'Creations', icon: 'images' },
  profile: { title: 'Profile', icon: 'user' },
  store: { title: 'Coin store', icon: 'coin' },
  viewer: { title: 'Step-by-step viewer', icon: 'layers' },
  congrats: { title: 'Congrats', icon: 'sparkles' },
  onboarding: { title: 'Onboarding (funnel)', icon: 'sparkles' },
};

export function PlaceholderScreen({ route, isTab }: { route: Route; isTab: boolean }) {
  const st = useStore();
  const meta = META[route.name] ?? { title: route.name, icon: 'info' as IconName };
  const model = route.params?.id ? modelById(route.params.id) : null;
  const params = Object.entries(route.params ?? {});
  return (
    <div className="screen">
      {!isTab && (
        <header className="top-bar">
          <button type="button" className="icon-btn press" aria-label="Back" onClick={st.back}>
            <span className="icon-btn__disc"><Icon name="arrowLeft" size={22} /></span>
          </button>
          <h1 className="t-section" style={{ flex: 1, marginLeft: 8 }}>{meta.title}</h1>
        </header>
      )}
      <div className="placeholder">
        <span className="state-view__art" style={{ width: 120, height: 120 }}>
          <Icon name={meta.icon} size={52} style={{ color: 'var(--c-primary-strong)' }} />
        </span>
        <span className="placeholder__tag t-badge">Phase 4 · pending Home approval</span>
        <h2 className="t-screen">{meta.title}{model ? ` · ${model.name}` : ''}</h2>
        <p className="t-support c-secondary" style={{ maxWidth: 280 }}>
          This screen will be designed after the Home direction is approved. Navigation and parameters below are what Home sends today.
        </p>
        {params.length > 0 && (
          <code className="t-meta" style={{ background: 'var(--c-surface)', padding: '8px 12px', borderRadius: 12, boxShadow: 'inset 0 0 0 1px var(--c-outline)' }}>
            {params.map(([k, v]) => `${k}=${v}`).join(' · ')}
          </code>
        )}
        {isTab && <Button variant="secondary" size="md" icon="home" onClick={() => st.tab('home')}>Back to Home</Button>}
      </div>
    </div>
  );
}
