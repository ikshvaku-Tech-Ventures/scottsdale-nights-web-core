import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ArrowDown, Instagram, Play, Phone, Youtube, ShoppingBag, FileText } from 'lucide-react';
import { BRAND_INFO, PRESS_ITEMS, WeeklyEventItem } from '../data/scottsdaleData';
import {
  SN_LOGO_WHITE,
  SN_TAGLINE,
  SN_MOMENTS,
  SN_OLD_TOWN_NOIR,
  slotStatus,
} from '../data/snMedia';
import { Guest } from './EntryRitual';
import { audioEngine } from '../utils/audioEngine';

interface Props {
  guest: Guest | null;
  tonight: WeeklyEventItem;
  afterMidnight: boolean;
  onOpenStories: (highlightIndex: number) => void;
  onBook: (venueOrTier: string, experienceType?: string) => void;
  onRename: () => void;
}

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 4) return 'Still out';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// Deterministic barcode from the guest's name
function barcodeBars(seed: string) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: 38 }, () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return 1 + (s % 3);
  });
}

const STATS = [
  'Since 2009',
  '110+ Partner Venues',
  '28 Cities',
  '200+ Private Villas',
  '7 Nights A Week',
  'Zero Broker Fees',
];

export const NightsHome: React.FC<Props> = ({ guest, tonight, afterMidnight, onOpenStories, onBook, onRename }) => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const first = guest?.name.split(' ')[0];
  const bars = useMemo(() => barcodeBars(guest?.name || 'scottsdale nights'), [guest]);
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const lineup = tonight.slots.map((s) => `${s.venueName.replace(' Scottsdale', '')} ${s.time}`).join('  →  ');
  const headliner = tonight.slots[tonight.slots.length - 1];

  return (
    <div className="h-full overflow-y-auto no-scrollbar -mx-3 sm:-mx-6 snap-y snap-proximity">
      {/* ===================== I. HERO (transparent over the brand reel) ===================== */}
      <section className="relative min-h-[calc(100dvh-150px)] flex flex-col justify-end px-5 sm:px-10 pb-10 snap-start">
        <div className="max-w-3xl space-y-5 animate-rise">
          <div className="text-[10px] uppercase tracking-[0.4em] text-zinc-400">
            {greeting(now)}{first ? `, ${first}` : ''} · {tonight.day}
          </div>

          <img src={SN_LOGO_WHITE} alt="Scottsdale Nights" className="w-64 sm:w-[420px] drop-shadow-[0_4px_40px_rgba(0,0,0,0.6)]" />

          <h1 className="font-editorial italic font-light text-3xl sm:text-5xl text-white leading-[1.05] max-w-2xl">
            {first ? (
              <>You’re on the list, {first}. <span className="text-zinc-400">Here’s your night.</span></>
            ) : (
              <>Old Town’s guestlist since 2009. <span className="text-zinc-400">{SN_TAGLINE}.</span></>
            )}
          </h1>

          <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 rounded-full hud-glass text-[11px] text-zinc-200">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="uppercase tracking-[0.25em] text-zinc-400">{afterMidnight ? 'Still going' : 'Tonight'}</span>
            <span className="tracking-wide">{lineup}</span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={() => onBook(`${tonight.day}: ${headliner?.venueName} ${headliner?.time}`)}
              className="px-6 py-3.5 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2"
            >
              Book Tonight <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onOpenStories(1)}
              className="px-5 py-3.5 rounded-full hud-glass text-white text-[11px] uppercase tracking-[0.22em] flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Watch The Nights
            </button>
          </div>
        </div>

        <ArrowDown className="absolute bottom-4 left-1/2 -translate-x-1/2 w-4 h-4 text-zinc-500 animate-bounce" />
      </section>

      <div className="relative bg-[#050508]">
        {/* ===================== II. KINETIC STATS MARQUEE ===================== */}
        <div className="border-y border-white/10 py-4 overflow-hidden">
          <div className="flex w-max sn-marquee">
            {[...STATS, ...STATS, ...STATS, ...STATS].map((s, i) => (
              <span key={i} className="px-6 font-display text-sm sm:text-base tracking-[0.3em] text-zinc-400 uppercase whitespace-nowrap">
                {s} <span className="text-zinc-700 pl-6">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* ===================== III. TONIGHT ON THE LIST ===================== */}
        <section className="px-5 sm:px-10 py-14 sm:py-20 snap-start">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <div className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 mb-2">{tonight.day} · {dateLabel}</div>
              <h2 className="font-editorial italic font-light text-4xl sm:text-6xl text-white leading-none">{tonight.headline}</h2>
              <p className="text-sm text-zinc-400 font-light mt-3 max-w-xl">{tonight.vibe}</p>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-0">
            {tonight.slots.map((slot) => {
              const status = slotStatus(slot.time, now, afterMidnight);
              return (
                <article
                  key={slot.venueId + slot.time}
                  className="snap-start shrink-0 w-[78vw] sm:w-80 rounded-3xl overflow-hidden border border-white/10 bg-[#0a0a0f]"
                >
                  <div className="relative aspect-[4/5]">
                    <img src={slot.flyerImage} alt={slot.venueName} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                    <span
                      className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] ${status === 'Live now' ? 'bg-white text-black font-semibold' : 'bg-black/70 text-white border border-white/20'
                        }`}
                    >
                      {status}
                    </span>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-400">{slot.time} · {slot.type}</div>
                      <div className="font-editorial italic text-3xl text-white leading-tight">{slot.venueName}</div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-zinc-400 font-light">{slot.perks}</p>
                    <button
                      onClick={() => onBook(`${tonight.day}: ${slot.venueName} ${slot.time}${guest ? ` (+${guest.party})` : ''}`)}
                      className="w-full py-3 rounded-full border border-white/25 hover:bg-white hover:text-black text-white text-[10px] uppercase tracking-[0.22em] transition-colors"
                    >
                      {guest ? `Add ${first} +${guest.party}` : 'Get On This List'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ===================== IV. YOUR WRISTBAND ===================== */}
        <section className="px-5 sm:px-10 pb-16 sm:pb-24 snap-start">
          <div className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 mb-4">Your Wristband</div>
          <button
            onClick={() => {
              audioEngine.playChime();
              onBook(`Wristband: ${guest?.name || 'Guest'} +${guest?.party ?? 4} — ${tonight.day} ${headliner?.venueName}`);
            }}
            className="group relative w-full max-w-2xl block text-left sn-wristband"
          >
            <div className="relative flex items-stretch h-24 sm:h-28 rounded-md bg-[#f4f2ee] text-black overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.6)] group-hover:-rotate-1 transition-transform duration-500">
              {/* Adhesive tab */}
              <div className="w-10 sm:w-14 shrink-0 bg-[#e3e0da] border-r border-dashed border-black/20 flex items-center justify-center">
                <span className="[writing-mode:vertical-rl] rotate-180 text-[8px] tracking-[0.3em] text-black/40 uppercase">Peel</span>
              </div>
              <div className="flex-1 min-w-0 px-4 sm:px-6 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[8px] sm:text-[9px] uppercase tracking-[0.35em] text-black/50">Scottsdale Nights · VIP · {dateLabel}</div>
                  <div className="font-display text-lg sm:text-2xl tracking-[0.12em] truncate">{(guest?.name || 'Your Name Here').toUpperCase()}</div>
                  <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-black/60 truncate">
                    +{guest?.party ?? 4} · {headliner?.venueName.replace(' Scottsdale', '')} · {headliner?.time}
                  </div>
                </div>
                <div className="flex items-end gap-[1.5px] sm:gap-[2px] h-10 sm:h-12 w-14 sm:w-auto shrink-0 overflow-hidden">
                  {bars.map((w, i) => (
                    <span key={i} className="bg-black h-full" style={{ width: w }} />
                  ))}
                </div>
              </div>
              <div className="w-8 sm:w-10 shrink-0 bg-[#e3e0da] border-l border-dashed border-black/20" />
            </div>
          </button>
          <div className="flex flex-wrap items-center gap-4 mt-4 text-[10px] uppercase tracking-[0.3em] text-zinc-500">
            <span>Tap the band to send it to the host desk</span>
            <button onClick={onRename} className="underline underline-offset-4 hover:text-white">
              {guest ? 'Change name' : 'Add your name'}
            </button>
          </div>
        </section>

        {/* ===================== V. THE PROOF (first-party moments) ===================== */}
        <section className="px-5 sm:px-10 pb-16 sm:pb-24">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <div className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 mb-2">Shot on our nights</div>
              <h2 className="font-editorial italic font-light text-4xl sm:text-6xl text-white leading-none">The Proof.</h2>
            </div>
            <a
              href={BRAND_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-4 py-2.5 rounded-full hud-glass text-[10px] uppercase tracking-[0.22em] text-white flex items-center gap-2"
            >
              <Instagram className="w-3.5 h-3.5" /> @scottsdalenights
            </a>
          </div>

          <div className="columns-2 lg:columns-3 gap-3 sm:gap-4 [column-fill:_balance]">
            {SN_MOMENTS.map((m, i) => (
              <button
                key={m.id}
                onClick={() => onOpenStories([3, 2, 3, 5, 4, 5, 3, 5, 5][i] ?? 1)}
                className="group relative mb-3 sm:mb-4 w-full break-inside-avoid overflow-hidden rounded-2xl block text-left"
              >
                <img
                  src={m.src}
                  alt={m.caption}
                  loading="lazy"
                  className={`w-full object-cover ${m.tall ? 'aspect-[3/4]' : 'aspect-square'} group-hover:scale-[1.04] transition-transform duration-700`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-[9px] uppercase tracking-[0.25em] text-zinc-400">{m.place}</div>
                  <div className="font-editorial italic text-lg sm:text-xl text-white leading-tight">{m.caption}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ===================== VI. THE HOST ===================== */}
        <section className="relative overflow-hidden">
          <img src={SN_OLD_TOWN_NOIR} alt="Old Town Scottsdale at night" className="absolute inset-0 w-full h-full object-cover grayscale opacity-40" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050508] via-[#050508]/60 to-[#050508]" />
          <div className="relative px-5 sm:px-10 py-20 sm:py-28 max-w-4xl">
            <div className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 mb-4">The Host</div>
            <h2 className="font-editorial italic font-light text-3xl sm:text-5xl text-white leading-[1.1]">
              Fifteen years of knowing every door in Old Town — so you never wait at one.
            </h2>
            <div className="mt-5 text-xs uppercase tracking-[0.3em] text-zinc-400">
              Founded by {BRAND_INFO.founder} · Scottsdale, {BRAND_INFO.founded}
            </div>
            <p className="mt-6 text-sm text-zinc-400 font-light max-w-2xl leading-relaxed">{BRAND_INFO.aboutParagraph2}</p>

            <div className="mt-10 text-[10px] uppercase tracking-[0.4em] text-zinc-600 mb-3">As featured in</div>
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {Array.from(new Set(PRESS_ITEMS.map((p) => p.outlet.split(' (')[0]))).slice(0, 9).map((o) => (
                <a
                  key={o}
                  href={PRESS_ITEMS.find((p) => p.outlet.startsWith(o))?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display text-xs sm:text-sm tracking-[0.15em] text-zinc-300 hover:text-white uppercase"
                >
                  {o}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ===================== VII. CLOSER ===================== */}
        <section className="px-5 sm:px-10 py-20 sm:py-28 text-center border-t border-white/10">
          <img src={SN_LOGO_WHITE} alt="Scottsdale Nights" className="w-48 sm:w-64 mx-auto opacity-90" loading="lazy" />
          <h2 className="font-editorial italic font-light text-4xl sm:text-6xl text-white mt-8 leading-none">
            {first ? `See you tonight, ${first}.` : 'See you tonight.'}
          </h2>
          <p className="text-sm text-zinc-500 mt-4">One text and the night is handled.</p>
          <div className="flex flex-wrap justify-center gap-2.5 mt-8">
            <a
              href={`sms:+${BRAND_INFO.phoneRaw}`}
              className="px-6 py-3.5 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5" /> Text {BRAND_INFO.phone}
            </a>
            <a href={BRAND_INFO.instagram} target="_blank" rel="noopener noreferrer" className="px-5 py-3.5 rounded-full hud-glass text-white text-[11px] uppercase tracking-[0.22em] flex items-center gap-2">
              <Instagram className="w-3.5 h-3.5" /> Instagram
            </a>
            <a href={BRAND_INFO.youtube} target="_blank" rel="noopener noreferrer" className="px-5 py-3.5 rounded-full hud-glass text-white text-[11px] uppercase tracking-[0.22em] flex items-center gap-2">
              <Youtube className="w-3.5 h-3.5" /> YouTube
            </a>
          </div>
          <div className="flex flex-wrap justify-center gap-5 mt-10 text-[10px] uppercase tracking-[0.3em] text-zinc-600">
            <a href={BRAND_INFO.merchStore} target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1.5"><ShoppingBag className="w-3 h-3" /> Merch</a>
            <a href={BRAND_INFO.pitchDeckEmbedUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1.5"><FileText className="w-3 h-3" /> Pitch Deck</a>
            <span>{BRAND_INFO.address}</span>
          </div>
          <div className="h-24 lg:h-6" />
        </section>
      </div>
    </div>
  );
};