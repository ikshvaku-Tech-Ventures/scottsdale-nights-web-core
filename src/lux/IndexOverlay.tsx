import React, { useEffect, useMemo, useState } from 'react';
import { VENUES, COMPLETE_DIRECTORY_LIST, VenueItem } from '../data/scottsdaleData';

interface Props {
  open: boolean;
  onClose: () => void;
  onVenue: (v: VenueItem) => void;
  onName: (name: string) => void;
  setHoverImg: (src: string | null) => void;
}

const CATS = [
  { id: 'all', label: 'All' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'restaurants', label: 'Dining' },
  { id: 'hotels', label: 'Stay' },
  { id: 'golf', label: 'Golf' },
  { id: 'more', label: 'Events & Outdoors' },
];

export const IndexOverlay: React.FC<Props> = ({ open, onClose, onVenue, onName, setHoverImg }) => {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      setHoverImg(null);
    };
  }, [open, onClose, setHoverImg]);

  const featured = useMemo(() => {
    const s = q.trim().toLowerCase();
    return VENUES.filter((v) => {
      const c =
        cat === 'all' ||
        v.category === cat ||
        (cat === 'more' && ['concerts', 'sports', 'comedy', 'gaming', 'outdoor'].includes(v.category));
      const m = !s || `${v.name} ${v.neighborhood} ${v.subcategory ?? ''}`.toLowerCase().includes(s);
      return c && m;
    });
  }, [cat, q]);

  const more = useMemo(() => {
    const s = q.trim().toLowerCase();
    const pool =
      cat === 'nightlife' ? COMPLETE_DIRECTORY_LIST.nightlife
      : cat === 'restaurants' ? COMPLETE_DIRECTORY_LIST.restaurants
      : cat === 'hotels' ? COMPLETE_DIRECTORY_LIST.hotels
      : cat === 'golf' ? COMPLETE_DIRECTORY_LIST.golf
      : cat === 'more' ? []
      : [...COMPLETE_DIRECTORY_LIST.nightlife, ...COMPLETE_DIRECTORY_LIST.restaurants, ...COMPLETE_DIRECTORY_LIST.hotels, ...COMPLETE_DIRECTORY_LIST.golf];
    const featuredNames = new Set(VENUES.map((v) => v.name.toLowerCase()));
    return Array.from(new Set(pool))
      .filter((n) => !featuredNames.has(n.toLowerCase()))
      .filter((n) => !s || n.toLowerCase().includes(s))
      .sort((a, b) => a.localeCompare(b));
  }, [cat, q]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[65] bg-ink overflow-y-auto animate-fadeIn" role="dialog" aria-modal="true" aria-label="The Index">
      <div className="px-5 sm:px-10 pb-24" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
        <div className="h-14 sm:h-16 flex items-center justify-between">
          <span className="label">The Index</span>
          <button onClick={onClose} className="label !text-bone link-u">Close</button>
        </div>

        <div className="pt-10 sm:pt-16 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="serif display-lg">
              Every door,
              <br />
              <em>one number.</em>
            </h2>
            <p className="text-bone/50 mt-6 max-w-xs leading-relaxed">
              {VENUES.length + more.length}+ partner venues across Old Town and the Valley. Tap any name to request it.
            </p>

            <div className="mt-10 border-b hairline focus-within:border-bone/60 pb-2">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search"
                className="w-full bg-transparent outline-none serif text-2xl placeholder:text-bone/25"
              />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6">
              {CATS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCat(c.id)}
                  className={`text-sm border-b transition-colors ${cat === c.id ? 'text-bone border-bone' : 'text-bone/40 border-transparent hover:text-bone/80'}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul className="border-t hairline">
              {featured.map((v) => (
                <li key={v.id} className="border-b hairline">
                  <button
                    onClick={() => onVenue(v)}
                    onMouseEnter={() => setHoverImg(v.image)}
                    onMouseLeave={() => setHoverImg(null)}
                    className="group w-full py-5 flex items-baseline justify-between gap-6 text-left"
                  >
                    <span className="serif text-3xl sm:text-4xl group-hover:italic transition-all">{v.name}</span>
                    <span className="label shrink-0 hidden sm:block">{v.neighborhood}</span>
                  </button>
                </li>
              ))}
            </ul>

            {more.length > 0 && (
              <div className="mt-14">
                <div className="label mb-5">Also on the list</div>
                <div className="columns-2 sm:columns-3 gap-8">
                  {more.map((n) => (
                    <button key={n} onClick={() => onName(n)} className="block text-left text-sm text-bone/60 hover:text-bone py-1.5 break-inside-avoid">
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

