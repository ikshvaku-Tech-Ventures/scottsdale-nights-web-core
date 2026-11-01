import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Phone,
  Mail,
  Send,
  Shield,
  Calendar,
  MapPin,
  Crown,
} from 'lucide-react';
import { BRAND_INFO } from '../data/scottsdaleData';

export interface BookingPrefill {
  experienceType?: string;
  venueOrTier?: string;
  cityOfInterest?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  prefill?: BookingPrefill;
}

const EXPERIENCE_TYPES = [
  'VIP Bottle Service & Club Table',
  'Bachelor / Bachelorette Weekend Takeover',
  'Fine Dining & Steakhouse Reservation',
  '200+ Luxury Mansion / Airbnb Stay (Scottsdale & Nashville)',
  '5-Star Resort & Hotel Room Block',
  'Championship Golf Tee Times & Transport',
  'Corporate Happy Hour / Full Venue Buyout',
];

const CITIES_OF_INTEREST = [
  'Scottsdale, AZ (Old Town HQ)',
  'Las Vegas, NV',
  'Miami, FL',
  'Los Angeles / Orange County, CA',
  'New York City, NY',
  'Nashville, TN',
  'Ibiza, Spain',
  'Dubai, UAE',
  'Mykonos / St. Tropez / London',
  'Sedona / Tempe / Phoenix Metro',
];

