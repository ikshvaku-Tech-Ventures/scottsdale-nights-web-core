import { describe, it, expect } from 'vitest';
import {
  DEFAULT_HOUSE_LEDGER,
  DEMO_SMS_NUMBER,
  GEM_SMS_NUMBER,
  buildConciergeWelcome,
  buildItinerary,
  buildSmsBrief,
  buildSmsHref,
  detectEscalation,
  formatPerGuestSplit,
  generateConciergeReply,
  parseGuestMessage,
  parseShareParams,
  selectSteeringVenues,
  type GuestDossier,
  type HouseLedgerEntry,
} from './conciergeEngine';

const baseDossier: GuestDossier = {
  name: 'Sarah',
  party: 4,
  venues: [],
  zoneId: 2,
};

describe('parseGuestMessage', () => {
  it('extracts women/men split, total party, day, occasion, venues, and zone for bachelorette request', () => {
    const updated = parseGuestMessage(
      "7 girls and 3 guys this Friday for my sister's bachelorette — dinner at Toca Madera then Riot House",
      baseDossier
    );

    expect(updated.women).toBe(7);
    expect(updated.men).toBe(3);
    expect(updated.party).toBe(10);
    expect(updated.day).toBe('Friday');
    expect(updated.occasion).toBe('bachelorette');
    expect(updated.venues).toContain('Toca Madera');
    expect(updated.venues).toContain('Riot House');
    expect(updated.zoneId).toBe(1); // 8-11 guests -> Center Dancefloor Pit
  });

  it('extracts explicit total party phrases and maps zone thresholds cleanly', () => {
    expect(parseGuestMessage('We are 14 of us Saturday for a bachelor weekend at CAKE', baseDossier).zoneId).toBe(0);
    expect(parseGuestMessage('Party of 6 looking for Casa Amigos', baseDossier).zoneId).toBe(2);
    expect(parseGuestMessage('Party of 8 wanting a poolside cabana at Maya', baseDossier).zoneId).toBe(3);
  });

  it('extracts Sunday Funday occasion', () => {
    const updated = parseGuestMessage("Planning Sunday Funday for 10 of us at El Hefe", baseDossier);
    expect(updated.occasion).toBe('sunday');
    expect(updated.day).toBe('Sunday');
    expect(updated.venues).toContain('El Hefe');
  });
});

describe('selectSteeringVenues', () => {
  it('flags sold-out requested rooms and orders open rooms ascending by remaining tables', () => {
    const ledger: HouseLedgerEntry[] = [
      { id: 'riothouse', name: 'Riot House', tables: 2 },
      { id: 'casaamigos', name: 'Casa Amigos', tables: 1 },
      { id: 'cake', name: 'CAKE', tables: 0 },
      { id: 'whiskeyrow', name: 'Whiskey Row', tables: 3 },
    ];

    const result = selectSteeringVenues(['CAKE'], ledger);
    expect(result.soldOutRequested).toEqual(['CAKE']);
    expect(result.openRecommendations.map((v) => v.name)).toEqual([
      'Casa Amigos',
      'Riot House',
      'Whiskey Row',
    ]);
    expect(result.summaryLine).toMatch(/Casa Amigos/i);
    expect(result.summaryLine).toMatch(/Riot House/i);
  });
});

describe('detectEscalation', () => {
  it('detects minimum negotiation requests', () => {
    expect(detectEscalation('Can you waive or lower the $2,500 minimum?', baseDossier)).toBe('negotiation');
  });

  it('detects live table holds and custom signage', () => {
    expect(
      detectEscalation('Can you hold a center pit booth with a custom LED sign?', baseDossier)
    ).toBe('live_hold');
  });

  it('detects hosted table requests for parties of 4 or fewer', () => {
    expect(detectEscalation('Only 3 of us tonight — hosted table?', { ...baseDossier, party: 3 })).toBe(
      'hosted_table'
    );
  });

  it('detects high-value requests (party >= 10, villa, or buyout)', () => {
    expect(detectEscalation('We need a table for Friday', { ...baseDossier, party: 10 })).toBe(
      'high_value'
    );
    expect(detectEscalation('Interested in a full buyout next month', baseDossier)).toBe('high_value');
  });

  it('returns null for simple informational questions for small groups', () => {
    expect(detectEscalation('What is the dress code?', { ...baseDossier, party: 4 })).toBeNull();
  });
});

describe('buildItinerary', () => {
  it('grounds bachelorette, bachelor, sunday, and tonight itineraries in real venues and reflects ledger availability', () => {
    const ledger = DEFAULT_HOUSE_LEDGER.map((e) => (e.id === 'cake' ? { ...e, tables: 0 } : e));
    const bach = buildItinerary('bachelor', ledger);
    const cakeSlot = bach.find((s) => s.venue.toLowerCase().includes('cake'));
    expect(cakeSlot).toBeDefined();
    expect(cakeSlot?.soldOut).toBe(true);

    const bachelorette = buildItinerary('bachelorette', ledger);
    expect(bachelorette.some((s) => s.venue.includes('Toca Madera'))).toBe(true);
    expect(bachelorette.some((s) => s.venue.includes('Riot House'))).toBe(true);

    const sunday = buildItinerary('sunday', ledger);
    expect(sunday.some((s) => s.venue.includes('El Hefe'))).toBe(true);

    const tonight = buildItinerary('tonight', ledger, 'Friday');
    expect(tonight.length).toBeGreaterThan(0);
    expect(tonight[0].venue).toContain('Riot House');
  });
});

