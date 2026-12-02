import { useStore } from '../data/store';

/** Opening the viewer from Home/Detail goes through inter_function when ads are on (MainScreen FunctionInter.showThen). */
export function useOpenViewer() {
  const st = useStore();
  return (id: string) => {
    if (st.adsOn) st.open({ kind: 'interstitial', data: { next: 'viewer', id } });
    else st.navigate({ name: 'viewer', params: { id } });
  };
}

/** Rewarded flow: run the simulated rewarded ad, then grant. Ads off / premium ⇒ grant immediately. */
export function useRewarded() {
  const st = useStore();
  return (reward: string, data: Record<string, string> = {}) => {
    if (st.adsOn) st.open({ kind: 'rewarded', data: { reward, ...data } });
    else window.dispatchEvent(new CustomEvent('proto-reward', { detail: { reward, ...data } }));
  };
}
