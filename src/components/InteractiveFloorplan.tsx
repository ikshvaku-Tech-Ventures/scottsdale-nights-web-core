import React, { useState } from 'react';
import { ArrowUpRight, Sparkles, Check } from 'lucide-react';
import { TABLE_TIERS, TableTier } from '../data/scottsdaleData';

interface Props {
  onSelectTierForBooking: (tier: TableTier) => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV'];

export const InteractiveFloorplan: React.FC<Props> = ({ onSelectTierForBooking }) => {
  const [activeTierIndex, setActiveTierIndex] = useState<number>(0);
  const activeTier = TABLE_TIERS[activeTierIndex];

  return (
    <section id="tables" className="relative py-32 px-4 sm:px-8 max-w-7xl mx-auto">
      {/* Subtle Ambient Chandelier Warm Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[420px] bg-[#D4AF37]/8 blur-[160px] rounded-full" />

      {/* Refined Editorial Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-[11px] uppercase tracking-[0.38em] text-[#D4AF37] block mb-4">
          ARCHITECTURAL TABLE CURATION
        </span>
        <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-normal tracking-wide text-white leading-tight">
          UNDER THE <span className="font-editorial italic font-light text-champagne-gradient">Chandelier</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-zinc-400 font-light leading-relaxed">
          Select an architectural ring below to explore sightlines, bottle service presentations, and private table allocations across Old Town’s flagship rooms.
        </p>

        {/* 4 Minimalist Roman Numeral Selector Tabs */}
        <div className="mt-8 inline-flex flex-wrap justify-center gap-2 p-1.5 rounded-full omnia-glass">
          {TABLE_TIERS.map((tier, idx) => {
            const active = idx === activeTierIndex;
            return (
              <button
                key={tier.id}
                onClick={() => setActiveTierIndex(idx)}
                className={`px-5 py-2.5 rounded-full text-xs tracking-[0.2em] uppercase transition-all duration-500 cursor-pointer ${
                  active
                    ? 'bg-champagne-gradient text-black font-semibold shadow-[0_0_30px_rgba(212,175,55,0.35)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="font-editorial italic mr-1.5 text-sm">{ROMAN_NUMERALS[idx]}.</span>
                {tier.badge}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Concentric OMNIA Chandelier Rotunda + Editorial Table Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left 7 Cols: Interactive Concentric Golden Chandelier Rotunda */}
        <div className="lg:col-span-7 omnia-glass rounded-[32px] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] tracking-[0.3em] uppercase text-zinc-400 border-b border-white/10 pb-4 mb-6">
            <span>MAIN ROOM ROTUNDA SCHEMATIC</span>
            <span className="text-[#F3E5AB]">CLICK ANY GOLDEN RING TO INSPECT</span>
          </div>

          <div className="relative aspect-[16/11] w-full flex items-center justify-center">
            <svg viewBox="0 0 680 460" className="w-full h-full select-none">
              <defs>
                <radialGradient id="chandelierWarmth" cx="50%" cy="48%" r="52%">
                  <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.24" />
                  <stop offset="45%" stopColor="#D4AF37" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#040406" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft radial chandelier light */}
              <circle cx="340" cy="230" r="220" fill="url(#chandelierWarmth)" />

              {/* Delicate Architectural Axis Lines */}
              <line x1="60" y1="230" x2="620" y2="230" stroke="rgba(243,229,171,0.07)" />
              <line x1="340" y1="20" x2="340" y2="440" stroke="rgba(243,229,171,0.07)" />

              {/* Outer Chandelier Orbit Ring (IV: Open-Air Terrace & Cabanas) */}
              <g onClick={() => setActiveTierIndex(3)} className="cursor-pointer">
                <circle
                  cx="340"
                  cy="245"
                  r="185"
                  fill={activeTierIndex === 3 ? 'rgba(212,175,55,0.10)' : 'transparent'}
                  stroke={activeTierIndex === 3 ? '#F3E5AB' : 'rgba(212,175,55,0.22)'}
                  strokeWidth={activeTierIndex === 3 ? '2' : '1'}
                  strokeDasharray="6 6"
                />
                <rect
                  x="485"
                  y="218"
                  width="155"
                  height="52"
                  rx="26"
                  fill={activeTierIndex === 3 ? '#D4AF37' : 'rgba(12,12,18,0.9)'}
                  stroke="#D4AF37"
                  strokeWidth="1"
                />
                <text
                  x="562"
                  y="241"
                  textAnchor="middle"
                  fill={activeTierIndex === 3 ? '#000000' : '#F3E5AB'}
                  fontSize="10"
                  letterSpacing="2"
                  fontWeight="600"
                >
                  IV. TERRACE CABANAS
                </text>
                <text
                  x="562"
                  y="256"
                  textAnchor="middle"
                  fill={activeTierIndex === 3 ? '#1A1A1A' : '#A1A1AA'}
                  fontSize="9"
                >
                  Open-Air &amp; Poolside
                </text>
              </g>

              {/* Middle Ring (III: Elevated Banquette Gallery) */}
              <g onClick={() => setActiveTierIndex(2)} className="cursor-pointer">
                <circle
                  cx="340"
                  cy="245"
                  r="132"
                  fill={activeTierIndex === 2 ? 'rgba(212,175,55,0.14)' : 'transparent'}
                  stroke={activeTierIndex === 2 ? '#F3E5AB' : 'rgba(212,175,55,0.32)'}
                  strokeWidth={activeTierIndex === 2 ? '2' : '1'}
                />
                <rect
                  x="40"
                  y="218"
                  width="162"
                  height="52"
                  rx="26"
                  fill={activeTierIndex === 2 ? '#D4AF37' : 'rgba(12,12,18,0.9)'}
                  stroke="#D4AF37"
                  strokeWidth="1"
                />
                <text
                  x="121"
                  y="241"
                  textAnchor="middle"
                  fill={activeTierIndex === 2 ? '#000000' : '#F3E5AB'}
                  fontSize="10"
                  letterSpacing="2"
                  fontWeight="600"
                >
                  III. ELEVATED GALLERY
                </text>
                <text
                  x="121"
                  y="256"
                  textAnchor="middle"
                  fill={activeTierIndex === 2 ? '#1A1A1A' : '#A1A1AA'}
                  fontSize="9"
                >
                  Panoramic Banquettes
                </text>
              </g>

              {/* Inner Chandelier Core (II: Center Dancefloor Pit) */}
              <g onClick={() => setActiveTierIndex(1)} className="cursor-pointer">
                <circle
                  cx="340"
                  cy="245"
                  r="76"
                  fill={activeTierIndex === 1 ? 'rgba(212,175,55,0.24)' : 'rgba(12,12,18,0.85)'}
                  stroke={activeTierIndex === 1 ? '#FFFDF7' : '#D4AF37'}
                  strokeWidth={activeTierIndex === 1 ? '2.5' : '1.2'}
                />
                <circle
                  cx="340"
                  cy="245"
                  r="62"
                  fill="none"
                  stroke="rgba(243,229,171,0.35)"
                  strokeWidth="0.75"
                  strokeDasharray="3 4"
                />
                <text
                  x="340"
                  y="240"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontFamily="Cinzel"
                  letterSpacing="2"
                >
                  II. CHANDELIER
                </text>
                <text
                  x="340"
                  y="257"
                  textAnchor="middle"
                  fill="#F3E5AB"
                  fontSize="10"
                  fontFamily="Cormorant Garamond"
                  fontStyle="italic"
                >
                  Center Floor Ring
                </text>
              </g>

              {/* Top Headliner DJ Sanctuary (I: Owner's Stage Box) */}
              <g onClick={() => setActiveTierIndex(0)} className="cursor-pointer">
                <rect
                  x="215"
                  y="28"
                  width="250"
                  height="68"
                  rx="34"
                  fill={activeTierIndex === 0 ? '#D4AF37' : 'rgba(14,13,18,0.95)'}
                  stroke="#F3E5AB"
                  strokeWidth={activeTierIndex === 0 ? '2.5' : '1.2'}
                />
                <text
                  x="340"
                  y="58"
                  textAnchor="middle"
                  fill={activeTierIndex === 0 ? '#000000' : '#FFFFFF'}
                  fontSize="11"
                  fontFamily="Cinzel"
                  letterSpacing="2.5"
                  fontWeight="600"
                >
                  I. OWNER’S STAGE BOX
                </text>
                <text
                  x="340"
                  y="76"
                  textAnchor="middle"
                  fill={activeTierIndex === 0 ? '#18181B' : '#D4AF37'}
                  fontSize="10"
                >
                  Headliner DJ Booth &amp; Stage Deck
                </text>
              </g>

              {/* Bottom Private Concierge Arrival Arch */}
              <text
                x="340"
                y="448"
                textAnchor="middle"
                fill="rgba(243,229,171,0.55)"
                fontSize="9"
                letterSpacing="4"
              >
                PRIVATE HOST ESCORT &amp; VELVET ROPE ARRIVAL
              </text>
            </svg>
          </div>
        </div>

        {/* Right 5 Cols: Understated Luxury Dossier Card */}
        <div className="lg:col-span-5 omnia-glass-gold rounded-[32px] p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] tracking-[0.28em] uppercase text-[#D4AF37] mb-4">
              <span>TIER {ROMAN_NUMERALS[activeTierIndex]} ALLOCATION</span>
              <span>{activeTier.guests}</span>
            </div>

            <h3 className="font-display text-2xl sm:text-4xl font-normal text-white leading-snug">
              {activeTier.name}
            </h3>

            {/* Elegant Hairline Divider & Minimum Spend */}
            <div className="my-7 py-6 border-y border-[#D4AF37]/25 flex items-baseline justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-zinc-400">
                  TYPICAL TABLE MINIMUM
                </div>
                <div className="font-editorial italic text-3xl sm:text-4xl text-[#F3E5AB] mt-1">
                  {activeTier.minSpend}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-[0.28em] text-zinc-400">
                  ACCESS LEVEL
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-white mt-1.5">
                  {activeTier.badge}
                </div>
              </div>
            </div>

            {/* Bottle Presentation Note */}
            <div className="mb-6">
              <div className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF37] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                CURATED PRESENTATION
              </div>
              <p className="text-sm text-zinc-200 font-light leading-relaxed">
                {activeTier.bottlesIncluded}
              </p>
            </div>

            {/* Privileges */}
            <div className="space-y-3 mb-8">
              {activeTier.perks.map((perk, i) => (
                <div key={i} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-300 font-light">
                  <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>

            {/* Venues */}
            <div className="mb-8">
              <div className="text-[10px] uppercase tracking-[0.28em] text-zinc-400 mb-2.5">
                FEATURED ROOMS
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTier.bestVenues.map((v) => (
                  <span
                    key={v}
                    className="px-3 py-1 rounded-full bg-white/[0.04] border border-[#D4AF37]/25 text-xs text-[#F3E5AB] font-light"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => onSelectTierForBooking(activeTier)}
            className="w-full py-4 px-6 rounded-full bg-champagne-gradient hover:brightness-105 text-black font-medium text-xs uppercase tracking-[0.25em] flex items-center justify-center gap-2 shadow-[0_15px_40px_rgba(212,175,55,0.28)] transition-all cursor-pointer"
          >
            <span>Request {activeTier.name}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
