import type {MouseEvent} from 'react';
import {services} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

const toQuote = (e: MouseEvent<HTMLAnchorElement>, name: string) => {
  e.preventDefault();
  const select = document.querySelector<HTMLSelectElement>('#quote select[name="project"]');
  if (select) select.value = name;
  scrollToHash('#quote');
};

/** Three services. Each card carries its programme as a stack of floor plates. */
export function Services() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="services" aria-labelledby="services-title" className="relative bg-ink px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="font-mono text-label text-amber uppercase">{services.eyebrow}</p>
          <h2 id="services-title" className="mt-4 font-display text-display text-white">
            {services.heading}
          </h2>
        </div>
        <p className="font-mono text-label text-concrete/50 uppercase">{services.note}</p>
      </div>

      <ol className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
        {services.items.map((m, i) => (
          <li
            key={m.name}
            data-reveal
            style={{transitionDelay: `${i * 110}ms`}}
            className={`group relative flex flex-col overflow-hidden rounded-[8px] p-6 ring-1 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 md:p-8 ${
              m.featured ? 'bg-ink-2 ring-amber/60 hover:shadow-[0_30px_80px_-30px_rgb(245_165_36/0.4)]' : 'bg-ink-2/60 ring-white/10 hover:ring-white/25'
            }`}
          >
            {/* Floor plates — one per eight weeks of programme. They spread on hover. */}
            <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute -top-6 -right-8 size-44 text-white/10 [--spread:0px] group-hover:[--spread:5px]">
              {Array.from({length: Math.ceil(m.weeks / 8)}, (_, k) => (
                <path
                  key={k}
                  d="M60 0 L100 -22 L140 0 L100 22 Z"
                  fill="none"
                  stroke="currentColor"
                  className="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{transform: `translateY(calc(${150 - k * 14}px - var(--spread) * ${k}))`}}
                />
              ))}
            </svg>

            {m.featured && <span className="self-start rounded-[3px] bg-amber px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-ink uppercase">Most requested</span>}
            <h3 className={`font-display text-[1.25rem] tracking-[0.14em] text-white uppercase ${m.featured ? 'mt-5' : ''}`}>{m.name}</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-[3.5rem] leading-none text-white">{m.weeks}</span>
              <span className="font-mono text-label text-concrete/60 uppercase">weeks typical</span>
            </p>
            <ul className="mt-8 space-y-2.5 border-t border-white/10 pt-6">
              {m.lines.map((l) => (
                <li key={l} className="flex gap-3 text-[0.9375rem] text-concrete/80">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-amber" />
                  {l}
                </li>
              ))}
            </ul>
            <a
              href="#quote"
              onClick={(e) => toQuote(e, m.name)}
              className={`mt-10 rounded-[4px] px-5 py-3.5 text-center font-mono text-label uppercase transition-colors ${
                m.featured ? 'bg-amber text-ink hover:bg-white' : 'text-white ring-1 ring-white/25 hover:bg-white hover:text-ink'
              }`}
            >
              {m.cta}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
