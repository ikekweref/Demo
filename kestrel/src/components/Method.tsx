import {useEffect, useRef, useState} from 'react';
import {hero, method} from '../content';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Plot → keys, drawn as you scroll. The section pins while the four stages
 * of a build ink themselves one after another, a marker riding the stage
 * being drawn; the programme day ticks up to handover with the same
 * progress. Survey laps the plot; groundworks carries it across; frame and
 * envelope wrap the building; handover drops to its door.
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;

const PLOT = {cx: 230, cy: 320, r: 92};
const KEYS = {cx: 985, cy: 300, r: 56};

const LEGS = [
  // Survey: a lap and a bit around the plot.
  `M${PLOT.cx} ${PLOT.cy - 128} a128 128 0 1 1 -0.1 0 a128 128 0 0 1 106 57`,
  // Groundworks: the long run across the programme.
  `M${PLOT.cx + 106} ${PLOT.cy - 71} C 520 40, 820 70, ${KEYS.cx - 20} ${KEYS.cy - 94}`,
  // Frame and envelope: a lap around the building.
  `M${KEYS.cx - 20} ${KEYS.cy - 94} a96 96 0 1 1 -0.1 0.2 a96 96 0 0 1 20 1`,
  // Handover: down to the door.
  `M${KEYS.cx} ${KEYS.cy - 96} Q ${KEYS.cx + 70} ${KEYS.cy - 60} ${KEYS.cx + 10} ${KEYS.cy + 40}`,
];

