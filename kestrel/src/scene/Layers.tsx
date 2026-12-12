import type {Ref} from 'react';

/**
 * The hero scene: a family home at dusk, drawn as SVG and cut into layers
 * that all share one 2688×1520 canvas and one crop (`xMidYMid slice`), so
 * they stay registered at every viewport. The house sits centred, so a
 * portrait phone still frames it whole.
 */

export const W = 2688;
export const H = 1520;
/** Ground line, first-floor line, wall plate, top of the roof. */
export const G = 1250;
export const MID = 1100;
export const PLATE = 950;
export const RIDGE = 740;
export const ROOF_TOP = 690;

const X0 = 1024;
const X1 = 1664;
const EAVE0 = 994;
const EAVE1 = 1694;
const R0 = 1164;
const R1 = 1524;
const EX1 = 1904;
const EX_TOP = 1100;

type Box = {x0: number; x1: number; y0: number; y1: number};
const DOOR: Box = {x0: 1314, x1: 1374, y0: 1110, y1: G};
const GF: Box[] = [
  {x0: 1074, x1: 1234, y0: 1130, y1: 1215},
  {x0: 1454, x1: 1614, y0: 1130, y1: 1215},
];
const FF: Box[] = [
  {x0: 1084, x1: 1194, y0: 985, y1: 1070},
  {x0: 1289, x1: 1399, y0: 985, y1: 1070},
  {x0: 1494, x1: 1604, y0: 985, y1: 1070},
];
const GLASS: Box = {x0: 1684, x1: 1888, y0: 1114, y1: G};
const OPENINGS = [DOOR, ...GF, ...FF];

/** The roof's top edge above any x: hips at each end, a level ridge between. */
const roofY = (x: number) => (x < R0 ? PLATE - ((x - EAVE0) / (R0 - EAVE0)) * (PLATE - RIDGE) : x > R1 ? RIDGE + ((x - R1) / (EAVE1 - R1)) * (PLATE - RIDGE) : RIDGE);
const ROOF = `M${EAVE0} ${PLATE} L${R0} ${RIDGE} L${R1} ${RIDGE} L${EAVE1} ${PLATE} Z`;

const svgProps = {
  viewBox: `0 0 ${W} ${H}`,
  preserveAspectRatio: 'xMidYMid slice',
  className: 'absolute inset-0 size-full',
  'aria-hidden': true,
} as const;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function Sky() {
  const r = rng(7);
  const stars = Array.from({length: 60}, () => ({x: r() * W, y: r() * 640, o: 0.15 + r() * 0.5, s: r() < 0.12 ? 2.2 : 1.2}));
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="ks-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d16" />
          <stop offset="0.45" stopColor="#1a1b2a" />
          <stop offset="0.7" stopColor="#3b2c2c" />
          <stop offset="0.8" stopColor="#7a4a32" />
          <stop offset="0.83" stopColor="#1a1612" />
          <stop offset="1" stopColor="#0e0f0c" />
        </linearGradient>
        <radialGradient id="ks-glow" cx="0.5" cy="0.82" r="0.55" gradientTransform="translate(0.5 0.82) scale(1 0.45) translate(-0.5 -0.82)">
          <stop offset="0" stopColor="#ffb36b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ks-sky)" />
      <rect width={W} height={H} fill="url(#ks-glow)" />
      <g fill="#fff">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={s.o} />
        ))}
      </g>
      {/* A low line of distant rooftops and trees. */}
      <path
        d={`M0 ${G} L0 1150 L120 1120 L240 1150 L300 1135 C 360 1080 420 1080 470 1130 L620 1150 L700 1120 L820 1150 L900 1150 L1000 1110 L1100 1150 L1600 1150 L1700 1115 L1800 1150 L1950 1140 C 2010 1070 2090 1070 2140 1130 L2260 1150 L2380 1118 L2500 1150 L2688 1140 L2688 ${G} Z`}
        fill="#171515"
      />
    </svg>
  );
}

