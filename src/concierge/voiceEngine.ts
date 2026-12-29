// Browser-native voice session using Web Audio API (real mic amplitude) +
// Web Speech API (SpeechRecognition & speechSynthesis). Zero API keys required.

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isVoiceRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface VoiceSessionCallbacks {
  onLevel: (level: number) => void;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onStateChange: (state: 'starting' | 'listening' | 'unsupported' | 'denied') => void;
  onError?: (message: string) => void;
}

export interface VoiceSession {
  setMuted: (muted: boolean) => void;
  stop: () => void;
}

export function createVoiceSession(callbacks: VoiceSessionCallbacks): VoiceSession {
  let stopped = false;
  let muted = false;
  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let dataArray: Uint8Array<ArrayBuffer> | null = null;
  let rafId = 0;
  let recognition: SpeechRecognitionLike | null = null;
  let lastFinalText = '';
  let lastFinalAt = 0;

  const loopLevel = () => {
    if (stopped) return;
    if (!muted && analyser && dataArray) {
      analyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      callbacks.onLevel(Math.min(1, rms * 4.5));
    } else {
      callbacks.onLevel(0);
    }
    rafId = requestAnimationFrame(loopLevel);
  };

  const startRecognition = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      callbacks.onStateChange('unsupported');
      return;
    }

    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (ev) => {
        if (muted || stopped) return;
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const res = ev.results[i];
          const text = res[0]?.transcript?.trim() ?? '';
          if (!text) continue;
          if (res.isFinal) {
            const norm = text.toLowerCase().replace(/\s+/g, ' ').trim();
            const now = Date.now();
            if (norm && !(norm === lastFinalText && now - lastFinalAt < 3500)) {
              lastFinalText = norm;
              lastFinalAt = now;
              callbacks.onFinal(text);
            }
          } else {
            interim += (interim ? ' ' : '') + text;
          }
        }
        if (interim) callbacks.onInterim(interim);
      };
      rec.onerror = (ev) => {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          callbacks.onStateChange('denied');
          callbacks.onError?.('Microphone permission was declined. You can continue by text.');
        }
      };
      rec.onend = () => {
        if (!stopped && !muted) {
          try {
            rec.start();
          } catch {
            // Safari/Chrome may throttle rapid restarts
          }
        }
      };
      recognition = rec;
      rec.start();
    } catch {
      callbacks.onStateChange('unsupported');
    }
  };

  const init = async () => {
    callbacks.onStateChange('starting');
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
          const source = audioCtx.createMediaStreamSource(stream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          dataArray = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
          source.connect(analyser);
        }
        callbacks.onStateChange('listening');
        rafId = requestAnimationFrame(loopLevel);
      } catch {
        callbacks.onStateChange('denied');
        callbacks.onError?.('Microphone unavailable. Switch to chat or use a sample prompt.');
        return;
      }
    } else {
      callbacks.onStateChange('unsupported');
      return;
    }

    startRecognition();
  };

  void init();

  return {
    setMuted(next: boolean) {
      muted = next;
      stream?.getAudioTracks().forEach((t) => {
        t.enabled = !muted;
      });
      if (muted) {
        callbacks.onLevel(0);
        try {
          recognition?.stop();
        } catch {
          // ignore
        }
      } else if (!stopped && recognition) {
        try {
          recognition.start();
        } catch {
          // already active
        }
      }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(rafId);
      try {
        recognition?.stop();
      } catch {
        // ignore
      }
      stream?.getTracks().forEach((t) => t.stop());
      if (audioCtx && audioCtx.state !== 'closed') {
        void audioCtx.close();
      }
      cancelSpeech();
    },
  };
}

export function cancelSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakReply(text: string, onStart?: () => void, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ''));
    utterance.rate = 0.96;
    utterance.pitch = 0.98;
    const voices = window.speechSynthesis.getVoices();
    const calmVoice = voices.find(
      (v) =>
        /en-(US|GB)/i.test(v.lang) &&
        /samantha|daniel|karen|moira|aria|google us english|alex/i.test(v.name)
    );
    if (calmVoice) utterance.voice = calmVoice;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
