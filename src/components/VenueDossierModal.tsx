import React from 'react';
import { X, MapPin, Clock, Sparkles, Music, Wine, Users, ExternalLink, ArrowUpRight } from 'lucide-react';
import { VenueItem } from '../data/scottsdaleData';

interface Props {
  venue: VenueItem | null;
  onClose: () => void;
  onBookVenue: (venue: VenueItem) => void;
}

export const VenueDossierModal: React.FC<Props> = ({ venue, onClose, onBookVenue }) => {
  if (!venue) return null;

  return (
    <div
      className="fixed inset-0 z-[68] flex items-center justify-center p-2 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#07070b] rounded-3xl border border-white/15 shadow-[0_30px_110px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Media Header (HD Video or High-Res Image) */}
        <div className="relative h-64 sm:h-[400px] w-full overflow-hidden bg-black">
          {venue.video ? (
            <video
              src={venue.video}
              poster={venue.image}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={venue.image}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070b] via-[#07070b]/40 to-black/30" />

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/75 hover:bg-white hover:text-black text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute top-4 left-5 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-white text-[10px] uppercase tracking-[0.24em]">
              {venue.subcategory || venue.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-zinc-300 text-[10px] uppercase tracking-[0.22em]">
              {venue.priceTier} • PREFERRED PARTNER
            </span>
          </div>

          <div className="absolute bottom-5 left-5 right-5 sm:left-8 sm:right-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-1">
              {venue.neighborhood}
            </p>
            <h2 className="font-editorial italic font-light text-3xl sm:text-5xl text-white tracking-tight leading-none">
              {venue.name}
            </h2>
            <p className="text-zinc-300 text-xs sm:text-sm mt-1.5 max-w-2xl font-light line-clamp-2">
              {venue.tagline}
            </p>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-8 space-y-6">
          {/* Vibe Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            {venue.vibeTags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300 tracking-wide"
              >
                ✦ {tag}
              </span>
            ))}
          </div>

          {/* 3-Column Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-black/55 border border-white/10 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-2 text-white text-[10px] uppercase tracking-[0.24em] mb-2">
                <Sparkles className="w-3.5 h-3.5 text-zinc-300" />
                Atmosphere &amp; Aura
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-light">
                {venue.atmosphere ||
                  `${venue.name} stands among Scottsdale Nights’ premier destinations in ${venue.neighborhood}, curated for architectural drama and refined energy.`}
              </p>
            </div>

            <div className="bg-black/55 border border-white/10 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-2 text-white text-[10px] uppercase tracking-[0.24em] mb-2">
                <Music className="w-3.5 h-3.5 text-zinc-300" />
                Programming
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-light">
                {venue.entertainment ||
                  'Curated resident DJs, kinetic light production, and electric social energy from sunset cocktails through 2 AM peak hours.'}
              </p>
            </div>

            <div className="bg-black/55 border border-white/10 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-2 text-white text-[10px] uppercase tracking-[0.24em] mb-2">
                <Wine className="w-3.5 h-3.5 text-zinc-300" />
                Table Access
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-light">
                {venue.vipServices ||
                  'Priority table reservations, bespoke bottle rituals, escorted velvet-rope arrival, and private buyouts coordinated directly by Scottsdale Nights.'}
              </p>
            </div>
          </div>

          {/* Location & Hours Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/[0.02] border border-white/10 rounded-2xl p-4 sm:p-5">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">Address</div>
                  <div className="text-xs sm:text-sm text-white font-light mt-0.5">{venue.address}</div>
                  <a
                    href={venue.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white underline mt-1"
                  >
                    View on Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {venue.capacity && (
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">Capacity</div>
                    <div className="text-xs sm:text-sm text-white font-light mt-0.5">{venue.capacity}</div>
                  </div>
                </div>
              )}
            </div>

            {venue.hours && venue.hours.length > 0 && (
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-zinc-400 mb-1">Hours</div>
                  <ul className="space-y-0.5 text-xs text-zinc-300 font-light">
                    {venue.hours.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="text-xs text-zinc-400">
              Direct Host Desk • <span className="text-white">(480) 772-7613</span> • Zero Broker Fees
            </div>
            <button
              onClick={() => {
                onClose();
                onBookVenue(venue);
              }}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              <span>Reserve Table at {venue.name}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
