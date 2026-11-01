// =============================================================================
// SCOTTSDALE NIGHTS — FIRST-PARTY BRAND MEDIA
// Every asset below is hosted by Scottsdale Nights on scottsdalenights.com
// (gallery, /booknow background reel, and official logo).
//
// Gallery is intentionally curated: lead with crowd energy, bottle moments,
// pool days, groups & dining — racier promo shots are kept out of the site.
//
// ➜ INSTAGRAM REELS: Instagram blocks scraping/hotlinking (CDN links expire),
//   so export reels from @scottsdalenights as MP4s, drop them in
//   /public/media/ig/ and list them in INSTAGRAM_REELS below. They will
//   automatically appear in the "The Nights" story highlight and the home reel.
// =============================================================================

import { WEEKLY_EVENTS, WeeklyEventItem } from './scottsdaleData';

const IMG = (id: string, ext = 'jpeg', w = 1200) =>
  `https://images.leadconnectorhq.com/image/f_webp/q_80/r_${w}/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/${id}.${ext}`;
const VID = (id: string) =>
  `https://storage.googleapis.com/msgsndr/X6qJ3B6DX2gMthYbfVYp/media/${id}.mp4`;

export const SN_LOGO_WHITE = IMG('6809c17c0ddda01778e508cb', 'png', 800);
export const SN_TAGLINE = 'Your Lifestyle Concierge';

// Official Scottsdale Nights brand reel (scottsdalenights.com/booknow background)
export const SN_BRAND_REEL = VID('689bcfa73587f1e0ff5a8b46');
export const SN_OLD_TOWN_REEL = VID('68a50878afed751f2904b401');
export const SN_CAKE_REEL = VID('69055603edf4201ab8a258d5');
export const SN_ELHEFE_REEL = VID('6907c21f05f275664f4b4861');

// Black & white Old Town canal at night — editorial poster frame
export const SN_OLD_TOWN_NOIR = IMG('6839fe3328db049ed6843be8');

export interface InstagramReel {
  src: string; // e.g. '/media/ig/sunday-funday.mp4'
  poster?: string;
  caption: string;
}

// Add exported @scottsdalenights reels here (see note at top of file).
export const INSTAGRAM_REELS: InstagramReel[] = [];

export interface SNMoment {
  id: string;
  src: string;
  caption: string;
  place: string;
  tall?: boolean;
}

// Curated first-party moments from scottsdalenights.com/gallery
export const SN_MOMENTS: SNMoment[] = [
  { id: 'champagne-pool', src: IMG('689a61f48d98cfb554c4b543'), caption: 'Champagne at the pool party', place: 'Dayclub Takeover', tall: true },
  { id: 'bottle-reveal', src: IMG('689a5ec18d98cf43b6c443b9'), caption: 'The bottle presentation', place: 'Old Town, After Dark', tall: true },
  { id: 'crew-pool', src: IMG('689a61f488c2d64679b76942'), caption: 'Bachelor weekend, poolside', place: 'Private Group' },
  { id: 'espresso', src: IMG('689a5ec11636d2e4b82d5cac'), caption: 'First round of the night', place: 'Pre-Game Dinner' },
  { id: 'cowgirls', src: IMG('689a5ec1af2898b8f8d92fef'), caption: 'Bachelorette weekend, day one', place: 'Rooftop Day Party', tall: true },
  { id: 'brunch', src: IMG('689a5ec1d7fbafa1d0279853'), caption: 'Sunday brunch spread', place: 'Sunday Funday' },
  { id: 'pool-day', src: IMG('689a61f488c2d62e2ab76943'), caption: 'Pool day in the desert sun', place: 'Resort Cabana' },
  { id: 'dining-room', src: IMG('689a5ec181927378cdc6b85d'), caption: 'Golden hour tables', place: 'Dinner Reservation', tall: true },
  { id: 'tacos', src: IMG('689a5ec1924ed978701c569f'), caption: 'Late-night tacos', place: 'Saddlebag Trail' },
];

// Official Scottsdale Nights promo flyers (with SN VIP lines)
export const SN_FLYERS = [
  { id: 'riot-sunday', src: IMG('689a5ec15cdebf3b2809ce58'), caption: 'Sundays with Aaron Michael at Riot House' },
  { id: 'hefe-tuesday', src: IMG('689a61f45cdebfedaa0a4e64'), caption: 'Boss Tuesdays at El Hefe' },
];

// ---------------------------------------------------------------------------
// STORY HIGHLIGHTS (@scottsdalenights)
// ---------------------------------------------------------------------------
export interface StoryFrame {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  caption: string;
  kicker: string;
  cta?: string;
}

export interface StoryHighlight {
  id: string;
  label: string;
  cover: string;
  frames: StoryFrame[];
}

