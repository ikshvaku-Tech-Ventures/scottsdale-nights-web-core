import { BRAND_INFO, WEEKLY_EVENTS, VENUES } from '../data/scottsdaleData';

export const DEMO_SMS_NUMBER = '16825592389';
export const DEMO_SMS_DISPLAY = '+1 (682) 559-2389';
export const GEM_SMS_NUMBER = BRAND_INFO.phoneRaw;
export const GEM_SMS_DISPLAY = BRAND_INFO.phone;
export const HOSTED_TABLE_RATE = 150;

export type EveningKey = 'bachelorette' | 'bachelor' | 'sunday' | 'tonight';

export interface HouseLedgerEntry {
  id: string;
  name: string;
  tables: number;
}

export interface BlueprintZone {
  id: number;
  roman: string;
  name: string;
  shortLabel: string;
  minSpend: number;
  bottles: string;
  idealGuests: string;
}

export const BLUEPRINT_ZONES: BlueprintZone[] = [
  {
    id: 0,
    roman: 'I',
    name: "Owner's Stage Box",
    shortLabel: "I · Owner's Box",
    minSpend: 4000,
    bottles: '6–10 bottles',
    idealGuests: '12–25 guests',
  },
  {
    id: 1,
    roman: 'II',
    name: 'Center Dancefloor Pit',
    shortLabel: 'II · Pit',
    minSpend: 2500,
    bottles: '4–6 bottles',
    idealGuests: '8–15 guests',
  },
  {
    id: 2,
    roman: 'III',
    name: 'Elevated Gallery',
    shortLabel: 'III · Elevated',
    minSpend: 1500,
    bottles: '2–4 bottles',
    idealGuests: '5–12 guests',
  },
  {
    id: 3,
    roman: 'IV',
    name: 'Patio & Terrace',
    shortLabel: 'IV · Patio',
    minSpend: 2000,
    bottles: 'magnums & towers',
    idealGuests: '8–20 guests',
  },
];

export const DEFAULT_HOUSE_LEDGER: HouseLedgerEntry[] = [
  { id: 'riothouse', name: 'Riot House', tables: 2 },
  { id: 'casaamigos', name: 'Casa Amigos', tables: 1 },
  { id: 'cake', name: 'CAKE', tables: 0 },
  { id: 'whiskeyrow', name: 'Whiskey Row', tables: 3 },
];

export interface GuestDossier {
  name: string;
  party: number;
  men?: number;
  women?: number;
  day?: string;
  occasion?: EveningKey;
  venues: string[];
  zoneId: number;
  notes?: string;
}

export type EscalationReason = 'negotiation' | 'live_hold' | 'hosted_table' | 'high_value';

export interface EscalationBrief {
  id: string;
  reason: EscalationReason;
  guestName: string;
  party: number;
  men?: number;
  women?: number;
  day: string;
  occasion?: EveningKey;
  venues: string[];
  zoneName: string;
  minSpend: number;
  summary: string;
  createdAt: number;
}

export interface ItinerarySlot {
  time: string;
  venue: string;
  note: string;
  availabilityNote?: string;
  soldOut?: boolean;
}

export interface SteeringResult {
  soldOutRequested: string[];
  openRecommendations: HouseLedgerEntry[];
  summaryLine: string;
}

export interface ChatMessage {
  id: string;
  role: 'guest' | 'desk' | 'gem';
  senderLabel: string;
  text: string;
  spoken?: boolean;
  escalation?: EscalationBrief;
  timestamp: number;
}

export interface ShareParams {
  hostMode: boolean;
  roomId?: string;
  guestName?: string;
  party?: number;
  evening?: EveningKey;
}

