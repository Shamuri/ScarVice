/**
 * Live HTML5 Canvas Tactical Radar Minimap + 1-Tap Landmark Fast Travel
 * Zero per-frame React state updates: polls CitySimulation snapshot on an 80ms interval.
 */

import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, X } from 'lucide-react';
import { RadarBlip } from '../game/types';
import { soundEngine } from '../audio/soundEngine';

export interface RadarSnapshot {
  playerX: number;
  playerZ: number;
  playerHeading: number;
  blips: RadarBlip[];
}

interface RadarMinimapProps {
  getSnapshot: () => RadarSnapshot | null;
  onOpenMap: () => void;
  onFastTravel: (x: number, z: number) => void;
  inInterior: boolean;
  compact?: boolean;
}

const FAST_TRAVEL_DESTINATIONS = [
  { label: 'Havana Safehouse', sub: 'Little Havana', x: -50, z: 64 },
  { label: 'Ammu-Vice Guns', sub: 'West Armory', x: -50, z: -59 },
  { label: 'Sunshine Motors', sub: 'Car Dealership', x: 10, z: -61 },
  { label: 'SunBank Miami', sub: 'Vault & Bribes', x: 10, z: 2 },
  { label: 'Vice Burger', sub: 'West Diner', x: -50, z: 1 },
  { label: 'Tropicana Tacos', sub: 'East Diner', x: 10, z: 63 },
  { label: 'Babylon Club', sub: 'Casino & Holdem', x: 65, z: 1 },
  { label: 'Colony Strip', sub: 'VIP Lounge', x: 65, z: 63 },
  { label: 'Flamingo Hotel', sub: 'Ocean Drive', x: 65, z: -59 },
  { label: 'Star Island Mansion', sub: 'Syndicate HQ', x: -20, z: -142 },
  { label: 'Port Pier 4 Marina', sub: 'Speedboats & Docks', x: 118, z: 85 },
  { label: "MIA '86 Airport", sub: 'Havana Air Hangar', x: -45, z: 124 },
  { label: 'Fort Biscayne Base', sub: 'Military Airfield', x: -135, z: 105 },
  { label: 'Biscayne Reef', sub: 'Scuba & Salvage', x: 158, z: -25 },
  { label: 'Neon Palms Studio', sub: 'Side Business Row', x: 26, z: 66 },
  { label: 'Vice NFL Stadium', sub: 'North Sports District', x: 8, z: -202 },
  { label: 'Biscayne Downs Track', sub: 'Horse & Greyhounds', x: -120, z: -190 },
  { label: 'Biscayne Bowling Lanes', sub: 'Downtown West', x: -5, z: 30.2 },
  { label: 'Neon Roller Rink', sub: 'Sports Strip', x: 45.5, z: 68 },
  { label: 'Metro Police Precinct', sub: 'Central Precinct', x: -98, z: 49.8 },
  { label: 'South Keys Dive Bar', sub: 'South Docks & Darts', x: -45, z: 198.5 },
  { label: 'Havana Malecón', sub: 'Cuba Crossroads', x: 332, z: 8 },
  { label: 'El Capitolio Plaza', sub: 'Central Havana', x: 416, z: -2 },
  { label: 'Castillo del Morro', sub: 'Havana Fortress', x: 286, z: -94 },
  { label: 'Havana Helipad', sub: 'El Nacional Chopper', x: 386, z: -48 },
];

