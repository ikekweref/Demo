import {useState, type FormEvent} from 'react';
import {brand, quote, services} from '../content';
import {useReveals} from '../hooks/useReveals';

type Status = 'idle' | 'invalid' | 'sent';

/**
 * Book a home visit. What happens next on one side, a short form on the
 * other; the form hands a drafted message to the visitor's mail app, and the
 * address is shown as text too. There is no backend.
 */
export function Quote() {
  const ref = useReveals<HTMLElement>();
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setStatus('invalid');
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(`Home visit: ${String(data.get('project'))}`);
    const body = encodeURIComponent(
      `Name: ${String(data.get('name'))}\nEmail: ${String(data.get('email'))}\nProject: ${String(data.get('project'))}\nPostcode: ${String(data.get('postcode') || '—')}`,
    );
    window.location.href = `mailto:${brand.email}?subject=${subject}&body=${body}`;
    setStatus('sent');
  };

  const field =
    'w-full rounded-[14px] bg-cream px-4 py-3.5 text-[1rem] text-soil ring-1 ring-soil/15 outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-brick user-invalid:ring-red-700/60';

  return (
    <section ref={ref} id="quote" aria-labelledby="quote-title" className="relative bg-paper px-4 pb-24 sm:px-6 md:px-[6vw] md:pb-36">
      <div className="relative grid gap-12 rounded-[28px] bg-paper-2 p-6 sm:p-10 md:grid-cols-2 md:gap-16 md:p-14">
        <div data-reveal>
          <p className="text-[0.9375rem] font-semibold text-brick">{quote.eyebrow}</p>
          <h2 id="quote-title" className="mt-3 font-display text-display text-soil">
            {quote.heading}
          </h2>
          <p className="mt-5 max-w-[30rem] text-body text-muted">{quote.body}</p>

          <p className="mt-10 text-[0.9375rem] font-semibold text-soil">{quote.stepsLabel}</p>
          <ol className="mt-4 space-y-5">
            {quote.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream font-display text-[1.125rem] text-brick ring-1 ring-soil/10">{i + 1}</span>
                <span>
                  <span className="block font-semibold text-soil">{s.title}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-relaxed text-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <form noValidate onSubmit={onSubmit} aria-describedby="quote-status" className="space-y-4 self-center" data-reveal>
          <label className="block">
            <span className="mb-1.5 block text-[0.9375rem] font-semibold text-soil">Your name</span>
            <input name="name" required autoComplete="name" placeholder="So we know who to ask for" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[0.9375rem] font-semibold text-soil">Email</span>
            <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={field} onInput={() => setStatus('idle')} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[0.9375rem] font-semibold text-soil">What are you thinking of?</span>
              <select name="project" defaultValue="Extensions" className={`${field} appearance-none`}>
                {services.items.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
                <option value="Not sure yet">Not sure yet</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[0.9375rem] font-semibold text-soil">Postcode (optional)</span>
              <input name="postcode" autoComplete="postal-code" placeholder="So we can check we cover you" className={field} />
            </label>
          </div>
          <button type="submit" className="mt-2 w-full rounded-full bg-brick px-5 py-4 text-[1rem] font-semibold text-cream transition-colors hover:bg-soil">
            {quote.cta}
          </button>
          <p id="quote-status" role="status" className="min-h-[1.25rem] text-[0.9375rem] text-muted">
            {status === 'idle' && `Or email us: ${brand.email}`}
            {status === 'invalid' && 'Just your name and an email address, so we can reply.'}
            {status === 'sent' && `Your email app should open with this drafted. If it didn’t, write to ${brand.email}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