/** The timber frame: stud walls a storey at a time, then the roof trusses. */
export function Frame({clipRef}: {clipRef: Ref<SVGRectElement>}) {
  const studs: {x: number; y0: number; y1: number}[] = [];
  const wall = (from: number, to: number, y0: number, y1: number) => {
    for (let x = from; x <= to; x += 32) {
      const hit = OPENINGS.find((o) => x > o.x0 - 4 && x < o.x1 + 4 && o.y0 < y1 && o.y1 > y0);
      if (!hit) studs.push({x, y0, y1});
      else {
        if (hit.y0 > y0) studs.push({x, y0, y1: hit.y0});
        if (hit.y1 < y1) studs.push({x, y0: hit.y1, y1});
      }
    }
  };
  wall(X0, X1, MID, G);
  wall(X0, X1, PLATE, MID);
  const trusses: number[] = [];
  for (let x = EAVE0 + 30; x < EAVE1 - 20; x += 40) trusses.push(x);
  return (
    <svg {...svgProps}>
      <defs>
        <clipPath id="kf-clip">
          <rect ref={clipRef} x="0" y={G} width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath="url(#kf-clip)">
        <g stroke="#a88c63" strokeWidth="6">
          {studs.map((s, i) => (
            <line key={i} x1={s.x} x2={s.x} y1={s.y0} y2={s.y1} />
          ))}
          {/* The kitchen extension: posts either side of the glass. */}
          {[X1 + 16, 1780, EX1 - 6].map((x) => (
            <line key={x} x1={x} x2={x} y1={EX_TOP} y2={G} />
          ))}
        </g>
        <g fill="#7f6a4c">
          <rect x={X0 - 6} y={G - 10} width={X1 - X0 + 12} height="10" />
          <rect x={X0 - 10} y={MID - 8} width={X1 - X0 + 20} height="16" />
          <rect x={X0 - 10} y={PLATE - 8} width={X1 - X0 + 20} height="14" />
          <rect x={X1} y={EX_TOP - 10} width={EX1 - X1 + 8} height="14" />
          {OPENINGS.map((o, i) => (
            <rect key={i} x={o.x0 - 8} y={o.y0 - 10} width={o.x1 - o.x0 + 16} height="10" />
          ))}
        </g>
        {/* Roof trusses: verticals and a zigzag web under the rafters. */}
        <g stroke="#a88c63" fill="none">
          <path d={ROOF} strokeWidth="7" />
          {trusses.map((x) => (
            <line key={x} x1={x} x2={x} y1={PLATE} y2={roofY(x)} strokeWidth="4" />
          ))}
          <path d={trusses.map((x, i) => `${i ? 'L' : 'M'}${x} ${i % 2 ? roofY(x) : PLATE}`).join(' ')} strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}

/** Render, roof slates, window frames: the house closing in. */
export function Skin({clipRef}: {clipRef: Ref<SVGRectElement>}) {
  const pane = (o: Box, k: string) => (
    <g key={k}>
      <rect x={o.x0 - 7} y={o.y0 - 7} width={o.x1 - o.x0 + 14} height={o.y1 - o.y0 + 14} fill="#d9d1c3" />
      <rect x={o.x0} y={o.y0} width={o.x1 - o.x0} height={o.y1 - o.y0} fill="#1b2130" />
      <line x1={(o.x0 + o.x1) / 2} x2={(o.x0 + o.x1) / 2} y1={o.y0} y2={o.y1} stroke="#d9d1c3" strokeWidth="5" />
    </g>
  );
  return (
    <svg {...svgProps}>
      <defs>
        <clipPath id="kk-clip">
          <rect ref={clipRef} x="0" y={G} width={W} height={H} />
        </clipPath>
        <linearGradient id="kk-render" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a8a72" />
          <stop offset="1" stopColor="#7b6d59" />
        </linearGradient>
      </defs>
      <g clipPath="url(#kk-clip)">
        {/* Walls and plinth. */}
        <rect x={X0} y={PLATE} width={X1 - X0} height={G - PLATE} fill="url(#kk-render)" />
        <rect x={X0} y={G - 28} width={X1 - X0} height="28" fill="#5b3627" />
        {/* Kitchen extension in dark timber cladding. */}
        <rect x={X1} y={EX_TOP} width={EX1 - X1} height={G - EX_TOP} fill="#3a2e24" />
        <g stroke="#2e241c" strokeWidth="2">
          {Array.from({length: 8}, (_, i) => (
            <line key={i} x1={X1 + 6 + i * 3} x2={X1 + 6 + i * 3} y1={EX_TOP} y2={G} />
          ))}
        </g>
        <rect x={GLASS.x0} y={GLASS.y0} width={GLASS.x1 - GLASS.x0} height={GLASS.y1 - GLASS.y0} fill="#1b2130" />
        <g fill="#2a2a2e">
          {[1752, 1820].map((x) => (
            <rect key={x} x={x} y={GLASS.y0} width="5" height={GLASS.y1 - GLASS.y0} />
          ))}
        </g>
        <rect x={X1 - 4} y={EX_TOP - 14} width={EX1 - X1 + 12} height="14" fill="#232327" />
        {/* Roof, slates, chimney. */}
        <path d={ROOF} fill="#26272c" />
        <g stroke="#303137" strokeWidth="2">
          {Array.from({length: 14}, (_, i) => {
            const y = RIDGE + 8 + i * 15;
            const t = (y - RIDGE) / (PLATE - RIDGE);
            return <line key={i} x1={R0 - t * (R0 - EAVE0)} x2={R1 + t * (EAVE1 - R1)} y1={y} y2={y} />;
          })}
        </g>
        <rect x={EAVE0 - 4} y={PLATE - 4} width={EAVE1 - EAVE0 + 8} height="10" fill="#1d1e22" />
        <rect x="1452" y={ROOF_TOP} width="48" height={RIDGE - ROOF_TOP + 4} fill="#5b3627" />
        <rect x="1446" y={ROOF_TOP - 8} width="60" height="10" fill="#4a2b1f" />
        <rect x="1460" y={ROOF_TOP - 22} width="12" height="14" fill="#6b3f2c" />
        <rect x="1480" y={ROOF_TOP - 18} width="12" height="10" fill="#6b3f2c" />
        {/* Windows, front door and porch. */}
        {[...GF, ...FF].map((o, i) => pane(o, `w${i}`))}
        <rect x={DOOR.x0 - 7} y={DOOR.y0 - 7} width={DOOR.x1 - DOOR.x0 + 14} height={DOOR.y1 - DOOR.y0 + 7} fill="#d9d1c3" />
        <rect x={DOOR.x0} y={DOOR.y0} width={DOOR.x1 - DOOR.x0} height={DOOR.y1 - DOOR.y0} fill="#a8481f" />
        <rect x={DOOR.x0 + 18} y={DOOR.y0 + 16} width="24" height="38" fill="#1b2130" />
        <path d={`M${DOOR.x0 - 30} ${DOOR.y0 - 12} L${(DOOR.x0 + DOOR.x1) / 2} ${DOOR.y0 - 52} L${DOOR.x1 + 30} ${DOOR.y0 - 12} Z`} fill="#26272c" />
      </g>
    </svg>
  );
}

/** The lights coming on: drawn over the windows, faded in as one layer. */
export function Lights() {
  const lit = [GF[0], GF[1], FF[0], FF[2]];
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="kl-warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd796" />
          <stop offset="1" stopColor="#f0a35a" />
        </linearGradient>
        <filter id="kl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <linearGradient id="kl-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc47a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffc47a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g filter="url(#kl-blur)" opacity="0.7">
        {[...lit, GLASS].map((o, i) => (
          <rect key={i} x={o.x0} y={o.y0} width={o.x1 - o.x0} height={o.y1 - o.y0} fill="#ffb460" />
        ))}
      </g>
      {/* Light spilling out of the kitchen onto the garden. */}
      <path d={`M${GLASS.x0} ${G} L${GLASS.x1} ${G} L${GLASS.x1 + 120} ${H} L${GLASS.x0 - 80} ${H} Z`} fill="url(#kl-spill)" />
      {lit.map((o, i) => (
        <g key={i}>
          <rect x={o.x0} y={o.y0} width={o.x1 - o.x0} height={o.y1 - o.y0} fill="url(#kl-warm)" />
          <line x1={(o.x0 + o.x1) / 2} x2={(o.x0 + o.x1) / 2} y1={o.y0} y2={o.y1} stroke="#d9d1c3" strokeWidth="5" />
        </g>
      ))}
      <rect x={GLASS.x0} y={GLASS.y0} width={GLASS.x1 - GLASS.x0} height={GLASS.y1 - GLASS.y0} fill="url(#kl-warm)" />
      <g fill="#2a2a2e">
        {[1752, 1820].map((x) => (
          <rect key={x} x={x} y={GLASS.y0} width="5" height={GLASS.y1 - GLASS.y0} />
        ))}
      </g>
      {/* A pendant over the kitchen table. */}
      <line x1="1786" x2="1786" y1={GLASS.y0} y2={GLASS.y0 + 40} stroke="#3a2e24" strokeWidth="2" />
      <path d={`M1772 ${GLASS.y0 + 52} L1786 ${GLASS.y0 + 38} L1800 ${GLASS.y0 + 52} Z`} fill="#3a2e24" />
      <rect x={DOOR.x0 + 18} y={DOOR.y0 + 16} width="24" height="38" fill="url(#kl-warm)" />
    </svg>
  );
}

