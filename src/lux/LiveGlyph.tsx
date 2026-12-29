import React from 'react';

interface Props {
  className?: string;
}

/**
 * Monochrome 4-bar live audio glyph (unmistakable voice-session affordance).
 */
export const LiveGlyph: React.FC<Props> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 18 18" className={`shrink-0 ${className}`} aria-hidden="true">
    <rect
      className="live-glyph-bar"
      x="2"
      y="6"
      width="2"
      height="6"
      fill="currentColor"
      style={{ animationDelay: '0s' }}
    />
    <rect
      className="live-glyph-bar"
      x="6"
      y="2.5"
      width="2"
      height="13"
      fill="currentColor"
      style={{ animationDelay: '0.2s' }}
    />
    <rect
      className="live-glyph-bar"
      x="10"
      y="4.5"
      width="2"
      height="9"
      fill="currentColor"
      style={{ animationDelay: '0.4s' }}
    />
    <rect
      className="live-glyph-bar"
      x="14"
      y="6.5"
      width="2"
      height="5"
      fill="currentColor"
      style={{ animationDelay: '0.15s' }}
    />
  </svg>
);
