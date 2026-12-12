import {useId, type ReactNode} from 'react';

/**
 * Dusk illustrations for the project reel, one per kind of build, drawn on
 * an 840×1120 (3:4) canvas in the hero's palette so the reel reads as the
 * same world. Lit windows are seeded, so they never reshuffle.
 */

export type ArtKind = 'apartments' | 'school' | 'warehouse' | 'bridge';

const W = 840;
const H = 1120;
const GL = 820;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function Backdrop({id, children, horizon = GL}: {id: string; children: ReactNode; horizon?: number}) {
  const r = rng(3);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06080c" />
          <stop offset={String((horizon / H) * 0.6)} stopColor="#0f121a" />
          <stop offset={String(horizon / H - 0.02)} stopColor="#3a2b1a" />
          <stop offset={String(horizon / H)} stopColor="#141216" />
          <stop offset="1" stopColor="#0a0b0e" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy={String(horizon / H)} r="0.7">
          <stop offset="0" stopColor="#f5a524" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f5a524" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      <g fill="#fff">
        {Array.from({length: 26}, (_, i) => (
          <circle key={i} cx={r() * W} cy={r() * horizon * 0.55} r={r() < 0.15 ? 1.8 : 1} opacity={0.2 + r() * 0.4} />
        ))}
      </g>
      {children}
    </>
  );
}

const LIT = '#ffcd85';

function Apartments({id}: {id: string}) {
  const r = rng(41);
  const x0 = 210;
  const fw = 420;
  const fh = 60;
  return (
    <Backdrop id={id}>
      <rect x="0" y={GL} width={W} height={H - GL} fill="#0b0c10" />
      <rect x="40" y="610" width="150" height={GL - 610} fill="#0e1016" />
      <rect x="660" y="660" width="170" height={GL - 660} fill="#0d0f14" />
      <rect x={x0} y={GL - 9 * fh - 18} width={fw} height={9 * fh + 18} fill="#15181e" />
      {Array.from({length: 9}, (_, f) =>
        Array.from({length: 5}, (_, c) => {
          const lit = r() < 0.42;
          return <rect key={`${f}-${c}`} x={x0 + 18 + c * 80} y={GL - (f + 1) * fh + 12} width="50" height="38" fill={lit ? LIT : '#222a36'} opacity={lit ? 0.5 + r() * 0.45 : 1} />;
        }),
      )}
      <g stroke="#2f333b" strokeWidth="4">
        {Array.from({length: 9}, (_, f) => (
          <line key={f} x1={x0 - 10} x2={x0 + fw + 10} y1={GL - f * fh - 6} y2={GL - f * fh - 6} />
        ))}
      </g>
      <rect x={x0 - 10} y={GL - 9 * fh - 26} width={fw + 20} height="12" fill="#2a2d33" />
      <path d="M96 820 C 70 760 92 700 120 690 C 150 700 168 760 140 820 Z" fill="#07080b" />
    </Backdrop>
  );
}

function School({id}: {id: string}) {
  const r = rng(77);
  return (
    <Backdrop id={id}>
      <rect x="0" y={GL} width={W} height={H - GL} fill="#0b0c10" />
      <path d={`M60 ${GL} V610 L420 540 L780 610 V${GL} Z`} fill="#17140f" />
      <g stroke="#221d16" strokeWidth="3">
        {Array.from({length: 47}, (_, i) => {
          // Timber cladding, cut to the roof line.
          const x = 70 + i * 15;
          const roof = x <= 420 ? 610 - ((x - 60) / 360) * 70 : 540 + ((x - 420) / 360) * 70;
          return <line key={i} x1={x} x2={x} y1={roof + 2} y2={GL} />;
        })}
      </g>
      {[0, 1].map((row) =>
        Array.from({length: 6}, (_, c) => {
          const lit = r() < 0.7;
          return <rect key={`${row}-${c}`} x={100 + c * 112} y={row ? 730 : 632} width="76" height="62" fill={lit ? LIT : '#222a36'} opacity={lit ? 0.55 + r() * 0.4 : 1} />;
        }),
      )}
      <path d="M44 612 L420 538 L796 612" fill="none" stroke="#2a2520" strokeWidth="10" />
      <rect x="360" y={GL - 70} width="120" height="70" fill="#0c0d10" />
      <g stroke="#1d2027" strokeWidth="3">
        {Array.from({length: 28}, (_, i) => (
          <line key={i} x1={i * 31} x2={i * 31} y1="900" y2="1000" />
        ))}
        <line x1="0" x2={W} y1="910" y2="910" />
        <line x1="0" x2={W} y1="990" y2="990" />
      </g>
    </Backdrop>
  );
}

