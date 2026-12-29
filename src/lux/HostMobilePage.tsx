import React, { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_HOUSE_LEDGER,
  DEMO_SMS_DISPLAY,
  DEMO_SMS_NUMBER,
  buildSmsBrief,
  buildSmsHref,
  selectSteeringVenues,
  type EscalationBrief,
  type HouseLedgerEntry,
} from '../concierge/conciergeEngine';
import { HostSyncChannel } from '../concierge/hostSync';

interface Props {
  roomId: string;
}

/**
 * Standalone mobile Host Companion opened on Android via ?host=gem&room=<id>.
 * Zero API keys required — syncs live with the laptop Concierge via HostSyncChannel.
 */
export const HostMobilePage: React.FC<Props> = ({ roomId }) => {
  const channel = useMemo(() => new HostSyncChannel(roomId), [roomId]);
  const [ledger, setLedger] = useState<HouseLedgerEntry[]>(DEFAULT_HOUSE_LEDGER);
  const [requests, setRequests] = useState<EscalationBrief[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sentReplies, setSentReplies] = useState<string[]>([]);

  useEffect(() => {
    const unsub = channel.subscribe((ev) => {
      if (ev.type === 'escalation') {
        setRequests((prev) => [ev.brief, ...prev].slice(0, 12));
      } else if (ev.type === 'ledger') {
        setLedger(ev.ledger);
      }
    });
    return () => {
      unsub();
      channel.close();
    };
  }, [channel]);

  const steering = useMemo(() => selectSteeringVenues([], ledger), [ledger]);

  const adjust = (idx: number, delta: number) => {
    const next = ledger.map((entry, i) =>
      i === idx ? { ...entry, tables: Math.max(0, Math.min(8, entry.tables + delta)) } : entry
    );
    setLedger(next);
    void channel.publishLedger(next);
  };

  const sendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = replyText.trim();
    if (!clean) return;
    setReplyText('');
    setSentReplies((prev) => [clean, ...prev].slice(0, 10));
    void channel.publishGemReply(clean, 'Gem Ray');
  };

  return (
    <div className="min-h-screen bg-ink text-bone px-6 py-8 max-w-lg mx-auto space-y-12">
      <header className="flex items-baseline justify-between border-b hairline pb-5">
        <span className="serif text-base tracking-[0.2em] uppercase text-bone">
          Scottsdale Nights
        </span>
        <span className="label tabular-nums">Host · {channel.roomId}</span>
      </header>

      {/* Incoming Requests */}
      <section className="space-y-5">
        <div className="label">Incoming Requests</div>
        {requests.length === 0 ? (
          <p className="serif italic text-xl text-bone/55 leading-relaxed">
            Connected and listening. New enquiries from the laptop desk will appear here live.
          </p>
        ) : (
          <ul className="border-t hairline divide-y divide-[#ece8e1]/12 border-b">
            {requests.map((brief) => (
              <li key={brief.id} className="py-5 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="serif text-2xl text-bone">{brief.guestName}</span>
                  <span className="text-xs text-bone/55 tabular-nums">
                    Party of {brief.party} · {brief.day}
                  </span>
                </div>
                <p className="text-sm text-bone/75 leading-relaxed">
                  {buildSmsBrief(brief)}
                </p>
                <a
                  href={buildSmsHref(DEMO_SMS_NUMBER, brief)}
                  className="inline-block label !text-bone link-u"
                >
                  Open in SMS ({DEMO_SMS_DISPLAY}) →
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Reply Straight Into Laptop Concierge */}
      <section className="space-y-5">
        <div className="label">Reply to Guest Chat</div>
        <form onSubmit={sendReply} className="space-y-5">
          <label className="block border-b hairline focus-within:border-bone/60 transition-colors pb-3">
            <input
              id="mobile-host-reply"
              name="mobileHostReply"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write as Gem Ray…"
              className="w-full bg-transparent outline-none text-base text-bone placeholder:text-bone/30"
            />
          </label>
          <button
            type="submit"
            className="w-full py-4 bg-bone text-ink text-xs uppercase tracking-[0.22em] hover:bg-white transition-colors"
          >
            Send to Concierge
          </button>
        </form>

        {sentReplies.length > 0 && (
          <div className="space-y-2.5 pt-2">
            {sentReplies.map((r, i) => (
              <div
                key={`${i}-${r.slice(0, 8)}`}
                className="border-r border-bone/25 pr-4 text-right text-sm text-bone/75"
              >
                {r}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live House Availability */}
      <section className="space-y-5 pb-10">
        <div className="label">House Availability</div>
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
                <span className="flex items-center gap-3 text-base">
                  <button
                    type="button"
                    onClick={() => adjust(i, -1)}
                    className="w-8 h-8 border hairline text-bone/60 hover:text-bone"
                    aria-label={`Decrease ${v.name}`}
                  >
                    –
                  </button>
                  <button
                    type="button"
                    onClick={() => adjust(i, 1)}
                    className="w-8 h-8 border hairline text-bone/60 hover:text-bone"
                    aria-label={`Increase ${v.name}`}
                  >
                    +
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="serif italic text-lg leading-relaxed text-bone/65">
          {steering.summaryLine}
        </p>
      </section>
    </div>
  );
};
