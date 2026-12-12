import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {brand, nav, quote} from '../content';
import {pinProgress} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/** A house: the mark. */
function Mark({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z" fill="currentColor" />
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Night over the hero, paper once the page below begins. Read from the
  // shared loop, written straight to the DOM: no re-render while scrolling.
  useEffect(() => {
    let last = '';
    return onFrame(() => {
      const hero = document.getElementById('top');
      // Paper as soon as the hero's apron has filled the screen.
      const t = hero && pinProgress(hero).p < 0.95 ? 'night' : 'paper';
      if (t !== last && ref.current) ref.current.dataset.t = last = t;
    });
  }, []);

  return (
    <header ref={ref} data-t="night" className="site-header fixed inset-x-0 top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 md:px-[3vw]">
        <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2" aria-label={`${brand.name} — back to top`}>
          <Mark className="size-5 text-brick" />
          <span className="font-display text-[1.375rem] font-medium tracking-[-0.01em]">{brand.wordmark}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e)} className="text-[0.9375rem] font-medium opacity-80 transition-opacity hover:opacity-100">
              {item.label}
            </a>
          ))}
          <a href="#quote" onClick={(e) => go(e)} className="rounded-full bg-brick px-5 py-2.5 text-[0.9375rem] font-semibold text-cream transition-colors hover:bg-soil">
            {quote.cta}
          </a>
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="rounded-full px-3 py-2 text-[0.9375rem] font-semibold md:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-paper px-6 text-soil transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item) => (
          <a key={item.href} href={item.href} onClick={(e) => go(e, () => setOpen(false))} className="font-display text-[2.25rem] leading-tight">
            {item.label}
          </a>
        ))}
        <a href="#quote" onClick={(e) => go(e, () => setOpen(false))} className="mt-4 self-start rounded-full bg-brick px-6 py-3.5 font-semibold text-cream">
          {quote.cta}
        </a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-soil/10 bg-paper px-4 py-8 sm:px-6 md:px-[6vw]">
      <div className="flex flex-col gap-3 text-[0.875rem] text-muted md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2 text-soil">
          <Mark className="size-4 text-brick" />
          <span className="font-display text-[1.125rem]">{brand.wordmark}</span> · a concept builder for families
        </span>
        <span>© {new Date().getFullYear()} · Illustrations drawn for this concept</span>
        <a href="#top" onClick={(e) => go(e)} className="hover:text-soil">
          Back to the top ↑
        </a>
      </div>
    </footer>
  );
}
