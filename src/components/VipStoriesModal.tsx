import React, { useState, useEffect, useCallback } from 'react';
import { X, Volume2, VolumeX, ArrowUpRight, Instagram } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import { StoryHighlight, SN_LOGO_WHITE } from '../data/snMedia';
import { BRAND_INFO } from '../data/scottsdaleData';

interface Props {
  highlights: StoryHighlight[];
  initialHighlight?: number;
  isOpen: boolean;
  onClose: () => void;
  onBook: (label: string) => void;
}

const IMAGE_MS = 5200;
const VIDEO_MS = 9000;

export const VipStoriesModal: React.FC<Props> = ({
  highlights,
  initialHighlight = 0,
  isOpen,
  onClose,
  onBook,
}) => {
  const [hIdx, setHIdx] = useState(initialHighlight);
  const [fIdx, setFIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setHIdx(initialHighlight);
      setFIdx(0);
      setProgress(0);
    }
  }, [isOpen, initialHighlight]);

  const highlight = highlights[hIdx] || highlights[0];
  const frame = highlight?.frames[fIdx] || highlight?.frames[0];

  const next = useCallback(() => {
    setProgress(0);
    if (fIdx < highlight.frames.length - 1) {
      setFIdx((f) => f + 1);
    } else if (hIdx < highlights.length - 1) {
      setHIdx((h) => h + 1);
      setFIdx(0);
    } else {
      onClose();
    }
  }, [fIdx, hIdx, highlight, highlights.length, onClose]);

  const prev = () => {
    setProgress(0);
    if (fIdx > 0) setFIdx((f) => f - 1);
    else if (hIdx > 0) {
      const prevH = highlights[hIdx - 1];
      setHIdx((h) => h - 1);
      setFIdx(prevH.frames.length - 1);
    }
  };

  useEffect(() => {
    if (!isOpen || paused || !frame) return;
    const total = frame.type === 'video' ? VIDEO_MS : IMAGE_MS;
    const tick = 60;
    const t = setInterval(() => {
      setProgress((p) => {
        const np = p + (tick / total) * 100;
        if (np >= 100) {
          clearInterval(t);
          setTimeout(next, 0);
          return 100;
        }
        return np;
      });
    }, tick);
    return () => clearInterval(t);
  }, [isOpen, paused, frame, next]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isOpen || !highlight || !frame) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-2xl flex items-center justify-center animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-[420px] h-dvh sm:h-[88vh] sm:rounded-3xl overflow-hidden bg-black sm:border sm:border-white/15 shadow-[0_25px_80px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        {/* Media */}
        <div key={`${highlight.id}-${fIdx}`} className="absolute inset-0 animate-cinema">
          {frame.type === 'video' ? (
            <video
              src={frame.src}
              poster={frame.poster}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img src={frame.src} alt={frame.caption} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/90 pointer-events-none" />

        {/* Tap zones */}
        <button aria-label="Previous" onClick={prev} className="absolute left-0 top-24 bottom-32 w-1/3 z-20" />
        <button aria-label="Next" onClick={next} className="absolute right-0 top-24 bottom-32 w-2/3 z-20" />

        {/* Header */}
        <div className="relative z-30 p-4 space-y-3">
          <div className="flex gap-1">
            {highlight.frames.map((_, i) => (
              <div key={i} className="h-[3px] flex-1 bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white"
                  style={{ width: i < fIdx ? '100%' : i === fIdx ? `${progress}%` : '0%' }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <a
              href={BRAND_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-9 h-9 rounded-full bg-black border border-white/40 flex items-center justify-center overflow-hidden p-1">
                <img src={SN_LOGO_WHITE} alt="Scottsdale Nights" className="w-full object-contain" />
              </div>
              <div className="leading-tight">
                <div className="text-white text-[13px] font-semibold">scottsdalenights</div>
                <div className="text-[10px] text-zinc-300">{highlight.label} · {frame.kicker}</div>
              </div>
            </a>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
                aria-label="Toggle sound"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 inset-x-0 z-30 p-5 space-y-4">
          <h3 className="font-editorial italic font-light text-3xl text-white leading-tight">{frame.caption}</h3>
          <div className="flex gap-2">
            <button
              onClick={() => {
                audioEngine.playChime();
                onClose();
                onBook(frame.cta || highlight.label);
              }}
              className="flex-1 py-3.5 rounded-full bg-white text-black font-semibold text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2"
            >
              Put Me On The List <ArrowUpRight className="w-4 h-4" />
            </button>
            <a
              href={BRAND_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 rounded-full border border-white/30 text-white flex items-center justify-center"
              aria-label="Open Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
