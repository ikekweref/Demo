import {useEffect, useRef} from 'react';
import {intro, projects} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {ProjectArt} from '../scene/ProjectArt';

/**
 * Recent work, as a reel of stills. The section pins and the reel slides
 * sideways with the scroll; the frame nearest the focus line is in focus,
 * the rest dim back, and each picture drifts against its frame.
 */

const SECTION_VH = 340;

export function Projects() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const artRefs = useRef<HTMLDivElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      // offsetLeft is the untransformed layout position, so this is stable
      // while the track itself is being translated.
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.94);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      cardRefs.current.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - vw * 0.62) / vw; // focus line right of centre
        const a = clamp(Math.abs(off) * 1.6);
        card.style.opacity = String(1 - a * 0.55);
        card.style.transform = `scale(${1 - a * 0.07})`;
        artRefs.current[i].style.transform = `translate3d(${off * -60}px, 0, 0) scale(1.15)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      barRef.current!.style.transform = `scaleX(${k})`;
      countRef.current!.textContent = `0${nearest + 1}`;
    });
  }, []);

  return (
    <section ref={rootRef} id="projects" aria-labelledby="projects-title" className="relative bg-paper" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:justify-start md:pt-0">
        <div className="relative z-10 shrink-0 px-4 sm:px-6 md:flex md:w-[32vw] md:flex-col md:justify-center md:self-stretch md:bg-paper md:pr-10 md:pl-[6vw] md:shadow-[28px_0_36px_6px_#efe9df]">
          <p className="text-[0.9375rem] font-semibold text-brick">{intro.eyebrow}</p>
          <h2 id="projects-title" className="mt-3 font-display text-display text-soil">
            {intro.heading}
          </h2>
          <p className="mt-5 max-w-[26rem] text-body text-muted max-md:hidden">{intro.body}</p>
          <div className="mt-8 flex items-center gap-4 font-mono text-label text-muted max-md:hidden" aria-hidden="true">
            <span>
              <span ref={countRef} className="text-soil">
                01
              </span>{' '}
              / 0{projects.length}
            </span>
            <span className="relative h-px w-32 bg-soil/15">
              <span ref={barRef} className="absolute inset-0 origin-left bg-brick" style={{transform: 'scaleX(0)'}} />
            </span>
          </div>
        </div>

        <ol ref={trackRef} className="mt-8 flex gap-5 pl-4 will-change-transform sm:pl-6 md:mt-0 md:gap-7 md:pl-0">
          {projects.map((entry, i) => (
            <li
              key={entry.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="w-[70vw] shrink-0 origin-bottom sm:w-[44vw] md:w-[clamp(16rem,24vw,23rem)]"
            >
              <figure>
                <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-paper-2 shadow-[0_24px_50px_-28px_rgb(31_26_21/0.45)]" role="img" aria-label={`${entry.title}: ${entry.body}`}>
                  <div
                    ref={(el) => {
                      if (el) artRefs.current[i] = el;
                    }}
                    className="size-full will-change-transform"
                  >
                    <ProjectArt kind={entry.art} />
                  </div>
                  <span className="absolute top-4 left-4 rounded-full bg-cream/90 px-3 py-1 text-[0.75rem] font-semibold text-soil">
                    {entry.tag}
                  </span>
                </div>
                <figcaption className="mt-4 flex gap-4">
                  
                  <span>
                    <span className="block font-display text-[1.375rem] leading-tight text-soil">{entry.title}</span>
                    <span className="mt-1.5 block text-[0.9375rem] leading-relaxed text-muted">{entry.body}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
