/**
 * Full-Screen Mobile-Optimized Intimate Romance Visual Novel Modal
 * Multi-beat progressive storytelling, partner switcher, mood atmosphere,
 * unlocked choice exploration, and smooth portrait/landscape scrolling.
 */

import React, { useState } from 'react';
import { gameState, ROMANCE_STORY_BEATS } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { BedroomMood, RomanceDialogueChoice } from '../game/types';
import { CalendarHeart, ChevronRight, Heart, MapPin, RotateCcw, Sparkles, UserCheck, UserMinus, X } from 'lucide-react';

interface MobileRomanceModalProps {
  initialPartnerId?: string;
  onClose: () => void;
  onCompanionChanged?: () => void;
}

export const MobileRomanceModal: React.FC<MobileRomanceModalProps> = ({
  initialPartnerId,
  onClose,
  onCompanionChanged,
}) => {
  const [partnerId, setPartnerId] = useState<string>(
    initialPartnerId || gameState.loveInterests[0]?.id || 'love_carmen'
  );
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<RomanceDialogueChoice | null>(null);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [moodOverride, setMoodOverride] = useState<BedroomMood | null>(null);
  const [companionMsg, setCompanionMsg] = useState<string | null>(null);

  const partner =
    gameState.loveInterests.find((l) => l.id === partnerId) || gameState.loveInterests[0];
  const beats = ROMANCE_STORY_BEATS[partner.id] || ROMANCE_STORY_BEATS.love_carmen;
  const safeIndex = Math.min(beatIndex, beats.length - 1);
  const activeBeat = beats[safeIndex];
  const activeMood: BedroomMood = moodOverride || activeBeat.mood;

  const sceneArtwork =
    activeMood === 'havana_balcony'
      ? VICE_ARTWORK.havanaCastillo
      : activeMood === 'candlelight'
      ? VICE_ARTWORK.bedroomRomance
      : VICE_ARTWORK.havanaCapitolio;

  const handleSelectPartner = (id: string) => {
    setPartnerId(id);
    setBeatIndex(0);
    setSelectedChoice(null);
    setPickedIds([]);
    setMoodOverride(null);
    soundEngine.playCasinoCard();
  };

  const handlePickChoice = (choice: RomanceDialogueChoice) => {
    setSelectedChoice(choice);
    if (!pickedIds.includes(choice.id)) {
      setPickedIds((prev) => [...prev, choice.id]);
      gameState.recordRomanceInteraction(
        partner.id,
        choice.intimacyDelta,
        choice.respectDelta,
        choice.statusText
      );
    } else {
      soundEngine.playCasinoWin();
    }
  };

  const handleAdvanceChapter = () => {
    if (safeIndex + 1 < beats.length) {
      setBeatIndex(safeIndex + 1);
      setSelectedChoice(null);
      setMoodOverride(null);
      soundEngine.playCasinoCard();
    } else {
      setBeatIndex(0);
      setSelectedChoice(null);
      setMoodOverride(null);
      soundEngine.playCasinoCard();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Bar: Partner Selector & Bond Meter */}
      <div className="px-3 sm:px-6 py-2.5 border-b border-rose-500/30 bg-slate-900 flex items-center justify-between gap-2 shrink-0 pt-safe">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {gameState.loveInterests.map((love) => {
            const active = love.id === partner.id;
            return (
              <button
                key={love.id}
                type="button"
                onClick={() => handleSelectPartner(love.id)}
                className={`min-h-[44px] px-3 rounded-xl border flex items-center gap-2 shrink-0 transition-colors ${
                  active
                    ? 'bg-rose-600/90 border-rose-300 text-white font-extrabold'
                    : 'bg-slate-950 border-slate-800 text-slate-300 font-bold'
                }`}
              >
                <CharacterPortrait characterId={love.id} size={28} />
                <div className="text-left leading-tight">
                  <div className="text-xs whitespace-nowrap">{love.name.split(' ')[0]}</div>
                  <div className="text-[10px] font-mono opacity-85 tabular-nums">{love.relationshipScore}%</div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0"
          aria-label="Close romance scene"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Responsive Split: Vertical on Portrait, Side-by-Side on Landscape */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* Scene Visual & Portrait Panel */}
        <div className="relative h-[28vh] sm:h-[32vh] md:h-auto md:w-5/12 shrink-0 overflow-hidden bg-slate-900 border-b md:border-b-0 md:border-r border-rose-500/25">
          <SafeViceImage
            src={sceneArtwork}
            alt={activeBeat.setting}
            className={`w-full h-full object-cover ${
              activeMood === 'candlelight' ? 'sepia-[0.22] saturate-150 brightness-90' : 'brightness-90'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

          <div className="absolute top-3 left-3.5 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-rose-200">
            <span className="px-2.5 py-1 rounded bg-slate-950/85 border border-rose-400/35">
              Chapter {safeIndex + 1} of {beats.length}
            </span>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CharacterPortrait characterId={partner.id} size={56} className="shrink-0 ring-2 ring-rose-400" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-rose-300">
                  {partner.title}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white font-display truncate">
                  {partner.name}
                </h2>
                <p className="text-[11px] text-slate-300 truncate">{activeBeat.setting}</p>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-rose-400/50 text-right shrink-0">
              <div className="text-[9px] font-mono text-rose-300 uppercase">Bond</div>
              <div className="text-sm font-extrabold text-white tabular-nums flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                {partner.relationshipScore}%
              </div>
            </div>
          </div>
        </div>

        {/* Independently Scrollable Story Dialogue & All Selectable Choices */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 flex flex-col gap-4 bg-slate-950 pb-safe">
          {/* Chapter Dots + Mood Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {beats.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBeatIndex(i);
                    setSelectedChoice(null);
                    soundEngine.playCasinoCard();
                  }}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                    i === safeIndex
                      ? 'bg-rose-600 border-rose-300 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Part {i + 1}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1.5 w-full sm:w-auto">
              {(
                [
                  { id: 'candlelight', label: 'Candlelight' },
                  { id: 'neon_suite', label: 'Neon Suite' },
                  { id: 'havana_balcony', label: 'Havana Terrace' },
                ] as { id: BedroomMood; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMoodOverride(m.id)}
                  className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-bold border whitespace-nowrap transition-colors ${
                    activeMood === m.id
                      ? 'bg-pink-600 border-pink-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dialogue Narrative Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-rose-500/35 space-y-2.5 shadow-xl shrink-0">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-rose-300">
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {selectedChoice ? `${partner.name} Responds` : activeBeat.setting}
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
              {selectedChoice ? selectedChoice.partnerResponse : activeBeat.prompt}
            </p>
            {selectedChoice && (
              <div className="pt-2 border-t border-slate-800 text-xs font-bold text-emerald-300">
                {selectedChoice.statusText}
              </div>
            )}
          </div>

          {/* All Dialogue Choices Always Visible & Scrollable */}
          <div className="space-y-2.5 shrink-0">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-amber-300">
              <span>Romantic Dialogue Choices</span>
              <span className="text-slate-400">Pick any option or advance chapter</span>
            </div>
            {activeBeat.choices.map((ch) => {
              const isSelected = selectedChoice?.id === ch.id;
              const alreadyPicked = pickedIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handlePickChoice(ch)}
                  className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] ${
                    isSelected
                      ? 'bg-gradient-to-r from-rose-700 to-pink-700 border-rose-300 text-white shadow-lg'
                      : alreadyPicked
                      ? 'bg-rose-950/60 border-rose-400/50 text-rose-100'
                      : 'bg-gradient-to-r from-slate-900 to-rose-950/75 hover:from-rose-950 hover:to-pink-950 border-rose-400/45 hover:border-pink-300 text-white'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold leading-snug">{ch.text}</span>
                  <span className="text-[10px] font-mono font-extrabold text-rose-200 shrink-0 tabular-nums">
                    {alreadyPicked ? 'Chosen' : `+${ch.intimacyDelta}%`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live 3D Companion Accompaniment & Milestones */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-pink-500/35 space-y-3 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-pink-300">
                  3D WORLD COMPANION & MILESTONE STATUS
                </div>
                <div className="text-xs font-bold text-white mt-0.5 capitalize">
                  {partner.status} · {partner.companionPerk || partner.perk}
                </div>
              </div>
              {gameState.companion.activePartnerId === partner.id ? (
                <button
                  type="button"
                  onClick={() => {
                    gameState.dismissCompanion();
                    onCompanionChanged?.();
                    setCompanionMsg(`${partner.name} headed back to the suite.`);
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1.5"
                >
                  <UserMinus className="w-4 h-4" /> Dismiss Companion
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.setActiveCompanion(partner.id, 'follow');
                    onCompanionChanged?.();
                    setCompanionMsg(res.message);
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-extrabold text-xs flex items-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4" /> Bring Along in 3D World
                </button>
              )}
            </div>

            {/* Milestone Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-300">
                <span>Acquaintance (0%)</span>
                <span>Dating (50%)</span>
                <span>Exclusive Partner (80%+)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 transition-all duration-300"
                  style={{ width: `${Math.min(100, partner.relationshipScore)}%` }}
                />
              </div>
            </div>

            {/* Companion Mode & Date Out Spots when active */}
            {gameState.companion.activePartnerId === partner.id && (
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'follow', label: 'Follow Close' },
                      { id: 'wait', label: 'Wait at Venue' },
                      { id: 'date_out', label: 'Date Night' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        gameState.setCompanionFollowMode(m.id);
                        onCompanionChanged?.();
                        setCompanionMsg(`${partner.name} mode set to ${m.label}.`);
                      }}
                      className={`min-h-[40px] rounded-xl text-[11px] font-bold border ${
                        gameState.companion.followMode === m.id
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Out & About Date Spots
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    { title: 'Ocean Drive Sunset Stroll', bond: 8, cost: 450 },
                    { title: 'Babylon VIP Champagne Booth', bond: 11, cost: 1800 },
                    { title: 'Biscayne Bay Sunset Yacht', bond: 14, cost: 2900 },
                    { title: 'El Malecón & Tropicana Evening', bond: 12, cost: 1400 },
                  ].map((spot) => (
                    <button
                      key={spot.title}
                      type="button"
                      onClick={() => {
                        const res = gameState.completeCompanionDateSpot(spot.title, spot.bond, spot.cost);
                        onCompanionChanged?.();
                        setCompanionMsg(res.message);
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-rose-950/60 border border-rose-500/35 text-left flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-bold text-slate-100 truncate">{spot.title}</span>
                      <span className="text-[10px] font-mono text-amber-300 shrink-0">
                        ${spot.cost.toLocaleString()} · +{spot.bond}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {gameState.companion.sharedMemories.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <CalendarHeart className="w-3.5 h-3.5" /> Recent Shared Memories
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto text-[11px] text-slate-300">
                  {gameState.companion.sharedMemories.slice(0, 3).map((mem, idx) => (
                    <div key={idx} className="truncate">
                      • {mem}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {companionMsg && (
              <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
                {companionMsg}
              </div>
            )}
          </div>

          {/* Chapter Navigation Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 shrink-0">
            <button
              type="button"
              onClick={handleAdvanceChapter}
              className="min-h-[48px] px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              {safeIndex + 1 < beats.length ? (
                <>
                  <span>Next Moment ({safeIndex + 2}/{beats.length})</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay Evening From Part 1</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs sm:text-sm"
            >
              Return to Suite
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
