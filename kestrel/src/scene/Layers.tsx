import type {Ref} from 'react';

/**
 * The hero scene, drawn as SVG and cut into layers that all share one
 * 2688×1520 canvas and one crop (`xMidYMid slice`), so they stay registered
 * at every viewport — the same rule as a layered render, without the render.
 * The building sits centred so a portrait phone still frames it whole.
 */

export const W = 2688;
export const H = 1520;
/** Ground line. */
export const G = 1250;
export const FLOOR = 78;
export const FLOORS = 12;
/** Top of the finished frame. */
export const TOP = G - FLOORS * FLOOR;
const BX0 = 1064;
const BAY = 70;
const BAYS = 8;
const BX1 = BX0 + BAY * BAYS;

const svgProps = {
  viewBox: `0 0 ${W} ${H}`,
  preserveAspectRatio: 'xMidYMid slice',
  className: 'absolute inset-0 size-full',
  'aria-hidden': true,
} as const;

/** Deterministic noise, so the skyline and lit windows never reshuffle. */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function Sky() {
  const r = rng(7);
  const stars = Array.from({length: 70}, () => ({x: r() * W, y: r() * 700, o: 0.15 + r() * 0.5, s: r() < 0.12 ? 2.2 : 1.2}));
  const blocks: {x: number; w: number; h: number}[] = [];
  for (let x = -20; x < W; ) {
    const w = 60 + r() * 150;
    blocks.push({x, w, h: 70 + r() * (x > 900 && x < 1800 ? 160 : 330)});
    x += w + r() * 18;
  }
  const r2 = rng(19);
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="ks-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070b" />
          <stop offset="0.5" stopColor="#0c0f16" />
          <stop offset="0.74" stopColor="#1d1914" />
          <stop offset="0.82" stopColor="#3b2b18" />
          <stop offset="0.84" stopColor="#121014" />
          <stop offset="1" stopColor="#0a0b0e" />
        </linearGradient>
        <radialGradient id="ks-glow" cx="0.5" cy="0.82" r="0.55" gradientTransform="translate(0.5 0.82) scale(1 0.45) translate(-0.5 -0.82)">
          <stop offset="0" stopColor="#f5a524" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f5a524" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ks-sky)" />
      <rect width={W} height={H} fill="url(#ks-glow)" />
      <g fill="#fff">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={s.o} />
        ))}
      </g>
      {/* Far skyline. */}
      <g fill="#10131a">
        {blocks.map((b, i) => (
          <rect key={i} x={b.x} y={G - b.h} width={b.w} height={b.h + 4} />
        ))}
      </g>
      <g fill="#ffcd85">
        {blocks.flatMap((b, i) =>
          Array.from({length: Math.floor(b.h / 40)}, (_, k) =>
            r2() < 0.22 ? <rect key={`${i}-${k}`} x={b.x + 10 + r2() * (b.w - 26)} y={G - b.h + 18 + k * 40} width="7" height="10" opacity={0.18 + r2() * 0.3} /> : null,
          ),
        )}
      </g>
      <rect x="0" y={G} width={W} height={H - G} fill="#0a0b0e" />
    </svg>
  );
}

