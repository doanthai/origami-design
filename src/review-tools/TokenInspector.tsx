/** Live view of the design tokens (reads the computed CSS custom properties, so it always matches tokens.css). */
import { useMemo } from 'react';

const GROUPS: { title: string; prefix: string; kind: 'color' | 'size' | 'shadow' | 'motion' }[] = [
  { title: 'Colour', prefix: '--c-', kind: 'color' },
  { title: 'Spacing', prefix: '--sp-', kind: 'size' },
  { title: 'Radius', prefix: '--r-', kind: 'size' },
  { title: 'Dimensions', prefix: '--h-', kind: 'size' },
  { title: 'Elevation', prefix: '--shadow-', kind: 'shadow' },
  { title: 'Motion', prefix: '--d-', kind: 'motion' },
  { title: 'Easing', prefix: '--ease-', kind: 'motion' },
];

const TYPE = [
  ['t-display', 'Display greeting', 'Fredoka 600 28/34'],
  ['t-screen', 'Screen title', 'Fredoka 600 24/30'],
  ['t-section', 'Section title', 'Fredoka 500 20/26'],
  ['t-feature', 'Featured card title', 'Fredoka 600 24/30'],
  ['t-card', 'Card title', 'Nunito Sans 700 16/22'],
  ['t-body', 'Body', 'Nunito Sans 400 16/24'],
  ['t-button', 'Button', 'Nunito Sans 700 16/22'],
  ['t-support', 'Supporting', 'Nunito Sans 400 14/20'],
  ['t-meta', 'Metadata', 'Nunito Sans 600 12/16'],
  ['t-badge', 'Badge', 'Nunito Sans 700 11/14 caps'],
];

function allVars(): string[] {
  const out = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const r of Array.from(rules)) {
      if (r instanceof CSSStyleRule && r.selectorText === ':root') {
        for (let i = 0; i < r.style.length; i++) out.add(r.style[i]);
      }
    }
  }
  return [...out];
}

export function TokenInspector() {
  const vars = useMemo(allVars, []);
  const cs = getComputedStyle(document.documentElement);
  return (
    <div className="rp-body">
      <section>
        <h3>Typography</h3>
        <div className="tk-type">
          {TYPE.map(([cls, name, spec]) => (
            <div key={cls} className="tk-type-row">
              <span className={cls} style={{ color: 'var(--c-text-primary)' }}>{name}</span>
              <code>{spec}</code>
            </div>
          ))}
        </div>
      </section>
      {GROUPS.map((g) => {
        const list = vars.filter((v) => v.startsWith(g.prefix));
        return (
          <section key={g.title}>
            <h3>{g.title}</h3>
            <div className={g.kind === 'color' ? 'tk-colors' : 'tk-list'}>
              {list.map((v) => {
                const val = cs.getPropertyValue(v).trim();
                if (g.kind === 'color') {
                  return (
                    <div key={v} className="tk-color" title={`var(${v})`}>
                      <span className="tk-swatch" style={{ background: `var(${v})` }} />
                      <span><b>{v.replace('--c-', '')}</b><code>{val}</code></span>
                    </div>
                  );
                }
                return (
                  <div key={v} className="tk-row">
                    {g.kind === 'size' && <span className="tk-bar" style={{ width: `min(${val}, 120px)` }} />}
                    {g.kind === 'shadow' && <span className="tk-shadow" style={{ boxShadow: `var(${v})` }} />}
                    <b>{v}</b><code>{val}</code>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
