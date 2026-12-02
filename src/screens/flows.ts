import { useStore } from '../data/store';

/**
 * Open the viewer the way MainScreen does: a locked model goes to the detail sheet (where it can be bought);
 * otherwise `inter_function` runs first (FunctionInter.showThen) and then the viewer opens.
 */
export function useOpenViewer() {
  const st = useStore();
  return (id: string, step?: number) => {
    if (st.isLocked(id)) { st.open({ kind: 'modelSheet', data: { id } }); return; }
    st.withInter(() => st.navigate({ name: 'viewer', params: { id, ...(step != null ? { step: String(step) } : {}) } }));
  };
}

export function useOpenModel() {
  const st = useStore();
  return (id: string) => st.open({ kind: 'modelSheet', data: { id } });
}

/** Discover opens with popUpTo(startDestination) like MainActions.openDiscover. */
export function useOpenDiscover() {
  const st = useStore();
  return (params: Record<string, string> = {}) => st.navigate({ name: 'discover', params }, { popToHome: true });
}
