import {useEffect, useRef, useState} from 'react';
import {hero, method} from '../content';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Kitchen table → keys, drawn as you scroll. The section pins while the four
 * stages of a home build ink themselves one after another, a marker riding
 * the stage being drawn; the programme week ticks up with the same progress.
 * The visit laps the plan; drawings and price carry it across; the build
 * wraps the house; the keys drop to its front door.
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;

const PLOT = {cx: 230, cy: 320, r: 92};
const KEYS = {cx: 985, cy: 300, r: 56};

const LEGS = [
  // The visit: a lap and a bit around the plan.
  `M${PLOT.cx} ${PLOT.cy - 128} a128 128 0 1 1 -0.1 0 a128 128 0 0 1 106 57`,
  // Drawings and price: the long run across.
  `M${PLOT.cx + 106} ${PLOT.cy - 71} C 520 40, 820 70, ${KEYS.cx - 20} ${KEYS.cy - 94}`,
  // The build: a lap around the house.
  `M${KEYS.cx - 20} ${KEYS.cy - 94} a96 96 0 1 1 -0.1 0.2 a96 96 0 0 1 20 1`,
  // Keys: down to the front door.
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
      dayRef.current!.textContent = String(Math.round(range(p, ...WINDOW) * hero.weeks));
    });
  }, []);

  const current = method.stages[leg];

  return (
    <section ref={rootRef} id="method" aria-labelledby="method-title" className="relative bg-paper" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden px-4 pt-20 pb-8 sm:px-6 md:px-[6vw] md:pt-24">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.9375rem] font-semibold text-brick">{method.eyebrow}</p>
            <h2 id="method-title" className="mt-3 max-w-[20ch] font-display text-display text-soil">
              {method.heading}
            </h2>
          </div>
          <p className="font-mono text-label whitespace-nowrap text-muted uppercase" aria-live="off">
            Week <span ref={dayRef} className="text-soil tabular-nums">0</span> / {hero.weeks}
          </p>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <svg viewBox="0 0 1200 600" className="h-auto max-h-full w-full" role="img" aria-label="The route of a home build from a first visit at your kitchen table to the keys, drawn in four stages.">
            <defs>
              <clipPath id="plot-clip">
                <circle cx={PLOT.cx} cy={PLOT.cy} r={PLOT.r} />
              </clipPath>
              <linearGradient id="keys-shade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#efe9df" />
                <stop offset="1" stopColor="#e6ddcf" />
              </linearGradient>
            </defs>

            {/* Faint survey grid. */}
            <g stroke="#1f1a15" strokeOpacity="0.06">
              {Array.from({length: 13}, (_, i) => (
                <line key={`v${i}`} x1={i * 100} x2={i * 100} y1="0" y2="600" />
              ))}
              {Array.from({length: 7}, (_, i) => (
                <line key={`h${i}`} x1="0" x2="1200" y1={i * 100} y2={i * 100} />
              ))}
            </g>

            {/* The plot: a site plan with its boundary pegged out. */}
            <circle cx={PLOT.cx} cy={PLOT.cy} r={PLOT.r} fill="#e6ddcf" stroke="#cfc3b1" />
            <g clipPath="url(#plot-clip)" stroke="#625a50" strokeOpacity="0.18">
              {Array.from({length: 10}, (_, i) => (
                <line key={i} x1={PLOT.cx - 100 + i * 22} x2={PLOT.cx - 100 + i * 22} y1={PLOT.cy - 100} y2={PLOT.cy + 100} />
              ))}
              {Array.from({length: 10}, (_, i) => (
                <line key={`r${i}`} y1={PLOT.cy - 100 + i * 22} y2={PLOT.cy - 100 + i * 22} x1={PLOT.cx - 100} x2={PLOT.cx + 100} />
              ))}
            </g>
            <path d={`M${PLOT.cx - 52} ${PLOT.cy - 30} L${PLOT.cx + 34} ${PLOT.cy - 50} L${PLOT.cx + 56} ${PLOT.cy + 34} L${PLOT.cx - 40} ${PLOT.cy + 48} Z`} fill="none" stroke="#a8481f" strokeWidth="1.5" strokeDasharray="6 5" />
            {[[-52, -30], [34, -50], [56, 34], [-40, 48]].map(([dx, dy]) => (
              <circle key={`${dx}${dy}`} cx={PLOT.cx + dx} cy={PLOT.cy + dy} r="3.5" fill="#a8481f" />
            ))}

            {/* The finished building. */}
            <circle cx={KEYS.cx} cy={KEYS.cy} r={KEYS.r} fill="url(#keys-shade)" stroke="#cfc3b1" />
            <path d={`M${KEYS.cx - 30} ${KEYS.cy - 2} L${KEYS.cx} ${KEYS.cy - 30} L${KEYS.cx + 30} ${KEYS.cy - 2} Z`} fill="#1f1a15" />
            <rect x={KEYS.cx - 24} y={KEYS.cy - 4} width="48" height="36" fill="#8a7a63" />
            <rect x={KEYS.cx - 18} y={KEYS.cy + 4} width="12" height="11" fill="#ffcd85" />
            <rect x={KEYS.cx + 6} y={KEYS.cy + 4} width="12" height="11" fill="#ffcd85" />
            <rect x={KEYS.cx - 4} y={KEYS.cy + 16} width="9" height="16" fill="#a8481f" />

            {/* Ghost of the full route, then the inked stages over it. */}
            {LEGS.map((d, i) => (
              <path key={`g${i}`} d={d} fill="none" stroke="#1f1a15" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="3 6" />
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
                stroke={i === 1 ? '#a8481f' : '#1f1a15'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            <g ref={markerRef} transform={`translate(${PLOT.cx} ${PLOT.cy - 128})`}>
              <circle r="12" fill="#a8481f" opacity="0.2" />
              <circle r="5" fill="#a8481f" />
            </g>

            <g fontFamily="Manrope, sans-serif" fontSize="16" fontWeight="600" fill="#625a50">
              <text x={PLOT.cx} y={PLOT.cy + PLOT.r + 58} textAnchor="middle">
                First visit
              </text>
              <text x={KEYS.cx} y={KEYS.cy + KEYS.r + 60} textAnchor="middle">
                Your keys
              </text>
            </g>
          </svg>
        </div>

        {/* Current stage. */}
        <div className="grid gap-4 border-t border-soil/10 pt-5 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10">
          <p className="text-[0.9375rem] font-semibold text-brick">
            {current.week} · Stage {leg + 1}/{method.stages.length}
          </p>
          <div key={leg} className="animate-[leg-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 className="font-display text-[1.5rem] leading-tight text-soil md:text-[1.875rem]">{current.title}</h3>
            <p className="mt-1.5 max-w-[40rem] text-body text-muted">{current.body}</p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {method.stages.map((_, i) => (
              <span key={i} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= leg ? 'bg-brick' : 'bg-soil/15'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