export function getStoryHighlights(tonight: WeeklyEventItem): StoryHighlight[] {
  const igFrames: StoryFrame[] = INSTAGRAM_REELS.map((r) => ({
    type: 'video',
    src: r.src,
    poster: r.poster,
    caption: r.caption,
    kicker: '@scottsdalenights',
  }));

  return [
    {
      id: 'tonight',
      label: 'Tonight',
      cover: tonight.slots[0]?.flyerImage || SN_MOMENTS[0].src,
      frames: tonight.slots.map((s) => ({
        type: 'image' as const,
        src: s.flyerImage,
        caption: `${s.venueName} · ${s.time}`,
        kicker: `${tonight.day} on the list`,
        cta: s.venueName,
      })),
    },
    {
      id: 'the-nights',
      label: 'The Nights',
      cover: SN_MOMENTS[0].src,
      frames: [
        ...igFrames,
        { type: 'video', src: SN_OLD_TOWN_REEL, caption: 'Old Town, after dark.', kicker: 'Saddlebag Trail', cta: 'Old Town VIP Table' },
        { type: 'image', src: SN_MOMENTS[1].src, caption: 'Every table gets a moment.', kicker: 'Bottle Service', cta: 'VIP Bottle Service' },
        { type: 'image', src: SN_MOMENTS[0].src, caption: 'Saturdays by the pool.', kicker: 'Dayclubs', cta: 'Dayclub Cabana' },
        { type: 'video', src: SN_CAKE_REEL, caption: 'Thursdays & Saturdays at CAKE.', kicker: 'On the list', cta: 'CAKE Nightclub' },
      ],
    },
    {
      id: 'bottles',
      label: 'Bottles',
      cover: SN_MOMENTS[1].src,
      frames: [
        { type: 'image', src: SN_MOMENTS[1].src, caption: 'Every table gets a moment.', kicker: 'Bottle Service', cta: 'VIP Bottle Service' },
      ],
    },
    {
      id: 'pool-days',
      label: 'Pool Days',
      cover: SN_MOMENTS[0].src,
      frames: [
        { type: 'image', src: SN_MOMENTS[0].src, caption: 'Pop it at the pool.', kicker: 'Dayclubs', cta: 'Dayclub Cabana' },
        { type: 'image', src: SN_MOMENTS[6].src, caption: 'Desert sun, cold drinks.', kicker: 'Cabanas', cta: 'Resort Cabana' },
        { type: 'image', src: SN_MOMENTS[2].src, caption: 'The crew, poolside.', kicker: 'Bachelor Weekends', cta: 'Bachelor Weekend' },
      ],
    },
    {
      id: 'groups',
      label: 'Weekends',
      cover: SN_MOMENTS[4].src,
      frames: [
        { type: 'image', src: SN_MOMENTS[4].src, caption: 'Bachelorette weekend, day one.', kicker: 'Group Takeovers', cta: 'Bachelorette Weekend' },
        { type: 'image', src: SN_MOMENTS[2].src, caption: 'Bachelor weekend, handled.', kicker: 'Group Takeovers', cta: 'Bachelor Weekend' },
      ],
    },
    {
      id: 'tables',
      label: 'Dinner',
      cover: SN_MOMENTS[7].src,
      frames: [
        { type: 'image', src: SN_MOMENTS[7].src, caption: 'The table you couldn’t get.', kicker: 'Reservations', cta: 'Dinner Reservation' },
        { type: 'image', src: SN_MOMENTS[3].src, caption: 'Espresso martinis first.', kicker: 'Pre-Game', cta: 'Dinner Reservation' },
        { type: 'image', src: SN_MOMENTS[5].src, caption: 'Sunday brunch, done right.', kicker: 'Brunch', cta: 'Sunday Brunch' },
      ],
    },
    {
      id: 'flyers',
      label: 'Residencies',
      cover: SN_FLYERS[0].src,
      frames: SN_FLYERS.map((f) => ({
        type: 'image' as const,
        src: f.src,
        caption: f.caption,
        kicker: 'Weekly Residency',
        cta: f.caption,
      })),
    },
  ];
}

// ---------------------------------------------------------------------------
// "TONIGHT" — real weekly lineup resolved against the visitor's clock
// ---------------------------------------------------------------------------
const DAY_NAMES: WeeklyEventItem['day'][] = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export function getTonight(now = new Date()): { event: WeeklyEventItem; afterMidnight: boolean } {
  // Before 4 AM the night is still the previous calendar day's night.
  const afterMidnight = now.getHours() < 4;
  const dayIdx = (now.getDay() + (afterMidnight ? 6 : 0)) % 7;
  const event = WEEKLY_EVENTS.find((e) => e.day === DAY_NAMES[dayIdx]) || WEEKLY_EVENTS[5];
  return { event, afterMidnight };
}

function parseSlotMinutes(time: string): number {
  const m = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 21 * 60;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return h * 60 + parseInt(m[2], 10);
}

export function slotStatus(time: string, now = new Date(), afterMidnight = false): string {
  const nowMin = now.getHours() * 60 + now.getMinutes() + (afterMidnight ? 24 * 60 : 0);
  const diff = parseSlotMinutes(time) - nowMin;
  if (diff > 0) {
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return h > 0 ? `Doors in ${h}h ${m}m` : `Doors in ${m}m`;
  }
  if (diff > -300) return 'Live now';
  return 'Wrapped';
}