export function Neighbours() {
  const r = rng(53);
  const houses = [
    {x0: 300, x1: 820, wall: 1010, apex: 800, fill: '#141418'},
    {x0: 2000, x1: 2470, wall: 1040, apex: 860, fill: '#131317'},
  ];
  return (
    <svg {...svgProps}>
      {houses.map((h, i) => (
        <g key={i}>
          <rect x={h.x0} y={h.wall} width={h.x1 - h.x0} height={G - h.wall + 4} fill={h.fill} />
          <path d={`M${h.x0 - 30} ${h.wall} L${(h.x0 + h.x1) / 2} ${h.apex} L${h.x1 + 30} ${h.wall} Z`} fill="#0f0f12" />
          {Array.from({length: 2}, (_, row) =>
            Array.from({length: 4}, (_, col) =>
              r() < 0.4 ? (
                <rect key={`${row}-${col}`} x={h.x0 + 50 + col * ((h.x1 - h.x0 - 100) / 4)} y={h.wall + 40 + row * 110} width="54" height="50" fill="#ffcd85" opacity={0.25 + r() * 0.35} />
              ) : null,
            ),
          )}
        </g>
      ))}
      {/* Garden trees between the houses. */}
      <g fill="#10140f">
        <rect x="934" y="1060" width="14" height="190" />
        <circle cx="941" cy="1010" r="62" />
        <circle cx="905" cy="1050" r="44" />
        <circle cx="975" cy="1046" r="46" />
        <rect x="1948" y="1100" width="12" height="150" />
        <circle cx="1954" cy="1070" r="44" />
      </g>
    </svg>
  );
}

