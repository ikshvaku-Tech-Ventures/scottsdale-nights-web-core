import React, { useEffect, useRef, useState } from 'react';
import { SN_LOGO_WHITE } from '../data/snMedia';

export interface Guest {
  name: string;
  party: number;
}

interface Props {
  dayLabel: string;
  returningGuest: Guest | null;
  invited?: boolean;
  onEnter: (guest: Guest | null) => void;
}

type Phase = 'ask' | 'thanks' | 'greet' | 'open';

/**
 * The entry: a single hairline (the rope) across the screen.
 * Give a name → the rope unhooks from the centre → the night parts along it.
 */
export const EntryRitual: React.FC<Props> = ({ dayLabel, returningGuest, invited = false, onEnter }) => {
  const [phase, setPhase] = useState<Phase>(returningGuest ? 'greet' : 'ask');
  const [name, setName] = useState('');
  const [party, setParty] = useState(4);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const finalGuest = useRef<Guest | null>(returningGuest);

  useEffect(() => {
    if (phase === 'ask') {
      const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 1500);
      return () => clearTimeout(t);
    }
    if (phase === 'greet' || phase === 'thanks') {
      const t = setTimeout(() => setPhase('open'), phase === 'greet' ? 2200 : 1500);
      return () => clearTimeout(t);
    }
    if (phase === 'open') {
      const t = setTimeout(() => onEnter(finalGuest.current), 1500);
      return () => clearTimeout(t);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return inputRef.current?.focus();
    finalGuest.current = { name: n, party };
    setPhase('thanks');
  };

  const skip = () => {
    finalGuest.current = null;
    setPhase('open');
  };

  const opening = phase === 'open';
  const firstName = (finalGuest.current?.name || '').split(' ')[0];

  const half = (pos: 'top' | 'bottom') => (
    <div
      className={`absolute inset-x-0 h-1/2 bg-ink transition-transform duration-[1300ms] ease-[cubic-bezier(0.77,0,0.18,1)] ${
        pos === 'top' ? 'top-0' : 'bottom-0'
      } ${opening ? (pos === 'top' ? '-translate-y-full' : 'translate-y-full') : ''}`}
      style={{ transitionDelay: opening ? '0.35s' : '0s' }}
    />
  );

  return (
    <div className="fixed inset-0 z-[100] select-none">
      {half('top')}
      {half('bottom')}

      {/* The rope */}
      <div className="absolute left-0 right-0 top-1/2 h-px flex">
        <div
          className="flex-1 bg-bone/40 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] rope-draw"
          style={opening ? { transform: 'scaleX(0)', animation: 'none', transformOrigin: 'left' } : { transformOrigin: 'right' }}
        />
        <div
          className="flex-1 bg-bone/40 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] rope-draw"
          style={opening ? { transform: 'scaleX(0)', animation: 'none', transformOrigin: 'right' } : { transformOrigin: 'left' }}
        />
      </div>

      {/* Content */}
      <div
        className={`absolute inset-0 flex flex-col items-center px-6 transition-opacity duration-500 ${
          opening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Above the rope */}
        <div className="flex-1 w-full flex flex-col items-center justify-end pb-10 sm:pb-14">
          <img
            src={SN_LOGO_WHITE}
            alt="Scottsdale Nights"
            className="w-40 sm:w-52 fade-up"
            style={{ ['--d' as string]: '0.6s' }}
          />
        </div>

        {/* Below the rope */}
        <div className="flex-1 w-full flex flex-col items-center justify-start pt-10 sm:pt-14">
          {phase === 'ask' && (
            <form onSubmit={submit} className="w-full max-w-sm text-center fade-up" style={{ ['--d' as string]: '1.1s' }}>
              <div className="label mb-6">{dayLabel} · The List</div>
              <div className="flex items-end gap-3 border-b hairline focus-within:border-bone/60 transition-colors pb-2">
                <input
                  ref={inputRef}
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 24))}
                  placeholder="Your name"
                  autoComplete="given-name"
                  enterKeyHint="go"
                  className="flex-1 min-w-0 bg-transparent outline-none serif text-3xl sm:text-4xl text-bone placeholder:text-bone/25 text-center"
                />
              </div>
              <div className="flex items-center justify-between mt-5">
                <div className="flex items-center gap-3 label">
                  <span>Party of</span>
                  <button type="button" onClick={() => setParty(Math.max(1, party - 1))} className="w-6 h-6 text-bone/60 hover:text-bone" aria-label="Fewer">
                    –
                  </button>
                  <span className="text-bone tabular-nums w-4 text-center">{party}</span>
                  <button type="button" onClick={() => setParty(Math.min(40, party + 1))} className="w-6 h-6 text-bone/60 hover:text-bone" aria-label="More">
                    +
                  </button>
                </div>
                <button type="submit" className="label !text-bone link-u">
                  Enter →
                </button>
              </div>
              <button type="button" onClick={skip} className="label mt-14 !text-bone/30 hover:!text-bone/70 transition-colors">
                Continue without a name
              </button>
            </form>
          )}

          {phase === 'thanks' && (
            <div className="text-center fade-up">
              <div className="label mb-4">Party of {party}</div>
              <div className="serif text-4xl sm:text-5xl">Thank you, {firstName}.</div>
            </div>
          )}

          {phase === 'greet' && returningGuest && (
            <div className="text-center fade-up" style={{ ['--d' as string]: '0.9s' }}>
              <div className="label mb-4">
                {dayLabel} · {invited ? `Party of ${returningGuest.party}` : 'On the list'}
              </div>
              <div className="serif text-4xl sm:text-5xl">
                {invited ? (
                  <>
                    {returningGuest.name.split(' ')[0]}, <em>you’re on the list.</em>
                  </>
                ) : (
                  <>
                    Welcome back, <em>{returningGuest.name.split(' ')[0]}.</em>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
