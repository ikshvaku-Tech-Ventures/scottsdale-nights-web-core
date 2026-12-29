import type { EscalationBrief, HouseLedgerEntry } from './conciergeEngine';

export type HostSyncEvent =
  | {
      id: string;
      clientId: string;
      type: 'escalation';
      brief: EscalationBrief;
      timestamp: number;
    }
  | {
      id: string;
      clientId: string;
      type: 'ledger';
      ledger: HouseLedgerEntry[];
      timestamp: number;
    }
  | {
      id: string;
      clientId: string;
      type: 'gem_reply';
      text: string;
      senderName: string;
      timestamp: number;
    };

export type HostSyncListener = (event: HostSyncEvent) => void;

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createRoomId(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 6; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join('');
}

export function buildHostPairingUrl(origin: string, pathname: string, roomId: string): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${cleanOrigin}${cleanPath}?host=gem&room=${encodeURIComponent(roomId)}`;
}

function makeEventId(): string {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function topicName(roomId: string): string {
  return `sn-desk-${roomId.trim().toUpperCase()}`;
}

export class HostSyncChannel {
  readonly roomId: string;
  readonly clientId: string;
  private readonly topic: string;
  private readonly listeners = new Set<HostSyncListener>();
  private readonly seenIds = new Set<string>();
  private es: EventSource | null = null;
  private bc: BroadcastChannel | null = null;
  private closed = false;

  constructor(roomId: string, clientId?: string) {
    this.roomId = roomId.trim().toUpperCase();
    this.clientId = clientId ?? `cli-${Math.random().toString(36).slice(2, 8)}`;
    this.topic = topicName(this.roomId);
    this.connect();
  }

  private connect() {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.bc = new BroadcastChannel(this.topic);
        this.bc.onmessage = (ev: MessageEvent) => {
          this.handleIncoming(ev.data);
        };
      } catch {
        this.bc = null;
      }
    }

    if (typeof EventSource !== 'undefined') {
      try {
        this.es = new EventSource(`https://ntfy.sh/${this.topic}/sse`);
        this.es.onmessage = (ev: MessageEvent) => {
          try {
            const envelope = JSON.parse(String(ev.data)) as { event?: string; message?: string };
            if (envelope.event && envelope.event !== 'message') return;
            if (!envelope.message) return;
            const parsed = JSON.parse(envelope.message) as unknown;
            this.handleIncoming(parsed);
          } catch {
            // Ignore malformed SSE envelopes (keepalives, etc.)
          }
        };
        this.es.onerror = () => {
          // EventSource auto-reconnects; keep quiet for luxury UX
        };
      } catch {
        this.es = null;
      }
    }
  }

  private handleIncoming(raw: unknown) {
    if (this.closed || !raw || typeof raw !== 'object') return;
    const ev = raw as HostSyncEvent;
    if (!ev.id || !ev.clientId || !ev.type) return;
    if (ev.clientId === this.clientId) return;
    if (this.seenIds.has(ev.id)) return;

    this.seenIds.add(ev.id);
    if (this.seenIds.size > 200) {
      const oldest = this.seenIds.values().next().value;
      if (oldest) this.seenIds.delete(oldest);
    }

    this.listeners.forEach((fn) => fn(ev));
  }

  subscribe(listener: HostSyncListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private async publish(event: HostSyncEvent): Promise<void> {
    if (this.closed) return;
    this.seenIds.add(event.id);

    try {
      this.bc?.postMessage(event);
    } catch {
      // BroadcastChannel closed or unavailable
    }

    try {
      await fetch(`https://ntfy.sh/${this.topic}`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(event),
      });
    } catch {
      // Network offline or blocked — never break the UI flow
    }
  }

  async publishEscalation(brief: EscalationBrief): Promise<void> {
    await this.publish({
      id: makeEventId(),
      clientId: this.clientId,
      type: 'escalation',
      brief,
      timestamp: Date.now(),
    });
  }

  async publishLedger(ledger: HouseLedgerEntry[]): Promise<void> {
    await this.publish({
      id: makeEventId(),
      clientId: this.clientId,
      type: 'ledger',
      ledger,
      timestamp: Date.now(),
    });
  }

  async publishGemReply(text: string, senderName = 'Gem Ray'): Promise<void> {
    await this.publish({
      id: makeEventId(),
      clientId: this.clientId,
      type: 'gem_reply',
      text,
      senderName,
      timestamp: Date.now(),
    });
  }

  close() {
    this.closed = true;
    this.listeners.clear();
    try {
      this.es?.close();
    } catch {
      // ignore
    }
    try {
      this.bc?.close();
    } catch {
      // ignore
    }
    this.es = null;
    this.bc = null;
  }
}