export function Frame({clipRef, coreRef}: {clipRef: Ref<SVGRectElement>; coreRef: Ref<SVGRectElement>}) {
  return (
    <svg {...svgProps}>
      <defs>
        <clipPath id="kf-clip">
          <rect ref={clipRef} x="0" y={G} width={W} height={H} />
        </clipPath>
        <clipPath id="kf-core">
          <rect ref={coreRef} x="0" y={G} width={W} height={H} />
        </clipPath>
      </defs>
      {/* The concrete core runs a floor ahead of the steel. */}
      <g clipPath="url(#kf-core)">
        <rect x={BX0 + BAY * 3 + 6} y={TOP - 70} width={BAY * 2 - 12} height={G - TOP + 70} fill="#2f3238" />
        {Array.from({length: FLOORS + 1}, (_, f) => (
          <line key={f} x1={BX0 + BAY * 3 + 6} x2={BX0 + BAY * 5 - 6} y1={G - f * FLOOR} y2={G - f * FLOOR} stroke="#3c4047" strokeWidth="2" />
        ))}
      </g>
      <g clipPath="url(#kf-clip)">
        {/* Bracing in the end bays. */}
        <g stroke="#4f545c" strokeWidth="3">
          {Array.from({length: FLOORS}, (_, f) =>
            [0, BAYS - 1].map((c) => {
              const x = BX0 + c * BAY;
              const y = G - f * FLOOR;
              return (
                <g key={`${f}-${c}`}>
                  <line x1={x} y1={y} x2={x + BAY} y2={y - FLOOR} />
                  <line x1={x + BAY} y1={y} x2={x} y2={y - FLOOR} />
                </g>
              );
            }),
          )}
        </g>
        {/* Columns. */}
        <g fill="#737983">
          {Array.from({length: BAYS + 1}, (_, c) => (
            <rect key={c} x={BX0 + c * BAY - 5} y={TOP} width="10" height={G - TOP} />
          ))}
        </g>
        {/* Floor slabs, with a lit leading edge. */}
        {Array.from({length: FLOORS}, (_, i) => {
          const y = G - (i + 1) * FLOOR;
          return (
            <g key={i}>
              <rect x={BX0 - 14} y={y} width={BX1 - BX0 + 28} height="9" fill="#585d66" />
              <line x1={BX0 - 14} x2={BX1 + 14} y1={y + 0.5} y2={y + 0.5} stroke="#b9b2a5" strokeOpacity="0.55" strokeWidth="1.5" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function Skin({clipRef}: {clipRef: Ref<SVGRectElement>}) {
  const r = rng(31);
  return (
    <svg {...svgProps}>
      <defs>
        <clipPath id="kk-clip">
          <rect ref={clipRef} x="0" y={G} width={W} height={H} />
        </clipPath>
        <linearGradient id="kk-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#273140" />
          <stop offset="1" stopColor="#141922" />
        </linearGradient>
      </defs>
      <g clipPath="url(#kk-clip)">
        <rect x={BX0 - 6} y={TOP} width={BX1 - BX0 + 12} height={G - TOP} fill="#15181e" />
        {Array.from({length: FLOORS}, (_, f) =>
          Array.from({length: BAYS}, (_, c) => {
            const lit = r() < 0.36;
            return (
              <rect
                key={`${f}-${c}`}
                x={BX0 + c * BAY + 6}
                y={G - (f + 1) * FLOOR + 13}
                width={BAY - 12}
                height={FLOOR - 19}
                fill={lit ? '#ffcd85' : 'url(#kk-glass)'}
                opacity={lit ? 0.45 + r() * 0.45 : 1}
              />
            );
          }),
        )}
        {/* Spandrels and mullions. */}
        <g fill="#22262d">
          {Array.from({length: FLOORS}, (_, f) => (
            <rect key={f} x={BX0 - 6} y={G - (f + 1) * FLOOR} width={BX1 - BX0 + 12} height="13" />
          ))}
        </g>
        <g fill="#2c3038">
          {Array.from({length: BAYS + 1}, (_, c) => (
            <rect key={c} x={BX0 + c * BAY - 6} y={TOP} width="12" height={G - TOP} />
          ))}
        </g>
        {/* Parapet and plant room. */}
        <rect x={BX0 - 16} y={TOP - 20} width={BX1 - BX0 + 32} height="20" fill="#2a2d33" />
        <rect x={BX0 + BAY * 2.5} y={TOP - 74} width={BAY * 3} height="54" fill="#1f2228" />
        <g stroke="#34383f" strokeWidth="2">
          {Array.from({length: 9}, (_, i) => (
            <line key={i} x1={BX0 + BAY * 2.5 + 14} x2={BX0 + BAY * 5.5 - 14} y1={TOP - 64 + i * 5} y2={TOP - 64 + i * 5} />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function Neighbours() {
  const r = rng(53);
  const blocks = [
    {x: -10, w: 470, top: 1010, fill: '#0c0e13'},
    {x: 470, w: 520, top: 870, fill: '#0e1117'},
    {x: 1700, w: 560, top: 950, fill: '#0d1015'},
    {x: 2260, w: 440, top: 1050, fill: '#0b0d12'},
  ];
  return (
    <svg {...svgProps}>
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.top} width={b.w} height={H - b.top} fill={b.fill} />
          <rect x={b.x} y={b.top} width={b.w} height="3" fill="#2a2620" />
          <g fill="#ffcd85">
            {Array.from({length: Math.floor((G - b.top) / 44)}, (_, row) =>
              Array.from({length: Math.floor(b.w / 52)}, (_, col) =>
                r() < 0.2 ? <rect key={`${row}-${col}`} x={b.x + 18 + col * 52} y={b.top + 24 + row * 44} width="22" height="18" opacity={0.12 + r() * 0.3} /> : null,
              ),
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

/** A tower crane: lattice mast, jib over the frame, a beam on the hook. */
export function Crane() {
  const MX = 856;
  const MW = 40;
  const JT = 146;
  const JB = 176;
  const zig = (x0: number, x1: number, y0: number, y1: number, step: number) => {
    let d = `M${x0} ${y1}`;
    for (let x = x0, up = true; x < x1; x += step, up = !up) d += ` L${Math.min(x + step, x1)} ${up ? y0 : y1}`;
    return d;
  };
  let mast = `M${MX - MW / 2} ${G}`;
  for (let y = G, left = true; y > JB; y -= 40, left = !left) mast += ` L${left ? MX + MW / 2 : MX - MW / 2} ${Math.max(y - 40, JB)}`;
  return (
    <svg {...svgProps}>
      <g stroke="#454a53" fill="none">
        <line x1={MX - MW / 2} x2={MX - MW / 2} y1={G} y2={JB} strokeWidth="6" />
        <line x1={MX + MW / 2} x2={MX + MW / 2} y1={G} y2={JB} strokeWidth="6" />
        <path d={mast} strokeWidth="3" />
        {/* Jib and counter-jib. */}
        <line x1="600" x2="1960" y1={JT} y2={JT} strokeWidth="5" />
        <line x1="600" x2="1960" y1={JB} y2={JB} strokeWidth="5" />
        <path d={zig(600, 1960, JT, JB, 34)} strokeWidth="2.5" />
        {/* A-frame and ties. */}
        <path d={`M${MX - 16} ${JT} L${MX} 58 L${MX + 16} ${JT}`} strokeWidth="5" />
        <path d={`M${MX} 60 L1720 ${JT} M${MX} 60 L620 ${JT}`} strokeWidth="2" stroke="#3a3e46" />
        {/* Hook: trolley, cables, slings. */}
        <path d={`M1452 ${JB + 6} V262 M1468 ${JB + 6} V262`} strokeWidth="2" stroke="#5a5f68" />
        <path d="M1460 280 L1380 292 M1460 280 L1540 292" strokeWidth="2" stroke="#5a5f68" />
      </g>
      <rect x="1440" y={JB - 2} width="40" height="12" fill="#3a3e46" />
      <rect x="1448" y="262" width="24" height="18" fill="#3a3e46" />
      <rect x="1330" y="292" width="260" height="11" fill="#6b7079" />
      {/* Slewing ring, cab and counterweights. */}
      <rect x={MX - 30} y={JB} width="60" height="24" fill="#353940" />
      <rect x={MX + 28} y={JB + 2} width="46" height="36" fill="#2b2e34" />
      <rect x={MX + 34} y={JB + 8} width="34" height="16" fill="#ffcd85" opacity="0.55" />
      <rect x="612" y={JB} width="96" height="62" fill="#26292f" />
      {/* Aircraft warning lights: the only colour on the crane. */}
      <circle cx={MX} cy="58" r="18" fill="#f5a524" opacity="0.2" />
      <circle cx={MX} cy="58" r="6" fill="#f5a524" />
      <circle cx="1960" cy={JT} r="5" fill="#f5a524" />
    </svg>
  );
}

/** Foreground scaffold, and a site lead pointing up at the lift. */
export function Worker() {
  return (
    <svg {...svgProps}>
      <g stroke="#363a42" strokeWidth="7">
        {[1508, 1592, 1676, 1760].map((x) => (
          <line key={x} x1={x} x2={x} y1="1040" y2={H} />
        ))}
        {[1060, 1170, 1280].map((y) => (
          <line key={y} x1="1490" x2="1780" y1={y} y2={y} />
        ))}
        <line x1="1508" y1="1280" x2="1592" y2="1170" strokeWidth="5" />
        <line x1="1676" y1="1170" x2="1760" y2="1060" strokeWidth="5" />
      </g>
      <rect x="1490" y="1064" width="290" height="14" fill="#2e2619" />
      <g fill="#040507">
        <path d="M1628 1064 L1631 1008 L1649 1008 L1652 1064 L1644 1064 L1640 1024 L1636 1064 Z" />
        <path d="M1622 1012 L1625 972 Q1640 963 1655 972 L1658 1012 Z" />
        <path d="M1651 976 L1683 936 L1690 942 L1659 986 Z" />
        <path d="M1627 976 L1615 1004 L1622 1007 L1632 983 Z" />
        <circle cx="1640" cy="956" r="9.5" />
      </g>
      <path d="M1628 953 Q1640 934 1652 953 Z" fill="#f5a524" />
      <rect x="1624" y="951" width="32" height="4" rx="2" fill="#f5a524" />
    </svg>
  );
}

/** The site hoarding across the foreground, with a hazard band and lamps. */
export function Ground() {
  const HT = 1196;
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="kg-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d11" />
          <stop offset="1" stopColor="#07080b" />
        </linearGradient>
        <pattern id="kg-haz" width="32" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-45)">
          <rect width="16" height="16" fill="#f5a524" />
        </pattern>
      </defs>
      <rect x="0" y={HT} width={W} height={H - HT} fill="url(#kg-fade)" />
      <g stroke="#14171d" strokeWidth="3">
        {Array.from({length: Math.ceil(W / 128)}, (_, i) => (
          <line key={i} x1={i * 128} x2={i * 128} y1={HT + 16} y2={H} />
        ))}
      </g>
      <rect x="0" y={HT} width={W} height="16" fill="#0b0d11" />
      <rect x="0" y={HT} width={W} height="16" fill="url(#kg-haz)" opacity="0.85" />
      {/* Site board. */}
      <rect x="1150" y="1252" width="380" height="104" fill="#12151a" stroke="#2a2e36" strokeWidth="2" />
      <text x="1340" y="1302" textAnchor="middle" fontFamily="Michroma, sans-serif" fontSize="30" letterSpacing="9" fill="#cfcac1">
        KESTREL
      </text>
      <text x="1340" y="1334" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" letterSpacing="3" fill="#8d939c">
        SITE ENTRANCE · HARD HATS ON
      </text>
      {/* Hoarding lamps. */}
      {[300, 760, 1980, 2440].map((x) => (
        <g key={x}>
          <circle cx={x} cy={HT - 8} r="22" fill="#f5a524" opacity="0.14" />
          <circle cx={x} cy={HT - 8} r="6" fill="#ffcd85" />
        </g>
      ))}
    </svg>
  );
}
