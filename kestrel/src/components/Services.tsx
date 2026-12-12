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

/** Three ways to make room. Each card carries its timescale as a row of weeks. */
export function Services() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="services" aria-labelledby="services-title" className="relative bg-paper px-4 py-24 sm:px-6 md:px-[6vw] md:py-36">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="text-[0.9375rem] font-semibold text-brick">{services.eyebrow}</p>
          <h2 id="services-title" className="mt-3 max-w-[18ch] font-display text-display text-soil">
            {services.heading}
          </h2>
        </div>
        <p className="text-[0.875rem] text-muted">{services.note}</p>
      </div>

      <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
        {services.items.map((m, i) => (
          <li
            key={m.name}
            data-reveal
            style={{transitionDelay: `${i * 110}ms`}}
            className={`group relative flex flex-col rounded-[28px] p-7 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 md:p-8 ${
              m.featured ? 'bg-soil text-cream shadow-[0_30px_70px_-30px_rgb(31_26_21/0.6)]' : 'bg-cream text-soil ring-1 ring-soil/10 hover:shadow-[0_24px_50px_-30px_rgb(31_26_21/0.35)]'
            }`}
          >
            {m.featured && <span className="self-start rounded-full bg-brick px-3 py-1 text-[0.75rem] font-semibold text-cream">Most asked about</span>}
            <h3 className={`font-display text-[1.75rem] leading-tight ${m.featured ? 'mt-5' : ''}`}>{m.name}</h3>
            <p className="mt-5 flex items-baseline gap-2">
              <span className="font-display text-[3.5rem] leading-none">{m.weeks}</span>
              <span className={`text-[0.9375rem] ${m.featured ? 'text-cream/70' : 'text-muted'}`}>weeks, typically</span>
            </p>
            {/* A week-by-week bar: one tick per week of the build. */}
            <div aria-hidden="true" className="mt-4 flex flex-wrap gap-[3px]">
              {Array.from({length: m.weeks}, (_, k) => (
                <span key={k} className={`h-2 w-[6px] rounded-full ${m.featured ? 'bg-cream/30' : 'bg-soil/15'}`} />
              ))}
            </div>
            <ul className={`mt-7 mb-8 space-y-3 border-t pt-6 ${m.featured ? 'border-cream/15' : 'border-soil/10'}`}>
              {m.lines.map((l) => (
                <li key={l} className={`flex gap-3 text-body ${m.featured ? 'text-cream/90' : 'text-soil/85'}`}>
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brick" />
                  {l}
                </li>
              ))}
            </ul>
            <a
              href="#quote"
              onClick={(e) => toQuote(e, m.name)}
              className={`mt-auto rounded-full px-5 py-3.5 text-center text-[0.9375rem] font-semibold transition-colors ${
                m.featured ? 'bg-brick text-cream hover:bg-cream hover:text-soil' : 'ring-1 ring-soil/25 hover:bg-soil hover:text-cream'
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
