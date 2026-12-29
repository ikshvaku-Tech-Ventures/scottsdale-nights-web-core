import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BRAND_INFO,
  VENUES,
  WEEKLY_EVENTS,
  GLOBAL_CITIES,
  PRESS_ITEMS,
  VenueItem,
} from './data/scottsdaleData';
import {
  SN_BRAND_REEL,
  SN_OLD_TOWN_REEL,
  SN_MOMENTS,
  SN_OLD_TOWN_NOIR,
  getStoryHighlights,
  getTonight,
  slotStatus,
} from './data/snMedia';
import { EntryRitual, Guest } from './components/EntryRitual';
import { VipStoriesModal } from './components/VipStoriesModal';
import { VenueDossierModal } from './components/VenueDossierModal';
import { Header } from './lux/Header';
import { Reserve, ReservePrefill } from './lux/Reserve';
import { IndexOverlay } from './lux/IndexOverlay';
import { AutoVideo, CursorImage, useReveal } from './lux/primitives';
import { ConciergeDrawer, type ConciergeTab } from './lux/ConciergeDrawer';
import { HostMobilePage } from './lux/HostMobilePage';
import { LiveGlyph } from './lux/LiveGlyph';
import {
  DEFAULT_HOUSE_LEDGER,
  parseShareParams,
  type HouseLedgerEntry,
} from './concierge/conciergeEngine';
import { HostSyncChannel, createRoomId } from './concierge/hostSync';

// ---------------------------------------------------------------------------
// Guest persistence + personal invite links (?guest=Name&party=8&evening=...)
// + mobile host companion (?host=gem&room=ABC123)
// ---------------------------------------------------------------------------
const GUEST_KEY = 'sn_guest_v1';
const ROOM_KEY = 'sn_host_room_v1';
const SHARE_PARAMS = parseShareParams(
  typeof window !== 'undefined' ? window.location.search : ''
);

function getOrCreateRoomId(): string {
  if (SHARE_PARAMS.roomId) return SHARE_PARAMS.roomId;
  try {
    const saved = sessionStorage.getItem(ROOM_KEY);
    if (saved) return saved;
    const created = createRoomId();
    sessionStorage.setItem(ROOM_KEY, created);
    return created;
  } catch {
    return createRoomId();
  }
}

function loadGuest(): Guest | null {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    return raw ? (JSON.parse(raw) as Guest) : null;
  } catch {
    return null;
  }
}
function loadInvite(): Guest | null {
  if (!SHARE_PARAMS.guestName) return null;
  return { name: SHARE_PARAMS.guestName, party: SHARE_PARAMS.party ?? 4 };
}
const INVITE = loadInvite();

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------
const moment = (id: string) => SN_MOMENTS.find((m) => m.id === id)!;
const venueImg = (id: string) => VENUES.find((v) => v.id === id)?.image ?? SN_OLD_TOWN_NOIR;

const SERVICES = [
  {
    title: 'Tables',
    line: 'Owner’s box, center floor or patio. The bottle arrives the way you pictured it.',
    names: ['CAKE', 'Riot House', 'El Hefe', 'Whiskey Row', 'Maya'],
    img: moment('bottle-reveal').src,
    experience: 'Table & Bottle Service',
  },
  {
    title: 'Dining',
    line: 'The eight-thirty table, on a Saturday, at the room everyone is trying to get into.',
    names: ['Toca Madera', 'CATCH', 'Mastro’s City Hall', 'Steak 44', 'Nobu'],
    img: moment('dining-room').src,
    experience: 'Dinner Reservation',
  },
  {
    title: 'Villas',
    line: '200+ private homes in Scottsdale and Nashville through GoodNight Stay. Code SCOTTSDALENIGHTS.',
    names: ['Pools', 'Private chefs', 'Stocked bars', 'Airport transfers'],
    img: venueImg('valley-ho'),
    experience: 'Private Villa',
  },
  {
    title: 'Golf & Desert',
    line: 'Morning tee times on the best desert courses, a driver at the curb, the afternoon off-road.',
    names: ['Troon North', 'Grayhawk', 'We-Ko-Pa', 'Desert Wolf'],
    img: venueImg('troon-north'),
    experience: 'Golf & Desert',
  },
  {
    title: 'Weekends',
    line: 'Bachelor and bachelorette takeovers, birthdays, company happy hours, full buyouts.',
    names: ['Itineraries', 'Signage', 'Transport', 'Buyouts'],
    img: moment('cowgirls').src,
    experience: 'Group Weekend',
  },
];

