import {useEffect, useRef, type ReactNode} from 'react';
import {hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, pinProgress, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {Family, Frame, G, Garden, Lights, MID, Neighbours, PLATE, ROOF_TOP, Skin, Sky, Tree} from '../scene/Layers';

/**
 * Homecoming. Eight layers drawn on one canvas, stacked and pinned; one
 * scroll range moves each at its own rate:
 *
 *   0.00 – 0.18  a cloud of site dust drifts off the lens
 *   0.00 – 0.30  the old tree in the foreground rises into frame
 *   0.06 – 0.42  the timber frame goes up a storey at a time — each stage
 *                holds, then rises: ground floor, first floor, roof
 *   0.08 – 0.50  "Homecoming" resolves above the roof
 *   0.28 – 0.60  render, slates and windows close the house in
 *   0.50 – 0.62  the lights come on, the kitchen first
 *   0.56 – 0.72  the family walks up the garden path, the dog in front
 *   0.72 – 0.84  a hold on the finished, lit house
 *   0.84 – 1.00  everything tilts away upward and the garden hands over to
 *                warm paper, which is where the page continues
 *
 * A small HUD rides on top: programme week, floor area, the plot.
 */

const STAGE_VH = 480;
const LEVELS = [G, MID, PLATE, ROOF_TOP - 30];

type LayerName = 'sky' | 'building' | 'neighbours' | 'tree' | 'family' | 'garden';

type Mote = {x: number; y: number; r: number; s: number; a: number};

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const frameClip = useRef<SVGRectElement>(null);
  const skinClip = useRef<SVGRectElement>(null);
  const lightsRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const veilTextRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const weekRef = useRef<HTMLParagraphElement>(null);
  const areaRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // Dust canvas size.
  useEffect(() => {
    const c = dustRef.current!;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = dustRef.current!;
    const ctx = canvas.getContext('2d')!;
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const motes: Mote[] = Array.from({length: 160}, () => ({x: rand(), y: rand(), r: 0.5 + rand() * 1.8, s: 0.3 + rand(), a: 0.2 + rand() * 0.6}));
    let lastP = -1;
    let lastTime = 0;

    const set = (name: LayerName, y: number, scale = 1, opacity = 1, x = 0) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(${x}vw, ${y}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    return onFrame((time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const root = rootRef.current;
      if (!root) return;
      const {p, rect} = pinProgress(root);
      if (rect.bottom < 0) return;

      // Dust drifts every frame while it's visible.
      const veil = 1 - range(p, 0, 0.18);
      if (veil > 0.001) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#eadcc4';
        for (const m of motes) {
          if (!reducedRef.current) {
            m.x += 0.008 * m.s * dt;
            m.y -= 0.003 * m.s * dt;
            if (m.x > 1) m.x -= 1;
            if (m.y < 0) m.y += 1;
          }
          ctx.globalAlpha = m.a * veil;
          ctx.beginPath();
          ctx.arc(m.x * w, (m.y - p * 0.6) * h, m.r * (1 + p * 4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const exit = range(p, 0.84, 1);
      const settle = easeOutCubic(range(p, 0, 0.5));

      // Veil clears upward.
      veilRef.current!.style.opacity = String(veil);
      veilRef.current!.style.transform = `translate3d(0, ${-range(p, 0, 0.18) * 24}vh, 0) scale(${1 + range(p, 0, 0.18) * 0.25})`;
      canvas.style.opacity = String(veil);
      veilTextRef.current!.style.opacity = String(1 - range(p, 0, 0.06));

      // The frame: each stage holds, then rises quickly to the next.
      const f = range(p, 0.06, 0.42) * (LEVELS.length - 1);
      const n = Math.min(LEVELS.length - 2, Math.floor(f));
      const k = smoothstep(clamp((f - n) * 1.6));
      frameClip.current!.setAttribute('y', String(lerp(LEVELS[n], LEVELS[n + 1], k) - 10));
      const skin = easeOutCubic(range(p, 0.28, 0.6));
      skinClip.current!.setAttribute('y', String(lerp(G, ROOF_TOP - 40, skin)));
      lightsRef.current!.style.opacity = String(easeOutCubic(range(p, 0.5, 0.62)));

      // Far → near, each faster than the one behind it.
      set('sky', lerp(0, -6, p), lerp(1.14, 1, settle));
      set('building', lerp(8, 0, settle) - exit * 12, lerp(0.96, 1, settle));
      set('neighbours', lerp(9, 0, settle) - exit * 26);
      const tree = easeOutCubic(range(p, 0, 0.3));
      set('tree', lerp(26, 0, tree) - exit * 44, 1, clamp(tree * 3));
      const walk = easeOutCubic(range(p, 0.56, 0.72));
      set('family', lerp(10, 0, walk) - exit * 58, lerp(1.12, 1, walk), clamp(walk * 2.5));
      const garden = easeOutCubic(range(p, 0.2, 0.5));
      set('garden', lerp(30, 0, garden) - exit * 78);

      // Title: resolves (letters draw together), then yields to the finished house.
      const tIn = easeOutCubic(range(p, 0.08, 0.24));
      const tOut = range(p, 0.4, 0.5);
      const title = titleRef.current!;
      title.style.opacity = String(tIn * (1 - tOut));
      title.style.letterSpacing = `${lerp(0.3, -0.02, tIn)}em`;
      title.style.transform = `translate3d(0, ${-p * 6}vh, 0)`;
      title.style.filter = tIn < 0.99 ? `blur(${(1 - tIn) * 10}px)` : '';

      // Readouts.
      hudRef.current!.style.opacity = String(range(p, 0.02, 0.1) * (1 - range(p, 0.58, 0.66)));
      const week = Math.round(range(p, 0, 0.62) * hero.weeks);
      weekRef.current!.textContent = `Week ${String(week).padStart(2, '0')} / ${hero.weeks}`;
      areaRef.current!.textContent = `${Math.round(clamp(f / 2) * hero.areaM2)} m²`;
    });
  }, []);

  const layer = (name: LayerName, children: ReactNode, apron = false) => (
    <div
      key={name}
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className="absolute inset-0 will-change-transform"
    >
      {children}
      {/* The garden carries an apron below it that turns from lawn to paper,
          so when it climbs it hands straight over to the page below. */}
      {apron && <div className="absolute inset-x-0 top-full h-[110vh] bg-[linear-gradient(#0d100b,#2b2219_8vh,#7a6550_16vh,#cdbca4_24vh,var(--color-paper)_32vh)]" />}
    </div>
  );

  return (
    <section id="top" ref={rootRef} aria-label="A family home being built, from the frame to the lights coming on" className="relative" style={{height: `${STAGE_VH}svh`}}>
      <div className="sticky top-0 h-screen-s overflow-hidden bg-night">
        {layer('sky', <Sky />)}
        {layer(
          'building',
          <>
            <Frame clipRef={frameClip} />
            <Skin clipRef={skinClip} />
            <div ref={lightsRef} className="absolute inset-0" style={{opacity: 0}}>
              <Lights />
            </div>
          </>,
        )}
        {layer('neighbours', <Neighbours />)}

        {/* Title sits above the roof, in front of the house, behind the tree. */}
        <div ref={titleRef} className="pointer-events-none absolute inset-x-0 top-[22%] text-center md:top-[16%]" style={{opacity: 0}}>
          <h1 className="font-display text-hero font-[450] text-cream italic [text-shadow:0_4px_40px_rgb(0_0_0/0.55)]">{hero.title}</h1>
          <p className="mt-4 text-lead text-cream/85 [text-shadow:0_2px_16px_rgb(0_0_0/0.8)]">{hero.kicker}</p>
        </div>

        {layer('tree', <Tree />)}
        {layer('garden', <Garden />, true)}
        {layer('family', <Family />)}

        {/* Site dust on the lens. */}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 50% at 30% 40%, rgba(214,190,150,0.5), transparent 70%), radial-gradient(50% 60% at 75% 60%, rgba(170,140,100,0.45), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(40,32,24,0.88), rgba(14,15,12,0.96))',
          }}
        >
          <div ref={veilTextRef} className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center">
            <p className="text-body text-cream/80">{hero.kicker}</p>
            <p className="mt-2 font-display text-[clamp(1.75rem,4vw,2.75rem)] text-cream italic">{hero.veil}</p>
            <span aria-hidden="true" className="mt-5 inline-block animate-bounce text-cream/70 motion-reduce:animate-none">
              ↓
            </span>
          </div>
        </div>
        <canvas ref={dustRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        {/* Readouts. */}
        <div ref={hudRef} aria-hidden="true" className="pointer-events-none absolute inset-4 font-mono text-[0.625rem] tracking-[0.12em] text-cream/80 uppercase sm:inset-6 md:text-label" style={{opacity: 0}}>
          <div className="brackets absolute inset-0 text-cream/30" />
          <div className="absolute top-16 left-3 space-y-1 md:top-20 md:left-4">
            <p ref={weekRef} className="tabular-nums">
              Week 00 / {hero.weeks}
            </p>
            <p className="text-cream/50">Programme</p>
          </div>
          <div className="absolute top-16 right-3 space-y-1 text-right md:top-20 md:right-4">
            <p>
              Floor area{' '}
              <span ref={areaRef} className="text-lamp tabular-nums">
                0 m²
              </span>
            </p>
            <p className="text-cream/50">Built so far</p>
          </div>
          <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4">{hero.site}</div>
          <div className="absolute right-3 bottom-3 flex items-center gap-2 max-sm:hidden md:right-4 md:bottom-4">
            Scroll <span className="inline-block animate-bounce motion-reduce:animate-none">↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}