describe('formatPerGuestSplit', () => {
  it('formats exact per-guest table minimums', () => {
    expect(formatPerGuestSplit(2500, 10)).toBe('$250 per guest');
    expect(formatPerGuestSplit(1500, 6)).toBe('$250 per guest');
    expect(formatPerGuestSplit(4000, 16)).toBe('$250 per guest');
  });
});

describe('buildSmsBrief & buildSmsHref', () => {
  it('encodes concise plain-text brief for demo Android number and Gem line', () => {
    const brief = {
      id: 'esc-1',
      reason: 'live_hold' as const,
      guestName: 'Sarah',
      party: 10,
      men: 3,
      women: 7,
      day: 'Friday',
      occasion: 'bachelorette' as const,
      venues: ['Toca Madera', 'Riot House'],
      zoneName: 'Center Dancefloor Pit',
      minSpend: 2500,
      summary: 'Custom LED signage requested for Riot House pit booth.',
      createdAt: 1735500000000,
    };

    const text = buildSmsBrief(brief);
    expect(text).toContain('Sarah');
    expect(text).toContain('Party of 10');
    expect(text).toContain('7W / 3M');
    expect(text).toContain('Riot House');
    expect(text).toContain('$2,500');

    const demoHref = buildSmsHref(DEMO_SMS_NUMBER, brief);
    expect(demoHref.startsWith('sms:+16825592389?&body=')).toBe(true);

    const gemHref = buildSmsHref(GEM_SMS_NUMBER, brief);
    expect(gemHref.startsWith('sms:+14807727613?&body=')).toBe(true);
  });
});

describe('generateConciergeReply', () => {
  it('steers away from Full venues toward open rooms in the ledger', () => {
    const res = generateConciergeReply('Where should we get a table at CAKE tonight?', baseDossier, DEFAULT_HOUSE_LEDGER);
    expect(res.steering.soldOutRequested).toContain('CAKE');
    expect(res.replyText).toMatch(/waitlist|full/i);
    expect(res.replyText).toMatch(/Casa Amigos|Riot House/);
  });

  it('offers the $150 per guest hosted table for parties of 4 or fewer and escalates', () => {
    const res = generateConciergeReply('Only 3 of us tonight — hosted table?', { ...baseDossier, party: 3 }, DEFAULT_HOUSE_LEDGER);
    expect(res.replyText).toContain('$150 per guest');
    expect(res.replyText).toMatch(/Riot House|Casa Amigos/);
    expect(res.escalation?.reason).toBe('hosted_table');
  });

  it('answers dress code and GoodNight Stay code without escalating unnecessarily', () => {
    const dress = generateConciergeReply('What is the dress code?', { ...baseDossier, party: 4 }, DEFAULT_HOUSE_LEDGER);
    expect(dress.replyText).toMatch(/upscale|smart|cocktail/i);
    expect(dress.escalation).toBeNull();

    const villa = generateConciergeReply('Do you have a promo code for villas?', { ...baseDossier, party: 4 }, DEFAULT_HOUSE_LEDGER);
    expect(villa.replyText).toContain('SCOTTSDALENIGHTS');
    expect(villa.escalation).toBeNull();
  });

  it('returns escalation brief on high-value custom sign request', () => {
    const res = generateConciergeReply(
      '7 girls and 3 guys this Friday — hold Riot House center pit with a custom LED sign',
      baseDossier,
      DEFAULT_HOUSE_LEDGER
    );
    expect(res.dossier.party).toBe(10);
    expect(res.escalation).not.toBeNull();
    expect(res.replyText).toContain('$250 per guest');
  });
});

describe('buildConciergeWelcome', () => {
  it('uses the entered guest first name and matching time-of-day greeting', () => {
    const afternoon = new Date('2026-12-29T15:00:00');
    const msg = buildConciergeWelcome('Manas', 'Tuesday', DEFAULT_HOUSE_LEDGER, afternoon);
    expect(msg).toMatch(/^Good afternoon, Manas\./);
    expect(msg).not.toMatch(/sarah/i);
  });

  it('omits the name cleanly when continuing without a name', () => {
    const evening = new Date('2026-12-29T20:00:00');
    const msg = buildConciergeWelcome('', 'Friday', DEFAULT_HOUSE_LEDGER, evening);
    expect(msg).toMatch(/^Good evening\. Friday holds /);
    expect(msg).not.toMatch(/sarah|guest/i);

    const msgUndef = buildConciergeWelcome(undefined, 'Friday', DEFAULT_HOUSE_LEDGER, evening);
    expect(msgUndef).toMatch(/^Good evening\. Friday holds /);
  });
});

describe('parseShareParams', () => {
  it('parses host companion URL parameters', () => {
    const parsed = parseShareParams('?host=gem&room=AB12CD');
    expect(parsed.hostMode).toBe(true);
    expect(parsed.roomId).toBe('AB12CD');
  });

  it('parses shared guest evening invite links', () => {
    const parsed = parseShareParams('?guest=Sarah&party=10&evening=bachelorette');
    expect(parsed.hostMode).toBe(false);
    expect(parsed.guestName).toBe('Sarah');
    expect(parsed.party).toBe(10);
    expect(parsed.evening).toBe('bachelorette');
  });
});
