import {useId, type ReactNode} from 'react';

/**
 * Dusk illustrations for the project reel, one per kind of home build, drawn
 * on an 840×1120 (3:4) canvas in the hero's palette so the reel reads as the
 * same evening. The warm windows are the subject in every one.
 */

export type ArtKind = 'extension' | 'loft' | 'newbuild' | 'gardenroom';

const W = 840;
const H = 1120;
const GL = 840;
const GLASS = '#1b2130';
const TRIM = '#d9d1c3';

function Backdrop({id, children}: {id: string; children: ReactNode}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d16" />
          <stop offset="0.45" stopColor="#1d1d2c" />
          <stop offset={String(GL / H - 0.04)} stopColor="#7a4a32" />
          <stop offset={String(GL / H)} stopColor="#151a12" />
          <stop offset="1" stopColor="#0d100b" />
        </linearGradient>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd796" />
          <stop offset="1" stopColor="#f0a35a" />
        </linearGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {children}
    </>
  );
}

/** A lit window with a soft glow behind it. */
function Lit({id, x, y, w, h, bar = true}: {id: string; x: number; y: number; w: number; h: number; bar?: boolean}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#ffb460" opacity="0.55" filter={`url(#${id}-blur)`} />
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} fill={TRIM} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-warm)`} />
      {bar && <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke={TRIM} strokeWidth="4" />}
    </g>
  );
}

function Dark({x, y, w, h}: {x: number; y: number; w: number; h: number}) {
  return (
    <g>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} fill={TRIM} opacity="0.7" />
      <rect x={x} y={y} width={w} height={h} fill={GLASS} />
    </g>
  );
}

/** A rear kitchen extension, the family at the table inside. */
function Extension({id}: {id: string}) {
  return (
    <Backdrop id={id}>
      <rect x="120" y="420" width="420" height={GL - 420} fill="#7b6d59" />
      <path d="M90 420 L330 250 L570 420 Z" fill="#26272c" />
      <Dark x={180} y={480} w={110} h={100} />
      <Lit id={id} x={370} y={480} w={110} h={100} />
      {/* The glass box. */}
      <rect x="300" y="610" width="460" height={GL - 610} fill="#3a2e24" />
      <rect x="292" y="598" width="476" height="14" fill="#232327" />
      <Lit id={id} x={322} y={630} w={416} h={GL - 630} bar={false} />
      <g fill="#2a2a2e">
        {[460, 600].map((x) => (
          <rect key={x} x={x} y="630" width="5" height={GL - 630} />
        ))}
      </g>
      {/* Pendant, table, and the family around it. */}
      <line x1="530" x2="530" y1="630" y2="680" stroke="#3a2e24" strokeWidth="2" />
      <path d="M512 694 L530 676 L548 694 Z" fill="#3a2e24" />
      <g fill="#2b1f16">
        <rect x="420" y="770" width="230" height="10" />
        <rect x="430" y="780" width="8" height="60" />
        <rect x="632" y="780" width="8" height="60" />
        <circle cx="440" cy="726" r="16" />
        <path d="M418 770 Q440 736 462 770 Z" />
        <circle cx="630" cy="722" r="17" />
        <path d="M606 770 Q630 732 654 770 Z" />
        <circle cx="535" cy="744" r="12" />
        <path d="M518 770 Q535 748 552 770 Z" />
      </g>
      <path d={`M322 ${GL} L738 ${GL} L820 ${H} L250 ${H} Z`} fill="#ffc47a" opacity="0.12" />
    </Backdrop>
  );
}

/** A loft conversion: a lit dormer in the roof of a terraced house. */
function Loft({id}: {id: string}) {
  return (
    <Backdrop id={id}>
      <rect x="0" y="520" width={W} height={GL - 520} fill="#5e4636" />
      <g stroke="#4f3a2c" strokeWidth="2">
        {Array.from({length: 22}, (_, i) => (
          <line key={i} x1="0" x2={W} y1={530 + i * 14} y2={530 + i * 14} />
        ))}
      </g>
      <path d="M-20 520 L200 300 L640 300 L860 520 Z" fill="#26272c" />
      {/* The new dormer. */}
      <rect x="290" y="250" width="260" height="190" fill="#3a3b41" />
      <rect x="276" y="236" width="288" height="18" fill="#1d1e22" />
      <Lit id={id} x={322} y={290} w={196} h={120} />
      <Dark x={120} y={600} w={150} h={140} />
      <Lit id={id} x={570} y={600} w={150} h={140} />
      <rect x="360" y="660" width="90" height={GL - 660} fill="#a8481f" />
      <rect x="350" y="652" width="110" height="10" fill={TRIM} />
      <rect x="600" y="236" width="40" height="68" fill="#5b3627" />
    </Backdrop>
  );
}

/** A new detached family home with a path to the door. */
function NewBuild({id}: {id: string}) {
  return (
    <Backdrop id={id}>
      <rect x="150" y="470" width="540" height={GL - 470} fill="#8a7a63" />
      <path d="M110 470 L420 270 L730 470 Z" fill="#26272c" />
      <rect x="560" y="300" width="44" height="90" fill="#5b3627" />
      <Lit id={id} x={210} y={520} w={130} h={110} />
      <Dark x={500} y={520} w={130} h={110} />
      <Lit id={id} x={210} y={690} w={130} h={110} />
      <Lit id={id} x={500} y={690} w={130} h={110} />
      <rect x="384" y="690" width="72" height={GL - 690} fill="#a8481f" />
      <path d="M360 680 L420 640 L480 680 Z" fill="#26272c" />
      <path d={`M384 ${GL} L456 ${GL} L540 ${H} L300 ${H} Z`} fill="#2b2620" />
      <g fill="#0a0e09">
        <rect x="-20" y={GL - 10} width="390" height="44" rx="20" />
        <rect x="470" y={GL - 10} width="390" height="44" rx="20" />
      </g>
      <g fill="#10140f">
        <rect x="58" y="600" width="12" height={GL - 600} />
        <circle cx="64" cy="560" r="64" />
        <circle cx="100" cy="610" r="44" />
      </g>
    </Backdrop>
  );
}

/** A garden office, lit, at the end of the lawn. */
function GardenRoom({id}: {id: string}) {
  return (
    <Backdrop id={id}>
      <path d={`M0 ${GL - 120} C 200 ${GL - 150} 600 ${GL - 150} ${W} ${GL - 120} V${GL} H0 Z`} fill="#121611" />
      <rect x="230" y="560" width="380" height="200" fill="#3a2e24" />
      <g stroke="#2e241c" strokeWidth="2">
        {Array.from({length: 24}, (_, i) => (
          <line key={i} x1={234 + i * 16} x2={234 + i * 16} y1="560" y2="760" />
        ))}
      </g>
      <rect x="216" y="540" width="408" height="22" fill="#232327" />
      <Lit id={id} x={262} y={600} w={276} h={160} bar={false} />
      <g fill="#2a2a2e">
        <rect x="398" y="600" width="5" height="160" />
      </g>
      {/* Someone at a desk. */}
      <g fill="#2b1f16">
        <rect x="300" y="704" width="140" height="8" />
        <circle cx="352" cy="664" r="14" />
        <path d="M332 704 Q352 674 372 704 Z" />
      </g>
      <rect x="560" y="640" width="30" height="40" fill="#ffd796" opacity="0.9" />
      <path d={`M262 760 L538 760 L620 ${GL + 40} L190 ${GL + 40} Z`} fill="#ffc47a" opacity="0.1" />
      {/* Stepping stones across the lawn. */}
      <g fill="#2b2620">
        {[
          [420, 900, 50],
          [430, 980, 58],
          [415, 1070, 66],
        ].map(([cx, cy, r]) => (
          <ellipse key={cy} cx={cx} cy={cy} rx={r} ry={r * 0.32} />
        ))}
      </g>
      <g fill="#090b09">
        <path d="M700 1120 C 706 960 700 820 690 700 L716 700 C 726 820 732 960 740 1120 Z" />
        <circle cx="700" cy="560" r="130" />
        <circle cx="790" cy="640" r="100" />
        <circle cx="630" cy="640" r="80" />
      </g>
    </Backdrop>
  );
}

export function ProjectArt({kind}: {kind: ArtKind}) {
  const id = `pa${useId().replace(/:/g, '')}`;
  const Art = {extension: Extension, loft: Loft, newbuild: NewBuild, gardenroom: GardenRoom}[kind];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <Art id={id} />
    </svg>
  );
}
