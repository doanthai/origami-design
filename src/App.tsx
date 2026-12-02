/**
 * Desktop: centred device frame (393×852 default) + review panel on the side.
 * Phone (narrow + touch): the app fills the browser viewport, no frame, no panel.
 */
import { useEffect, useState } from 'react';
import { AppShell } from './AppShell';
import { ReviewPanel } from './review-tools/ReviewPanel';
import { useStore } from './data/store';

const DEVICE_H = 852;
const BEZEL = 10;

function useIsPhone() {
  const q = '(max-width: 520px)';
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

function useFitScale(h: number) {
  const calc = () => Math.min(1, (window.innerHeight - 40) / h);
  const [s, setS] = useState(calc);
  useEffect(() => {
    const on = () => setS(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  });
  return s;
}

export function App() {
  const phone = useIsPhone();
  const { s } = useStore();
  const scale = useFitScale(DEVICE_H + BEZEL * 2);
  if (phone) {
    return <div className="phone-root"><AppShell simulatedInsets={false} /></div>;
  }
  const w = s.review.width;
  return (
    <div className="stage">
      <div className="stage__device-area">
        <div className="device-scale" style={{ width: (w + BEZEL * 2) * scale, height: (DEVICE_H + BEZEL * 2) * scale }}>
          <div className="device" style={{ width: w + BEZEL * 2, height: DEVICE_H + BEZEL * 2, transform: `scale(${scale})` }}>
            <div className="device__screen" style={{ width: w, height: DEVICE_H }}>
              <AppShell simulatedInsets />
            </div>
          </div>
        </div>
        <div className="stage__caption">{w} × {DEVICE_H} dp · scale {Math.round(scale * 100)}%</div>
      </div>
      <ReviewPanel />
    </div>
  );
}
