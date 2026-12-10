/**
 * 1986 Vice Syndicate Cinematic Cutscene Suite
 * Supports:
 * - Standard VHS Neon, Vignette & Cinematic Camera modes
 * - Interactive Bedroom Romantic Cutscene with Mood Switcher & 3 Intimate Choices
 */

import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { gameState } from '../game/gameState';
import { BedroomMood } from '../game/types';
import { ResponsiveSheet } from './ResponsiveSheet';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { Film, Sparkles, MessageSquare, MonitorPlay, Heart, Flame, X } from 'lucide-react';

interface CinematicCutsceneProps {
  title: string;
  subtitle: string;
  characterId: string;
  characterName: string;
  quote: string;
  isBedroom?: boolean;
  initialMood?: BedroomMood;
  partnerId?: string;
  onClose: () => void;
  onChoiceSelected?: (choiceIndex: number) => void;
  choices?: string[];
}

const BEDROOM_MOOD_CONFIG: Record<
  BedroomMood,
  { label: string; frameClass: string; backdropImg: string; caption: string; choices: string[] }
> = {
  neon_suite: {
    label: 'Neon Penthouse',
    frameClass: 'from-fuchsia-950/90 via-slate-950 to-cyan-950/80 border-pink-500/50',
    backdropImg: VICE_ARTWORK.bedroomRomance,
    caption: 'Biscayne skyline glows pink & cyan across mirrored penthouse silk sheets.',
    choices: [
      'Share champagne by the skyline glass (+Full HP & Armor, +7% Bond)',
      'Slow-dance to 1986 Flash FM vinyl (+30 Respect, -6% Scandal, +5% Bond)',
      'Lock doors for a private midnight escape (+$2,500 Gift, +45 Respect, +10% Bond)',
    ],
  },
  candlelight: {
    label: 'Amber Candlelight',
    frameClass: 'from-amber-950/85 via-rose-950/80 to-slate-950 border-amber-400/50',
    backdropImg: VICE_ARTWORK.bedroomRomance,
    caption: 'Warm amber candles flicker along mahogany walls and velvet drapes.',
    choices: [
      'Toast under warm candlelight (+Full HP & Armor, +7% Bond)',
      'Trade syndicate secrets & pillow talk (+30 Respect, -6% Scandal, +5% Bond)',
      'Whisper vows till sunrise (+$2,500 Vault Bonus, +45 Respect, +10% Bond)',
    ],
  },
  havana_balcony: {
    label: 'Havana Sea Breeze',
    frameClass: 'from-rose-950/85 via-indigo-950/80 to-teal-950/75 border-cyan-400/50',
    backdropImg: VICE_ARTWORK.havanaCastillo,
    caption: 'Warm Caribbean air drifts through open colonial shutters overlooking Malecón & Castillo del Morro.',
    choices: [
      'Watch harbor lights from the balcony (+Full HP & Armor, +7% Bond)',
      'Sip aged Cuban rum & plan next move (+30 Respect, -6% Scandal, +5% Bond)',
      'Promise Havana & Miami together (+$2,500 Bonus, +45 Respect, +10% Bond)',
      'Share an intimate candlelit kiss under the shutters (+10% Bond, +Full HP)',
    ],
  },
};

