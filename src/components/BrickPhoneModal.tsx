/**
 * 1983 DynaTAC Cellular "Brick Phone" Interface
 * - Portrait: Swipeable bottom-sheet drawer with compact LED status header & spacious app tabs
 * - Landscape/Desktop: Classic physical DynaTAC hardware chassis beside the integrated app panel
 * - Features custom 1980s SVG Character Portraits for all Lieutenants and Romance partners
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { CharacterPortrait } from './ViceArtwork';
import { useViewport } from '../hooks/useViewport';
import {
  Phone,
  Users,
  Shield,
  Heart,
  Shirt,
  DollarSign,
  X,
  Check,
  Sliders,
} from 'lucide-react';
import { CinematicCutsceneData, GraphicsQuality, Lieutenant, LoveInterest, Mission, OutfitId, WeatherType } from '../game/types';

export const BrickPhoneModal: React.FC<{
  onClose: () => void;
  onSelectMission: (mis: Mission) => void;
  onResprayCar: (hex: number) => void;
  onOutfitUpdated: () => void;
  onDeployPatrol?: () => void;
  onOpenBodyguards?: () => void;
  onOpenCityHall?: () => void;
  onTriggerCinematic?: (data: CinematicCutsceneData) => void;
  onCompanionChanged?: () => void;
}> = ({
  onClose,
  onSelectMission,
  onResprayCar,
  onOutfitUpdated,
  onDeployPatrol,
  onOpenBodyguards,
  onOpenCityHall,
  onTriggerCinematic,
  onCompanionChanged,
}) => {
  const { isMobile, isPortrait } = useViewport();
  const [tab, setTab] = useState<'contacts' | 'dating' | 'missions' | 'wardrobe' | 'bribes' | 'display'>('contacts');
  const [callMessage, setCallMessage] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const handleKeypadPress = (digit: number) => {
    soundEngine.playKeypadBeep(digit);
  };

  const handleCallContact = (lt: Lieutenant) => {
    soundEngine.playPhoneRing();
    setCallMessage(`Calling ${lt.name}... "${lt.phoneQuote}"`);
  };

  const handleAdjustCut = (lt: Lieutenant, delta: number) => {
    const newCut = Math.max(5, Math.min(30, lt.cutPercentage + delta));
    gameState.adjustLieutenantCut(lt.id, newCut);
    soundEngine.playCashRegister();
  };

  const handleRomanceActivity = (
    love: LoveInterest,
    activity: 'coffee' | 'dinner' | 'yacht' | 'gift' | 'exclusive_evening'
  ) => {
    const res = gameState.performRomanceActivity(love.id, activity);
    setFeedbackBanner(res.message);
    if (res.success && onTriggerCinematic) {
      const titles: Record<string, string> = {
        coffee: 'Calle Ocho Afternoon Rendezvous',
        dinner: 'Ocean Drive Penthouse Dinner',
        yacht: 'Biscayne Bay Sunset Yacht Cruise',
        gift: 'Cartier Diamonds & Havana Florals',
        exclusive_evening: 'Star Island Private Champagne Suite',
      };
      onTriggerCinematic({
        title: titles[activity] || 'Miami Romance Encounter',
        subtitle: `${love.name} · ${love.title}`,
        characterId: love.id,
        characterName: love.name,
        quote: love.dialogueHistory[0] || 'The world is yours, Tony. Let us celebrate.',
        isBedroom: activity === 'exclusive_evening',
        initialMood: 'neon_suite',
        partnerId: love.id,
      });
    }
  };

  const handleOutfitChange = (outfit: OutfitId, cost = 0) => {
    if (!gameState.player.ownedOutfits.includes(outfit)) {
      if (!gameState.buyOutfit(outfit, cost)) {
        setFeedbackBanner(`Need $${cost.toLocaleString()} clean cash for this outfit.`);
        return;
      }
    } else {
      gameState.setOutfit(outfit);
    }
    onOutfitUpdated();
    soundEngine.playCasinoWin();
    setFeedbackBanner(`Switched to ${outfit.replace('_', ' ').toUpperCase()}. Disguise shed 2 Wanted Stars!`);
  };

  const handleBribe = () => {
    const success = gameState.payOffCops();
    if (success) {
      setFeedbackBanner('Vice Task Force paid off! Wanted Stars cleared.');
    } else {
      setFeedbackBanner('Insufficient clean cash to bribe the District Attorney.');
    }
  };

  const showFullBrickChassis = !isMobile && !isPortrait;

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-4xl" accentBorderClass="border-pink-500/35">
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* PHYSICAL 1983 DYNA-TAC RETRO CHASSIS (Shown on desktop/tablet landscape; compact LED banner on mobile) */}
        {showFullBrickChassis ? (
          <div className="relative w-72 shrink-0 bg-gradient-to-b from-[#e3ded2] via-[#d6cebf] to-[#c7bda9] text-slate-800 p-5 border-r-4 border-[#b5a994] flex flex-col items-center justify-between">
            <div className="w-full flex flex-col items-center">
              <div className="w-16 h-4 bg-[#7a6f5d]/30 rounded-full flex items-center justify-center gap-1.5 mb-3">
                <span className="w-1 h-1 rounded-full bg-[#52493c]" />
                <span className="w-1 h-1 rounded-full bg-[#52493c]" />
                <span className="w-1 h-1 rounded-full bg-[#52493c]" />
                <span className="w-1 h-1 rounded-full bg-[#52493c]" />
              </div>

              <div className="w-full bg-[#200204] border-2 border-[#120002] rounded-lg p-2.5 shadow-inner mb-4 flex flex-col justify-between h-20 text-[#ff2233] font-retro tracking-widest">
                <div className="flex justify-between text-xs">
                  <span>CELL-86</span>
                  <span>SIG ||||</span>
                </div>
                <div className="text-center text-base font-bold truncate">
                  {callMessage ? callMessage : `HEAT: ${'★'.repeat(gameState.player.wantedLevel) || 'CLEAR'}`}
                </div>
                <div className="flex justify-between text-[11px] text-[#ff6677]">
                  <span>BAT 98%</span>
                  <span>MIAMI</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 w-full mb-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((k, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => typeof k === 'number' && handleKeypadPress(k)}
                    className="h-10 bg-gradient-to-b from-[#faf6ec] to-[#ded6c3] border border-[#a89b82] rounded-md font-bold text-slate-800 shadow-sm active:translate-y-0.5 flex flex-col items-center justify-center"
                  >
                    <span className="text-sm leading-none">{k}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full space-y-2">
              <div className="grid grid-cols-3 gap-2 w-full">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeypadBeep(1);
                    setCallMessage(null);
                  }}
                  className="py-2 bg-[#4a6b82] text-white rounded text-xs font-bold"
                >
                  CLR
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPhoneRing();
                    setCallMessage('Line connected...');
                  }}
                  className="py-2 bg-[#2d8a4e] text-white rounded text-xs font-bold"
                >
                  SND
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeypadBeep(3);
                    setCallMessage(null);
                  }}
                  className="py-2 bg-[#a32e2e] text-white rounded text-xs font-bold"
                >
                  END
                </button>
              </div>
              <div className="text-[10px] text-slate-600 font-mono tracking-wider text-center uppercase">
                Motorola DynaTAC 8000X
              </div>
            </div>
          </div>
        ) : (
          /* Mobile Compact DynaTAC LED Top Strip */
          <div className="px-4 py-2.5 bg-[#1a0306] border-b border-rose-900/60 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortrait characterId="tony" size={40} />
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-rose-400 uppercase tracking-widest">DynaTAC 8000X</div>
                <div className="text-sm font-retro text-[#ff3b4e] truncate">
                  {callMessage || `WANTED: ${'★'.repeat(gameState.player.wantedLevel) || 'CLEAR'} · MIAMI 86`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 text-slate-200 flex items-center justify-center shrink-0"
              aria-label="Close phone"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* RIGHT / MAIN SYNDICATE CELLULAR APPS PANEL */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
          {/* Header on desktop */}
          {showFullBrickChassis && (
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <CharacterPortrait characterId="tony" size={44} />
                <div>
                  <h2 className="text-base font-bold text-white font-display">Tony Montana · Syndicate Wire</h2>
                  <p className="text-xs text-slate-400">Encrypted 1986 Cellular Network</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center"
                aria-label="Close phone"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Horizontal Scrollable App Tabs (>= 44px touch targets) */}
          <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-slate-800 overflow-x-auto shrink-0">
            {[
              { id: 'contacts', label: 'Crew', icon: Users, active: 'bg-pink-600 text-white' },
              { id: 'dating', label: 'Romance', icon: Heart, active: 'bg-rose-600 text-white' },
              { id: 'missions', label: 'Missions', icon: Shield, active: 'bg-amber-500 text-slate-950' },
              { id: 'wardrobe', label: 'Style', icon: Shirt, active: 'bg-cyan-500 text-slate-950' },
              { id: 'bribes', label: 'Bribe', icon: DollarSign, active: 'bg-purple-600 text-white' },
              { id: 'display', label: 'Display', icon: Sliders, active: 'bg-emerald-500 text-slate-950' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    tab === item.id ? item.active : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {feedbackBanner && (
            <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between gap-2">
              <span>{feedbackBanner}</span>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                className="text-emerald-400 font-bold px-2 py-1"
              >
                OK
              </button>
            </div>
          )}

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {tab === 'contacts' && (
              <>
                <p className="text-xs text-slate-400">
                  Keep lieutenant cuts generous to prevent federal leaks or mutiny.
                </p>
                {gameState.lieutenants.map((lt) => (
                  <div key={lt.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                    <div className="flex items-center gap-3">
                      <CharacterPortrait characterId={lt.id} size={52} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-white text-sm truncate">{lt.name}</h4>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase shrink-0 ${
                              lt.loyalty > 75
                                ? 'bg-emerald-950 text-emerald-400'
                                : lt.loyalty > 45
                                ? 'bg-amber-950 text-amber-400'
                                : 'bg-red-950 text-red-400'
                            }`}
                          >
                            {lt.loyalty}%
                          </span>
                        </div>
                        <span className="text-xs text-pink-400 block">{lt.role}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 italic">"{lt.phoneQuote}"</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                      <div className="text-xs text-slate-400">
                        Cut: <strong className="text-yellow-400 tabular-nums">{lt.cutPercentage}%</strong>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustCut(lt, -2)}
                          className="min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
                        >
                          -2%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustCut(lt, 2)}
                          className="min-w-[44px] min-h-[44px] rounded-lg bg-pink-600 text-xs font-bold text-white hover:bg-pink-500"
                        >
                          +2%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCallContact(lt)}
                          className="min-h-[44px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {tab === 'dating' && (
              <>
                <p className="text-xs text-slate-400">
                  Take partners on Calle Ocho coffee dates, Ocean Drive dinners, Biscayne yachts, or private suite evenings. Watch for jealousy if two partners pass 70%!
                </p>
                {gameState.loveInterests.map((love) => (
                  <div key={love.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center gap-3">
                      <CharacterPortrait characterId={love.id} size={56} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-white text-sm truncate">{love.name}</h4>
                          <span className="text-xs font-bold text-rose-400 flex items-center gap-1 shrink-0 tabular-nums">
                            <Heart className="w-3.5 h-3.5 fill-rose-500" /> {love.relationshipScore}%
                          </span>
                        </div>
                        <span className="text-xs text-rose-300 block">{love.title}</span>
                        <div className="text-[11px] text-slate-400 mt-0.5 capitalize">
                          Status: <strong className="text-white">{love.status}</strong> · Mood:{' '}
                          <strong className={love.mood === 'jealous' ? 'text-amber-300' : 'text-emerald-400'}>
                            {love.mood}
                          </strong>{' '}
                          · Dates: {love.datesCompleted}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-cyan-300">
                      <strong>Perk:</strong> {love.perk} <span className="text-slate-400">· Loves {love.favoriteActivity}</span>
                    </div>

                    <p className="text-xs text-slate-300 italic">
                      {love.dialogueHistory[0]}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRomanceActivity(love, 'coffee')}
                        className="min-h-[44px] px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 border border-slate-700"
                      >
                        Coffee ($350)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRomanceActivity(love, 'dinner')}
                        className="min-h-[44px] px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-cyan-200 border border-cyan-500/30"
                      >
                        Dinner ($1.8k)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRomanceActivity(love, 'yacht')}
                        className="min-h-[44px] px-2 rounded-lg bg-blue-900/70 hover:bg-blue-800 text-[11px] font-bold text-white border border-blue-500/40"
                      >
                        Yacht ($4.5k)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRomanceActivity(love, 'gift')}
                        className="min-h-[44px] px-2 rounded-lg bg-amber-600/80 hover:bg-amber-500 text-[11px] font-bold text-white"
                      >
                        Gift ($2.5k)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRomanceActivity(love, 'exclusive_evening')}
                        className="col-span-2 sm:col-span-1 min-h-[44px] px-2 rounded-lg bg-gradient-to-r from-rose-600 to-pink-600 text-[11px] font-bold text-white"
                      >
                        Suite ($6k)
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-400 truncate">
                        {love.companionPerk || love.perk}
                      </span>
                      {gameState.companion.activePartnerId === love.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const nextMode =
                                gameState.companion.followMode === 'follow'
                                  ? 'wait'
                                  : gameState.companion.followMode === 'wait'
                                  ? 'date_out'
                                  : 'follow';
                              gameState.setCompanionFollowMode(nextMode);
                              onCompanionChanged?.();
                              setFeedbackBanner(`${love.name} mode: ${nextMode.replace('_', ' ')}`);
                            }}
                            className="min-h-[40px] px-3 rounded-lg bg-cyan-500 text-slate-950 font-extrabold text-[11px]"
                          >
                            Mode: {gameState.companion.followMode.replace('_', ' ')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              gameState.dismissCompanion();
                              onCompanionChanged?.();
                              setFeedbackBanner(`${love.name} headed back to the suite.`);
                            }}
                            className="min-h-[40px] px-3 rounded-lg bg-slate-800 border border-rose-500/40 text-rose-300 font-bold text-[11px]"
                          >
                            Dismiss
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const res = gameState.setActiveCompanion(love.id, 'follow');
                            onCompanionChanged?.();
                            setFeedbackBanner(res.message);
                          }}
                          className="min-h-[40px] px-3 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-[11px]"
                        >
                          Accompany in 3D
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}

            {tab === 'missions' && (
              <div className="space-y-3">
                {gameState.missions.map((mis) => (
                  <div
                    key={mis.id}
                    className={`p-4 rounded-xl border ${
                      mis.completed ? 'bg-slate-900/40 border-slate-800 opacity-65' : 'bg-slate-900 border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm">{mis.title}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-slate-800 text-amber-400 shrink-0">
                        {mis.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{mis.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                      <span className="text-xs text-emerald-400 font-bold tabular-nums">
                        +${mis.rewardClean.toLocaleString()} Clean · +${mis.rewardDirty.toLocaleString()} Dirty
                      </span>
                      {mis.completed ? (
                        <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Completed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMission(mis);
                            onClose();
                          }}
                          className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                        >
                          Drive to Waypoint
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'wardrobe' && (
              <div className="space-y-3">
                {(
                  [
                    { id: 'white_suit', name: 'White Silk Suit (Montana)', perk: 'Sheds 2 Wanted Stars on change', cost: 0 },
                    { id: 'tuxedo', name: 'Midnight Black Tuxedo', perk: '+15% Casino VIP prestige', cost: 0 },
                    { id: 'hawaiian', name: 'South Beach Floral Shirt', perk: 'Low profile street disguise', cost: 0 },
                    { id: 'vest', name: 'Tactical Enforcer Vest', perk: 'Heavy syndicate raid gear', cost: 0 },
                    { id: 'velvet_jacket', name: 'Burgundy Velvet Club Jacket', perk: '80s Miami & Havana VIP Couture', cost: 6200 },
                    { id: 'wetsuit', name: 'Biscayne Scuba Wetsuit', perk: 'Engineered for reef diving & salvage', cost: 2800 },
                    { id: 'military_bdu', name: 'Fort Biscayne Tactical BDU', perk: 'Grants stealth Fort Biscayne gate clearance', cost: 9500 },
                  ] as Array<{ id: OutfitId; name: string; perk: string; cost: number }>
                ).map((suit) => {
                  const owned = gameState.player.ownedOutfits.includes(suit.id);
                  return (
                    <div
                      key={suit.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        gameState.player.outfit === suit.id
                          ? 'bg-slate-900 border-cyan-400'
                          : 'bg-slate-900/50 border-slate-800'
                      }`}
                    >
                      <div>
                        <h4 className="font-bold text-white text-sm">{suit.name}</h4>
                        <p className="text-xs text-cyan-300">{suit.perk}</p>
                      </div>
                      {gameState.player.outfit === suit.id ? (
                        <span className="text-xs font-bold text-cyan-400 px-3 py-1.5 rounded-lg bg-cyan-950 shrink-0">
                          ACTIVE
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOutfitChange(suit.id, suit.cost)}
                          className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 shrink-0"
                        >
                          {owned ? 'Wear' : `Buy $${suit.cost.toLocaleString()}`}
                        </button>
                      )}
                    </div>
                  );
                })}

                <div className="pt-3 border-t border-slate-800">
                  <div className="text-xs font-bold text-slate-300 mb-2">Cheetah '86 Quick Respray (Drops 2 Stars):</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { name: 'Rosso Red', hex: 0xd90429 },
                      { name: 'Miami Pearl', hex: 0xffffff },
                      { name: 'Obsidian', hex: 0x111111 },
                      { name: 'Vice Cyan', hex: 0x00f0ff },
                    ].map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => {
                          onResprayCar(c.hex);
                          setFeedbackBanner(`Cheetah '86 resprayed ${c.name}. Police heat reduced!`);
                        }}
                        className="min-h-[44px] px-3 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'bribes' && (
              <div className="space-y-3">
                <div className="p-5 rounded-2xl bg-slate-900 border border-purple-500/30 text-center space-y-3">
                  <Shield className="w-10 h-10 text-purple-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white font-display">Vice Task Force Payoff</h3>
                  <p className="text-xs text-slate-300">
                    Clear all active Wanted Stars immediately for $4,500 clean cash per star.
                  </p>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xl font-bold text-red-400">
                    {'★'.repeat(gameState.player.wantedLevel) || 'CLEAR'}
                  </div>
                  <button
                    type="button"
                    onClick={handleBribe}
                    disabled={gameState.player.wantedLevel === 0}
                    className="w-full min-h-[48px] bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-40 text-white font-bold rounded-xl"
                  >
                    Pay Off Police (${(gameState.player.wantedLevel * 4500).toLocaleString()} Clean)
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/35 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">60s Police Blind-Eye Retainer</span>
                    <span className="text-xs font-mono text-cyan-400 tabular-nums">
                      {gameState.getPrecinctImmunitySeconds() > 0
                        ? `${gameState.getPrecinctImmunitySeconds()}s`
                        : 'INACTIVE'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Local precincts ignore red lights and customs smuggling heat for 60 seconds.
                  </p>
                  <button
                    type="button"
                    disabled={gameState.player.cleanCash < 6000}
                    onClick={() => {
                      if (gameState.buyPrecinctImmunity(6000)) {
                        setFeedbackBanner('60s Precinct Blind-Eye Immunity active!');
                      }
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs"
                  >
                    Buy 60s Precinct Immunity ($6,000 Clean)
                  </button>
                </div>

                {(onOpenBodyguards || onOpenCityHall) && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {onOpenBodyguards && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenBodyguards();
                        }}
                        className="min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                      >
                        Bodyguard Squad
                      </button>
                    )}
                    {onOpenCityHall && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCityHall();
                        }}
                        className="min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs"
                      >
                        City Hall & Bribes
                      </button>
                    )}
                  </div>
                )}

                {onDeployPatrol && (
                  <div className="p-4 rounded-2xl bg-slate-900 border border-pink-500/35 space-y-2.5">
                    <div className="text-sm font-bold text-white">Syndicate Enforcer Patrol</div>
                    <p className="text-xs text-slate-400">
                      Dispatch 2 armed Syndicate guards near your position to fight rival gangs and cops.
                    </p>
                    <button
                      type="button"
                      disabled={gameState.player.cleanCash < 3500}
                      onClick={() => {
                        if (!gameState.chargePatrolSquadFee(3500)) return;
                        onDeployPatrol();
                        setFeedbackBanner('Friendly Syndicate Enforcer squad deployed!');
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-bold text-xs"
                    >
                      Deploy Patrol Squad ($3,500 Clean)
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === 'display' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Graphics Quality Profile</span>
                    <span className="text-xs font-mono text-cyan-400 tabular-nums">
                      {gameState.currentFps} FPS ({gameState.activeRenderScale}x)
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['auto', 'high', 'performance'] as GraphicsQuality[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => gameState.setQualityMode(q)}
                        className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                          gameState.qualityMode === q
                            ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                            : 'bg-slate-950 text-slate-300 border-slate-700'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-sm font-bold text-white">South Florida Weather</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['sunset', 'night', 'clear', 'storm'] as WeatherType[]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => gameState.setWeather(w)}
                        className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                          gameState.weather === w
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-950 text-slate-300 border-slate-700'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-sm font-bold text-white">Virtual Thumbstick & Touch Pad</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['auto', 'always', 'off'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => gameState.setTouchControlsMode(m)}
                        className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                          gameState.touchControlsMode === m
                            ? 'bg-pink-500 text-white border-pink-300'
                            : 'bg-slate-950 text-slate-300 border-slate-700'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ResponsiveSheet>
  );
};