export function Method() {
  const rootRef = useRef<HTMLElement>(null);
  const legRefs = useRef<SVGPathElement[]>([]);
  const markerRef = useRef<SVGGElement>(null);
  const dayRef = useRef<HTMLSpanElement>(null);
  const [leg, setLeg] = useState(0);

  useEffect(() => {
    let lastP = -1;
    let current = 0;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const u = range(p, ...WINDOW) * LEGS.length;
      const s = clamp(Math.floor(u), 0, LEGS.length - 1);
      if (s !== current) {
        current = s;
        setLeg(s);
      }
      legRefs.current.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === s) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          markerRef.current!.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });
      dayRef.current!.textContent = String(Math.round(range(p, ...WINDOW) * hero.days));
    });
  }, []);

  const current = method.stages[leg];

  return (
    <section ref={rootRef} id="method" aria-labelledby="method-title" className="relative bg-ink" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden px-4 pt-20 pb-8 sm:px-6 md:px-[6vw] md:pt-24">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-label text-amber uppercase">{method.eyebrow}</p>
            <h2 id="method-title" className="mt-3 max-w-[20ch] font-display text-display text-white">
              {method.heading}
            </h2>
          </div>
          <p className="font-mono text-label whitespace-nowrap text-concrete/60 uppercase" aria-live="off">
            Programme day <span ref={dayRef} className="text-white tabular-nums">0</span> / {hero.days}
          </p>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <svg viewBox="0 0 1200 600" className="h-auto max-h-full w-full" role="img" aria-label="The route of a build from an empty plot to handover, drawn in four stages.">
            <defs>
              <clipPath id="plot-clip">
                <circle cx={PLOT.cx} cy={PLOT.cy} r={PLOT.r} />
              </clipPath>
              <linearGradient id="keys-shade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1b1f26" />
                <stop offset="1" stopColor="#0e1015" />
              </linearGradient>
            </defs>

            {/* Faint survey grid. */}
            <g stroke="#fff" strokeOpacity="0.035">
              {Array.from({length: 13}, (_, i) => (
                <line key={`v${i}`} x1={i * 100} x2={i * 100} y1="0" y2="600" />
              ))}
              {Array.from({length: 7}, (_, i) => (
                <line key={`h${i}`} x1="0" x2="1200" y1={i * 100} y2={i * 100} />
              ))}
            </g>

            {/* The plot: a site plan with its boundary pegged out. */}
            <circle cx={PLOT.cx} cy={PLOT.cy} r={PLOT.r} fill="#0e1117" stroke="#2a2e36" />
            <g clipPath="url(#plot-clip)" stroke="#8d939c" strokeOpacity="0.25">
              {Array.from({length: 10}, (_, i) => (
                <line key={i} x1={PLOT.cx - 100 + i * 22} x2={PLOT.cx - 100 + i * 22} y1={PLOT.cy - 100} y2={PLOT.cy + 100} />
              ))}
              {Array.from({length: 10}, (_, i) => (
                <line key={`r${i}`} y1={PLOT.cy - 100 + i * 22} y2={PLOT.cy - 100 + i * 22} x1={PLOT.cx - 100} x2={PLOT.cx + 100} />
              ))}
            </g>
            <path d={`M${PLOT.cx - 52} ${PLOT.cy - 30} L${PLOT.cx + 34} ${PLOT.cy - 50} L${PLOT.cx + 56} ${PLOT.cy + 34} L${PLOT.cx - 40} ${PLOT.cy + 48} Z`} fill="none" stroke="#f5a524" strokeWidth="1.5" strokeDasharray="6 5" />
            {[[-52, -30], [34, -50], [56, 34], [-40, 48]].map(([dx, dy]) => (
              <circle key={`${dx}${dy}`} cx={PLOT.cx + dx} cy={PLOT.cy + dy} r="3.5" fill="#f5a524" />
            ))}

            {/* The finished building. */}
            <circle cx={KEYS.cx} cy={KEYS.cy} r={KEYS.r} fill="url(#keys-shade)" stroke="#2a2e36" />
            <rect x={KEYS.cx - 22} y={KEYS.cy - 34} width="44" height="64" fill="#1c2027" />
            <g fill="#ffcd85">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={KEYS.cx - 17 + c * 12} y={KEYS.cy - 28 + r * 13} width="8" height="8" opacity={(r + c) % 3 === 0 ? 0.25 : 0.75} />),
              )}
            </g>
            <rect x={KEYS.cx + 4} y={KEYS.cy + 22} width="9" height="8" fill="#f5a524" />

            {/* Ghost of the full route, then the inked stages over it. */}
            {LEGS.map((d, i) => (
              <path key={`g${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.08" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}
            {LEGS.map((d, i) => (
              <path
                key={i}
                ref={(el) => {
                  if (el) legRefs.current[i] = el;
                }}
                d={d}
                pathLength={1}
                fill="none"
                stroke={i === 1 ? '#f5a524' : '#ecdcc0'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            <g ref={markerRef} transform={`translate(${PLOT.cx} ${PLOT.cy - 128})`}>
              <circle r="11" fill="#f5a524" opacity="0.25" />
              <circle r="4.5" fill="#fff" />
            </g>

            <g fontFamily="IBM Plex Mono, monospace" fontSize="13" letterSpacing="2" fill="#8d939c">
              <text x={PLOT.cx} y={PLOT.cy + PLOT.r + 58} textAnchor="middle">
                THE PLOT
              </text>
              <text x={KEYS.cx} y={KEYS.cy + KEYS.r + 60} textAnchor="middle">
                THE KEYS
              </text>
            </g>
          </svg>
        </div>

        {/* Current stage. */}
        <div className="grid gap-4 border-t border-white/10 pt-5 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10">
          <p className="font-mono text-label text-amber uppercase">
            {current.week} · Stage {leg + 1}/{method.stages.length}
          </p>
          <div key={leg} className="animate-[leg-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 className="font-display text-[1.125rem] tracking-[0.08em] text-white uppercase md:text-[1.375rem]">{current.title}</h3>
            <p className="mt-1.5 max-w-[40rem] text-body text-concrete/70">{current.body}</p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {method.stages.map((_, i) => (
              <span key={i} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= leg ? 'bg-amber' : 'bg-white/15'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