function Warehouse({id}: {id: string}) {
  return (
    <Backdrop id={id}>
      <rect x="0" y={GL} width={W} height={H - GL} fill="#0b0c10" />
      <path d={`M30 ${GL} V640 L420 590 L810 640 V${GL} Z`} fill="#15181d" />
      <g stroke="#1e2228" strokeWidth="2">
        {Array.from({length: 26}, (_, i) => (
          <line key={i} x1={40 + i * 30} x2={40 + i * 30} y1={640 - (Math.min(i * 30 + 10, 790 - i * 30) / 390) * 50} y2={GL} />
        ))}
      </g>
      {[0, 1, 2, 3].map((d) => (
        <g key={d}>
          <rect x={92 + d * 172} y="690" width="120" height="130" fill="#20242b" />
          <g stroke="#2c3139" strokeWidth="2">
            {Array.from({length: 12}, (_, k) => (
              <line key={k} x1={92 + d * 172} x2={212 + d * 172} y1={700 + k * 10} y2={700 + k * 10} />
            ))}
          </g>
          <circle cx={152 + d * 172} cy="676" r="5" fill={LIT} />
          <circle cx={152 + d * 172} cy="676" r="16" fill="#f5a524" opacity="0.18" />
        </g>
      ))}
      <rect x="30" y="632" width="780" height="10" fill="#2a2d33" />
      <g fill="#06070a">
        <rect x="430" y="880" width="300" height="96" rx="4" />
        <rect x="320" y="898" width="104" height="78" rx="6" />
        <circle cx="370" cy="986" r="18" />
        <circle cx="520" cy="986" r="18" />
        <circle cx="680" cy="986" r="18" />
      </g>
      <rect x="334" y="908" width="44" height="26" fill="#222a36" />
    </Backdrop>
  );
}

function Bridge({id}: {id: string}) {
  const DECK = 690;
  const WATER = 840;
  const arch = 'M90 690 Q420 380 750 690';
  return (
    <Backdrop id={id} horizon={WATER}>
      <rect x="0" y={WATER} width={W} height={H - WATER} fill="#0a0c10" />
      <path d={`M0 ${WATER} V700 L120 720 L130 ${WATER} Z`} fill="#0e1014" />
      <path d={`M${W} ${WATER} V700 L720 720 L710 ${WATER} Z`} fill="#0e1014" />
      <g stroke="#5b6068" strokeWidth="2">
        {Array.from({length: 17}, (_, i) => {
          const x = 130 + i * 36.25;
          const t = (x - 90) / 660;
          const y = (1 - t) * (1 - t) * 690 + 2 * (1 - t) * t * 380 + t * t * 690;
          return <line key={i} x1={x} x2={x} y1={y} y2={DECK} />;
        })}
      </g>
      <path d={arch} fill="none" stroke="#8d939c" strokeWidth="10" />
      <rect x="0" y={DECK} width={W} height="14" fill="#2c3037" />
      <g fill={LIT}>
        {Array.from({length: 14}, (_, i) => (
          <circle key={i} cx={30 + i * 60} cy={DECK - 6} r="3" />
        ))}
      </g>
      {/* Reflection. */}
      <g opacity="0.22" transform={`translate(0 ${2 * WATER}) scale(1 -1)`}>
        <path d={arch} fill="none" stroke="#8d939c" strokeWidth="10" />
        <rect x="0" y={DECK} width={W} height="14" fill="#2c3037" />
      </g>
      <g stroke="#f5a524" strokeOpacity="0.25" strokeWidth="2">
        {Array.from({length: 14}, (_, i) => (
          <line key={i} x1={20 + i * 60} x2={44 + i * 60} y1={WATER + 160 + (i % 3) * 14} y2={WATER + 160 + (i % 3) * 14} />
        ))}
      </g>
    </Backdrop>
  );
}

export function ProjectArt({kind}: {kind: ArtKind}) {
  const id = `pa${useId().replace(/:/g, '')}`;
  const Art = {apartments: Apartments, school: School, warehouse: Warehouse, bridge: Bridge}[kind];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <Art id={id} />
    </svg>
  );
}
