import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_SMS_DISPLAY,
  DEMO_SMS_NUMBER,
  GEM_SMS_DISPLAY,
  GEM_SMS_NUMBER,
  HOSTED_TABLE_RATE,
  buildConciergeWelcome,
  buildItinerary,
  buildSmsBrief,
  buildSmsHref,
  callOptionalGeminiReply,
  formatPerGuestSplit,
  generateConciergeReply,
  getZoneById,
  selectSteeringVenues,
  type ChatMessage,
  type EscalationBrief,
  type EveningKey,
  type GuestDossier,
  type HouseLedgerEntry,
} from '../concierge/conciergeEngine';
import {
  HostSyncChannel,
  buildHostPairingUrl,
} from '../concierge/hostSync';
import { BlueprintFloorplan } from './BlueprintFloorplan';
import { LiveGlyph } from './LiveGlyph';
import { LiveVoiceView } from './LiveVoiceView';

export type ConciergeTab = 'concierge' | 'evening' | 'host';

interface Props {
  open: boolean;
  onClose: () => void;
  initialTab?: ConciergeTab;
  initialVoice?: boolean;
  guestName?: string;
  guestParty?: number;
  initialEvening?: EveningKey;
  todayDay: string;
  ledger: HouseLedgerEntry[];
  onLedgerChange: (next: HouseLedgerEntry[], broadcast?: boolean) => void;
  syncChannel: HostSyncChannel;
}

const SESSION_KEY_STORAGE = 'sn_optional_gemini_key';

