import React, { useEffect, useState } from 'react';
import { BRAND_INFO } from '../data/scottsdaleData';
import { SN_LOGO_WHITE } from '../data/snMedia';

export interface MenuLink {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface Props {
  links: MenuLink[];
  onReserve: () => void;
  onConcierge?: () => void;
  guestLabel?: string;
}

export const Header: React.FC<Props> = ({ links, onReserve, onConcierge, guestLabel }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 border-b ${
          scrolled && !open ? 'bg-ink/75 backdrop-blur-xl border-bone/10' : 'bg-transparent border-transparent'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="h-16 sm:h-20 px-5 sm:px-10 grid grid-cols-3 items-center">
          <button onClick={() => setOpen(!open)} className="justify-self-start label !text-bone flex items-center gap-3" aria-expanded={open}>
            <span className="relative w-5 h-[7px]">
              <span className={`absolute left-0 right-0 h-px bg-bone transition-transform duration-500 ${open ? 'top-[3px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 right-0 h-px bg-bone transition-transform duration-500 ${open ? 'top-[3px] -rotate-45' : 'top-[6px]'}`} />
            </span>
            <span className="hidden sm:inline">{open ? 'Close' : 'Menu'}</span>
          </button>

          <a href="#top" onClick={() => setOpen(false)} className="justify-self-center" aria-label="Scottsdale Nights">
            <img src={SN_LOGO_WHITE} alt="Scottsdale Nights" className="h-7 sm:h-9 w-auto" />
          </a>

          <div className="justify-self-end flex items-center gap-5 sm:gap-6">
            {guestLabel && <span className="hidden lg:inline label">{guestLabel}</span>}
            {onConcierge && (
              <button
                onClick={() => {
                  setOpen(false);
                  onConcierge();
                }}
                className="hidden sm:inline label !text-bone link-u"
              >
                Concierge
              </button>
            )}
            <button
              onClick={() => {
                setOpen(false);
                onReserve();
              }}
              className="label !text-bone link-u"
            >
              Reserve
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen menu */}
      <div
        className={`fixed inset-0 z-40 bg-ink transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.77,0,0.18,1)] ${
          open ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_0_100%_0)] pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div className="h-full flex flex-col justify-between px-5 sm:px-10 pt-28 sm:pt-32 pb-10">
          <nav className="flex flex-col">
            {links.map((l, i) => (
              <a
                key={l.label}
                href={l.href}
                onClick={(e) => {
                  if (l.onClick) {
                    e.preventDefault();
                    l.onClick();
                  }
                  setOpen(false);
                }}
                className="group flex items-baseline gap-5 sm:gap-8 py-1.5 sm:py-2 overflow-hidden"
              >
                <span className="label w-6 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span
                  className={`serif text-[2.6rem] sm:text-7xl leading-[1.05] text-bone/90 group-hover:text-bone group-hover:italic transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                    open ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
                  }`}
                  style={{ transitionDelay: open ? `${0.25 + i * 0.06}s` : '0s' }}
                >
                  {l.label}
                </span>
              </a>
            ))}
          </nav>

          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-6 border-t hairline pt-6 transition-opacity duration-700 ${open ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: open ? '0.6s' : '0s' }}
          >
            <div>
              <div className="label mb-2">Text</div>
              <a href={`sms:+${BRAND_INFO.phoneRaw}`} className="text-sm link-u">{BRAND_INFO.phone}</a>
            </div>
            <div>
              <div className="label mb-2">Write</div>
              <a href={`mailto:${BRAND_INFO.email}`} className="text-sm link-u">{BRAND_INFO.email}</a>
            </div>
            <div>
              <div className="label mb-2">Follow</div>
              <a href={BRAND_INFO.instagram} target="_blank" rel="noopener noreferrer" className="text-sm link-u">@scottsdalenights</a>
            </div>
            <div>
              <div className="label mb-2">Visit</div>
              <span className="text-sm text-bone/70">{BRAND_INFO.address}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