const KNOWN_VENUES: { match: RegExp; canonical: string }[] = [
  { match: /\briot\s*house\b/i, canonical: 'Riot House' },
  { match: /\bcasa\s*amigos\b/i, canonical: 'Casa Amigos' },
  { match: /\bcake\b/i, canonical: 'CAKE' },
  { match: /\bwhiskey\s*row\b/i, canonical: 'Whiskey Row' },
  { match: /\bel\s*hefe\b/i, canonical: 'El Hefe' },
  { match: /\bbottled\s*blonde\b/i, canonical: 'Bottled Blonde' },
  { match: /\bmaya\b/i, canonical: 'Maya Day + Night' },
  { match: /\bhifi\b/i, canonical: 'HiFi Scottsdale' },
  { match: /\btoca\s*madera\b/i, canonical: 'Toca Madera' },
  { match: /\bmastro'?s\b/i, canonical: "Mastro's City Hall" },
  { match: /\bsteak\s*44\b/i, canonical: 'Steak 44' },
  { match: /\bcatch\b/i, canonical: 'CATCH Scottsdale' },
  { match: /\bnobu\b/i, canonical: 'Nobu Scottsdale' },
  { match: /\bcala\b/i, canonical: 'Cala Scottsdale' },
  { match: /\btroon\s*north\b/i, canonical: 'Troon North' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export function getZoneById(zoneId: number): BlueprintZone {
  return BLUEPRINT_ZONES.find((z) => z.id === zoneId) ?? BLUEPRINT_ZONES[1];
}

export function formatPerGuestSplit(minSpend: number, party: number): string {
  const safeParty = Math.max(1, party);
  const amount = Math.round(minSpend / safeParty);
  return `$${amount.toLocaleString()} per guest`;
}

export function parseGuestMessage(text: string, current: GuestDossier): GuestDossier {
  const next: GuestDossier = { ...current, venues: [...current.venues] };

  // Men / women split
  const womenMatch = text.match(/(\d+)\s*(?:girls?|women|ladies|gals|females?)\b/i);
  const menMatch = text.match(/(\d+)\s*(?:guys?|men|dudes|boys|gentlemen|males?)\b/i);
  if (womenMatch) next.women = parseInt(womenMatch[1], 10);
  if (menMatch) next.men = parseInt(menMatch[1], 10);

  if (womenMatch || menMatch) {
    const total = (next.women ?? 0) + (next.men ?? 0);
    if (total > 0) next.party = Math.min(60, total);
  } else {
    const partyMatch =
      text.match(/\bparty\s+of\s+(\d+)\b/i) ||
      text.match(/\b(\d+)\s+of\s+us\b/i) ||
      text.match(/\b(?:group\s+of|crew\s+of|about|for)\s+(\d+)\b/i) ||
      text.match(/\b(\d+)\s+(?:guests?|people|ppl|friends)\b/i);
    if (partyMatch) {
      const parsed = parseInt(partyMatch[1], 10);
      if (parsed >= 1 && parsed <= 60) next.party = parsed;
    }
  }

  // Day detection
  for (const day of DAYS) {
    if (new RegExp(`\\b${day}\\b`, 'i').test(text)) {
      next.day = day;
      break;
    }
  }
  if (!next.day && /\btonight\b/i.test(text)) {
    next.day = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  }

  // Occasion detection
  if (/\bbachelorette\b/i.test(text)) {
    next.occasion = 'bachelorette';
  } else if (/\bbachelor\b/i.test(text)) {
    next.occasion = 'bachelor';
  } else if (/\bsunday\s*funday\b/i.test(text) || (next.day === 'Sunday' && /\bday|pool|patio\b/i.test(text))) {
    next.occasion = 'sunday';
  }

  // Mentioned venues
  const newlyMentioned: string[] = [];
  for (const entry of KNOWN_VENUES) {
    if (entry.match.test(text)) {
      newlyMentioned.push(entry.canonical);
      if (!next.venues.includes(entry.canonical)) {
        next.venues.push(entry.canonical);
      }
    }
  }

  // Zone inference
  if (/\b(?:patio|pool|poolside|cabana|terrace|dayclub)\b/i.test(text)) {
    next.zoneId = 3;
  } else if (/\b(?:owner'?s?\s*box|stage\s*box|dj\s*booth)\b/i.test(text)) {
    next.zoneId = 0;
  } else if (/\b(?:pit|center\s*floor|dance\s*floor)\b/i.test(text)) {
    next.zoneId = 1;
  } else if (/\b(?:elevated|gallery|tap\s*booth|banquette)\b/i.test(text)) {
    next.zoneId = 2;
  } else if (next.party >= 12) {
    next.zoneId = 0;
  } else if (next.party >= 8) {
    next.zoneId = 1;
  } else if (next.party >= 5 || newlyMentioned.length > 0) {
    next.zoneId = 2;
  }

  return next;
}

function joinNames(names: string[]): string {
  if (names.length === 0) return 'our waitlist';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function selectSteeringVenues(
  requestedVenues: string[],
  ledger: HouseLedgerEntry[]
): SteeringResult {
  const soldOutRequested: string[] = [];

  for (const req of requestedVenues) {
    const match = ledger.find(
      (entry) =>
        entry.name.toLowerCase() === req.toLowerCase() ||
        req.toLowerCase().includes(entry.name.toLowerCase()) ||
        entry.name.toLowerCase().includes(req.toLowerCase())
    );
    if (match && match.tables === 0 && !soldOutRequested.includes(match.name)) {
      soldOutRequested.push(match.name);
    }
  }

  const openRecommendations = ledger
    .filter((entry) => entry.tables > 0)
    .sort((a, b) => a.tables - b.tables);

  const summaryLine = openRecommendations.length
    ? `The desk will guide new Friday enquiries toward ${joinNames(openRecommendations.slice(0, 2).map((v) => v.name))}.`
    : 'All rooms are currently marked full. New Friday enquiries will be placed on the waitlist.';

  return { soldOutRequested, openRecommendations, summaryLine };
}

export function detectEscalation(text: string, dossier: GuestDossier): EscalationReason | null {
  if (/\b(?:waive|discount|lower|flexibility|less|drop|negotiate|comp|free)\b.*\b(?:min|minimum|bottle|spend|table|cover)\b|\b(?:minimum|min)\b.*\b(?:lower|drop|waive|flex|less|discount)\b|\bcustom\s+minimum\b/i.test(text)) {
    return 'negotiation';
  }

  if (/\b(?:hold|lock|reserve|book)\b|\b(?:led\s*sign|custom\s*sign|signage|pyro|sparkler|bottle\s*parade|specific\s*booth|booth\s*\d)\b/i.test(text)) {
    return 'live_hold';
  }

  if (dossier.party <= 4 && /\b(?:hosted\s*table|join\s*a\s*table|share\s*a\s*table|small\s*group|only\s*[1-4]|just\s*[1-4])\b/i.test(text)) {
    return 'hosted_table';
  }

  const zone = getZoneById(dossier.zoneId);
  const explicitHighValue = /\b(?:buyout|villa|mansion|private\s*chef|yacht|jet)\b/i.test(text);
  const infoOnly = /\b(?:dress\s*code|what\s*to\s*wear|hours|open|address|where\s*is|promo\s*code|villa\s*code|parking|cover)\b/i.test(text);

  if (explicitHighValue) return 'high_value';
  if (!infoOnly && (dossier.party >= 10 || (dossier.party >= 8 && zone.minSpend >= 2500))) {
    return 'high_value';
  }

  return null;
}

function getLedgerAvailabilityNote(venueName: string, ledger: HouseLedgerEntry[]): { note?: string; soldOut?: boolean } {
  const found = ledger.find(
    (entry) =>
      venueName.toLowerCase().includes(entry.name.toLowerCase()) ||
      entry.name.toLowerCase().includes(venueName.toLowerCase())
  );
  if (!found) return {};
  if (found.tables === 0) return { note: 'Waitlist only', soldOut: true };
  return {
    note: found.tables === 1 ? '1 table open' : `${found.tables} tables open`,
    soldOut: false,
  };
}

export function buildItinerary(
  occasion: EveningKey,
  ledger: HouseLedgerEntry[],
  todayDay?: string
): ItinerarySlot[] {
  if (occasion === 'bachelorette') {
    const raw: ItinerarySlot[] = [
      { time: '8:00 PM', venue: 'Toca Madera', note: 'Patio dining and mezcal cocktails' },
      { time: '10:30 PM', venue: 'Riot House', note: 'Center floor booth, escorted arrival' },
      { time: 'Sat · 6:00 PM', venue: 'Whiskey Row', note: 'Early evening stage booths' },
      { time: 'Sun · 3:00 PM', venue: 'Bottled Blonde → El Hefe', note: 'Patio afternoon into late night' },
    ];
    return raw.map((s) => {
      const avail = getLedgerAvailabilityNote(s.venue, ledger);
      return { ...s, availabilityNote: avail.note, soldOut: avail.soldOut };
    });
  }

  if (occasion === 'bachelor') {
    const raw: ItinerarySlot[] = [
      { time: '8:30 PM', venue: "Mastro's City Hall", note: 'Private corner table, steakhouse service' },
      { time: '10:30 PM', venue: 'Casa Amigos', note: 'Elevated booth overlooking the room' },
      { time: 'Sat · 9:00 AM', venue: 'Troon North', note: 'Morning tee time and car at the curb' },
      { time: 'Sat · 10:00 PM', venue: 'CAKE Nightclub', note: 'Main room table and bottle presentation' },
    ];
    return raw.map((s) => {
      const avail = getLedgerAvailabilityNote(s.venue, ledger);
      return { ...s, availabilityNote: avail.note, soldOut: avail.soldOut };
    });
  }

  if (occasion === 'sunday') {
    const raw: ItinerarySlot[] = [
      { time: '1:00 PM', venue: 'Maya Day + Night', note: 'Shaded poolside cabana and chilled rosé' },
      { time: '3:00 PM', venue: 'Bottled Blonde', note: 'Open-air tables on the terrace' },
      { time: '7:00 PM', venue: 'El Hefe', note: 'Main floor for Super Sunday' },
      { time: '9:30 PM', venue: 'Riot House', note: 'Closing set and late-night booths' },
    ];
    return raw.map((s) => {
      const avail = getLedgerAvailabilityNote(s.venue, ledger);
      return { ...s, availabilityNote: avail.note, soldOut: avail.soldOut };
    });
  }

  // 'tonight' — pulled directly from WEEKLY_EVENTS
  const weekday = todayDay ?? new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const dayData = WEEKLY_EVENTS.find((d) => d.day.toLowerCase() === weekday.toLowerCase()) ?? WEEKLY_EVENTS[4];
  return dayData.slots.map((slot) => {
    const cleanName = slot.venueName.replace(' Scottsdale', '');
    const avail = getLedgerAvailabilityNote(cleanName, ledger);
    return {
      time: slot.time,
      venue: cleanName,
      note: slot.perks,
      availabilityNote: avail.note,
      soldOut: avail.soldOut,
    };
  });
}

export function buildSmsBrief(brief: EscalationBrief): string {
  const ratio =
    brief.men !== undefined || brief.women !== undefined
      ? ` (${brief.women ?? 0}W / ${brief.men ?? 0}M)`
      : '';
  const venueStr = brief.venues.length ? brief.venues.join(' → ') : 'Open recommendation';
  const occasionStr = brief.occasion ? ` · ${brief.occasion}` : '';
  const minStr =
    brief.reason === 'hosted_table'
      ? `Hosted table ~$${HOSTED_TABLE_RATE}/guest`
      : `$${brief.minSpend.toLocaleString()} min`;

  return `Scottsdale Nights — ${brief.guestName} · Party of ${brief.party}${ratio} · ${brief.day}${occasionStr} — ${venueStr} · ${brief.zoneName} (${minStr}). ${brief.summary}`;
}

export function buildSmsHref(phoneRaw: string, brief: EscalationBrief): string {
  const cleanPhone = phoneRaw.replace(/[^\d]/g, '');
  return `sms:+${cleanPhone}?&body=${encodeURIComponent(buildSmsBrief(brief))}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateConciergeReply(
  text: string,
  currentDossier: GuestDossier,
  ledger: HouseLedgerEntry[]
): {
  replyText: string;
  dossier: GuestDossier;
  escalation: EscalationBrief | null;
  steering: SteeringResult;
} {
  const dossier = parseGuestMessage(text, currentDossier);
  const mentionedNow = KNOWN_VENUES.filter((v) => v.match.test(text)).map((v) => v.canonical);
  const steering = selectSteeringVenues(mentionedNow.length ? mentionedNow : dossier.venues, ledger);
  const zone = getZoneById(dossier.zoneId);
  const reason = detectEscalation(text, dossier);
  const day = dossier.day ?? 'Friday';

  let replyText = '';

  // Direct informational answers first (no forced escalation)
  if (/\bdress\s*code|what\s*to\s*wear\b/i.test(text) && !reason) {
    replyText =
      'Upscale night-out attire across Old Town — cocktail dresses, tailored shirts, clean sneakers or dress shoes. No athletic shorts, sandals, or oversized jerseys at the door.';
  } else if (/\b(?:villas?|airbnb|goodnight|promo\s*code|private\s+house|rental\s+house|rent\s+a\s+house)\b/i.test(text) && !/\bbuyout\b/i.test(text)) {
    replyText =
      'Through GoodNight Stay we have 200+ private homes in Scottsdale and Nashville. Use code SCOTTSDALENIGHTS directly, or tell me your weekend dates and we can coordinate private chefs and stocked bars.';
  } else if (reason === 'negotiation') {
    replyText =
      'Minimum adjustments are handled directly by Gem Ray so we can offer the right placement for the room. I have passed your party details to him now.';
  } else if (reason === 'hosted_table' || (dossier.party <= 4 && /\bhosted|share\s*a\s*table|only\s*[1-4]|just\s*[1-4]\b/i.test(text))) {
    const rec = steering.openRecommendations.slice(0, 2).map((v) => v.name);
    const rooms = rec.length ? joinNames(rec) : 'Riot House and Casa Amigos';
    replyText = `Of course. For parties of four or fewer, join our hosted table at ${rooms} — $${HOSTED_TABLE_RATE} per guest, expedited entry and shared service.`;
  } else if (steering.soldOutRequested.length > 0) {
    const sold = joinNames(steering.soldOutRequested);
    const open = steering.openRecommendations.slice(0, 2).map((v) => v.name);
    const altText = open.length
      ? `${joinNames(open)} still have tables open for ${day}`
      : 'our waitlist is open across Old Town';
    replyText = `${sold} is currently full for ${day} (waitlist only). ${altText} — ${zone.name} sits at $${zone.minSpend.toLocaleString()} minimum (${formatPerGuestSplit(zone.minSpend, dossier.party)}).`;
  } else if (/\bwhere\b|\brecommend|\bsuggest|\blineup|\btonight|\bweek\b/i.test(text) && mentionedNow.length === 0) {
    const open = steering.openRecommendations.slice(0, 2);
    if (open.length) {
      const names = joinNames(open.map((v) => v.name));
      replyText = `For ${day}, I would place your party at ${names}. ${zone.name} starts at $${zone.minSpend.toLocaleString()} minimum — ${formatPerGuestSplit(zone.minSpend, dossier.party)} with ${zone.bottles}.`;
    } else {
      replyText = `All listed rooms are marked full for ${day}. Leave your details and Gem will confirm waitlist movement directly.`;
    }
  } else if (/\b(?:dinner|steak|eat|restaurant)\b/i.test(text) && mentionedNow.length === 0) {
    replyText =
      'For dinner before Old Town, our regular tables are Toca Madera, Mastro’s City Hall, Steak 44, CATCH Scottsdale, and Nobu. Tell me the time and party size and we will sequence the evening.';
  } else if (mentionedNow.length > 0 || reason === 'live_hold' || reason === 'high_value') {
    const selectedVenue = VENUES.find((v) =>
      mentionedNow.some((m) => v.name.toLowerCase().includes(m.toLowerCase()))
    );
    const targetLabel = mentionedNow.length ? joinNames(mentionedNow) : selectedVenue?.name ?? 'Riot House';
    const openHint =
      steering.openRecommendations.length > 0 && !mentionedNow.length
        ? ` (${steering.openRecommendations[0].name} has ${steering.openRecommendations[0].tables} open)`
        : '';
    replyText = `Noted for ${day} — ${targetLabel}${openHint}. ${zone.name} sits at $${zone.minSpend.toLocaleString()} minimum — ${formatPerGuestSplit(zone.minSpend, dossier.party)} across your party of ${dossier.party}, with ${zone.bottles} and escorted arrival.`;
  } else {
    const open = steering.openRecommendations.slice(0, 2).map((v) => v.name);
    const rec = open.length ? joinNames(open) : 'our waitlist';
    replyText = `Noted. For ${day} we are holding availability at ${rec}. I will keep this with your evening notes for Gem.`;
  }

  let escalation: EscalationBrief | null = null;
  if (reason) {
    const summaryMap: Record<EscalationReason, string> = {
      negotiation: 'Asked for minimum flexibility — Gem approval required.',
      live_hold: 'Requested live table placement or custom presentation.',
      hosted_table: `Party of ${dossier.party} requesting seated access at the hosted table.`,
      high_value: `High-priority enquiry (${dossier.party} guests, $${zone.minSpend.toLocaleString()} tier).`,
    };
    escalation = {
      id: makeId('esc'),
      reason,
      guestName: dossier.name || 'Guest',
      party: dossier.party,
      men: dossier.men,
      women: dossier.women,
      day,
      occasion: dossier.occasion,
      venues: mentionedNow.length ? mentionedNow : dossier.venues.slice(-2),
      zoneName: zone.name,
      minSpend: zone.minSpend,
      summary: summaryMap[reason],
      createdAt: Date.now(),
    };
  }

  return { replyText, dossier, escalation, steering };
}

export function timeGreeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h < 4) return 'Still out';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function buildConciergeWelcome(
  firstName: string | undefined,
  todayDay: string,
  ledger: HouseLedgerEntry[],
  now: Date = new Date()
): string {
  const cleanFirst = firstName?.trim().split(/\s+/)[0] || '';
  const lead = cleanFirst ? `${timeGreeting(now)}, ${cleanFirst}.` : `${timeGreeting(now)}.`;
  const steering = selectSteeringVenues([], ledger);
  const openNames = steering.openRecommendations
    .slice(0, 2)
    .map((v) => v.name)
    .join(' and ');
  return openNames
    ? `${lead} ${todayDay} holds ${openNames} open for tables. Tell me the size of your party, or tap Live to speak.`
    : `${lead} Rooms for ${todayDay} are currently on waitlist — share your party details and Gem will follow up directly.`;
}

export function parseShareParams(search: string): ShareParams {
  try {
    const params = new URLSearchParams(search);
    const host = params.get('host')?.toLowerCase();
    const roomId = params.get('room')?.trim().toUpperCase().slice(0, 12) || undefined;
    const guestName = params.get('guest')?.trim().slice(0, 24) || undefined;
    const rawParty = params.get('party');
    const party = rawParty ? Math.min(40, Math.max(1, parseInt(rawParty, 10) || 4)) : undefined;
    const rawEvening = params.get('evening')?.toLowerCase();
    const validEvenings: EveningKey[] = ['bachelorette', 'bachelor', 'sunday', 'tonight'];
    const evening = validEvenings.includes(rawEvening as EveningKey)
      ? (rawEvening as EveningKey)
      : undefined;

    return {
      hostMode: host === 'gem' && Boolean(roomId),
      roomId,
      guestName,
      party,
      evening,
    };
  } catch {
    return { hostMode: false };
  }
}

export async function callOptionalGeminiReply(
  apiKey: string,
  userText: string,
  dossier: GuestDossier,
  ledger: HouseLedgerEntry[],
  history: ChatMessage[]
): Promise<string> {
  const availability = ledger
    .map((v) => `${v.name}: ${v.tables === 0 ? 'FULL (waitlist only)' : `${v.tables} tables open`}`)
    .join('; ');
  const recent = history
    .slice(-6)
    .map((m) => `${m.senderLabel}: ${m.text}`)
    .join('\n');

  const systemPrompt = [
    'You are the quiet-luxury host desk concierge for Scottsdale Nights (Old Town Scottsdale, est. 2009, founded by Gem Ray).',
    'Tone: understated, warm, brief (2-3 sentences max), editorial, never robotic or salesy.',
    'Never invent live discounts or waive minimums; defer minimum flexibility, custom signage, and live holds to Gem Ray.',
    `Live House Availability: ${availability}. Always guide undecided guests toward open rooms and never promise tables at FULL rooms.`,
    `Guest dossier: ${dossier.name}, party of ${dossier.party}, day=${dossier.day ?? 'Friday'}, zone=${getZoneById(dossier.zoneId).name}.`,
    'For parties of 4 or fewer asking for tables, mention the hosted table at Riot House or Casa Amigos ($150 per guest).',
    'Villa promo code via GoodNight Stay: SCOTTSDALENIGHTS.',
  ].join(' ');

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [{ text: `${recent ? `Conversation so far:\n${recent}\n\n` : ''}Guest: ${userText}` }],
          },
        ],
        generationConfig: { maxOutputTokens: 160, temperature: 0.5 },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini request failed (${res.status})`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) {
    throw new Error('Empty Gemini response');
  }
  return reply;
}
