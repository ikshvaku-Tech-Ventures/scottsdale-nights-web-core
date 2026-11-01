import React, { useEffect, useRef, useState } from 'react';

/** Adds `.in` to every .reveal / .reveal-img / .mask-group once it scrolls into view. */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal, .reveal-img, .mask-group'));
    // A fully clipped element (clip-path: inset(100%…)) never reports as intersecting,
    // so clip-reveals are observed through their unclipped parent.
    const owner = new Map<Element, HTMLElement[]>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (owner.get(e.target) || []).forEach((el) => el.classList.add('in'));
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    els.forEach((el) => {
      if (el.classList.contains('in')) return;
      const watch = el.classList.contains('reveal-img') && el.parentElement ? el.parentElement : el;
      owner.set(watch, [...(owner.get(watch) || []), el]);
      io.observe(watch);
    });
    return () => io.disconnect();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Muted, inline video that only plays while on screen (saves battery + bandwidth on phones). */
export const AutoVideo: React.FC<{
  src: string;
  poster?: string;
  className?: string;
  muted?: boolean;
}> = ({ src, poster, className, muted = true }) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.05 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted={muted}
      loop
      playsInline
      preload="metadata"
      className={className}
    />
  );
};

/** Desktop-only image that trails the cursor while hovering list rows. */
export const CursorImage: React.FC<{ src: string | null }> = ({ src }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    if (src) setShown(src);
  }, [src]);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove);
    let raf = 0;
    const loop = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.12;
      pos.current.y += (target.current.y - pos.current.y) * 0.12;
      if (box.current) {
        box.current.style.transform = `translate3d(${pos.current.x + 28}px, ${pos.current.y - 140}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={box} className="fixed top-0 left-0 z-[80] pointer-events-none will-change-transform">
      <div
        className={`w-56 h-72 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
          src ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        {shown && <img src={shown} alt="" className="w-full h-full object-cover" />}
      </div>
    </div>
  );
};