export const RadarMinimap: React.FC<RadarMinimapProps> = ({
  getSnapshot,
  onOpenMap,
  onFastTravel,
  inInterior,
  compact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [travelOpen, setTravelOpen] = useState(false);

  const size = compact ? 104 : 138;

  useEffect(() => {
    const drawRadar = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetPx = Math.round(size * dpr);
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 2;
      const worldRange = 115; // meters visible from center to edge
      const scale = radius / worldRange;

      // Clip inside circular radar bezel
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Base city block tint
      ctx.fillStyle = '#070b18';
      ctx.fillRect(0, 0, size, size);

      const snap = getSnapshot();
      if (!snap || inInterior) {
        // Interior / idle scan grid
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.48, 0, Math.PI * 2);
        ctx.arc(cx, cy, radius * 0.82, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#f472b6';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(inInterior ? 'INDOOR' : 'SCAN', cx, cy + 3);
        ctx.restore();
        return;
      }

      const toRadarX = (wx: number) => cx + (wx - snap.playerX) * scale;
      const toRadarY = (wz: number) => cy + (wz - snap.playerZ) * scale;

      // Miami Beach, Biscayne Bay Straits, Cay Islets, Greater Havana Landmass & Runways
      const beachX = toRadarX(87.5);
      const waterX = toRadarX(120);
      const havanaWestX = toRadarX(274.5);
      const havanaEastX = toRadarX(550);
      const havanaTopY = toRadarY(-155);
      const havanaBotY = toRadarY(195);

      ctx.fillStyle = 'rgba(217, 179, 130, 0.16)';
      ctx.fillRect(beachX, 0, Math.max(0, waterX - beachX), size);

      // Florida Straits open ocean between Miami (120) and Havana (274.5) + east of Havana
      ctx.fillStyle = 'rgba(14, 116, 144, 0.52)';
      ctx.fillRect(waterX, 0, Math.max(0, havanaWestX - waterX), size);
      ctx.fillRect(havanaEastX, 0, size, size);
      ctx.fillRect(havanaWestX, 0, Math.max(0, havanaEastX - havanaWestX), Math.max(0, havanaTopY));
      ctx.fillRect(havanaWestX, havanaBotY, Math.max(0, havanaEastX - havanaWestX), size);

      // Greater Havana colonial landmass
      ctx.fillStyle = 'rgba(217, 179, 130, 0.14)';
      ctx.fillRect(
        havanaWestX,
        havanaTopY,
        Math.max(0, havanaEastX - havanaWestX),
        Math.max(0, havanaBotY - havanaTopY)
      );

      // Straits Cays (Key Largo Cay & Cay Sal Sandbar)
      ctx.fillStyle = 'rgba(217, 179, 130, 0.25)';
      ctx.fillRect(toRadarX(196), toRadarY(120), Math.max(3, 30 * scale), Math.max(3, 26 * scale));
      ctx.fillRect(toRadarX(170), toRadarY(-96), Math.max(3, 22 * scale), Math.max(3, 22 * scale));

      // Star Island Channel (west of x=120)
      const chTop = toRadarY(-128);
      const chBot = toRadarY(-108);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.52)';
      ctx.fillRect(0, chTop, Math.max(0, waterX), Math.max(0, chBot - chTop));

      // MIA Runway Strip
      const rwX = toRadarX(-130);
      const rwW = toRadarX(10) - rwX;
      const rwY = toRadarY(144);
      const rwH = Math.max(4, toRadarY(160) - rwY);
      ctx.fillStyle = 'rgba(71, 85, 105, 0.65)';
      ctx.fillRect(rwX, rwY, rwW, rwH);

      // Havana Airfield Runway Strip
      const hrwX = toRadarX(296);
      const hrwW = toRadarX(464) - hrwX;
      const hrwY = toRadarY(105);
      const hrwH = Math.max(4, toRadarY(119) - hrwY);
      ctx.fillStyle = 'rgba(71, 85, 105, 0.65)';
      ctx.fillRect(hrwX, hrwY, hrwW, hrwH);

      // Precision Miami Street Grid (clipped west of x=90)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
      ctx.lineWidth = Math.max(2, 13 * scale);
      [-80, -20, 40].forEach((rx) => {
        const px = toRadarX(rx);
        ctx.beginPath();
        ctx.moveTo(px, toRadarY(-225));
        ctx.lineTo(px, toRadarY(215));
        ctx.stroke();
      });
      [-100, -40, 20, 85].forEach((rz) => {
        const py = toRadarY(rz);
        ctx.beginPath();
        ctx.moveTo(toRadarX(-160), py);
        ctx.lineTo(toRadarX(90), py);
        ctx.stroke();
      });

      // Greater Havana Avenues & Cross-Streets
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = Math.max(2, 12 * scale);
      [342, 452].forEach((rx) => {
        const px = toRadarX(rx);
        ctx.beginPath();
        ctx.moveTo(px, toRadarY(-142));
        ctx.lineTo(px, toRadarY(175));
        ctx.stroke();
      });
      [-82, -65, 5, 68, 138].forEach((rz) => {
        const py = toRadarY(rz);
        ctx.beginPath();
        ctx.moveTo(toRadarX(282), py);
        ctx.lineTo(toRadarX(530), py);
        ctx.stroke();
      });

      // Radar range ring
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.55, 0, Math.PI * 2);
      ctx.stroke();

      // Blips
      const flashCop = Math.floor(Date.now() / 220) % 2 === 0;
      for (let i = 0; i < snap.blips.length; i++) {
        const b = snap.blips[i];
        let bx = toRadarX(b.x);
        let by = toRadarY(b.z);
        const dist = Math.hypot(bx - cx, by - cy);

        // Clamp mission, smuggle, landmark & companion markers onto radar rim if far away
        if (dist > radius - 4) {
          if (b.kind === 'mission' || b.kind === 'smuggle' || b.kind === 'landmark' || b.kind === 'companion') {
            const ang = Math.atan2(by - cy, bx - cx);
            bx = cx + Math.cos(ang) * (radius - 5);
            by = cy + Math.sin(ang) * (radius - 5);
          } else {
            continue;
          }
        }

        if (b.kind === 'traffic') {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
        } else if (b.kind === 'syndicate') {
          ctx.fillStyle = '#d946ef';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(bx, by, 3.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'boat') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(bx - 2.4, by - 2.4, 4.8, 4.8);
        } else if (b.kind === 'plane') {
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(bx, by - 4);
          ctx.lineTo(bx + 3.6, by + 3);
          ctx.lineTo(bx - 3.6, by + 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'heli') {
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx - 4, by - 4);
          ctx.lineTo(bx + 4, by + 4);
          ctx.moveTo(bx + 4, by - 4);
          ctx.lineTo(bx - 4, by + 4);
          ctx.stroke();
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'sub') {
          ctx.fillStyle = '#06b6d4';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.ellipse(bx, by, 4.4, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'customs') {
          ctx.fillStyle = flashCop ? '#fb7185' : '#f97316';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(bx, by - 4.2);
          ctx.lineTo(bx + 4.2, by);
          ctx.lineTo(bx, by + 4.2);
          ctx.lineTo(bx - 4.2, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'cartel') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'neon') {
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath();
          ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'dockyard') {
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(bx, by, 2.7, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'cop') {
          ctx.fillStyle = flashCop ? '#ef4444' : '#3b82f6';
          ctx.fillRect(bx - 2.6, by - 2.6, 5.2, 5.2);
        } else if (b.kind === 'landmark') {
          ctx.fillStyle = '#f472b6';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(bx, by - 3.6);
          ctx.lineTo(bx + 3.6, by);
          ctx.lineTo(bx, by + 3.6);
          ctx.lineTo(bx - 3.6, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'smuggle') {
          ctx.fillStyle = '#00f0ff';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, 5.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'mission') {
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, 4.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'military') {
          ctx.fillStyle = flashCop ? '#ef4444' : '#f59e0b';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(bx, by - 4.2);
          ctx.lineTo(bx + 4.2, by);
          ctx.lineTo(bx, by + 4.2);
          ctx.lineTo(bx - 4.2, by);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'salvage') {
          ctx.fillStyle = '#22d3ee';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (b.kind === 'reef') {
          ctx.strokeStyle = '#14b8a6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(bx, by, 4, 0, Math.PI * 2);
          ctx.stroke();
        } else if (b.kind === 'side_biz') {
          ctx.fillStyle = '#10b981';
          ctx.fillRect(bx - 2.6, by - 2.6, 5.2, 5.2);
        } else if (b.kind === 'bodyguard') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'stadium') {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
          ctx.stroke();
        } else if (b.kind === 'racetrack') {
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (b.kind === 'police') {
          ctx.fillStyle = '#60a5fa';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.9;
          ctx.fillRect(bx - 3, by - 3, 6, 6);
          ctx.strokeRect(bx - 3, by - 3, 6, 6);
        } else if (b.kind === 'fish') {
          ctx.fillStyle = '#2dd4bf';
          ctx.beginPath();
          ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'shipwreck') {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bx - 3.5, by - 3.5);
          ctx.lineTo(bx + 3.5, by + 3.5);
          ctx.moveTo(bx + 3.5, by - 3.5);
          ctx.lineTo(bx - 3.5, by + 3.5);
          ctx.stroke();
        } else if (b.kind === 'companion') {
          ctx.fillStyle = '#f43f5e';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === 'vhs_tape') {
          ctx.fillStyle = '#c084fc';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.0;
          ctx.fillRect(bx - 3.5, by - 2.4, 7, 4.8);
          ctx.strokeRect(bx - 3.5, by - 2.4, 7, 4.8);
        }
      }

      // Player heading arrow at center (heading=0 points +Z down on top-down North-up map)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-snap.playerHeading);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-4.5, -5);
      ctx.lineTo(0, -2.5);
      ctx.lineTo(4.5, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    drawRadar();
    const id = window.setInterval(drawRadar, 80);
    return () => clearInterval(id);
  }, [getSnapshot, inInterior, size]);

  return (
    <div className="pointer-events-auto relative flex flex-col items-start gap-1.5">
      <div className="flex items-end gap-1.5">
        <button
          type="button"
          onClick={onOpenMap}
          className="relative rounded-full p-0.5 bg-slate-950/95 border-2 border-cyan-400/70 shadow-[0_0_20px_rgba(0,240,255,0.22)] active:scale-95 transition-transform"
          style={{ width: size + 6, height: size + 6 }}
          title="Open Full Turf Map [M]"
          aria-label="Open full map"
        >
          <canvas
            ref={canvasRef}
            style={{ width: size, height: size }}
            className="block rounded-full"
          />
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 rounded bg-slate-950 border border-cyan-500/50 text-[8px] font-extrabold text-cyan-300 font-mono leading-tight">
            N
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playCasinoCard();
            setTravelOpen((prev) => !prev);
          }}
          className={`min-h-[38px] px-2.5 rounded-xl border text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1 shadow-lg transition-colors ${
            travelOpen
              ? 'bg-pink-500 text-white border-pink-300'
              : 'bg-slate-950/92 hover:bg-slate-900 text-pink-300 border-pink-500/45'
          }`}
          title="Quick Fast Travel"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span className={compact ? 'hidden sm:inline' : ''}>Warp</span>
        </button>
      </div>

      {travelOpen && (
        <div className="w-60 rounded-2xl bg-slate-950/96 border border-pink-500/45 shadow-2xl p-2.5 space-y-1 z-30">
          <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-300">
              Fast Travel Chopper
            </span>
            <button
              type="button"
              onClick={() => setTravelOpen(false)}
              className="p-1 rounded text-slate-400 hover:text-white"
              aria-label="Close fast travel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="max-h-56 overflow-y-auto space-y-1">
            {FAST_TRAVEL_DESTINATIONS.map((dest) => (
              <button
                key={dest.label}
                type="button"
                onClick={() => {
                  onFastTravel(dest.x, dest.z);
                  soundEngine.playKeypadBeep(6);
                  setTravelOpen(false);
                }}
                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex items-center justify-between text-left transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{dest.label}</div>
                  <div className="text-[10px] text-slate-400 truncate">{dest.sub}</div>
                </div>
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
