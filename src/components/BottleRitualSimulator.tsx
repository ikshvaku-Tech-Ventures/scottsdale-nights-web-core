import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ArrowUpRight, Wine } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface BottleOption {
  id: string;
  name: string;
  category: string;
  size: string;
  priceEst: string;
  glowColor: string;
  tag: string;
  image: string;
}

const BOTTLE_CATALOG: BottleOption[] = [
  {
    id: 'dom-perignon',
    name: 'Dom Pérignon Luminous Magnum',
    category: 'Prestige Champagne',
    size: '1.5L Magnum',
    priceEst: '$1,650 – $2,400',
    glowColor: 'rgba(255, 255, 255, 0.35)',
    tag: 'ICONIC LUMINOUS SHIELD',
    image: 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6860a5067ed2dd2e66dff671.png',
  },
  {
    id: 'clase-azul',
    name: 'Clase Azul Reposado & Ultra',
    category: 'Artisanal Tequila',
    size: '750ml Ceramic Spire',
    priceEst: '$1,400 – $3,200',
    glowColor: 'rgba(230, 235, 245, 0.3)',
    tag: 'HAND-PAINTED BELL',
    image: 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6860a399a3b35d13fc4dbc23.png',
  },
  {
    id: 'don-julio-1942',
    name: 'Don Julio 1942 Añejo',
    category: 'Agave Spire',
    size: '1.75L Magnum',
    priceEst: '$1,800 – $2,600',
    glowColor: 'rgba(240, 230, 215, 0.35)',
    tag: 'DESERT SPIRE',
    image: 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6860a3727ed2ddc854df6c18.png',
  },
  {
    id: 'ace-of-spades',
    name: 'Armand de Brignac Ace of Spades',
    category: 'Prestige Gold Cuvée',
    size: '750ml Metallic Pewter',
    priceEst: '$2,200 – $3,800',
    glowColor: 'rgba(255, 255, 255, 0.45)',
    tag: 'METALLIC GOLD PEWTER',
    image: 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/X6qJ3B6DX2gMthYbfVYp/media/6860a51d6d180e5ae83cb5e4.png',
  },
];

interface Props {
  onLockRitual: (bottleName: string, customMessage: string) => void;
}