/** A big old tree in the foreground, framing the scene on the left. */
export function Tree() {
  return (
    <svg {...svgProps}>
      <g fill="#090b09">
        <path d="M600 1520 C 610 1300 590 1120 560 980 L 600 975 C 630 1080 650 1150 660 1240 C 700 1120 760 1060 830 1020 L 840 1040 C 760 1100 700 1200 690 1520 Z" />
        {[
          [560, 820, 190],
          [720, 780, 170],
          [420, 900, 150],
          [840, 900, 130],
          [640, 640, 150],
          [470, 700, 120],
          [900, 760, 100],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </svg>
  );
}

/** A figure seen from behind, walking up the path. */
function Person({x, feet, h, hat = false}: {x: number; feet: number; h: number; hat?: boolean}) {
  const r = h * 0.075;
  const sh = feet - h * 0.8;
  const hip = feet - h * 0.46;
  const w = h * 0.25;
  return (
    <g>
      <circle cx={x} cy={feet - h + r} r={r} />
      {hat && <path d={`M${x - r * 1.1} ${feet - h + r * 0.9} Q${x} ${feet - h - r * 0.6} ${x + r * 1.1} ${feet - h + r * 0.9} Z`} />}
      <path d={`M${x - w / 2} ${hip} L${x - w / 2 - 2} ${sh + 10} Q${x} ${sh - 8} ${x + w / 2 + 2} ${sh + 10} L${x + w / 2} ${hip} Z`} />
      <rect x={x - w / 2 + 2} y={hip - 2} width={w * 0.36} height={feet - hip + 2} rx="3" />
      <rect x={x + w / 2 - 2 - w * 0.36} y={hip - 2} width={w * 0.36} height={feet - hip + 2} rx="3" />
    </g>
  );
}

/** The family, home: two adults, two children holding hands, and the dog. */
export function Family() {
  const F = 1392;
  return (
    <svg {...svgProps}>
      <g fill="#07080a">
        <Person x={1268} feet={F} h={190} />
        <Person x={1322} feet={F - 2} h={118} />
        <Person x={1392} feet={F} h={180} />
        <Person x={1446} feet={F - 2} h={92} hat />
        {/* Hands held. */}
        <g stroke="#07080a" strokeWidth="7" strokeLinecap="round">
          <path d={`M${1268 + 26} ${F - 98} Q1300 ${F - 70} ${1322 - 16} ${F - 62}`} fill="none" />
          <path d={`M${1392 + 24} ${F - 92} Q1430 ${F - 64} ${1446 - 12} ${F - 50}`} fill="none" />
        </g>
        {/* The dog, ahead of everyone. */}
        <ellipse cx="1520" cy={F - 34} rx="34" ry="16" />
        <circle cx="1556" cy={F - 50} r="13" />
        <path d={`M1560 ${F - 62} L1568 ${F - 74} L1572 ${F - 58} Z`} />
        <path d={`M1488 ${F - 40} Q1472 ${F - 62} 1478 ${F - 70}`} stroke="#07080a" strokeWidth="5" fill="none" />
        {[1498, 1512, 1530, 1544].map((x) => (
          <rect key={x} x={x} y={F - 26} width="6" height="26" rx="2" />
        ))}
      </g>
    </svg>
  );
}

/** Front garden: lawn, a paved path to the door, low hedges and lamps. */
export function Garden() {
  const HY = 1262;
  return (
    <svg {...svgProps}>
      <defs>
        <linearGradient id="kg-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a12" />
          <stop offset="1" stopColor="#0d100b" />
        </linearGradient>
      </defs>
      <rect x="0" y={HY} width={W} height={H - HY} fill="url(#kg-lawn)" />
      <path d={`M${DOOR.x0 - 6} ${HY} L${DOOR.x1 + 6} ${HY} L1540 ${H} L1150 ${H} Z`} fill="#2b2620" />
      <g stroke="#221e19" strokeWidth="3">
        {Array.from({length: 9}, (_, i) => {
          const y = HY + 12 + i * i * 3.6;
          const t = (y - HY) / (H - HY);
          return <line key={i} x1={DOOR.x0 - 6 - t * (DOOR.x0 - 6 - 1150)} x2={DOOR.x1 + 6 + t * (1540 - DOOR.x1 - 6)} y1={y} y2={y} />;
        })}
      </g>
      {/* Low hedges either side of the path. */}
      <g fill="#0a0e09">
        <rect x="-20" y={HY - 14} width={DOOR.x0 - 40} height="44" rx="20" />
        <rect x={DOOR.x1 + 46} y={HY - 14} width={W - DOOR.x1 - 26} height="44" rx="20" />
      </g>
      {/* Path lamps — the only colour in the garden. */}
      {[
        [1236, 1330],
        [1454, 1330],
        [1196, 1450],
        [1500, 1450],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="24" fill="#ffb460" opacity="0.18" />
          <rect x={x - 3} y={y} width="6" height="30" fill="#0a0e09" />
          <circle cx={x} cy={y} r="6" fill="#ffd796" />
        </g>
      ))}
    </svg>
  );
}
