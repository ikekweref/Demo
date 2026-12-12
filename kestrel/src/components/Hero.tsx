import {useEffect, useRef, type ReactNode} from 'react';
import {hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, pinProgress, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {Crane, FLOOR, FLOORS, Frame, G, Ground, Neighbours, Skin, Sky, TOP, Worker} from '../scene/Layers';

/**
 * The build. Seven layers drawn on one canvas, stacked and pinned; one
 * scroll range moves each at its own rate:
 *
 *   0.00 – 0.18  a cloud of site dust drifts off the lens
 *   0.00 – 0.30  the tower crane rises into frame
 *   0.06 – 0.55  the steel frame climbs, one floor at a time — each floor
 *                holds, then pours (the core runs a floor ahead)
 *   0.10 – 0.50  GROUND UP resolves in front of the frame
 *   0.30 – 0.72  the glass skin closes up the frame; the lights come on
 *   0.36 – 0.62  the scaffold and the site lead rise into the foreground
 *   0.72 – 1.00  everything tilts away upward and the hoarding swallows the
 *                frame to ink, which is where the page continues
 *
 * A thin site HUD rides on top: programme day, height above ground, plot.
 */

const STAGE_VH = 440;

type LayerName = 'sky' | 'building' | 'neighbours' | 'crane' | 'worker' | 'ground';

type Mote = {x: number; y: number; r: number; s: number; a: number};

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const frameClip = useRef<SVGRectElement>(null);
  const coreClip = useRef<SVGRectElement>(null);
  const skinClip = useRef<SVGRectElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const dayRef = useRef<HTMLParagraphElement>(null);
  const heightRef = useRef<HTMLSpanElement>(null);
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

    const set = (name: LayerName, y: number, scale = 1, opacity = 1) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale})`;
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

      const exit = range(p, 0.72, 1);
      const settle = easeOutCubic(range(p, 0, 0.5));

      // Veil clears upward.
      veilRef.current!.style.opacity = String(veil);
      veilRef.current!.style.transform = `translate3d(0, ${-range(p, 0, 0.18) * 24}vh, 0) scale(${1 + range(p, 0, 0.18) * 0.25})`;
      canvas.style.opacity = String(veil);

      // The frame: each floor holds, then pours quickly to the next.
      const f = range(p, 0.06, 0.55) * FLOORS;
      const n = Math.floor(f);
      const floors = Math.min(FLOORS, n + smoothstep(clamp((f - n) * 1.6)));
      const top = G - floors * FLOOR;
      frameClip.current!.setAttribute('y', String(top - 10));
      coreClip.current!.setAttribute('y', String(Math.max(TOP - 74, top - FLOOR)));
      const skin = easeOutCubic(range(p, 0.3, 0.72));
      skinClip.current!.setAttribute('y', String(lerp(G, TOP - 80, skin)));

      // Far → near, each faster than the one behind it.
      set('sky', lerp(0, -6, p), lerp(1.14, 1, settle));
      set('building', lerp(8, 0, settle) - exit * 12, lerp(0.96, 1, settle));
      set('neighbours', lerp(9, 0, settle) - exit * 26);
      const crane = easeOutCubic(range(p, 0, 0.3));
      set('crane', lerp(26, 0, crane) - exit * 44, 1, clamp(crane * 3));
      const up = easeOutCubic(range(p, 0.36, 0.62));
      set('worker', lerp(28, 0, up) - exit * 58, 1, clamp(up * 2));
      const ground = easeOutCubic(range(p, 0.2, 0.5));
      set('ground', lerp(30, 0, ground) - exit * 78);

      // Title: resolves (tracking closes in), then yields to the finished tower.
      const tIn = easeOutCubic(range(p, 0.08, 0.24));
      const tOut = range(p, 0.42, 0.52);
      const title = titleRef.current!;
      title.style.opacity = String(tIn * (1 - tOut));
      title.style.letterSpacing = `${lerp(0.6, 0.24, tIn)}em`;
      title.style.transform = `translate3d(0, ${-p * 6}vh, 0)`;
      title.style.filter = tIn < 0.99 ? `blur(${(1 - tIn) * 10}px)` : '';

      // Site readouts.
      hudRef.current!.style.opacity = String(range(p, 0.02, 0.1) * (1 - range(p, 0.64, 0.74)));
      const day = Math.round(range(p, 0, 0.72) * hero.days);
      dayRef.current!.textContent = `Day ${String(day).padStart(3, '0')} / ${hero.days}`;
      heightRef.current!.textContent = `${((floors / FLOORS) * hero.heightM).toFixed(1)} m`;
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
      {/* The hoarding carries an ink apron below it, so when it climbs it
          fills the screen and hands straight over to the page below. */}
      {apron && <div className="absolute inset-x-0 top-full h-[110vh] bg-ink" />}
    </div>
  );

  return (
    <section id="top" ref={rootRef} aria-label="A tower going up, floor by floor" className="relative" style={{height: `${STAGE_VH}svh`}}>
      <div className="sticky top-0 h-screen-s overflow-hidden bg-ink">
        {layer('sky', <Sky />)}
        {layer(
          'building',
          <>
            <Frame clipRef={frameClip} coreRef={coreClip} />
            <Skin clipRef={skinClip} />
          </>,
        )}
        {layer('neighbours', <Neighbours />)}

        {/* Title sits in front of the frame, behind the crane and the hoarding. */}
        <div ref={titleRef} className="pointer-events-none absolute inset-x-0 top-[26%] text-center md:top-[30%]" style={{opacity: 0}}>
          <h1 className="font-display text-hero text-white [text-shadow:0_4px_40px_rgb(0_0_0/0.65)]" style={{marginRight: '-0.24em'}}>
            {hero.title}
          </h1>
          <p className="mt-4 font-mono text-label text-concrete/85 uppercase [text-shadow:0_2px_16px_rgb(0_0_0/0.8)]">{hero.kicker}</p>
        </div>

        {layer('crane', <Crane />)}
        {layer('worker', <Worker />)}
        {layer('ground', <Ground />, true)}

        {/* Site dust on the lens. */}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 50% at 30% 40%, rgba(214,190,150,0.5), transparent 70%), radial-gradient(50% 60% at 75% 60%, rgba(170,140,100,0.45), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(36,30,22,0.88), rgba(7,8,11,0.96))',
          }}
        >
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
            <p className="font-mono text-label text-concrete/80 uppercase">{hero.kicker}</p>
            <p className="mt-3 font-display text-[0.8125rem] tracking-[0.32em] text-white/90 uppercase sm:tracking-[0.5em]" style={{marginRight: '-0.4em'}}>
              Scroll to clear the site
            </p>
            <span aria-hidden="true" className="mt-6 inline-block animate-bounce text-concrete/70 motion-reduce:animate-none">
              ↓
            </span>
          </div>
        </div>
        <canvas ref={dustRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        {/* Site HUD. */}
        <div ref={hudRef} aria-hidden="true" className="pointer-events-none absolute inset-4 font-mono text-[0.625rem] tracking-[0.14em] text-concrete/80 uppercase sm:inset-6 md:text-label" style={{opacity: 0}}>
          <div className="brackets absolute inset-0 text-concrete/40" />
          <div className="absolute top-28 left-3 space-y-1 md:top-20 md:left-4">
            <p ref={dayRef} className="tabular-nums">
              Day 000 / {hero.days}
            </p>
            <p className="text-concrete/50">Programme</p>
          </div>
          <div className="absolute top-28 right-3 space-y-1 text-right md:top-20 md:right-4">
            <p>
              Height{' '}
              <span ref={heightRef} className="text-amber tabular-nums">
                0.0 m
              </span>
            </p>
            <p className="text-concrete/50">Above ground</p>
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