const CITY_LABELS: Record<string, string> = {
  scottsdale: 'Scottsdale',
  lasvegas: 'Las Vegas',
  miami: 'Miami',
  losangeles: 'Los Angeles',
  newyork: 'New York',
  nashville: 'Nashville',
  ibiza: 'Ibiza',
  dubai: 'Dubai',
  'mykonos-tropez-london': 'Mykonos & London',
};

function greeting(d: Date) {
  const h = d.getHours();
  if (h < 4) return 'Still out';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function bars(seed: string) {
  let s = 7;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: 44 }, () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return 1 + (s % 3);
  });
}

// ---------------------------------------------------------------------------
function MainSite() {
  const [guest, setGuest] = useState<Guest | null>(() => INVITE || loadGuest());
  const [returning, setReturning] = useState<Guest | null>(() => INVITE || loadGuest());
  const [entered, setEntered] = useState(false);

  const [reserveOpen, setReserveOpen] = useState(false);
  const [prefill, setPrefill] = useState<ReservePrefill | undefined>();
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeTab, setConciergeTab] = useState<ConciergeTab>('concierge');
  const [conciergeVoice, setConciergeVoice] = useState(false);
  const [ledger, setLedger] = useState<HouseLedgerEntry[]>(DEFAULT_HOUSE_LEDGER);
  const [indexOpen, setIndexOpen] = useState(false);
  const [dossier, setDossier] = useState<VenueItem | null>(null);
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [storyIdx, setStoryIdx] = useState(1);
  const [hoverImg, setHoverImg] = useState<string | null>(null);
  const [openService, setOpenService] = useState<number | null>(0);
  const [heroSound, setHeroSound] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [now, setNow] = useState(new Date());

  const syncChannel = useMemo(() => new HostSyncChannel(getOrCreateRoomId()), []);

  useEffect(() => {
    const unsub = syncChannel.subscribe((ev) => {
      if (ev.type === 'ledger') {
        setLedger(ev.ledger);
      }
    });
    return () => {
      unsub();
      syncChannel.close();
    };
  }, [syncChannel]);

  const handleLedgerChange = useCallback(
    (next: HouseLedgerEntry[], broadcast = false) => {
      setLedger(next);
      if (broadcast) {
        void syncChannel.publishLedger(next);
      }
    },
    [syncChannel]
  );

  const openConcierge = useCallback((tab: ConciergeTab = 'concierge', startVoice = false) => {
    setHoverImg(null);
    setConciergeTab(tab);
    setConciergeVoice(startVoice);
    setConciergeOpen(true);
  }, []);

  const { event: tonight, afterMidnight } = useMemo(() => getTonight(), []);
  const highlights = useMemo(() => getStoryHighlights(tonight), [tonight]);
  const first = guest?.name.split(' ')[0];
  const headliner = tonight.slots[tonight.slots.length - 1];
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const headlinerLedger = useMemo(() => {
    const clean = (headliner?.venueName ?? '').toLowerCase();
    return ledger.find(
      (entry) =>
        clean.includes(entry.name.toLowerCase()) ||
        entry.name.toLowerCase().includes(clean.replace(' scottsdale', ''))
    );
  }, [headliner, ledger]);
  const headlinerAvailability = headlinerLedger
    ? headlinerLedger.tables === 0
      ? 'Waitlist only'
      : `${headlinerLedger.tables} ${headlinerLedger.tables === 1 ? 'table' : 'tables'} remaining`
    : slotStatus(headliner?.time ?? '9:00 PM', now, afterMidnight);

  useReveal([entered]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.85);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearInterval(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Lock page scroll behind the entry
  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden';
  }, [entered]);

  const enter = (g: Guest | null) => {
    setGuest(g);
    try {
      if (g) {
        localStorage.setItem(GUEST_KEY, JSON.stringify(g));
      } else {
        localStorage.removeItem(GUEST_KEY);
      }
    } catch {
      /* private mode */
    }
    window.scrollTo(0, 0);
    setEntered(true);
  };

  const reserve = useCallback((p?: ReservePrefill) => {
    setHoverImg(null);
    setPrefill(p);
    setReserveOpen(true);
  }, []);

  const openStories = (i: number) => {
    setStoryIdx(i);
    setStoriesOpen(true);
  };

  const menu = [
    { label: 'Tonight', href: '#tonight' },
    { label: 'Concierge', onClick: () => openConcierge('concierge', false) },
    { label: 'The Evening', onClick: () => openConcierge('evening', false) },
    { label: 'The Week', href: '#week' },
    { label: 'Services', href: '#services' },
    { label: 'Worldwide', href: '#worldwide' },
    { label: 'The Index', onClick: () => setIndexOpen(true) },
    { label: 'The Film', onClick: () => openStories(1) },
    { label: 'Reserve', onClick: () => reserve() },
  ];

  const pressOutlets = Array.from(new Set(PRESS_ITEMS.map((p) => p.outlet.split(' (')[0])));

  return (
    <>
      <div className="grain" aria-hidden />
      <CursorImage src={hoverImg} />

      <Header
        links={menu}
        onReserve={() => reserve()}
        onConcierge={() => openConcierge('concierge', false)}
        guestLabel={guest ? `${first} · Party of ${guest.party}` : undefined}
      />

      <main id="top">
        {/* ============================== HERO ============================== */}
        <section className="relative h-[100svh] min-h-[560px] overflow-hidden">
          <div className="absolute inset-0">
            <AutoVideo src={SN_OLD_TOWN_REEL} poster={SN_OLD_TOWN_NOIR} muted={!heroSound} className="w-full h-full object-cover grade" />
            <div className="absolute inset-0 bg-ink/45" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/80 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
          </div>

          <div className="relative h-full flex flex-col justify-end px-5 sm:px-10 pb-8 sm:pb-10">
            <div className={`mask-group ${entered ? '' : 'pointer-events-none'}`}>
              <div className={`label mb-5 sm:mb-7 transition-opacity duration-1000 ${entered ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '0.6s' }}>
                Scottsdale, Arizona — Since 2009
              </div>
              <h1 className={`serif display-xl ${entered ? 'in' : ''}`}>
                <span className="mask"><span style={{ ['--d' as string]: '0.25s' }}>{first ? `${greeting(now)},` : 'The night,'}</span></span>
                <span className="mask"><span style={{ ['--d' as string]: '0.4s' }}><em className="text-bone/70">{first ? `${first}.` : 'handled.'}</em></span></span>
              </h1>
            </div>

            <div
              className={`mt-10 sm:mt-14 pt-5 border-t hairline grid grid-cols-2 sm:grid-cols-3 items-end gap-4 transition-opacity duration-1000 ${entered ? 'opacity-100' : 'opacity-0'}`}
              style={{ transitionDelay: '0.9s' }}
            >
              <a href="#tonight" className="col-span-2 sm:col-span-1 group">
                <div className="label mb-1.5">{afterMidnight ? 'Still going' : 'Tonight'}</div>
                <div className="text-sm sm:text-base">
                  {headliner?.venueName.replace(' Scottsdale', '')} · {headliner?.time}
                  <span className="text-bone/50"> — {headlinerAvailability}</span>
                </div>
              </a>
              <div className="justify-self-start sm:justify-self-center flex items-center gap-6">
                <button onClick={() => openConcierge('evening', false)} className="label !text-bone link-u">
                  The Evening
                </button>
                <button onClick={() => openStories(1)} className="label hover:!text-bone link-u hidden md:inline">
                  Film
                </button>
                <button onClick={() => setHeroSound(!heroSound)} className="label hover:!text-bone link-u" aria-pressed={heroSound}>
                  Sound {heroSound ? 'on' : 'off'}
                </button>
              </div>
              <button
                onClick={() => openConcierge('concierge', true)}
                className="group justify-self-start sm:justify-self-end col-span-2 sm:col-span-1 inline-flex items-center gap-3 px-5 py-3 bg-bone text-ink text-xs uppercase tracking-[0.18em] hover:bg-white transition-colors"
              >
                <LiveGlyph className="w-4 h-4" />
                <span>Talk to Concierge</span>
              </button>
            </div>
          </div>
        </section>

        {/* ============================ 01 HOUSE ============================ */}
        <section className="px-5 sm:px-10 py-28 sm:py-44">
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-3 label reveal">01 — The House</div>
            <div className="lg:col-span-9">
              <p className="serif prose-lg max-w-5xl reveal">
                For fifteen years Scottsdale Nights has been the quiet answer to every door in Old Town —
                <em className="text-bone/55"> the table, the bottle, the villa, the tee time</em> — arranged before you think to ask.
              </p>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-10 gap-x-6 mt-20 sm:mt-28 border-t hairline pt-10">
                {[
                  ['2009', 'Founded in Old Town'],
                  ['110+', 'Partner venues'],
                  ['28', 'Cities worldwide'],
                  ['200+', 'Private villas'],
                ].map(([n, l], i) => (
                  <div key={l} className="reveal" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                    <dt className="serif text-5xl sm:text-6xl">{n}</dt>
                    <dd className="label mt-3">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* =========================== 02 TONIGHT =========================== */}
        <section id="tonight" className="px-5 sm:px-10 pb-28 sm:pb-44 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-10 mb-14 sm:mb-20">
            <div className="lg:col-span-3 label reveal">02 — Tonight</div>
            <div className="lg:col-span-9">
              <div className="label mb-4 reveal">{dateLabel}</div>
              <h2 className="serif display-lg reveal">{tonight.headline}</h2>
              <p className="text-bone/55 mt-6 max-w-xl leading-relaxed reveal">{tonight.vibe}</p>
            </div>
          </div>

          <ul className="border-t hairline">
            {tonight.slots.map((s, i) => {
              const status = slotStatus(s.time, now, afterMidnight);
              return (
                <li key={s.venueId + s.time} className="border-b hairline reveal" style={{ ['--d' as string]: `${i * 0.08}s` }}>
                  <button
                    onClick={() => reserve({ occasion: `${s.venueName}, ${tonight.day} ${s.time}`, experience: 'Table & Bottle Service' })}
                    onMouseEnter={() => setHoverImg(s.flyerImage)}
                    onMouseLeave={() => setHoverImg(null)}
                    className="group w-full grid grid-cols-12 items-center gap-4 py-7 sm:py-9 text-left"
                  >
                    <span className="col-span-3 sm:col-span-2 label !text-bone/70 tabular-nums">{s.time}</span>
                    <span className="col-span-6 sm:col-span-6 serif text-3xl sm:text-6xl leading-none group-hover:italic group-hover:translate-x-2 transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]">
                      {s.venueName.replace(' Scottsdale', '')}
                    </span>
                    <span className="hidden sm:block col-span-2 label">{s.type}</span>
                    <span className="col-span-3 sm:col-span-2 text-right">
                      <span className={`label ${status === 'Live now' ? '!text-bone' : ''}`}>{status}</span>
                      <span className="block label !text-bone mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">Request →</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="label mt-8 reveal">{tonight.slots[0]?.perks}</p>
        </section>

        {/* ============================ 03 MOMENTS ============================ */}
        <section className="px-5 sm:px-10 pb-28 sm:pb-44">
          <div className="label mb-14 sm:mb-20 reveal">03 — Shot on our nights</div>
          <div className="grid grid-cols-12 gap-4 sm:gap-6">
            <figure className="group col-span-12 sm:col-span-7">
              <div className="reveal-img aspect-[4/5] overflow-hidden">
                <img src={moment('champagne-pool').src} alt="" className="w-full h-full object-cover grade" loading="lazy" />
              </div>
              <figcaption className="label mt-3">{moment('champagne-pool').place}</figcaption>
            </figure>
            <figure className="group col-span-8 col-start-5 sm:col-span-4 sm:col-start-9 sm:mt-48">
              <div className="reveal-img aspect-[3/4] overflow-hidden" style={{ ['--d' as string]: '0.15s' }}>
                <img src={moment('bottle-reveal').src} alt="" className="w-full h-full object-cover grade" loading="lazy" />
              </div>
              <figcaption className="label mt-3">{moment('bottle-reveal').place}</figcaption>
            </figure>
            <figure className="group col-span-10 sm:col-span-5 sm:col-start-3 sm:-mt-20">
              <div className="reveal-img aspect-square overflow-hidden">
                <img src={moment('crew-pool').src} alt="" className="w-full h-full object-cover grade" loading="lazy" />
              </div>
              <figcaption className="label mt-3">{moment('crew-pool').place}</figcaption>
            </figure>
            <div className="col-span-12 sm:col-span-4 sm:col-start-9 self-end reveal">
              <p className="serif text-3xl sm:text-4xl leading-tight">
                No staged campaigns. <em className="text-bone/55">Just the nights we host.</em>
              </p>
              <a href={BRAND_INFO.instagram} target="_blank" rel="noopener noreferrer" className="label !text-bone link-u inline-block mt-6">
                @scottsdalenights →
              </a>
            </div>
          </div>
        </section>

        {/* ============================= FILM BAND ============================= */}
        <section className="relative h-[80svh] overflow-hidden">
          <div className="reveal-img absolute inset-0">
            <AutoVideo src={SN_BRAND_REEL} className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-ink/45" />
          <button onClick={() => openStories(1)} className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 group">
            <span className="label mb-6">The Film</span>
            <span className="serif display-lg">
              This is <em>Scottsdale Nights.</em>
            </span>
            <span className="label !text-bone mt-10 link-u">Play the film</span>
          </button>
        </section>

        {/* ============================== 04 WEEK ============================== */}
        <section id="week" className="px-5 sm:px-10 py-28 sm:py-44 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-10 mb-14 sm:mb-20">
            <div className="lg:col-span-3 label reveal">04 — The Week</div>
            <h2 className="lg:col-span-9 serif display-lg reveal">
              Seven nights. <em className="text-bone/55">One list.</em>
            </h2>
          </div>
          <ul className="border-t hairline">
            {WEEKLY_EVENTS.map((d) => {
              const isTonight = d.day === tonight.day;
              return (
                <li key={d.day} className="border-b hairline reveal">
                  <button
                    onClick={() => reserve({ occasion: `${d.day}: ${d.slots.map((s) => s.venueName).join(' → ')}`, experience: 'Table & Bottle Service' })}
                    onMouseEnter={() => setHoverImg(d.slots[d.slots.length - 1]?.flyerImage ?? null)}
                    onMouseLeave={() => setHoverImg(null)}
                    className="group w-full grid grid-cols-12 items-baseline gap-4 py-5 sm:py-6 text-left"
                  >
                    <span className={`col-span-12 sm:col-span-4 serif text-3xl sm:text-5xl group-hover:italic transition-all ${isTonight ? '' : 'text-bone/80'}`}>
                      {d.day}
                      {isTonight && <span className="label !text-bone ml-4 align-middle">Tonight</span>}
                    </span>
                    <span className="col-span-12 sm:col-span-8 text-sm text-bone/55 group-hover:text-bone transition-colors">
                      {d.slots.map((s) => `${s.venueName.replace(' Scottsdale', '').replace('Dierks Bentley’s ', '')} ${s.time}`).join('  ·  ')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ============================ 05 SERVICES ============================ */}
        <section id="services" className="px-5 sm:px-10 pb-28 sm:pb-44 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-10 mb-14 sm:mb-20">
            <div className="lg:col-span-3 label reveal">05 — What we arrange</div>
            <h2 className="lg:col-span-9 serif display-lg reveal">
              One text. <em className="text-bone/55">Everything else.</em>
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-10">
            <div className="hidden lg:block lg:col-span-5">
              <div className="sticky top-28 aspect-[4/5] overflow-hidden">
                {SERVICES.map((s, i) => (
                  <img
                    key={s.title}
                    src={s.img}
                    alt=""
                    className={`absolute inset-0 w-full h-full object-cover grade transition-all duration-[1200ms] ease-[cubic-bezier(0.19,1,0.22,1)] ${
                      (openService ?? 0) === i ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                    }`}
                    loading="lazy"
                  />
                ))}
              </div>
            </div>
            <ul className="lg:col-span-7 border-t hairline">
              {SERVICES.map((s, i) => {
                const open = openService === i;
                return (
                  <li key={s.title} className="border-b hairline reveal">
                    <button
                      onClick={() => setOpenService(open ? null : i)}
                      onMouseEnter={() => setOpenService(i)}
                      className="w-full flex items-baseline gap-6 py-6 sm:py-8 text-left"
                      aria-expanded={open}
                    >
                      <span className="label tabular-nums w-6">{String(i + 1).padStart(2, '0')}</span>
                      <span className={`serif text-4xl sm:text-6xl transition-all duration-700 ${open ? 'italic' : 'text-bone/70'}`}>{s.title}</span>
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <div className="pl-12 pb-8 sm:pb-10 max-w-xl">
                          <img src={s.img} alt="" className="lg:hidden w-full aspect-[16/10] object-cover mb-6" loading="lazy" />
                          <p className="text-bone/70 leading-relaxed">{s.line}</p>
                          <p className="label mt-4">{s.names.join('  ·  ')}</p>
                          <button onClick={() => reserve({ experience: s.experience })} className="label !text-bone link-u mt-6">
                            Enquire →
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-16 reveal">
            <button onClick={() => setIndexOpen(true)} className="serif text-2xl sm:text-3xl link-u">
              Browse the index of {VENUES.length}+ featured venues →
            </button>
          </div>
        </section>

        {/* =========================== 06 WORLDWIDE =========================== */}
        <section id="worldwide" className="px-5 sm:px-10 pb-28 sm:pb-44 scroll-mt-20">
          <div className="label mb-10 sm:mb-14 reveal">06 — Worldwide</div>
          <p className="serif display-md leading-[1.15] reveal">
            {GLOBAL_CITIES.map((c, i) => (
              <React.Fragment key={c.id}>
                <button
                  onClick={() => reserve({ city: CITY_LABELS[c.id] ?? c.name, experience: 'Worldwide', occasion: `${CITY_LABELS[c.id] ?? c.name}` })}
                  onMouseEnter={() => setHoverImg(c.image)}
                  onMouseLeave={() => setHoverImg(null)}
                  className="hover:italic hover:text-bone text-bone/60 transition-all duration-500"
                >
                  {CITY_LABELS[c.id] ?? c.name}
                </button>
                {i < GLOBAL_CITIES.length - 1 && <span className="text-bone/20"> / </span>}
              </React.Fragment>
            ))}
          </p>
          <p className="text-bone/50 mt-10 max-w-md leading-relaxed reveal">
            The same number works in Las Vegas, Miami, Ibiza and Dubai. Tell us where you’ll be.
          </p>
        </section>

        {/* ============================== PRESS ============================== */}
        <section className="border-y hairline py-8 overflow-hidden">
          <div className="flex w-max marquee">
            {[0, 1].map((k) => (
              <div key={k} className="flex">
                {pressOutlets.map((o) => (
                  <a
                    key={`${k}-${o}`}
                    href={PRESS_ITEMS.find((p) => p.outlet.startsWith(o))?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="serif italic text-2xl sm:text-3xl text-bone/45 hover:text-bone px-8 sm:px-12 whitespace-nowrap transition-colors"
                  >
                    {o}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* ============================== CLOSE ============================== */}
        <section className="px-5 sm:px-10 pt-28 sm:pt-44 pb-20 text-center">
          <div className="label mb-8 reveal">Founded by {BRAND_INFO.founder} · {BRAND_INFO.founded}</div>
          <h2 className="serif display-xl reveal">
            See you
            <br />
            <em className="text-bone/70">tonight{first ? `, ${first}` : ''}.</em>
          </h2>

          {/* The pass */}
          <button
            onClick={() => reserve({ occasion: `${headliner?.venueName}, ${tonight.day} ${headliner?.time}`, experience: 'Table & Bottle Service' })}
            className="group mt-20 sm:mt-28 mx-auto w-full max-w-xl block reveal"
            aria-label="Send your pass to the host desk"
          >
            <div className="border hairline group-hover:border-bone/40 transition-colors flex items-stretch text-left">
              <div className="flex-1 min-w-0 p-5 sm:p-6">
                <div className="label">Scottsdale Nights · {tonight.day}</div>
                <div className="serif text-3xl sm:text-4xl mt-2 truncate">{guest?.name ?? 'Guest'}</div>
                <div className="label mt-2 truncate">
                  Party of {guest?.party ?? 2} · {headliner?.venueName.replace(' Scottsdale', '')} · {headliner?.time}
                </div>
              </div>
              <div className="w-24 sm:w-32 border-l border-dashed hairline flex items-center justify-center p-4">
                <div className="flex items-stretch gap-[1.5px] h-14 overflow-hidden">
                  {bars(guest?.name ?? 'sn').map((w, i) => (
                    <span key={i} className="bg-bone/80" style={{ width: w }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="label mt-4 group-hover:!text-bone transition-colors">Tap to send to the host desk</div>
          </button>

          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6 reveal">
            <a href={`sms:+${BRAND_INFO.phoneRaw}`} className="px-10 py-4 bg-bone text-ink label !text-ink hover:bg-white transition-colors">
              Text {BRAND_INFO.phone}
            </a>
            <button onClick={() => reserve()} className="label !text-bone link-u">
              Or reserve online
            </button>
          </div>
        </section>

        {/* ============================== FOOTER ============================== */}
        <footer className="px-5 sm:px-10 pt-14 pb-28 sm:pb-12 border-t hairline">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
            <div>
              <div className="label mb-3">Contact</div>
              <a href={`tel:${BRAND_INFO.phoneRaw}`} className="block link-u w-fit">{BRAND_INFO.phone}</a>
              <a href={`mailto:${BRAND_INFO.email}`} className="block link-u w-fit mt-1">{BRAND_INFO.email}</a>
            </div>
            <div>
              <div className="label mb-3">Follow</div>
              <a href={BRAND_INFO.instagram} target="_blank" rel="noopener noreferrer" className="block link-u w-fit">Instagram</a>
              <a href={BRAND_INFO.youtube} target="_blank" rel="noopener noreferrer" className="block link-u w-fit mt-1">YouTube</a>
              <a href={BRAND_INFO.facebook} target="_blank" rel="noopener noreferrer" className="block link-u w-fit mt-1">Facebook</a>
            </div>
            <div>
              <div className="label mb-3">Elsewhere</div>
              <a href={BRAND_INFO.goodnightStayUrl} target="_blank" rel="noopener noreferrer" className="block link-u w-fit">Villas</a>
              <a href={BRAND_INFO.merchStore} target="_blank" rel="noopener noreferrer" className="block link-u w-fit mt-1">Merch</a>
              <a href={BRAND_INFO.pitchDeckEmbedUrl} target="_blank" rel="noopener noreferrer" className="block link-u w-fit mt-1">Partners</a>
            </div>
            <div>
              <div className="label mb-3">Office</div>
              <p className="text-bone/60">{BRAND_INFO.address}</p>
            </div>
          </div>
          <div className="mt-14 flex flex-col sm:flex-row justify-between gap-3 label">
            <span>© {now.getFullYear()} Scottsdale Nights</span>
            {guest && (
              <button
                onClick={() => {
                  setReturning(null);
                  setEntered(false);
                }}
                className="link-u w-fit"
              >
                Not {first}?
              </button>
            )}
          </div>
        </footer>
      </main>

      {/* Mobile: quiet sticky reserve bar after the hero */}
      <div
        className={`sm:hidden fixed bottom-0 inset-x-0 z-30 bg-ink/85 backdrop-blur-xl border-t hairline transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
          pastHero && entered ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="px-5 h-16 flex items-center justify-between">
          <div className="min-w-0">
            <div className="label">Tonight</div>
            <div className="text-sm truncate">
              {headliner?.venueName.replace(' Scottsdale', '')} · {headliner?.time}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => openConcierge('concierge', true)}
              className="group px-3.5 py-3 border hairline text-bone inline-flex items-center gap-2"
              aria-label="Talk to Concierge"
            >
              <LiveGlyph className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => reserve({ occasion: `${headliner?.venueName}, ${tonight.day} ${headliner?.time}`, experience: 'Table & Bottle Service' })}
              className="px-6 py-3 bg-bone text-ink label !text-ink"
            >
              Reserve
            </button>
          </div>
        </div>
      </div>

      {/* Overlays */}
      <ConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        initialTab={conciergeTab}
        initialVoice={conciergeVoice}
        guestName={guest?.name}
        guestParty={guest?.party}
        initialEvening={SHARE_PARAMS.evening ?? 'bachelorette'}
        todayDay={tonight.day}
        ledger={ledger}
        onLedgerChange={handleLedgerChange}
        syncChannel={syncChannel}
      />

      <Reserve open={reserveOpen} onClose={() => setReserveOpen(false)} prefill={prefill} guestName={guest?.name} guestParty={guest?.party} />

      <IndexOverlay
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        onVenue={(v) => setDossier(v)}
        onName={(n) => {
          setIndexOpen(false);
          reserve({ occasion: n });
        }}
        setHoverImg={setHoverImg}
      />

      <VenueDossierModal
        venue={dossier}
        onClose={() => setDossier(null)}
        onBookVenue={(v) => {
          setIndexOpen(false);
          reserve({
            occasion: v.name,
            experience:
              v.category === 'restaurants' ? 'Dinner Reservation'
              : v.category === 'hotels' ? 'Private Villa'
              : v.category === 'golf' ? 'Golf & Desert'
              : 'Table & Bottle Service',
          });
        }}
      />

      <VipStoriesModal
        highlights={highlights}
        initialHighlight={storyIdx}
        isOpen={storiesOpen}
        onClose={() => setStoriesOpen(false)}
        onBook={(label) => reserve({ occasion: label })}
      />

      {!entered && (
        <EntryRitual
          dayLabel={`${tonight.day}${afterMidnight ? ', late' : ''}`}
          returningGuest={returning}
          invited={Boolean(INVITE) && returning === INVITE}
          onEnter={enter}
        />
      )}
    </>
  );
}

export function App() {
  if (SHARE_PARAMS.hostMode && SHARE_PARAMS.roomId) {
    return <HostMobilePage roomId={SHARE_PARAMS.roomId} />;
  }
  return <MainSite />;
}

export default App;