export const BookingDrawerModal: React.FC<Props> = ({ isOpen, onClose, prefill }) => {
  const [experienceType, setExperienceType] = useState(EXPERIENCE_TYPES[0]);
  const [venueOrTier, setVenueOrTier] = useState('CAKE / Riot House / El Hefe');
  const [cityOfInterest, setCityOfInterest] = useState(CITIES_OF_INTEREST[0]);
  const [yourCity, setYourCity] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [guysCount, setGuysCount] = useState(4);
  const [girlsCount, setGirlsCount] = useState(6);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [referralSource, setReferralSource] = useState('Instagram (@scottsdalenights)');
  const [notes, setNotes] = useState('');
  const [transactionalConsent, setTransactionalConsent] = useState(true);
  const [marketingConsent, setMarketingConsent] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefill?.experienceType) setExperienceType(prefill.experienceType);
    if (prefill?.venueOrTier) setVenueOrTier(prefill.venueOrTier);
    if (prefill?.cityOfInterest) setCityOfInterest(prefill.cityOfInterest);
    setSubmitted(false);
  }, [prefill, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const smsBody = encodeURIComponent(
    `VIP Request via ScottsdaleNights.com:\nName: ${firstName} ${lastName}\nExperience: ${experienceType}\nVenue/Tier: ${venueOrTier}\nDestination: ${cityOfInterest}\nDate: ${eventDate || 'Upcoming Weekend'}\nGroup: ${guysCount} Guys / ${girlsCount} Girls\nPhone: ${phone}`
  );

  const mailtoUrl = `mailto:${BRAND_INFO.email}?subject=${encodeURIComponent(
    `VIP Concierge Request: ${firstName} ${lastName} - ${venueOrTier}`
  )}&body=${smsBody}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/85 backdrop-blur-xl animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#07070b] border-l border-white/15 h-full overflow-y-auto p-5 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-bold">
              <Crown className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-[0.28em] text-zinc-400 block">
                SCOTTSDALE NIGHTS • PRIVATE DESK
              </span>
              <h2 className="font-editorial italic font-light text-2xl sm:text-3xl text-white">
                Reserve Table &amp; Itinerary
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white hover:text-black text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-white/10 border border-white/30 flex items-center justify-center mx-auto text-white">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-[0.28em] text-zinc-400">
                PRIVATE CONCIERGE DISPATCH READY
              </span>
              <h3 className="font-editorial italic text-3xl sm:text-4xl text-white mt-1">
                We Look Forward to Hosting You, {firstName || 'Guest'}
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-md mx-auto mt-2 font-light">
                Our Senior VIP Host Desk at 2239 N Hayden Rd has prepared your reservation brief. Dispatch immediately via 1-tap SMS or email below:
              </p>
            </div>

            <div className="bg-white/[0.03] border border-white/15 rounded-2xl p-5 text-left space-y-2 text-xs text-zinc-300">
              <div><span className="text-white uppercase tracking-widest text-[9px] mr-2">EXPERIENCE:</span> {experienceType}</div>
              <div><span className="text-white uppercase tracking-widest text-[9px] mr-2">VENUE / TIER:</span> {venueOrTier}</div>
              <div><span className="text-white uppercase tracking-widest text-[9px] mr-2">DESTINATION:</span> {cityOfInterest}</div>
              <div><span className="text-white uppercase tracking-widest text-[9px] mr-2">PARTY:</span> {guysCount} Gentlemen • {girlsCount} Ladies ({guysCount + girlsCount} Guests)</div>
              <div><span className="text-white uppercase tracking-widest text-[9px] mr-2">GUEST:</span> {firstName} {lastName} ({phone})</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <a
                href={`sms:+${BRAND_INFO.phoneRaw}?&body=${smsBody}`}
                className="py-3.5 px-4 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-lg"
              >
                <Phone className="w-3.5 h-3.5" />
                SMS Concierge (480) 772-7613
              </a>
              <a
                href={mailtoUrl}
                className="py-3.5 px-4 rounded-full border border-white/25 text-white hover:bg-white/5 font-medium text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
              >
                <Mail className="w-3.5 h-3.5" />
                Dispatch via VIP Email
              </a>
            </div>

            <button
              onClick={() => setSubmitted(false)}
              className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
            >
              Modify Details
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] uppercase tracking-[0.26em] text-zinc-400 mb-1.5">
                I. Select Hospitality Experience *
              </label>
              <select
                value={experienceType}
                onChange={(e) => setExperienceType(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
              >
                {EXPERIENCE_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#0B0B10] text-white">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  Preferred Venue / Villa *
                </label>
                <input
                  type="text"
                  required
                  value={venueOrTier}
                  onChange={(e) => setVenueOrTier(e.target.value)}
                  placeholder="e.g., CAKE, Riot House, Toca Madera"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  Destination *
                </label>
                <select
                  value={cityOfInterest}
                  onChange={(e) => setCityOfInterest(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                >
                  {CITIES_OF_INTEREST.map((city) => (
                    <option key={city} value={city} className="bg-[#0B0B10] text-white">
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Group Ratio Counter */}
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] uppercase tracking-[0.24em] text-zinc-400">
                  II. Party Composition *
                </span>
                <span className="text-xs text-zinc-300">
                  Total: <strong className="text-white">{guysCount + girlsCount} Guests</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-zinc-400">Gentlemen</div>
                    <div className="font-editorial italic text-xl text-white">{guysCount}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGuysCount(Math.max(0, guysCount - 1))}
                      className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuysCount(guysCount + 1)}
                      className="w-7 h-7 rounded-full bg-white text-black font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-zinc-400">Ladies</div>
                    <div className="font-editorial italic text-xl text-white">{girlsCount}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGirlsCount(Math.max(0, girlsCount - 1))}
                      className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => setGirlsCount(girlsCount + 1)}
                      className="w-7 h-7 rounded-full bg-white text-black font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-zinc-400" /> Target Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-zinc-400" /> Your Home City
                </label>
                <input
                  type="text"
                  value={yourCity}
                  onChange={(e) => setYourCity(e.target.value)}
                  placeholder="e.g., Chicago, Dallas, LA"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last Name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  Mobile Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(480) 555-0199"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>
              <div>
                <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vip@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] uppercase tracking-[0.24em] text-zinc-400 mb-1">
                Celebration or Bottle Requests
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bachelorette sign, Clase Azul, Dom Pérignon..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-white"
              />
            </div>

            <div className="space-y-2 pt-1 text-[11px] text-zinc-400 font-light">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={transactionalConsent}
                  onChange={(e) => setTransactionalConsent(e.target.checked)}
                  className="mt-0.5 accent-white"
                />
                <span>
                  I consent to receive reservation updates &amp; host SMS messages.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Dispatch Reservation Request</span>
            </button>

            <div className="text-center text-[10px] text-zinc-400">
              <Shield className="w-3 h-3 inline mr-1 text-white" />
              Official Partner Since 2009 • Call/Text: {BRAND_INFO.phone}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