function makeMsgId(): string {
  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const OCCASION_OPTIONS: { key: EveningKey; label: string }[] = [
  { key: 'bachelorette', label: 'Bachelorette' },
  { key: 'bachelor', label: 'Bachelor' },
  { key: 'sunday', label: 'Sunday' },
  { key: 'tonight', label: 'Tonight' },
];

export const ConciergeDrawer: React.FC<Props> = ({
  open,
  onClose,
  initialTab = 'concierge',
  initialVoice = false,
  guestName,
  guestParty,
  initialEvening = 'bachelorette',
  todayDay,
  ledger,
  onLedgerChange,
  syncChannel,
}) => {
  const [tab, setTab] = useState<ConciergeTab>(initialTab);
  const [voiceActive, setVoiceActive] = useState(initialVoice);

  const first = guestName?.trim().split(' ')[0] || '';
  const senderDisplay = first || 'You';
  const [dossier, setDossier] = useState<GuestDossier>({
    name: guestName?.trim() || 'Guest',
    party: guestParty ?? 10,
    day: todayDay,
    occasion: initialEvening,
    venues: [],
    zoneId: (guestParty ?? 10) >= 12 ? 0 : (guestParty ?? 10) >= 8 ? 1 : 2,
  });

  const [evening, setEvening] = useState<EveningKey>(initialEvening);
  const [party, setParty] = useState<number>(guestParty ?? 10);
  const [zoneId, setZoneId] = useState<number>(
    (guestParty ?? 10) >= 12 ? 0 : (guestParty ?? 10) >= 8 ? 1 : 2
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      role: 'desk',
      senderLabel: 'The Desk',
      text: buildConciergeWelcome(first, todayDay, ledger),
      timestamp: Date.now(),
    },
  ]);

  const [composer, setComposer] = useState('');
  const [latestBrief, setLatestBrief] = useState<EscalationBrief | null>(null);
  const [hostPhoneMode, setHostPhoneMode] = useState<'demo' | 'gem'>('demo');
  const [hostReply, setHostReply] = useState('');
  const [hostReplyLog, setHostReplyLog] = useState<string[]>([]);
  const [copiedPair, setCopiedPair] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showKeyField, setShowKeyField] = useState(false);
  const [sessionKey, setSessionKey] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [thinking, setThinking] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const eveningScrollRef = useRef<HTMLDivElement | null>(null);
  const hostScrollRef = useRef<HTMLDivElement | null>(null);
  const activePhone = hostPhoneMode === 'demo' ? DEMO_SMS_NUMBER : GEM_SMS_NUMBER;
  const activePhoneDisplay =
    hostPhoneMode === 'demo' ? DEMO_SMS_DISPLAY : GEM_SMS_DISPLAY;

  // Sync open props
  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setVoiceActive(initialVoice && initialTab === 'concierge');
  }, [open, initialTab, initialVoice]);

  // Reset scroll to top when switching tabs
  useEffect(() => {
    if (!open) return;
    if (tab === 'evening' && eveningScrollRef.current) {
      eveningScrollRef.current.scrollTop = 0;
    } else if (tab === 'host' && hostScrollRef.current) {
      hostScrollRef.current.scrollTop = 0;
    }
  }, [tab, open]);

  // Sync guest changes if arriving via EntryRitual, invite link, or continuing without a name
  useEffect(() => {
    const cleanName = guestName?.trim() || '';
    const updatedFirst = cleanName.split(/\s+/)[0] || '';
    setDossier((prev) => ({ ...prev, name: cleanName || 'Guest' }));
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome-1'
          ? { ...m, text: buildConciergeWelcome(updatedFirst, todayDay, ledger) }
          : m
      )
    );
    if (guestParty) {
      setParty(guestParty);
      setDossier((prev) => ({ ...prev, party: guestParty }));
    }
  }, [guestName, guestParty, todayDay, ledger]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // Subscribe to remote Gem replies from the Android Host Companion
  useEffect(() => {
    return syncChannel.subscribe((ev) => {
      if (ev.type === 'gem_reply') {
        setMessages((prev) => [
          ...prev,
          {
            id: makeMsgId(),
            role: 'gem',
            senderLabel: `${ev.senderName} · Direct SMS`,
            text: ev.text,
            timestamp: ev.timestamp,
          },
        ]);
      }
    });
  }, [syncChannel]);

  // Scroll thread on new message
  useEffect(() => {
    if (tab === 'concierge' && !voiceActive) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, tab, voiceActive]);

  const itinerary = useMemo(
    () => buildItinerary(evening, ledger, todayDay),
    [evening, ledger, todayDay]
  );

  const steering = useMemo(
    () => selectSteeringVenues(dossier.venues, ledger),
    [dossier.venues, ledger]
  );

  const pairingUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return buildHostPairingUrl(
      window.location.origin,
      window.location.pathname,
      syncChannel.roomId
    );
  }, [syncChannel.roomId]);

  const handleTurnSync = (rawText: string, spoken = false): { replyText: string } => {
    const clean = rawText.trim();
    const guestMsg: ChatMessage = {
      id: makeMsgId(),
      role: 'guest',
      senderLabel: spoken ? `${senderDisplay} · Spoken` : senderDisplay,
      text: clean,
      spoken,
      timestamp: Date.now(),
    };

    const result = generateConciergeReply(clean, dossier, ledger);
    setDossier(result.dossier);
    setParty(result.dossier.party);
    setZoneId(result.dossier.zoneId);
    if (result.dossier.occasion) setEvening(result.dossier.occasion);

    const deskMsg: ChatMessage = {
      id: makeMsgId(),
      role: 'desk',
      senderLabel: 'The Desk',
      text: result.replyText,
      escalation: result.escalation ?? undefined,
      timestamp: Date.now() + 1,
    };

    setMessages((prev) => [...prev, guestMsg, deskMsg]);

    if (result.escalation) {
      setLatestBrief(result.escalation);
      void syncChannel.publishEscalation(result.escalation);
    }

    return { replyText: result.replyText };
  };

  const handleSubmitMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = composer.trim();
    if (!clean) return;
    setComposer('');

    // If user pasted an optional session-only Gemini key, try it with local fallback
    if (sessionKey.trim()) {
      const guestMsg: ChatMessage = {
        id: makeMsgId(),
        role: 'guest',
        senderLabel: senderDisplay,
        text: clean,
        timestamp: Date.now(),
      };
      const local = generateConciergeReply(clean, dossier, ledger);
      setDossier(local.dossier);
      setParty(local.dossier.party);
      setZoneId(local.dossier.zoneId);
      if (local.dossier.occasion) setEvening(local.dossier.occasion);
      setMessages((prev) => [...prev, guestMsg]);
      setThinking(true);

      let finalReply = local.replyText;
      try {
        finalReply = await callOptionalGeminiReply(
          sessionKey.trim(),
          clean,
          local.dossier,
          ledger,
          [...messages, guestMsg]
        );
      } catch {
        // Silent graceful fallback to local Scottsdale Nights engine
      } finally {
        setThinking(false);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId(),
          role: 'desk',
          senderLabel: 'The Desk',
          text: finalReply,
          escalation: local.escalation ?? undefined,
          timestamp: Date.now(),
        },
      ]);

      if (local.escalation) {
        setLatestBrief(local.escalation);
        void syncChannel.publishEscalation(local.escalation);
      }
      return;
    }

    handleTurnSync(clean, false);
  };

  const runQuickPrompt = (kind: 'hosted' | 'minimum' | 'gem') => {
    if (kind === 'hosted') {
      handleTurnSync('Only 3 of us tonight — hosted table?', false);
    } else if (kind === 'minimum') {
      handleTurnSync('We are 8 men arriving late — is there flexibility on the $2,500 minimum?', false);
    } else {
      const text =
        'Holding the Center Dancefloor Pit at Riot House at $2,500 min — signage is taken care of. Text me when the car leaves dinner.';
      setMessages((prev) => [
        ...prev,
        {
          id: makeMsgId(),
          role: 'gem',
          senderLabel: 'Gem Ray · Direct SMS',
          text,
          timestamp: Date.now(),
        },
      ]);
      void syncChannel.publishGemReply(text, 'Gem Ray');
    }
  };

  const handleSendPlanToGem = () => {
    const zone = getZoneById(zoneId);
    const brief: EscalationBrief = {
      id: `esc-plan-${Date.now().toString(36)}`,
      reason: party <= 4 ? 'hosted_table' : 'live_hold',
      guestName: guestName?.trim() || dossier.name || 'Guest',
      party,
      men: dossier.men,
      women: dossier.women,
      day: dossier.day ?? todayDay,
      occasion: evening,
      venues: itinerary.slice(0, 2).map((s) => s.venue),
      zoneName: zone.name,
      minSpend: zone.minSpend,
      summary:
        party <= 4
          ? `Requested hosted table access ($${HOSTED_TABLE_RATE}/guest).`
          : `Sent from The Evening (${formatPerGuestSplit(zone.minSpend, party)}).`,
      createdAt: Date.now(),
    };
    setLatestBrief(brief);
    void syncChannel.publishEscalation(brief);
    setTab('host');
    setVoiceActive(false);
  };

  const handleRequestHostedSeats = () => {
    setTab('concierge');
    setVoiceActive(false);
    handleTurnSync(`Only ${party} of us — we would like seats at the hosted table.`, false);
  };

  const handleShareEvening = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (guestName?.trim()) params.set('guest', guestName.trim());
    params.set('party', String(party));
    params.set('evening', evening);
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2400);
  };

  const handleCopyPairing = () => {
    navigator.clipboard?.writeText(pairingUrl).catch(() => {});
    setCopiedPair(true);
    setTimeout(() => setCopiedPair(false), 2400);
  };

  const handleLedgerStep = (idx: number, delta: number) => {
    const next = ledger.map((entry, i) =>
      i === idx ? { ...entry, tables: Math.max(0, Math.min(8, entry.tables + delta)) } : entry
    );
    onLedgerChange(next, true);
  };

  const handleHostReply = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = hostReply.trim();
    if (!clean) return;
    setHostReply('');
    setHostReplyLog((prev) => [...prev, clean]);
    setMessages((prev) => [
      ...prev,
      {
        id: makeMsgId(),
        role: 'gem',
        senderLabel: 'Gem Ray · Direct SMS',
        text: clean,
        timestamp: Date.now(),
      },
    ]);
    void syncChannel.publishGemReply(clean, 'Gem Ray');
  };

  const handleSaveSessionKey = (val: string) => {
    setSessionKey(val);
    try {
      if (val.trim()) {
        sessionStorage.setItem(SESSION_KEY_STORAGE, val.trim());
      } else {
        sessionStorage.removeItem(SESSION_KEY_STORAGE);
      }
    } catch {
      // ignore storage errors
    }
  };

  if (!open) return null;

  const fallbackBrief: EscalationBrief = latestBrief ?? {
    id: 'esc-default',
    reason: 'high_value',
    guestName: dossier.name || first,
    party,
    men: dossier.men,
    women: dossier.women,
    day: dossier.day ?? todayDay,
    occasion: evening,
    venues: itinerary.slice(0, 2).map((s) => s.venue),
    zoneName: getZoneById(zoneId).name,
    minSpend: getZoneById(zoneId).minSpend,
    summary: 'Waiting for confirmation from the host desk.',
    createdAt: Date.now(),
  };

  const switchTab = (next: ConciergeTab) => {
    setTab(next);
    if (next !== 'concierge') setVoiceActive(false);
  };

  return (
    <div
      className="fixed inset-0 z-[75] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Concierge"
    >
      <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={onClose} />

      <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-[520px] bg-[#0f0f0f] border-l hairline flex flex-col panel-in">
        {/* Top Bar: 3 minimal links + Live voice toggle + Close */}
        <div
          className="px-6 sm:px-10 pb-4 pt-5 border-b hairline flex items-center justify-between gap-3 shrink-0"
          style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}
        >
          <nav className="flex items-center gap-5" aria-label="Concierge views">
            {(
              [
                ['concierge', 'Concierge'],
                ['evening', 'The Evening'],
                ['host', 'Host'],
              ] as [ConciergeTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                className={`label link-u transition-colors ${
                  tab === key
                    ? '!text-bone bg-[length:100%_1px]'
                    : 'hover:!text-bone'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab('concierge');
                setVoiceActive((v) => !v);
              }}
              className={`group inline-flex items-center gap-2 px-3 py-1.5 border text-xs uppercase tracking-[0.16em] transition-colors ${
                voiceActive
                  ? 'bg-bone text-ink border-bone is-live'
                  : 'border-bone/20 text-bone hover:border-bone/60'
              }`}
              aria-label={voiceActive ? 'End live voice' : 'Start live voice'}
            >
              <LiveGlyph className="w-3.5 h-3.5" />
              <span>{voiceActive ? 'End' : 'Live'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="label hover:!text-bone link-u"
            >
              Close
            </button>
          </div>
        </div>

        {/* ===============================================================
            TAB 1: CONCIERGE (Typographic Thread + Live Voice View)
            =============================================================== */}
        {tab === 'concierge' && voiceActive && (
          <LiveVoiceView
            onProcessUtterance={(text) => handleTurnSync(text, true)}
            onCloseToChat={() => setVoiceActive(false)}
          />
        )}

        {tab === 'concierge' && !voiceActive && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto no-scrollbar px-6 sm:px-10 py-8">
              <div className="pb-8 border-b hairline">
                <div className="label mb-3">{todayDay} · Old Town</div>
                <h2 className="serif text-3xl sm:text-4xl leading-tight text-bone">
                  <em>How shall we arrange {todayDay}?</em>
                </h2>
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`py-7 border-b hairline space-y-2.5 ${
                    msg.role === 'guest' ? 'text-right' : ''
                  }`}
                >
                  <div className="label">{msg.senderLabel}</div>
                  <p
                    className={`text-sm leading-relaxed ${
                      msg.role === 'guest'
                        ? 'text-bone max-w-sm ml-auto'
                        : msg.role === 'gem'
                          ? 'text-bone serif italic text-xl leading-snug'
                          : 'text-bone/75'
                    }`}
                  >
                    {msg.text}
                  </p>
                  {msg.escalation && (
                    <div className="pt-4 border-t hairline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <span className="serif italic text-base text-bone/65">
                        Gem Ray has your request — he will join here shortly.
                      </span>
                      <div className="flex items-center gap-4 shrink-0">
                        <a
                          href={buildSmsHref(activePhone, msg.escalation)}
                          className="label !text-bone link-u whitespace-nowrap"
                        >
                          SMS →
                        </a>
                        <button
                          type="button"
                          onClick={() => switchTab('host')}
                          className="label !text-bone link-u whitespace-nowrap"
                        >
                          Host view →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {thinking && (
                <div className="py-6 border-b hairline">
                  <div className="label mb-1">The Desk</div>
                  <p className="serif italic text-lg text-bone/50">Checking the room…</p>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Unified Gemini-style Text + Live Voice Composer */}
            <div
              className="px-6 sm:px-10 pt-5 pb-7 border-t hairline shrink-0 bg-[#0f0f0f]"
              style={{ paddingBottom: 'max(1.75rem, env(safe-area-inset-bottom))' }}
            >
              <form
                onSubmit={handleSubmitMessage}
                className="border border-bone/20 focus-within:border-bone/55 bg-ink px-4 py-2.5 flex items-center gap-3 transition-colors"
              >
                <input
                  id="concierge-composer-input"
                  name="conciergeMessage"
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder="Ask the Concierge…"
                  className="flex-1 min-w-0 bg-transparent outline-none text-sm text-bone placeholder:text-bone/35 py-1"
                />
                <button
                  type="button"
                  onClick={() => setVoiceActive(true)}
                  className="group inline-flex items-center gap-2 px-3 py-1.5 bg-bone text-ink text-xs uppercase tracking-[0.14em] hover:bg-white transition-colors shrink-0"
                  aria-label="Start Live Voice"
                >
                  <LiveGlyph className="w-3.5 h-3.5" />
                  <span>Live</span>
                </button>
                <button
                  type="submit"
                  className="w-8 h-8 border hairline hover:border-bone hover:bg-bone hover:text-ink text-bone flex items-center justify-center transition-colors shrink-0"
                  aria-label="Send message"
                >
                  <span className="text-sm leading-none" aria-hidden="true">↑</span>
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() => runQuickPrompt('hosted')}
                  className="text-xs text-bone/45 hover:text-bone link-u"
                >
                  3 guests · hosted table
                </button>
                <button
                  type="button"
                  onClick={() => runQuickPrompt('minimum')}
                  className="text-xs text-bone/45 hover:text-bone link-u"
                >
                  Custom minimum
                </button>
                <button
                  type="button"
                  onClick={() => runQuickPrompt('gem')}
                  className="text-xs text-bone/45 hover:text-bone link-u"
                >
                  Reply as Gem
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            TAB 2: THE EVENING (Planner + Hosted Table + Blueprint)
            =============================================================== */}
        {tab === 'evening' && (
          <div ref={eveningScrollRef} className="flex-1 overflow-y-auto no-scrollbar px-6 sm:px-10 py-8 space-y-10">
            <div className="space-y-6">
              <h2 className="serif text-3xl sm:text-4xl text-bone">The Evening</h2>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b hairline">
                <div className="flex flex-wrap items-center gap-4">
                  {OCCASION_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setEvening(opt.key);
                        setDossier((prev) => ({ ...prev, occasion: opt.key }));
                      }}
                      className={`text-sm link-u transition-colors ${
                        evening === opt.key
                          ? 'text-bone bg-[length:100%_1px]'
                          : 'text-bone/45 hover:text-bone'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <span className="label">Party of</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(2, party - 1);
                      setParty(next);
                      setDossier((prev) => ({ ...prev, party: next }));
                    }}
                    className="text-bone/50 hover:text-bone w-6 text-center"
                    aria-label="Fewer guests"
                  >
                    –
                  </button>
                  <span className="serif text-2xl tabular-nums w-6 text-center text-bone">
                    {party}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.min(30, party + 1);
                      setParty(next);
                      setDossier((prev) => ({ ...prev, party: next }));
                    }}
                    className="text-bone/50 hover:text-bone w-6 text-center"
                    aria-label="More guests"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Chronological run-of-show */}
            <div className="divide-y divide-[#ece8e1]/12 border-b hairline">
              {itinerary.map((row) => (
                <div
                  key={`${row.time}-${row.venue}`}
                  className="py-5 grid grid-cols-12 gap-4 items-baseline"
                >
                  <div className="col-span-4 text-xs text-bone/45 tabular-nums">
                    {row.time}
                  </div>
                  <div className="col-span-8 space-y-1">
                    <div className="serif text-2xl leading-none text-bone">
                      {row.venue}
                    </div>
                    <div className="text-xs text-bone/50">
                      {row.note}
                      {row.availabilityNote ? ` · ${row.availabilityNote}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Calm hosted table option for small parties */}
            {party <= 4 && (
              <div className="border-t border-b hairline py-6 space-y-3">
                <p className="serif italic text-xl leading-snug text-bone/90">
                  For parties of four or fewer, join our hosted table at Riot House or Casa Amigos — ${HOSTED_TABLE_RATE} per guest, expedited entry and shared service.
                </p>
                <button
                  type="button"
                  onClick={handleRequestHostedSeats}
                  className="label !text-bone link-u"
                >
                  Request hosted seats →
                </button>
              </div>
            )}

            {/* Monochrome architectural blueprint */}
            <BlueprintFloorplan
              selectedZone={zoneId}
              party={party}
              onSelectZone={(id) => {
                setZoneId(id);
                setDossier((prev) => ({ ...prev, zoneId: id }));
              }}
            />

            <div className="pt-2 space-y-5 text-center pb-6">
              <button
                type="button"
                onClick={handleSendPlanToGem}
                className="w-full py-4 bg-bone text-ink text-xs uppercase tracking-[0.22em] hover:bg-white transition-colors"
              >
                Send to Gem
              </button>
              <button
                type="button"
                onClick={handleShareEvening}
                className="label hover:!text-bone link-u"
              >
                {copiedShare ? `Copied link — Party of ${party}` : 'Share this evening'}
              </button>
            </div>
          </div>
        )}

        {/* ===============================================================
            TAB 3: HOST (House Ledger + Android Companion + Direct SMS)
            =============================================================== */}
        {tab === 'host' && (
          <div ref={hostScrollRef} className="flex-1 overflow-y-auto no-scrollbar px-6 sm:px-10 py-8 space-y-10">
            {/* House Availability Ledger */}
            <section className="space-y-5">
              <div>
                <div className="label mb-2">House Ledger</div>
                <h2 className="serif text-3xl sm:text-4xl text-bone">
                  House Availability
                </h2>
              </div>

              <ul className="border-t hairline divide-y divide-[#ece8e1]/12 border-b">
                {ledger.map((v, i) => (
                  <li key={v.id} className="py-5 flex items-center justify-between gap-4">
                    <span className="serif text-2xl text-bone">{v.name}</span>
                    <div className="flex items-center gap-5">
                      <span
                        className={`text-xs tabular-nums w-16 text-right ${
                          v.tables === 0 ? 'text-bone/35' : 'text-bone/75'
                        }`}
                      >
                        {v.tables === 0
                          ? 'Full'
                          : v.tables === 1
                            ? '1 table'
                            : `${v.tables} tables`}
                      </span>
                      <span className="flex items-center gap-2 text-sm">
                        <button
                          type="button"
                          onClick={() => handleLedgerStep(i, -1)}
                          className="w-6 text-center text-bone/45 hover:text-bone"
                          aria-label={`Decrease ${v.name}`}
                        >
                          –
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLedgerStep(i, 1)}
                          className="w-6 text-center text-bone/45 hover:text-bone"
                          aria-label={`Increase ${v.name}`}
                        >
                          +
                        </button>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="serif italic text-lg leading-relaxed text-bone/70">
                {steering.summaryLine}
              </p>
            </section>

            {/* Android Companion Pairing */}
            <section className="pt-8 border-t hairline space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="label">Android Companion</span>
                <span className="text-xs text-bone/65 tabular-nums">
                  Room {syncChannel.roomId}
                </span>
              </div>
              <p className="text-xs text-bone/55 leading-relaxed">
                Open this private link on your Android phone to receive escalations, adjust tables live, and reply straight into this chat.
              </p>
              <button
                type="button"
                onClick={handleCopyPairing}
                className="label !text-bone link-u"
              >
                {copiedPair ? 'Copied Android Host link' : 'Copy Android Host link →'}
              </button>
            </section>

            {/* Direct SMS Dispatch & Reply Bridge */}
            <section className="pt-8 border-t hairline space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="label">Direct SMS</span>
                <div className="flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setHostPhoneMode('demo')}
                    className={`link-u tabular-nums ${
                      hostPhoneMode === 'demo'
                        ? 'text-bone bg-[length:100%_1px]'
                        : 'text-bone/45 hover:text-bone'
                    }`}
                  >
                    {DEMO_SMS_DISPLAY}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHostPhoneMode('gem')}
                    className={`link-u tabular-nums ${
                      hostPhoneMode === 'gem'
                        ? 'text-bone bg-[length:100%_1px]'
                        : 'text-bone/45 hover:text-bone'
                    }`}
                  >
                    {GEM_SMS_DISPLAY}
                  </button>
                </div>
              </div>

              <div className="border-l border-bone/25 pl-4 space-y-3 text-sm leading-relaxed text-bone/75">
                <div className="label">Latest Brief</div>
                <p>{buildSmsBrief(fallbackBrief)}</p>
                <a
                  href={buildSmsHref(activePhone, fallbackBrief)}
                  className="inline-block label !text-bone link-u"
                >
                  Open in SMS ({activePhoneDisplay}) →
                </a>
              </div>

              {hostReplyLog.length > 0 && (
                <div className="space-y-3">
                  {hostReplyLog.map((line, i) => (
                    <div
                      key={`${i}-${line.slice(0, 10)}`}
                      className="border-r border-bone/25 pr-4 text-right text-sm leading-relaxed text-bone"
                    >
                      <div className="label mb-1">Sent to Concierge</div>
                      <p>{line}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleHostReply} className="space-y-5">
                <label className="block border-b hairline focus-within:border-bone/60 transition-colors pb-3">
                  <span className="label block mb-2">Reply as Gem</span>
                  <input
                    id="host-reply-input"
                    name="hostReply"
                    value={hostReply}
                    onChange={(e) => setHostReply(e.target.value)}
                    placeholder={`Reply from ${activePhoneDisplay}…`}
                    className="w-full bg-transparent outline-none text-sm text-bone placeholder:text-bone/30"
                  />
                </label>
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-8 py-3.5 bg-bone text-ink text-xs uppercase tracking-[0.22em] hover:bg-white transition-colors"
                  >
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('concierge')}
                    className="label !text-bone link-u"
                  >
                    Return to Concierge →
                  </button>
                </div>
              </form>
            </section>

            {/* Optional sessionStorage-only key (never committed to git) */}
            <section className="pt-8 border-t hairline pb-6">
              <button
                type="button"
                onClick={() => setShowKeyField((s) => !s)}
                className="label hover:!text-bone link-u"
              >
                {showKeyField ? 'Hide session key' : 'Session key (optional)'}
              </button>
              {showKeyField && (
                <div className="mt-4 space-y-2">
                  <input
                    id="host-session-key"
                    name="sessionKey"
                    type="password"
                    value={sessionKey}
                    onChange={(e) => handleSaveSessionKey(e.target.value)}
                    placeholder="Paste key for this browser tab only"
                    className="w-full bg-transparent border-b hairline focus:border-bone/60 pb-2 text-xs text-bone placeholder:text-bone/30 outline-none"
                  />
                  <p className="text-xs text-bone/40 leading-relaxed">
                    Stored in sessionStorage only — cleared when this tab closes and never committed to the site.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </aside>
    </div>
  );
};
