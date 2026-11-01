import React, { useState, useRef } from 'react';
import { Crown, ArrowUpRight, Wifi, Check } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface Props {
  onDispatchCard: (cardholderName: string) => void;
}

export const VipBlackCard: React.FC<Props> = ({ onDispatchCard }) => {
  const [cardName, setCardName] = useState<string>('ALEXANDRA VANCE');
  const [rotate, setRotate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [shine, setShine] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -14;
    const rotY = ((x - centerX) / centerX) * 14;

    setRotate({ x: rotX, y: rotY });
    setShine({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setShine({ x: 50, y: 50 });
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-3 sm:p-6 overflow-y-auto no-scrollbar animate-rise">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-white" />
            <span>THE 3D OBSIDIAN BLACK KEYCARD</span>
          </span>
          <h2 className="font-editorial italic text-2xl sm:text-4xl text-white mt-0.5">
            Your Personal Key to Scottsdale &amp; Global Access
          </h2>
        </div>
        <span className="text-[10px] uppercase tracking-[0.24em] text-zinc-400 hidden sm:inline">
          INTERACTIVE 3D GYRO-TILT
        </span>
      </div>

      {/* Main 3D Stage */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-3 min-h-0">
        {/* Left: 3D Holographic Card Viewport */}
        <div
          className="lg:col-span-7 flex items-center justify-center py-4 sm:py-6"
          style={{ perspective: 1200 }}
        >
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
              transition: 'transform 0.12s ease-out',
            }}
            className="relative w-full max-w-[440px] aspect-[1.586/1] rounded-2xl sm:rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-[#16161c] via-[#0c0c10] to-[#040406] border border-white/20 shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col justify-between select-none overflow-hidden cursor-grab active:cursor-grabbing"
          >
            {/* Dynamic Specular Platinum Foil Shimmer */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-50"
              style={{
                background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255, 255, 255, 0.4) 0%, rgba(200, 200, 215, 0.1) 40%, transparent 70%)`,
              }}
            />

            {/* Subtle Metallic Line Texture */}
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:14px_14px] pointer-events-none" />

            {/* Top Bar of Card */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-6 rounded bg-gradient-to-tr from-[#999] via-[#E5E5E5] to-[#FFFFFF] border border-white/40 flex items-center justify-center shadow-sm">
                  <div className="w-5 h-3.5 border border-black/30 rounded-xs grid grid-cols-2" />
                </div>
                <Wifi className="w-3.5 h-3.5 text-zinc-400 rotate-90" />
              </div>
              <div className="text-right">
                <span className="font-display text-xs sm:text-sm tracking-[0.22em] text-white block">
                  SCOTTSDALE NIGHTS
                </span>
                <span className="text-[8px] uppercase tracking-[0.3em] text-zinc-400 block">
                  BLACK TIER • EST. 2009
                </span>
              </div>
            </div>

            {/* Card Number */}
            <div className="relative z-10 my-auto pt-2">
              <div className="font-display tracking-[0.28em] text-sm sm:text-lg text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                0248 • 2009 • 8891 • 7613
              </div>
            </div>

            {/* Bottom Bar: Name & Valid Thru */}
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <span className="text-[8px] uppercase tracking-[0.26em] text-zinc-400 block mb-0.5">
                  AUTHORIZED CARDHOLDER
                </span>
                <span className="font-display tracking-[0.2em] text-xs sm:text-sm text-white font-semibold block uppercase">
                  {cardName || 'VIP GUEST'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[8px] uppercase tracking-[0.26em] text-zinc-400 block mb-0.5">
                  STATUS
                </span>
                <span className="font-display tracking-[0.18em] text-[11px] text-white font-semibold block">
                  UNRESTRICTED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Personalize & Direct Dispatch */}
        <div className="lg:col-span-5 hud-glass rounded-3xl p-5 sm:p-7 space-y-4">
          <span className="text-[9px] uppercase tracking-[0.28em] text-zinc-400 block">
            PERSONALIZE YOUR BLACK KEYCARD
          </span>

          <div>
            <label className="block text-xs text-zinc-300 mb-1.5 font-light">
              Enter Cardholder / Group Name:
            </label>
            <input
              type="text"
              maxLength={24}
              value={cardName}
              onChange={(e) => setCardName(e.target.value.toUpperCase())}
              placeholder="e.g. ALEXANDRA VANCE"
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/20 text-xs sm:text-sm text-white font-display uppercase tracking-widest focus:outline-none focus:border-white"
            />
          </div>

          <div className="space-y-2 pt-1 text-xs text-zinc-300 font-light">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-white" />
              <span>Zero broker fees across all 110+ partner doors in Scottsdale</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-white" />
              <span>Direct SMS access to Senior VIP Host Desk (2239 N Hayden Rd)</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-white" />
              <span>10% preferred partner code across 200+ GoodNight Stay villas</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-white" />
              <span>Global reciprocal tables in Vegas, Miami, Ibiza &amp; Dubai</span>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10">
            <button
              onClick={() => {
                audioEngine.playChime();
                onDispatchCard(cardName || 'VIP Guest');
              }}
              className="w-full py-4 px-6 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-[0.22em] flex items-center justify-center gap-2 shadow-xl cursor-pointer transition-all"
            >
              <span>Tap Card to Unlock Concierge</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