export const CinematicCutsceneModal: React.FC<CinematicCutsceneProps> = ({
  title,
  subtitle,
  characterId,
  characterName,
  quote,
  isBedroom = false,
  initialMood = 'neon_suite',
  partnerId,
  onClose,
  onChoiceSelected,
  choices = ['Proceed with confidence', 'Play it cautious', 'Push for higher stakes'],
}) => {
  const [mode, setMode] = useState<'vhs' | 'vignette' | 'pan'>(isBedroom ? 'vignette' : 'vhs');
  const [bedroomMood, setBedroomMood] = useState<BedroomMood>(initialMood);
  const [displayedQuote, setDisplayedQuote] = useState<string>('');
  const [charIndex, setCharIndex] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [exploredChoices, setExploredChoices] = useState<string[]>([]);
  const [bedroomResult, setBedroomResult] = useState<string | null>(null);

  useEffect(() => {
    setDisplayedQuote('');
    setCharIndex(0);
  }, [quote]);

  useEffect(() => {
    if (charIndex < quote.length) {
      const t = window.setTimeout(() => {
        setDisplayedQuote((prev) => prev + quote[charIndex]);
        setCharIndex((prev) => prev + 1);
      }, 28);
      return () => clearTimeout(t);
    }
  }, [charIndex, quote]);

  useEffect(() => {
    soundEngine.playPhoneRing();
  }, []);

  const moodInfo = BEDROOM_MOOD_CONFIG[bedroomMood];
  const activeChoices = isBedroom ? moodInfo.choices : choices;
  const resolvedPartnerId = partnerId || characterId;

  const handleSelectChoice = (idx: number) => {
    setSelectedChoice(idx);
    const key = `${bedroomMood}_${idx}`;
    if (isBedroom) {
      if (!exploredChoices.includes(key)) {
        const res = gameState.resolveBedroomChoice(resolvedPartnerId, bedroomMood, idx % 3);
        setBedroomResult(res.message);
        setExploredChoices((prev) => [...prev, key]);
      } else {
        setBedroomResult(`Shared another lingering moment: ${activeChoices[idx]}`);
        soundEngine.playCasinoWin();
      }
    } else {
      soundEngine.playCasinoWin();
    }
    onChoiceSelected?.(idx);
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-3xl" accentBorderClass="border-pink-500/50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-pink-500/25 bg-gradient-to-r from-fuchsia-950/80 via-slate-900 to-rose-950/80 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {isBedroom ? (
            <Heart className="w-5 h-5 text-rose-400 shrink-0" />
          ) : (
            <Film className="w-5 h-5 text-pink-400 shrink-0" />
          )}
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide truncate">
              {title}
            </h2>
            <p className="text-[11px] text-pink-300 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isBedroom ? (
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-[58vw]">
              {(Object.keys(BEDROOM_MOOD_CONFIG) as BedroomMood[]).map((mId) => (
                <button
                  key={mId}
                  type="button"
                  onClick={() => {
                    setBedroomMood(mId);
                    setSelectedChoice(null);
                    soundEngine.playKeypadBeep(6);
                  }}
                  className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                    bedroomMood === mId ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {BEDROOM_MOOD_CONFIG[mId].label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
              {[
                { id: 'vhs' as const, label: 'VHS Neon', icon: MonitorPlay },
                { id: 'vignette' as const, label: 'Vignette', icon: Sparkles },
                { id: 'pan' as const, label: 'Cinematic', icon: MessageSquare },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id);
                      soundEngine.playKeypadBeep(6);
                    }}
                    className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors ${
                      mode === m.id ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden sm:inline">{m.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
            aria-label="Close cinematic"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Cinematic Viewport (flex-start + my-auto wrapper prevents overflow clipping on mobile) */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-slate-950 flex flex-col items-center relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.35)_50%)] bg-[length:100%_4px] pointer-events-none opacity-60" />

        {isBedroom ? (
          <div
            className={`relative z-10 w-full max-w-xl my-auto rounded-2xl bg-gradient-to-b ${moodInfo.frameClass} border-2 shadow-[0_0_40px_rgba(244,63,94,0.28)] overflow-hidden shrink-0`}
          >
            <div className="relative h-36 sm:h-48 w-full overflow-hidden border-b border-white/10">
              <SafeViceImage
                src={moodInfo.backdropImg}
                alt={moodInfo.label}
                className={`w-full h-full object-cover ${
                  bedroomMood === 'candlelight' ? 'sepia-[0.25] saturate-150 brightness-90' : 'brightness-95'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-rose-200">
                <span className="px-2 py-0.5 rounded bg-black/65 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-300" /> PRIVATE SUITE · {moodInfo.label}
                </span>
                <span className="px-2 py-0.5 rounded bg-black/65 text-cyan-300">1986 STEREO</span>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <CharacterPortrait characterId={characterId} size={84} />
                <div className="text-center sm:text-left">
                  <h3 className="text-lg font-bold text-white">{characterName}</h3>
                  <p className="text-[11px] text-rose-200/85 mt-0.5">{moodInfo.caption}</p>
                  <p className="text-xs text-pink-200 italic mt-2">"{displayedQuote}"</p>
                </div>
              </div>

              {bedroomResult && (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-950/75 border border-emerald-400/50 text-xs text-emerald-200 font-semibold">
                  {bedroomResult}
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-[10px] uppercase font-mono text-amber-300">
                  <span>Choose Suite Encounter Moment</span>
                  <span className="text-rose-200/80">Switch scenes above anytime</span>
                </div>
                {activeChoices.map((choice, idx) => {
                  const key = `${bedroomMood}_${idx}`;
                  const done = exploredChoices.includes(key);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectChoice(idx)}
                      className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl text-xs font-bold text-left border transition-all flex items-center justify-between gap-2 ${
                        selectedChoice === idx
                          ? 'bg-rose-600 border-rose-300 text-white shadow-md'
                          : done
                          ? 'bg-rose-950/60 border-rose-400/45 text-rose-100 hover:border-rose-300'
                          : 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-rose-400'
                      }`}
                    >
                      <span>{idx + 1}. {choice}</span>
                      {done && (
                        <span className="text-[10px] font-mono uppercase text-emerald-300 shrink-0">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <>
            {mode === 'vhs' && (
              <div className="relative z-10 w-full max-w-xl p-6 rounded-2xl bg-slate-900/90 border-2 border-pink-500/40 shadow-[0_0_35px_rgba(244,63,94,0.25)] flex flex-col items-center text-center space-y-4">
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-bold tracking-widest">
                  PLAY ▶ 1986 VHS
                </div>
                <div className="absolute top-3 right-3 text-[10px] font-mono text-cyan-400">
                  SP · STEREO
                </div>

                <div className="pt-2">
                  <CharacterPortrait characterId={characterId} size={92} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{characterName}</h3>
                  <p className="text-xs text-pink-300 italic mt-2 min-h-[48px]">"{displayedQuote}"</p>
                </div>
              </div>
            )}

            {mode === 'vignette' && (
              <div className="relative z-10 w-full max-w-xl p-6 rounded-2xl bg-gradient-to-b from-purple-950/70 to-slate-900 border border-purple-500/40 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <CharacterPortrait characterId={characterId} size={64} />
                  <div>
                    <span className="text-[10px] uppercase font-mono text-cyan-300 tracking-wider">Confidential Vignette</span>
                    <h3 className="text-base font-bold text-white">{characterName}</h3>
                  </div>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed italic">
                  "{quote}"
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="text-[10px] uppercase font-mono text-amber-300">Choose Dialogue Response:</div>
                  {activeChoices.map((choice, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectChoice(idx)}
                      className={`w-full min-h-[44px] px-4 rounded-xl text-xs font-bold text-left border transition-all ${
                        selectedChoice === idx
                          ? 'bg-pink-600 border-pink-400 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-pink-500'
                      }`}
                    >
                      {idx + 1}. {choice}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'pan' && (
              <div className="relative z-10 w-full max-w-xl rounded-2xl bg-slate-900/95 border border-cyan-500/40 shadow-xl overflow-hidden text-center">
                <div className="relative h-36 w-full overflow-hidden border-b border-cyan-500/25">
                  <SafeViceImage
                    src={
                      subtitle.toLowerCase().includes('havana') || subtitle.toLowerCase().includes('tropicana')
                        ? VICE_ARTWORK.havanaMalecon
                        : subtitle.toLowerCase().includes('colony') || subtitle.toLowerCase().includes('babylon')
                        ? VICE_ARTWORK.babylonClub
                        : VICE_ARTWORK.titleSkyline
                    }
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-transparent" />
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white font-display">Cinematic Pan & Synth Score</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Camera sweeping across Biscayne Bay skyline and neon South Beach boulevards while {characterName} shares private intelligence.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-pink-300 italic">
                    "{quote}"
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <div className="relative z-10 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-8 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-xs shadow-lg"
          >
            Return to Free Roam
          </button>
        </div>
      </div>
    </ResponsiveSheet>
  );
};