export const BottleRitualSimulator: React.FC<Props> = ({ onLockRitual }) => {
  const [selectedBottle, setSelectedBottle] = useState<BottleOption>(BOTTLE_CATALOG[0]);
  const [customText, setCustomText] = useState<string>("SARAH'S LAST RODEO");
  const [isSparklerIgnited, setIsSparklerIgnited] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sparkler Particle Canvas
  useEffect(() => {
    if (!isSparklerIgnited) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
      size: number;
    }> = [];

    // Platinum, silver and soft white sparks (not garish yellow)
    const sparkColors = ['#FFFFFF', '#F0EBE1', '#E2DDD3', '#C4BCAD', '#FAF8F5'];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const emitterX = canvas.width / 2;
      const emitterY = canvas.height * 0.32;

      for (let i = 0; i < 8; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
        const speed = 2.5 + Math.random() * 7.5;
        particles.push({
          x: emitterX + (Math.random() - 0.5) * 6,
          y: emitterY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.0,
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
          size: 1 + Math.random() * 2.5,
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.life -= 0.026;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [isSparklerIgnited]);

  const handleIgnite = () => {
    setIsSparklerIgnited(true);
    audioEngine.playBassDrop();
    audioEngine.playSparklerBurst();

    setTimeout(() => {
      setIsSparklerIgnited(false);
    }, 4500);
  };

  const presetMessages = [
    "SARAH'S LAST RODEO",
    "SCOTTSDALE TAKEOVER",
    "FUTURE MRS. MILLER",
    "THE FOUNDER'S TABLE",
    "CHAMPAGNE SHOWERS",
    "VIP GUESTLIST ONLY",
  ];

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-3 sm:p-6 overflow-y-auto no-scrollbar animate-rise">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-1.5">
            <Wine className="w-3.5 h-3.5 text-white" />
            <span>VIP BOTTLE PRESENTATION &amp; PYRO SIMULATOR</span>
          </span>
          <h2 className="font-editorial italic text-2xl sm:text-4xl text-white mt-0.5">
            Design Your Center-Floor Bottle Parade
          </h2>
        </div>
        <span className="text-[10px] uppercase tracking-[0.24em] text-zinc-400 hidden sm:inline">
          LIVE AUDIO-REACTIVE STROBE
        </span>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center my-3 min-h-0">
        {/* LEFT COLUMN: Spirit Selector */}
        <div className="lg:col-span-4 space-y-2 order-2 lg:order-1">
          <label className="block text-[9px] uppercase tracking-[0.28em] text-zinc-400">
            I. SELECT BOTTLE
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {BOTTLE_CATALOG.map((b) => {
              const active = b.id === selectedBottle.id;
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBottle(b);
                    audioEngine.playChime();
                  }}
                  className={`p-3 rounded-2xl text-left transition-all cursor-pointer border flex items-center justify-between ${
                    active
                      ? 'bg-white/10 border-white/30'
                      : 'bg-black/40 border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[9px] uppercase tracking-[0.22em] text-zinc-400 block truncate">
                      {b.category} • {b.size}
                    </span>
                    <span className="font-editorial italic text-base sm:text-lg text-white block truncate">
                      {b.name}
                    </span>
                    <span className="text-xs text-zinc-300 font-light block mt-0.5">
                      Est. Spend: <strong className="text-white">{b.priceEst}</strong>
                    </span>
                  </div>
                  <div
                    className="w-4 h-4 rounded-full border border-white/40 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: active ? '#FFFFFF' : 'transparent' }}
                  >
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER COLUMN: The Glowing Bottle Stand & Canvas Sparklers */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center py-2 sm:py-4 order-1 lg:order-2">
          {/* Sparkler Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={480}
            height={440}
            className="absolute inset-0 pointer-events-none z-30 w-full h-full"
          />

          {/* Strobe Flash when ignited */}
          {isSparklerIgnited && (
            <div className="absolute inset-0 bg-white/10 rounded-3xl animate-ping pointer-events-none z-10" />
          )}

          {/* Custom LED Marquee Signboard */}
          <div className="relative z-20 w-full max-w-sm mb-3">
            <div className="relative p-3 rounded-2xl bg-black/90 border border-white/25 shadow-[0_0_30px_rgba(255,255,255,0.15)] text-center overflow-hidden">
              <div className="text-[8px] uppercase tracking-[0.3em] text-zinc-400 mb-1">
                SCOTTSDALE NIGHTS • VIP MARQUEE
              </div>
              <div className="font-display font-bold text-lg sm:text-xl text-white tracking-[0.16em] uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.6)] truncate">
                {customText || 'VIP ARRIVAL'}
              </div>
            </div>
          </div>

          {/* Glowing Pedestal & Bottle Artwork */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-36 sm:w-48 h-48 sm:h-60 flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full blur-2xl transition-all duration-700"
                style={{
                  background: isSparklerIgnited
                    ? 'radial-gradient(circle, rgba(255, 255, 255, 0.4), transparent 70%)'
                    : selectedBottle.glowColor,
                }}
              />
              <img
                src={selectedBottle.image}
                alt={selectedBottle.name}
                className={`relative z-10 max-h-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)] transition-transform duration-500 ${
                  isSparklerIgnited ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>

            {/* Pedestal */}
            <div className="w-48 h-6 rounded-[100%] bg-gradient-to-r from-transparent via-white/30 to-transparent blur-sm -mt-2" />
            <div className="w-36 h-1.5 rounded-[100%] bg-white/70 shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
          </div>

          {/* Ignite Button */}
          <div className="mt-3 z-20">
            <button
              onClick={handleIgnite}
              disabled={isSparklerIgnited}
              className={`px-6 sm:px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.24em] flex items-center gap-2 cursor-pointer transition-all shadow-lg ${
                isSparklerIgnited
                  ? 'bg-white text-black animate-pulse'
                  : 'bg-white text-black hover:bg-zinc-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-black fill-current" />
              <span>{isSparklerIgnited ? 'PYRO ACTIVE • 4.5S' : 'TEST SPARKLERS & BASS DROP'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Signboard Customizer & Preset Chips */}
        <div className="lg:col-span-3 hud-glass rounded-3xl p-4 sm:p-5 space-y-3.5 order-3">
          <label className="block text-[9px] uppercase tracking-[0.28em] text-zinc-400">
            II. CUSTOMIZE LED SIGN
          </label>

          <input
            type="text"
            maxLength={26}
            value={customText}
            onChange={(e) => setCustomText(e.target.value.toUpperCase())}
            placeholder="TYPE CUSTOM SIGN MESSAGE..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/20 text-xs sm:text-sm text-white font-display uppercase tracking-widest focus:outline-none focus:border-white"
          />

          <div>
            <span className="text-[9px] uppercase tracking-[0.24em] text-zinc-500 block mb-1.5">
              POPULAR SIGN PRESETS:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presetMessages.map((msg) => (
                <button
                  key={msg}
                  onClick={() => {
                    setCustomText(msg);
                    audioEngine.playChime();
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] text-zinc-300 hover:text-white cursor-pointer transition-colors"
                >
                  {msg}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="text-[11px] text-zinc-400 font-light">
              <span className="text-white font-medium">Included:</span> Sparkler train, custom LED marquee, dedicated host escort, Red Bull &amp; fresh craft mixers.
            </div>

            <button
              onClick={() => onLockRitual(selectedBottle.name, customText)}
              className="w-full py-3.5 px-5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              <span>Lock In This Presentation</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
