import React from 'react';
import {
  formatPerGuestSplit,
  getZoneById,
} from '../concierge/conciergeEngine';

interface Props {
  selectedZone: number;
  party: number;
  onSelectZone: (zoneId: number) => void;
}

export const BlueprintFloorplan: React.FC<Props> = ({
  selectedZone,
  party,
  onSelectZone,
}) => {
  const zone = getZoneById(selectedZone);
  const split = formatPerGuestSplit(zone.minSpend, party);

  const fillFor = (id: number) =>
    selectedZone === id ? 'rgba(236,232,225,0.12)' : 'transparent';
  const strokeFor = (id: number, idle: string) =>
    selectedZone === id ? '#ece8e1' : idle;
  const labelFor = (id: number, idle: string) =>
    selectedZone === id ? '#ece8e1' : idle;

  return (
    <div className="space-y-5">
      <div className="flex items-baseline justify-between">
        <span className="label">The Room</span>
        <span className="text-xs text-bone/45">Select a zone</span>
      </div>

      <div className="bg-ink border hairline p-4 sm:p-5">
        <svg
          viewBox="0 0 440 280"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Venue seating blueprint"
        >
          {/* Delicate axis hairlines */}
          <line x1="20" y1="160" x2="420" y2="160" stroke="rgba(236,232,225,0.08)" strokeWidth="1" />
          <line x1="220" y1="16" x2="220" y2="264" stroke="rgba(236,232,225,0.08)" strokeWidth="1" />

          {/* Zone IV: Patio & Terrace */}
          <g className="cursor-pointer" onClick={() => onSelectZone(3)}>
            <circle
              cx="220"
              cy="160"
              r="102"
              fill={fillFor(3)}
              stroke={strokeFor(3, 'rgba(236,232,225,0.22)')}
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <text
              x="342"
              y="156"
              fill={labelFor(3, 'rgba(236,232,225,0.5)')}
              fontSize="12"
              fontFamily="'Cormorant Garamond', Georgia, serif"
            >
              IV · Patio
            </text>
          </g>

          {/* Zone III: Elevated Gallery */}
          <g className="cursor-pointer" onClick={() => onSelectZone(2)}>
            <circle
              cx="220"
              cy="160"
              r="72"
              fill={fillFor(2)}
              stroke={strokeFor(2, 'rgba(236,232,225,0.32)')}
              strokeWidth="1"
            />
            <text
              x="44"
              y="156"
              fill={labelFor(2, 'rgba(236,232,225,0.5)')}
              fontSize="12"
              fontFamily="'Cormorant Garamond', Georgia, serif"
            >
              III · Elevated
            </text>
          </g>

          {/* Zone II: Center Dancefloor Pit */}
          <g className="cursor-pointer" onClick={() => onSelectZone(1)}>
            <circle cx="220" cy="160" r="40" fill="#0a0a0a" />
            <circle
              cx="220"
              cy="160"
              r="40"
              fill={fillFor(1)}
              stroke={strokeFor(1, 'rgba(236,232,225,0.3)')}
              strokeWidth="1"
            />
            <text
              x="220"
              y="164"
              textAnchor="middle"
              fill={labelFor(1, 'rgba(236,232,225,0.5)')}
              fontSize="12"
              fontFamily="'Cormorant Garamond', Georgia, serif"
            >
              II · Pit
            </text>
          </g>

          {/* Zone I: Owner's Stage Box */}
          <g className="cursor-pointer" onClick={() => onSelectZone(0)}>
            <path
              d="M 132 64 Q 220 38 308 64"
              fill={fillFor(0)}
              stroke={strokeFor(0, 'rgba(236,232,225,0.45)')}
              strokeWidth="1"
            />
            <line x1="132" y1="64" x2="308" y2="64" stroke="rgba(236,232,225,0.18)" strokeWidth="1" />
            <text
              x="220"
              y="26"
              textAnchor="middle"
              fill={labelFor(0, 'rgba(236,232,225,0.55)')}
              fontSize="12"
              fontFamily="'Cormorant Garamond', Georgia, serif"
            >
              I · Owner’s Box
            </text>
          </g>

          <text
            x="220"
            y="276"
            textAnchor="middle"
            fill="rgba(236,232,225,0.35)"
            fontSize="12"
            letterSpacing="2"
          >
            ENTRANCE
          </text>
        </svg>
      </div>

      {/* Typographic summary row */}
      <div className="border-t hairline pt-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div className="serif italic text-2xl text-bone">{zone.name}</div>
        <div className="text-xs text-bone/60 tabular-nums">
          ${zone.minSpend.toLocaleString()} minimum · {split} · {zone.bottles}
        </div>
      </div>
    </div>
  );
};
