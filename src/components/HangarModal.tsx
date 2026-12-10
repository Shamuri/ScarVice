/**
 * MIA '86 Personal Aircraft Hangar Modal
 * Select, inspect, respray livery, overhaul airframe & dispatch aircraft to runway or Havana strip.
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { Plane, Wrench, Compass, X } from 'lucide-react';

interface HangarModalProps {
  onClose: () => void;
  onDeployToEngine: (aircraftId: string, colorHex: string, spot: 'mia_apron' | 'runway_09' | 'havana_strip') => void;
}

export const HangarModal: React.FC<HangarModalProps> = ({ onClose, onDeployToEngine }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const hangar = gameState.hangar;
  const aircraftList = gameState.vehicles.filter((v) => v.type === 'plane' || v.type === 'heli');
  const selectedVeh = gameState.vehicles.find((v) => v.id === hangar.selectedAircraftId) || aircraftList[0];

  const colorSwatches = [
    { name: 'Pure White', hex: '#f8fafc' },
    { name: 'Vice Cyan', hex: '#00f0ff' },
    { name: 'Matte Olive', hex: '#46543a' },
    { name: 'Crimson Red', hex: '#d90429' },
    { name: 'Midnight Navy', hex: '#0f172a' },
    { name: 'Gold Bullion', hex: '#f59e0b' },
  ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-3xl" accentBorderClass="border-cyan-400/50">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/30 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Plane className="w-5 h-5 text-cyan-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              MIA '86 Personal Aircraft Hangar Bay
            </h2>
            <p className="text-[11px] text-cyan-300">
              Active Hangar Bay · Clean ${gameState.player.cleanCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Hangar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-950">
        <div className="relative h-32 rounded-2xl overflow-hidden border border-cyan-500/35">
          <SafeViceImage src={VICE_ARTWORK.personalHangar} alt="MIA Personal Hangar Bay" className="w-full h-full object-cover brightness-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
          <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-300">HANGAR BAYS 01-04</span>
            <span className="text-xs font-bold text-amber-300">{selectedVeh?.name || 'Cessna'}</span>
          </div>
        </div>

        {banner && (
          <div className="px-3.5 py-2.5 rounded-xl bg-cyan-950/70 border border-cyan-400/40 text-xs text-cyan-200">
            {banner}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Syndicate Aircraft Fleet</div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {aircraftList.map((craft) => {
                const isSelected = hangar.selectedAircraftId === craft.id;
                return (
                  <button
                    key={craft.id}
                    type="button"
                    onClick={() => {
                      const res = gameState.selectHangarAircraft(craft.id);
                      setBanner(res.message);
                    }}
                    className={`w-full min-h-[52px] p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-cyan-950/60 border-cyan-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{craft.name}</div>
                      <div className="text-[10px] text-slate-400">Speed {craft.maxSpeed} kts · HP {craft.health}/{craft.maxHealth}</div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${craft.owned ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-300'}`}>
                      {craft.owned ? (isSelected ? 'SELECTED' : 'OWNED') : `$${craft.price.toLocaleString()}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">{selectedVeh?.name} Maintenance</h4>
              <span className="text-xs font-mono text-cyan-300 tabular-nums">HP {selectedVeh?.health}/{selectedVeh?.maxHealth}</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 uppercase block">Custom Livery Swatch</label>
              <div className="grid grid-cols-6 gap-1.5">
                {colorSwatches.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => {
                      const res = gameState.resprayHangarAircraft(sw.hex);
                      setBanner(res.message);
                    }}
                    className="h-9 rounded-lg border border-slate-700 flex items-center justify-center hover:scale-105 transition-transform"
                    style={{ backgroundColor: sw.hex }}
                    title={sw.name}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 uppercase block">Dispatch Apron / Strip</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'mia_apron' as const, label: 'MIA Apron' },
                    { id: 'runway_09' as const, label: 'MIA Runway 09' },
                    { id: 'havana_strip' as const, label: 'Havana Strip' },
                  ] as const
                ).map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => gameState.setHangarDeploySpot(spot.id)}
                    className={`min-h-[38px] rounded-lg text-[11px] font-bold border ${
                      hangar.deploySpot === spot.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-950 text-slate-300 border-slate-700'
                    }`}
                  >
                    {spot.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const res = gameState.repairActiveHangarAircraft();
                  setBanner(res.message);
                }}
                className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Wrench className="w-4 h-4 text-cyan-400" /> Overhaul Airframe
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeployToEngine(hangar.selectedAircraftId, hangar.aircraftColorHex, hangar.deploySpot);
                  onClose();
                }}
                className="min-h-[44px] rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg"
              >
                <Compass className="w-4 h-4" /> Tow & Dispatch
              </button>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveSheet>
  );
};
