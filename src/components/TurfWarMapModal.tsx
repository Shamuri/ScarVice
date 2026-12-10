/**
 * Interactive Turf War & Empire Reach Map View
 * Wrapped in ResponsiveSheet for portrait bottom-sheet and landscape/desktop responsiveness.
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { MapPin, Shield, AlertTriangle, Navigation, X } from 'lucide-react';
import { TurfTerritory } from '../game/types';

interface TurfWarMapModalProps {
  onClose: () => void;
  onFastTravel: (x: number, z: number) => void;
  onDeployPatrol?: (x: number, z: number) => void;
}

const THREE_MAP_X = (x: number) =>
  Math.min(94, Math.max(6, ((x + 245) / 815) * 86 + 6));

export const TurfWarMapModal: React.FC<TurfWarMapModalProps> = ({
  onClose,
  onFastTravel,
  onDeployPatrol,
}) => {
  const [selectedTurf, setSelectedTurf] = useState<TurfTerritory>(gameState.turfTerritories[0]);
  const [sabotageAlert, setSabotageAlert] = useState<{ active: boolean; text: string } | null>({
    active: true,
    text: 'Diaz Cartel scouts probing Little Havana supply routes!',
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const getFactionBadge = (faction: TurfTerritory['faction']) => {
    switch (faction) {
      case 'player':
        return <span className="text-pink-400 font-bold">Your Syndicate</span>;
      case 'diaz':
        return <span className="text-red-400 font-bold">Diaz Cartel</span>;
      case 'neon':
        return <span className="text-cyan-400 font-bold">Neon Mob</span>;
      case 'dockyard':
        return <span className="text-emerald-400 font-bold">Dockyard Smugglers</span>;
    }
  };

  const handleClaimTurf = (turf: TurfTerritory) => {
    if (gameState.player.dirtyCash < 5000) {
      setFeedback('Need at least $5,000 dirty cash to deploy enforcers.');
      return;
    }
    gameState.player.dirtyCash -= 5000;
    turf.controlPercent = Math.min(100, turf.controlPercent + 25);
    if (turf.controlPercent >= 50) {
      turf.faction = 'player';
    }
    gameState.player.respect += 35;
    soundEngine.playGunshot('m16');
    soundEngine.playCasinoWin();
    gameState.notify();
    setSelectedTurf({ ...turf });
    setFeedback(`Expanded control in ${turf.name} to ${turf.controlPercent}%!`);
  };

  const handleResolveSabotage = (action: 'fight' | 'bribe') => {
    if (action === 'bribe') {
      if (gameState.player.cleanCash < 2500) {
        setFeedback('Insufficient clean cash to pay fixers.');
        return;
      }
      gameState.player.cleanCash -= 2500;
      setSabotageAlert(null);
      soundEngine.playCashRegister();
      setFeedback('Fixers neutralized the Diaz scouts silently.');
    } else {
      onFastTravel(selectedTurf.coords.x, selectedTurf.coords.z);
      gameState.addWantedStars(1);
      soundEngine.playGunshot('uzi');
      setSabotageAlert(null);
      onClose();
    }
    gameState.notify();
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-5xl" accentBorderClass="border-pink-500/35">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/20 bg-gradient-to-r from-purple-950/60 via-slate-900 to-pink-950/60 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Navigation className="w-5 h-5 text-pink-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold tracking-wider text-pink-400 font-display uppercase truncate">
              South Florida Turf Map
            </h2>
            <p className="text-[11px] text-slate-400 truncate">Tap any district to inspect, claim, or fast travel</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0"
          aria-label="Close map"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sabotage Alert Banner */}
      {sabotageAlert && (
        <div className="px-4 sm:px-6 py-2.5 bg-red-950/75 border-b border-red-500/30 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-red-300 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{sabotageAlert.text}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleResolveSabotage('bribe')}
              className="min-h-[38px] px-3 text-xs font-bold rounded-lg bg-slate-800 text-slate-200 border border-slate-700"
            >
              Fixers ($2,500)
            </button>
            <button
              type="button"
              onClick={() => handleResolveSabotage('fight')}
              className="min-h-[38px] px-3 text-xs font-bold rounded-lg bg-red-600 text-white"
            >
              Intercept
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Map + Details Grid */}
      <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3">
        {/* Map Visualizer */}
        <div className="md:col-span-2 p-4 sm:p-6 bg-slate-900 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
          <div className="relative w-full h-[270px] sm:h-[340px] border border-cyan-500/30 rounded-xl bg-slate-950/90 overflow-hidden">
            {/* Florida Straits Ocean Channel */}
            <div className="absolute left-[46%] right-[24%] top-0 bottom-0 bg-blue-950/45 border-x border-blue-500/20 flex items-center justify-center pointer-events-none">
              <span className="text-[10px] tracking-widest text-blue-400/60 uppercase rotate-90 font-mono">
                Florida Straits
              </span>
            </div>

            {gameState.turfTerritories.map((t) => {
              const leftPercent = THREE_MAP_X(t.coords.x);
              const topPercent = Math.min(92, Math.max(8, ((t.coords.z + 235) / 455) * 80 + 8));
              const isSelected = selectedTurf.id === t.id;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTurf(t);
                    soundEngine.playCasinoCard();
                  }}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center transition-transform ${
                    isSelected ? 'scale-115 z-20' : 'hover:scale-105 z-10'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-lg ${
                      t.faction === 'player'
                        ? 'bg-pink-600 border-yellow-300 text-white'
                        : t.faction === 'diaz'
                        ? 'bg-red-700 border-red-400 text-white'
                        : t.faction === 'neon'
                        ? 'bg-cyan-600 border-cyan-300 text-white'
                        : 'bg-emerald-700 border-emerald-400 text-white'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                  </div>
                  <span className="mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-950/95 text-slate-200 border border-slate-700 whitespace-nowrap">
                    {t.name.split(' ')[0]} · {t.controlPercent}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dedicated Miami & Havana Fast-Travel Hubs */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { label: 'Little Havana', x: -50, z: 62 },
              { label: 'City Hall', x: -105, z: -0.5 },
              { label: 'Fort Biscayne', x: -135, z: 105 },
              { label: 'MIA Airport', x: -45, z: 128 },
              { label: 'Port Pier 4', x: 106, z: 85 },
              { label: 'Biscayne Reef', x: 158, z: -25 },
              { label: 'Havana Harbor', x: 274, z: 68 },
              { label: 'Havana Malecón', x: 332, z: 8 },
              { label: 'El Capitolio', x: 416, z: -2 },
              { label: 'Castillo Morro', x: 286, z: -94 },
              { label: 'Havana Helipad', x: 386, z: -48 },
              { label: 'Havana Airfield', x: 312, z: 95 },
              { label: 'Vice NFL Stadium', x: 8, z: -202 },
              { label: 'Biscayne Track', x: -120, z: -190 },
              { label: 'Bowling Lanes', x: -5, z: 30.2 },
              { label: 'Roller Disco', x: 45.5, z: 68 },
              { label: 'Police Precinct', x: -98, z: 49.8 },
              { label: 'South Keys Bar', x: -45, z: 198.5 },
            ].map((hub) => (
              <button
                key={hub.label}
                type="button"
                onClick={() => {
                  onFastTravel(hub.x, hub.z);
                  onClose();
                }}
                className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-bold border ${
                  hub.x > 250
                    ? 'bg-amber-950/60 border-amber-400/40 text-amber-300 hover:bg-amber-900/70'
                    : 'bg-slate-800 border-cyan-500/30 text-cyan-300 hover:bg-slate-700'
                }`}
              >
                {hub.label}
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Syndicate</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Diaz</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Neon Mob</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Docks</span>
            </div>
            <span className="font-mono text-pink-400">MIAMI ↔ HAVANA</span>
          </div>
        </div>

        {/* District Operations Sidebar */}
        <div className="p-4 sm:p-6 bg-slate-950 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-pink-400 font-bold font-mono">
                District Operations
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">{selectedTurf.name}</h3>
              <div className="text-xs text-slate-400 mt-0.5">Controlled by {getFactionBadge(selectedTurf.faction)}</div>
            </div>

            {feedback && (
              <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-300">
                {feedback}
              </div>
            )}

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300">
                <span>Territory Influence</span>
                <span className="tabular-nums">{selectedTurf.controlPercent}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-300 ${
                    selectedTurf.faction === 'player' ? 'bg-pink-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${selectedTurf.controlPercent}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Passive Racket:</span>
                <span className="font-bold text-emerald-400 tabular-nums">+${selectedTurf.revenueBonus}/hr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-bold text-amber-400">
                  {selectedTurf.controlPercent > 70 ? 'Secured' : 'Contested'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleClaimTurf(selectedTurf)}
                className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" /> Enforce Turf ($5,000 Dirty)
              </button>

              <button
                type="button"
                disabled={Boolean(selectedTurf.defended) || selectedTurf.controlPercent < 100}
                onClick={() => {
                  const res = gameState.upgradeTurfDefense(selectedTurf.id);
                  setFeedback(res.message);
                  setSelectedTurf({ ...selectedTurf });
                }}
                className={`w-full min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-2 ${
                  selectedTurf.defended
                    ? 'bg-emerald-950/70 border border-emerald-500/45 text-emerald-300'
                    : 'bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-slate-950'
                }`}
              >
                <Shield className="w-4 h-4" />
                {selectedTurf.defended ? 'Turf Fortified (Locked)' : 'Fortify Sector ($25,000 Clean)'}
              </button>

              {onDeployPatrol && (
                <button
                  type="button"
                  onClick={() => {
                    if (!gameState.chargePatrolSquadFee(3500)) {
                      setFeedback('Need $3,500 clean cash to hire Syndicate street patrol.');
                      return;
                    }
                    onDeployPatrol(selectedTurf.coords.x, selectedTurf.coords.z);
                    setFeedback(`Deployed Syndicate Patrol Squad to ${selectedTurf.name}!`);
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" /> Deploy Patrol Squad ($3,500 Clean)
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onFastTravel(selectedTurf.coords.x, selectedTurf.coords.z);
                  onClose();
                }}
                className="w-full min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-sm border border-cyan-500/30 flex items-center justify-center gap-2"
              >
                <MapPin className="w-4 h-4" /> Fast Travel Here
              </button>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveSheet>
  );
};
