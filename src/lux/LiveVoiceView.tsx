import React, { useEffect, useRef, useState } from 'react';
import {
  cancelSpeech,
  createVoiceSession,
  isVoiceRecognitionSupported,
  speakReply,
  type VoiceSession,
} from '../concierge/voiceEngine';

interface Props {
  onProcessUtterance: (transcript: string) => { replyText: string };
  onCloseToChat: () => void;
}

const SAMPLE_UTTERANCE =
  '7 girls and 3 guys this Friday for a bachelorette — dinner at Toca Madera then Riot House center pit.';

export const LiveVoiceView: React.FC<Props> = ({
  onProcessUtterance,
  onCloseToChat,
}) => {
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [micState, setMicState] = useState<
    'starting' | 'listening' | 'unsupported' | 'denied'
  >('starting');
  const [caption, setCaption] = useState(
    'Speak naturally — ask about tonight, a table, or your weekend.'
  );
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const sessionRef = useRef<VoiceSession | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const levelRef = useRef(0);
  const mutedRef = useRef(false);
  const speakingRef = useRef(false);
  const handlerRef = useRef(onProcessUtterance);
  const lastHandledRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });

  handlerRef.current = onProcessUtterance;
  mutedRef.current = muted;
  speakingRef.current = speaking;

  const handleUtterance = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const norm = clean.toLowerCase().replace(/\s+/g, ' ');
    const now = Date.now();
    if (norm === lastHandledRef.current.text && now - lastHandledRef.current.at < 3500) {
      return;
    }
    lastHandledRef.current = { text: norm, at: now };
    setCaption(`“${clean}”`);
    const { replyText } = handlerRef.current(clean);

    // Pause mic recognition while reading back so we don't transcribe ourselves
    sessionRef.current?.setMuted(true);
    setSpeaking(true);
    setCaption(`“${replyText}”`);

    speakReply(
      replyText,
      () => setSpeaking(true),
      () => {
        setSpeaking(false);
        if (!mutedRef.current) {
          sessionRef.current?.setMuted(false);
        }
      }
    );
  };

  useEffect(() => {
    const session = createVoiceSession({
      onLevel: (lvl) => {
        levelRef.current = lvl;
      },
      onInterim: (text) => {
        if (!speakingRef.current && !mutedRef.current) {
          setCaption(`“${text}”`);
        }
      },
      onFinal: (text) => {
        if (!speakingRef.current && !mutedRef.current) {
          handleUtterance(text);
        }
      },
      onStateChange: (state) => {
        setMicState(state);
        if (state === 'unsupported') {
          setStatusNote(
            'Live speech transcription is unavailable in this browser — tap Sample prompt or switch to chat.'
          );
        }
      },
      onError: (msg) => setStatusNote(msg),
    });
    sessionRef.current = session;

    let rafId = 0;
    const startTime = performance.now();
    let smoothed = 0.08;

    const renderWave = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const target = mutedRef.current
        ? 0
        : speakingRef.current
          ? 0.65 + Math.sin(elapsed * 7) * 0.2
          : Math.max(0.14, levelRef.current);
      smoothed += (target - smoothed) * 0.16;

      const startX = 48;
      const endX = 232;
      const midY = 140;
      const amp = smoothed * 30;
      const speed = speakingRef.current ? 8.2 : 5.0;
      const pts: string[] = [];

      for (let x = startX; x <= endX; x += 3) {
        const norm = (x - startX) / (endX - startX);
        const envelope = Math.sin(norm * Math.PI);
        const y =
          midY +
          envelope *
            amp *
            (Math.sin(norm * 14 - elapsed * speed) * 0.72 +
              Math.sin(norm * 27 + elapsed * (speed * 0.65)) * 0.28);
        pts.push(`${x === startX ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
      }
      pathRef.current?.setAttribute('d', pts.join(' '));
      rafId = requestAnimationFrame(renderWave);
    };

    rafId = requestAnimationFrame(renderWave);

    return () => {
      cancelAnimationFrame(rafId);
      session.stop();
      cancelSpeech();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMute = () => {
    if (speaking) {
      cancelSpeech();
      setSpeaking(false);
    }
    const next = !muted;
    setMuted(next);
    sessionRef.current?.setMuted(next);
  };

  const endSession = () => {
    sessionRef.current?.stop();
    cancelSpeech();
    onCloseToChat();
  };

  const statusLabel = muted
    ? 'Microphone muted'
    : speaking
      ? 'Concierge speaking'
      : micState === 'starting'
        ? 'Connecting'
        : micState === 'denied'
          ? 'Microphone off'
          : micState === 'unsupported'
            ? 'Preview mode'
            : 'Listening';

  const ringModifier = muted ? 'is-muted' : speaking ? 'is-speaking' : '';

  return (
    <div className="flex-1 flex flex-col justify-between bg-ink px-6 sm:px-10 py-10 min-h-[460px]">
      <div className="flex items-center justify-between gap-4">
        <span className="label">Live Concierge</span>
        <button
          type="button"
          onClick={() => handleUtterance(SAMPLE_UTTERANCE)}
          className="label hover:!text-bone link-u"
        >
          Sample prompt
        </button>
      </div>

      {/* Monochrome concentric acoustic visualizer + real-time oscilloscope */}
      <div className="my-auto py-8 flex flex-col items-center text-center space-y-8">
        <div className="relative w-full max-w-[300px] aspect-square flex items-center justify-center">
          <svg viewBox="0 0 280 280" className="w-full h-full block" aria-hidden="true">
            <circle
              className={`acoustic-ring ${ringModifier}`}
              cx="140"
              cy="140"
              r="122"
              fill="none"
              stroke="rgba(236,232,225,0.16)"
              strokeWidth="1"
              style={{ animationDelay: '0s' }}
            />
            <circle
              className={`acoustic-ring ${ringModifier}`}
              cx="140"
              cy="140"
              r="94"
              fill="none"
              stroke="rgba(236,232,225,0.26)"
              strokeWidth="1"
              style={{ animationDelay: '0.8s' }}
            />
            <circle
              className={`acoustic-ring ${ringModifier}`}
              cx="140"
              cy="140"
              r="68"
              fill="none"
              stroke="rgba(236,232,225,0.42)"
              strokeWidth="1"
              style={{ animationDelay: '1.6s' }}
            />
            <path
              ref={pathRef}
              d="M 48 140 L 232 140"
              fill="none"
              stroke="#ece8e1"
              strokeWidth="1.25"
            />
          </svg>
        </div>

        <div className="space-y-4 max-w-sm">
          <div className="label !text-bone">{statusLabel}</div>
          <p className="serif italic text-2xl sm:text-[1.65rem] leading-snug text-bone/85">
            {caption}
          </p>
          {(statusNote || !isVoiceRecognitionSupported()) && (
            <p className="text-xs text-bone/45 leading-relaxed">
              {statusNote ??
                'Live transcription works best in Chrome or Safari. You can still tap Sample prompt or switch to chat.'}
            </p>
          )}
        </div>
      </div>

      {/* Bottom controls: Mute · Switch to chat · End */}
      <div className="pt-6 border-t hairline grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={toggleMute}
          className={`py-3.5 border hairline text-xs uppercase tracking-[0.18em] transition-colors ${
            muted
              ? 'bg-bone text-ink border-bone'
              : 'text-bone hover:border-bone/60'
          }`}
        >
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <button
          type="button"
          onClick={endSession}
          className="py-3.5 border hairline hover:border-bone/60 text-xs uppercase tracking-[0.14em] text-bone/80 hover:text-bone transition-colors"
        >
          Switch to chat
        </button>
        <button
          type="button"
          onClick={endSession}
          className="py-3.5 bg-bone text-ink text-xs uppercase tracking-[0.18em] hover:bg-white transition-colors"
        >
          End
        </button>
      </div>
    </div>
  );
};
