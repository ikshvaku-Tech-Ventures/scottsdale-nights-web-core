import React, { useEffect, useState } from 'react';
import { BRAND_INFO } from '../data/scottsdaleData';

export interface ReservePrefill {
  occasion?: string;
  experience?: string;
  city?: string;
}

export const EXPERIENCES = [
  'Table & Bottle Service',
  'Dinner Reservation',
  'Private Villa',
  'Golf & Desert',
  'Group Weekend',
  'Corporate & Buyouts',
  'Worldwide',
];

interface Props {
  open: boolean;
  onClose: () => void;
  prefill?: ReservePrefill;
  guestName?: string;
  guestParty?: number;
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block border-b hairline focus-within:border-bone/60 transition-colors pb-2">
    <span className="label block mb-1.5">{label}</span>
    {children}
  </label>
);

const inputCls = 'w-full bg-transparent outline-none text-bone text-base placeholder:text-bone/25';

export const Reserve: React.FC<Props> = ({ open, onClose, prefill, guestName, guestParty }) => {
  const [experience, setExperience] = useState(EXPERIENCES[0]);
  const [occasion, setOccasion] = useState('');
  const [city, setCity] = useState('Scottsdale');
  const [date, setDate] = useState('');
  const [men, setMen] = useState(2);
  const [women, setWomen] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    if (prefill?.experience) setExperience(prefill.experience);
    setOccasion(prefill?.occasion || '');
    if (prefill?.city) setCity(prefill.city);
    if (guestName && !name) setName(guestName);
    if (guestParty) {
      setMen(Math.floor(guestParty / 2));
      setWomen(Math.ceil(guestParty / 2));
    }
  }, [open, prefill]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const body = encodeURIComponent(
    `Scottsdale Nights request\n${experience}${occasion ? ` — ${occasion}` : ''}\n${city}${date ? `, ${date}` : ''}\nParty: ${men} men / ${women} women\n${name} · ${phone}${email ? ` · ${email}` : ''}${notes ? `\nNotes: ${notes}` : ''}`
  );

  const Stepper = ({ label, value, set }: { label: string; value: number; set: (n: number) => void }) => (
    <div className="flex items-center justify-between border-b hairline pb-2">
      <span className="label">{label}</span>
      <span className="flex items-center gap-4">
        <button type="button" onClick={() => set(Math.max(0, value - 1))} className="text-bone/50 hover:text-bone w-6" aria-label={`Fewer ${label}`}>–</button>
        <span className="serif text-2xl w-6 text-center tabular-nums">{value}</span>
        <button type="button" onClick={() => set(Math.min(60, value + 1))} className="text-bone/50 hover:text-bone w-6" aria-label={`More ${label}`}>+</button>
      </span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[70] animate-fadeIn" role="dialog" aria-modal="true" aria-label="Reserve">
      <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={onClose} />
      <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-[520px] bg-ink border-l hairline overflow-y-auto panel-in">
        <div className="px-6 sm:px-10 pt-6 pb-12" style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top))' }}>
          <div className="flex items-center justify-between h-12">
            <span className="label">Reserve</span>
            <button onClick={onClose} className="label !text-bone link-u">Close</button>
          </div>

          {sent ? (
            <div className="pt-16">
              <div className="label mb-5">Received</div>
              <h2 className="serif display-md">
                Thank you, <em>{name.split(' ')[0] || 'friend'}.</em>
              </h2>
              <p className="text-bone/60 mt-6 leading-relaxed max-w-sm">
                Send this to the host desk and your night is in motion. Most requests are answered within minutes.
              </p>
              <div className="mt-10 space-y-3">
                <a href={`sms:+${BRAND_INFO.phoneRaw}?&body=${body}`} className="block w-full py-4 text-center bg-bone text-ink label !text-ink">
                  Send by text
                </a>
                <a
                  href={`mailto:${BRAND_INFO.email}?subject=${encodeURIComponent(`Reservation — ${name}`)}&body=${body}`}
                  className="block w-full py-4 text-center border hairline label !text-bone"
                >
                  Send by email
                </a>
              </div>
              <button onClick={() => setSent(false)} className="label mt-8 link-u">Edit details</button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="pt-10"
            >
              <h2 className="serif display-md mb-10">
                {occasion ? <>{occasion}</> : <>What are we <em>arranging?</em></>}
              </h2>

              <div className="flex flex-wrap gap-x-5 gap-y-3 mb-10">
                {EXPERIENCES.map((x) => (
                  <button
                    type="button"
                    key={x}
                    onClick={() => setExperience(x)}
                    className={`text-sm transition-colors ${experience === x ? 'text-bone border-b border-bone' : 'text-bone/40 hover:text-bone/80 border-b border-transparent'}`}
                  >
                    {x}
                  </button>
                ))}
              </div>

              <div className="space-y-7">
                <Field label="Venue or occasion">
                  <input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="CAKE, a birthday, Saturday dinner…" className={inputCls} />
                </Field>
                <div className="grid grid-cols-2 gap-6">
                  <Field label="City">
                    <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Date">
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputCls} [color-scheme:dark]`} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <Stepper label="Men" value={men} set={setMen} />
                  <Stepper label="Women" value={women} set={setWomen} />
                </div>
                <Field label="Name">
                  <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-6">
                  <Field label="Mobile">
                    <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputCls} />
                  </Field>
                  <Field label="Email">
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputCls} />
                  </Field>
                </div>
                <Field label="Anything else">
                  <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bottles, signage, dietary, arrival time" className={inputCls} />
                </Field>
              </div>

              <label className="flex items-start gap-3 mt-8 text-xs text-bone/45 leading-relaxed">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#ece8e1]" />
                I agree to receive messages about my reservation. Message & data rates may apply. Reply STOP to opt out.
              </label>

              <button type="submit" className="mt-10 w-full py-4 bg-bone text-ink label !text-ink hover:bg-white transition-colors">
                Request
              </button>
              <p className="label text-center mt-6">Or text {BRAND_INFO.phone}</p>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
};

