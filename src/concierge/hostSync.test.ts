import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { HostSyncChannel, buildHostPairingUrl, createRoomId, type HostSyncEvent } from './hostSync';
import { DEFAULT_HOUSE_LEDGER, type EscalationBrief } from './conciergeEngine';

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  url: string;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instances.push(this);
  }

  emit(payload: unknown) {
    this.onmessage?.({ data: JSON.stringify(payload) } as MessageEvent);
  }

  close() {
    this.closed = true;
  }
}

class FakeBroadcastChannel {
  static channels: Map<string, FakeBroadcastChannel[]> = new Map();
  name: string;
  onmessage: ((ev: MessageEvent) => void) | null = null;

  constructor(name: string) {
    this.name = name;
    const list = FakeBroadcastChannel.channels.get(name) ?? [];
    list.push(this);
    FakeBroadcastChannel.channels.set(name, list);
  }

  postMessage(data: unknown) {
    const list = FakeBroadcastChannel.channels.get(this.name) ?? [];
    for (const peer of list) {
      if (peer !== this) {
        peer.onmessage?.({ data } as MessageEvent);
      }
    }
  }

  close() {
    const list = FakeBroadcastChannel.channels.get(this.name) ?? [];
    FakeBroadcastChannel.channels.set(
      this.name,
      list.filter((c) => c !== this)
    );
  }
}

const sampleBrief: EscalationBrief = {
  id: 'esc-test-1',
  reason: 'live_hold',
  guestName: 'Sarah',
  party: 10,
  men: 3,
  women: 7,
  day: 'Friday',
  occasion: 'bachelorette',
  venues: ['Riot House'],
  zoneName: 'Center Dancefloor Pit',
  minSpend: 2500,
  summary: 'Hold center pit booth',
  createdAt: 1735500000000,
};

describe('hostSync helpers', () => {
  it('generates a clean 6-character alphanumeric room ID', () => {
    const id = createRoomId();
    expect(id).toMatch(/^[A-Z0-9]{6}$/);
  });

  it('builds the Android companion pairing URL cleanly', () => {
    const url = buildHostPairingUrl('https://example.github.io', '/scottsdale-nights/', 'AB12CD');
    expect(url).toBe('https://example.github.io/scottsdale-nights/?host=gem&room=AB12CD');
  });
});

describe('HostSyncChannel', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    FakeEventSource.instances = [];
    FakeBroadcastChannel.channels.clear();
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('EventSource', FakeEventSource);
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('publishes escalation, ledger, and gem_reply events to ntfy topic', async () => {
    const ch = new HostSyncChannel('RM01AA', 'laptop-1');
    await ch.publishEscalation(sampleBrief);
    await ch.publishLedger(DEFAULT_HOUSE_LEDGER);
    await ch.publishGemReply('Holding booth 3.', 'Gem Ray');

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][0]).toBe('https://ntfy.sh/sn-desk-RM01AA');
    const body0 = JSON.parse(fetchMock.mock.calls[0][1].body as string) as HostSyncEvent;
    expect(body0.type).toBe('escalation');
    expect(body0.clientId).toBe('laptop-1');

    const body1 = JSON.parse(fetchMock.mock.calls[1][1].body as string) as HostSyncEvent;
    expect(body1.type).toBe('ledger');

    const body2 = JSON.parse(fetchMock.mock.calls[2][1].body as string) as HostSyncEvent;
    expect(body2.type).toBe('gem_reply');
    if (body2.type === 'gem_reply') {
      expect(body2.text).toBe('Holding booth 3.');
    }
    ch.close();
  });

  it('ignores self-echo and duplicate event IDs, delivers remote gem_reply and ledger', () => {
    const received: HostSyncEvent[] = [];
    const ch = new HostSyncChannel('RM02BB', 'laptop-1');
    ch.subscribe((ev) => received.push(ev));

    const es = FakeEventSource.instances[0];
    expect(es.url).toBe('https://ntfy.sh/sn-desk-RM02BB/sse');

    // Self-echo should be ignored
    es.emit({
      event: 'message',
      message: JSON.stringify({
        id: 'evt-self',
        clientId: 'laptop-1',
        type: 'gem_reply',
        text: 'Self',
        senderName: 'Gem',
        timestamp: 1,
      }),
    });

    // Remote reply should be delivered once
    const remoteMsg: HostSyncEvent = {
      id: 'evt-remote-1',
      clientId: 'android-9',
      type: 'gem_reply',
      text: 'On my way',
      senderName: 'Gem Ray',
      timestamp: 2,
    };
    es.emit({ event: 'message', message: JSON.stringify(remoteMsg) });
    es.emit({ event: 'message', message: JSON.stringify(remoteMsg) });

    // Remote ledger update
    const ledgerMsg: HostSyncEvent = {
      id: 'evt-remote-2',
      clientId: 'android-9',
      type: 'ledger',
      ledger: DEFAULT_HOUSE_LEDGER,
      timestamp: 3,
    };
    es.emit({ event: 'message', message: JSON.stringify(ledgerMsg) });

    expect(received).toHaveLength(2);
    expect(received[0].type).toBe('gem_reply');
    expect(received[1].type).toBe('ledger');
    ch.close();
    expect(es.closed).toBe(true);
  });

  it('swallows network failures gracefully when publishing', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    const ch = new HostSyncChannel('RM03CC', 'laptop-1');
    await expect(ch.publishGemReply('Offline test', 'Gem Ray')).resolves.toBeUndefined();
    ch.close();
  });
});
