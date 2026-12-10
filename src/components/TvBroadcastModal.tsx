/**
 * 1986 Interactive CRT Television & Full-Length VHS Cinema Theater
 * - Broadcasts 4 live Vice Network TV channels (Action, Late-Night Romance, Sports, Marine Weather)
 * - Plays multi-chapter interactive VHS tapes with 1986 period commercials, animated visual stages,
 *   camera framing metadata, and branching scene choices that earn clean cash and syndicate respect.
 */

import React, { useEffect, useState } from 'react';
import { gameState, TV_CHANNELS } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { TvChannel, VhsChapter, VhsTapeItem } from '../game/types';
import {
  Camera,
  CheckCircle2,
  CloudRain,
  Film,
  Flame,
  Heart,
  Lock,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trophy,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface TvBroadcastModalProps {
  onClose: () => void;
  onOpenRomance?: () => void;
}

const THEME_ARTWORK: Record<VhsChapter['visualTheme'], string> = {
  neon_heist: VICE_ARTWORK.titleSkyline,
  havana_noir: VICE_ARTWORK.havanaCastillo,
  babylon_stage: VICE_ARTWORK.babylonClub,
  palm_chase: VICE_ARTWORK.empireHub,
  bank_vault: VICE_ARTWORK.gunshipHelicopter,
};

const THEME_GRADIENT: Record<VhsChapter['visualTheme'], string> = {
  neon_heist: 'from-pink-950/75 via-slate-950/55 to-cyan-950/70',
  havana_noir: 'from-amber-950/75 via-slate-950/60 to-rose-950/70',
  babylon_stage: 'from-fuchsia-950/75 via-slate-950/55 to-purple-950/75',
  palm_chase: 'from-cyan-950/75 via-slate-950/55 to-amber-950/70',
  bank_vault: 'from-emerald-950/75 via-slate-950/60 to-slate-950/80',
};

export const TvBroadcastModal: React.FC<TvBroadcastModalProps> = ({ onClose, onOpenRomance }) => {
  const [deckMode, setDeckMode] = useState<'tv' | 'vhs'>('vhs');
  const [channel, setChannel] = useState<TvChannel>(gameState.activeTvChannel);
  const [muted, setMuted] = useState<boolean>(soundEngine.isMuted());

  const [selectedTapeId, setSelectedTapeId] = useState<string>(
    () => gameState.vhsTapes.find((t) => t.unlocked)?.id || gameState.vhsTapes[0]?.id || ''
  );
  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [reelProgress, setReelProgress] = useState<number>(0);
  const [showCommercial, setShowCommercial] = useState<boolean>(false);
  const [choiceFeedback, setChoiceFeedback] = useState<string | null>(null);

  const info = TV_CHANNELS.find((c) => c.channel === channel) || TV_CHANNELS[0];
  const activeTape: VhsTapeItem | undefined =
    gameState.vhsTapes.find((t) => t.id === selectedTapeId) || gameState.vhsTapes[0];
  const activeChapter: VhsChapter | undefined = activeTape?.chapters[chapterIndex];

  // Auto-advance VHS reel playback timer when playing
  useEffect(() => {
    if (deckMode !== 'vhs' || !isPlaying || !activeTape || !activeTape.unlocked) return;

    const timer = window.setInterval(() => {
      setReelProgress((prev) => {
        if (prev >= 100) {
          gameState.watchVhsChapter(activeTape.id, chapterIndex);
          if (chapterIndex + 1 < activeTape.chapters.length) {
            setChapterIndex((c) => c + 1);
            setShowCommercial(false);
            setChoiceFeedback(null);
            soundEngine.playKeypadBeep(5);
            return 0;
          }
          setIsPlaying(false);
          return 100;
        }
        if (prev >= 78 && prev < 82 && activeChapter?.commercialTitle && !showCommercial) {
          setShowCommercial(true);
        }
        return prev + 4;
      });
    }, 320);

    return () => clearInterval(timer);
  }, [deckMode, isPlaying, activeTape, chapterIndex, activeChapter, showCommercial]);

  const selectChannel = (ch: TvChannel) => {
    gameState.activeTvChannel = ch;
    soundEngine.playKeypadBeep(4);
    gameState.notify();
    setChannel(ch);
  };

  const handleCycleChannel = () => {
    const next = gameState.cycleTvChannel();
    setChannel(next.channel);
  };

  const toggleMute = () => {
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  };

  const handleSelectTape = (tape: VhsTapeItem) => {
    setSelectedTapeId(tape.id);
    setChapterIndex(0);
    setReelProgress(0);
    setShowCommercial(false);
    setChoiceFeedback(null);
    setIsPlaying(tape.unlocked);
    if (tape.unlocked) {
      gameState.watchVhsChapter(tape.id, 0);
    }
    soundEngine.playKeypadBeep(6);
  };

  const handleSelectChapter = (idx: number) => {
    if (!activeTape?.unlocked) return;
    setChapterIndex(idx);
    setReelProgress(0);
    setShowCommercial(false);
    setChoiceFeedback(null);
    gameState.watchVhsChapter(activeTape.id, idx);
    soundEngine.playCasinoCard();
  };

  const renderBroadcastScreen = () => {
    switch (channel) {
      case 'action':
        return (
          <div className="relative w-full h-full bg-gradient-to-br from-slate-950 via-rose-950/75 to-indigo-950 flex flex-col justify-between p-3.5 sm:p-5 overflow-hidden">
            <div className="flex items-center justify-between text-[10px] font-mono text-amber-300 z-10">
              <span className="px-2 py-0.5 rounded bg-rose-600/90 text-white font-extrabold">CH 04 · ACTION</span>
              <span>{info.broadcastTime}</span>
            </div>
            <div className="my-auto flex flex-col items-center text-center gap-2 z-10">
              <div className="w-12 h-12 rounded-2xl bg-rose-600/30 border border-rose-400/50 flex items-center justify-center">
                <Flame className="w-6 h-6 text-amber-300" />
              </div>
              <h3 className="text-base sm:text-xl font-extrabold text-white font-display tracking-wide uppercase">
                {info.title}
              </h3>
              <p className="text-xs text-slate-200 max-w-md leading-relaxed">{info.blurb}</p>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 border-t border-white/10 pt-2 z-10">
              <span>SYNTHWAVE STEREO · 480i</span>
              <span className="truncate ml-2">Sponsored by {info.sponsor}</span>
            </div>
          </div>
        );

      case 'romance':
        return (
          <div className="relative w-full h-full bg-slate-950 flex flex-col justify-between overflow-hidden">
            <SafeViceImage
              src={VICE_ARTWORK.bedroomRomance}
              alt="Late Night Romance Broadcast"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-rose-950/40" />
            <div className="relative z-10 flex items-center justify-between p-3.5 sm:p-5 text-[10px] font-mono text-rose-200">
              <span className="px-2 py-0.5 rounded bg-pink-600/90 text-white font-extrabold">CH 07 · ROMANCE</span>
              <span>{info.broadcastTime}</span>
            </div>
            <div className="relative z-10 p-3.5 sm:p-5 space-y-2.5 mt-auto">
              <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                <Heart className="w-4 h-4 fill-rose-400 text-rose-400" />
                <span>{info.category}</span>
              </div>
              <h3 className="text-base sm:text-xl font-extrabold text-white font-display uppercase tracking-wide">
                {info.title}
              </h3>
              <p className="text-xs text-slate-200 leading-relaxed">{info.blurb}</p>
              {onOpenRomance && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCasinoWin();
                    onOpenRomance();
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  <Heart className="w-4 h-4" />
                  <span>Enter Intimate Dialogue Scene (Visual Novel)</span>
                </button>
              )}
            </div>
          </div>
        );

      case 'sports':
        return (
          <div className="relative w-full h-full bg-gradient-to-br from-emerald-950 via-slate-950 to-cyan-950 flex flex-col justify-between p-3.5 sm:p-5 overflow-hidden">
            <div className="flex items-center justify-between text-[10px] font-mono text-emerald-300 z-10">
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-slate-950 font-extrabold">CH 10 · LIVE SPORTS</span>
              <span>{info.broadcastTime}</span>
            </div>
            <div className="my-auto space-y-3 z-10">
              <div className="grid grid-cols-3 items-center gap-2 p-3 rounded-xl bg-slate-900/90 border border-emerald-500/35 text-center">
                <div>
                  <div className="text-[10px] font-mono text-cyan-300">MIAMI</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-white font-display tabular-nums">
                    {gameState.sports.footballHomeScore}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <Trophy className="w-5 h-5 text-amber-400 mb-0.5" />
                  <span className="text-[10px] font-mono text-amber-300">
                    Q{gameState.sports.footballQuarter} · {gameState.sports.footballClock}
                  </span>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-rose-300">HAVANA</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-white font-display tabular-nums">
                    {gameState.sports.footballAwayScore}
                  </div>
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-sm sm:text-lg font-extrabold text-white font-display uppercase">{info.title}</h3>
                <p className="text-xs text-slate-300 mt-1">{info.blurb}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-emerald-300 border-t border-white/10 pt-2 z-10">
              <span>ORANGE BOWL FEED</span>
              <span className="truncate ml-2">{info.sponsor}</span>
            </div>
          </div>
        );

      case 'weather':
      default:
        return (
          <div className="relative w-full h-full bg-gradient-to-br from-sky-950 via-slate-950 to-teal-950 flex flex-col justify-between p-3.5 sm:p-5 overflow-hidden">
            <div className="flex items-center justify-between text-[10px] font-mono text-sky-300 z-10">
              <span className="px-2 py-0.5 rounded bg-sky-500 text-slate-950 font-extrabold">CH 06 · MARINE RADAR</span>
              <span>{gameState.getSeasonLabel()}</span>
            </div>
            <div className="my-auto flex flex-col sm:flex-row items-center gap-3 z-10">
              <div className="w-20 h-20 rounded-full border-2 border-cyan-400/60 bg-slate-900/90 flex items-center justify-center relative shrink-0">
                <div className="w-12 h-12 rounded-full border border-emerald-400/50 flex items-center justify-center">
                  <CloudRain className="w-6 h-6 text-sky-300" />
                </div>
              </div>
              <div className="text-center sm:text-left">
                <h3 className="text-sm sm:text-lg font-extrabold text-white font-display uppercase">{info.title}</h3>
                <p className="text-xs text-slate-200 mt-1">{info.blurb}</p>
                <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2 text-[10px] font-mono text-cyan-300">
                  <span>SKY: {gameState.weather.toUpperCase()}</span>
                  <span>·</span>
                  <span>ZONE: {gameState.worldZone === 'cuba' ? 'HAVANA' : 'MIAMI'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-sky-300 border-t border-white/10 pt-2 z-10">
              <span>BISCAYNE BUOY TELEMETRY</span>
              <span className="truncate ml-2">{info.sponsor}</span>
            </div>
          </div>
        );
    }
  };

  const renderVhsScreen = () => {
    if (!activeTape || !activeChapter) return null;

    if (!activeTape.unlocked) {
      return (
        <div className="relative w-full h-full bg-slate-950 flex flex-col items-center justify-center p-5 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-400/50 flex items-center justify-center">
            <Lock className="w-7 h-7 text-purple-300" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-purple-300">
            CASSETTE MISSING FROM ARCHIVE
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-white font-display uppercase">
            {activeTape.title}
          </h3>
          <p className="text-xs text-slate-300 max-w-md leading-relaxed">
            Locate the glowing violet VHS cassette pickup in{' '}
            <strong className="text-cyan-300">{activeTape.pickupCoords.zone === 'cuba' ? 'Havana' : 'Miami'}</strong>:{' '}
            {activeTape.pickupCoords.hint}
          </p>
          <div className="text-[11px] font-mono text-amber-300">
            Radar Sector: X {activeTape.pickupCoords.x} · Z {activeTape.pickupCoords.z} (+$1,500 & +45 Respect)
          </div>
        </div>
      );
    }

    if (showCommercial && activeChapter.commercialTitle) {
      return (
        <div className="relative w-full h-full bg-gradient-to-br from-amber-950 via-pink-950 to-slate-950 flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold">1986 SPONSOR BREAK</span>
            <button
              type="button"
              onClick={() => setShowCommercial(false)}
              className="px-2.5 py-1 rounded bg-slate-900 border border-amber-400/40 text-amber-200 font-bold"
            >
              Skip Break
            </button>
          </div>
          <div className="my-auto text-center space-y-2">
            <div className="text-[11px] font-mono text-pink-300 uppercase tracking-widest">MIAMI AIRWAVES</div>
            <h3 className="text-lg sm:text-2xl font-extrabold font-display text-white uppercase">
              {activeChapter.commercialTitle}
            </h3>
            <p className="text-xs sm:text-sm text-amber-100 max-w-md mx-auto leading-relaxed">
              {activeChapter.commercialCopy}
            </p>
          </div>
          <div className="text-[10px] font-mono text-cyan-300 text-center">
            VICE NETWORK SYNDICATION · STEREO Hi-Fi
          </div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full bg-slate-950 flex flex-col justify-between overflow-hidden">
        <SafeViceImage
          src={THEME_ARTWORK[activeChapter.visualTheme]}
          alt={activeChapter.title}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
            isPlaying ? 'scale-105 brightness-90 contrast-110' : 'scale-100 brightness-75'
          }`}
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${THEME_GRADIENT[activeChapter.visualTheme]}`} />

        {/* Top Telemetry Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-3 text-[10px] font-mono">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-rose-600/90 text-white font-extrabold">
              {isPlaying ? 'SP PLAY ▶' : 'STILL ❚❚'}
            </span>
            <span className="text-cyan-200 hidden sm:inline">{activeChapter.durationLabel}</span>
          </div>
          <span className="flex items-center gap-1 text-amber-300 truncate">
            <Camera className="w-3 h-3 shrink-0" />
            <span className="truncate">{activeChapter.cameraAngle}</span>
          </span>
        </div>

        {/* Center Scene Title & Narration */}
        <div className="relative z-10 px-3.5 sm:px-5 my-auto space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-widest text-pink-300">
            {activeTape.title} · Reel {chapterIndex + 1}/{activeTape.chapters.length}
          </div>
          <h3 className="text-base sm:text-xl font-extrabold text-white font-display uppercase tracking-wide">
            {activeChapter.title}
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed max-w-xl bg-slate-950/75 p-2.5 rounded-xl border border-white/10">
            {activeChapter.narration}
          </p>
        </div>

        {/* Bottom Spoken Dialogue Subtitle & Reel Progress */}
        <div className="relative z-10 px-3.5 sm:px-5 pb-3 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-amber-400/35 text-xs text-amber-100">
            <strong className="text-amber-300 uppercase mr-1.5">{activeChapter.dialogueSpeaker}:</strong>
            <span>"{activeChapter.dialogueLine}"</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 via-cyan-400 to-amber-300 transition-all duration-200"
              style={{ width: `${reelProgress}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  const unlockedCount = gameState.vhsTapes.filter((t) => t.unlocked).length;

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-4xl" accentBorderClass="border-cyan-500/45">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/25 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {deckMode === 'vhs' ? (
            <Film className="w-5 h-5 text-pink-400 shrink-0" />
          ) : (
            <Tv className="w-5 h-5 text-cyan-400 shrink-0" />
          )}
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide truncate">
              1986 Vice Trinitron CRT & VHS Theater
            </h2>
            <p className="text-[11px] text-cyan-300 font-mono truncate">
              {deckMode === 'vhs'
                ? `${unlockedCount}/${gameState.vhsTapes.length} Tapes Collected · Interactive Feature Cinema`
                : `CH ${info.channelNumber} · ${info.category}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
            aria-label="Toggle TV volume"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
            aria-label="Power off TV"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-900/60 shrink-0">
        <button
          type="button"
          onClick={() => {
            setDeckMode('vhs');
            soundEngine.playKeypadBeep(3);
          }}
          className={`min-h-[46px] px-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 border-b-2 transition-colors ${
            deckMode === 'vhs'
              ? 'text-pink-300 border-pink-400 bg-pink-500/10'
              : 'text-slate-400 border-transparent hover:text-white'
          }`}
        >
          <Film className="w-4 h-4" /> Full-Length VHS Cinema ({unlockedCount}/{gameState.vhsTapes.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setDeckMode('tv');
            setIsPlaying(false);
            soundEngine.playKeypadBeep(4);
          }}
          className={`min-h-[46px] px-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 border-b-2 transition-colors ${
            deckMode === 'tv'
              ? 'text-cyan-300 border-cyan-400 bg-cyan-500/10'
              : 'text-slate-400 border-transparent hover:text-white'
          }`}
        >
          <Tv className="w-4 h-4" /> Live Broadcast TV Channels
        </button>
      </div>

      {/* TV Cabinet & CRT Tube */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 bg-slate-950 space-y-4">
        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-gradient-to-b from-amber-950/70 via-stone-900 to-stone-950 border-2 border-amber-700/45 shadow-2xl">
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-xl overflow-hidden border-4 border-slate-900 bg-black">
            {deckMode === 'vhs' ? renderVhsScreen() : renderBroadcastScreen()}
            {/* Crisp CRT scanline mask */}
            <div className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(0deg,rgba(0,0,0,0.45)_0px,rgba(0,0,0,0.45)_1px,transparent_1px,transparent_3px)]" />
          </div>
        </div>

        {deckMode === 'tv' ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TV_CHANNELS.map((ch) => {
              const active = ch.channel === channel;
              return (
                <button
                  key={ch.channel}
                  type="button"
                  onClick={() => selectChannel(ch.channel)}
                  className={`min-h-[46px] px-3 rounded-xl border text-left transition-colors flex flex-col justify-center ${
                    active
                      ? 'bg-cyan-500 border-cyan-300 text-slate-950 font-extrabold'
                      : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-cyan-500/45 font-bold'
                  }`}
                >
                  <span className="text-[10px] font-mono opacity-80">CH {ch.channelNumber}</span>
                  <span className="text-xs capitalize truncate">{ch.channel}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleCycleChannel}
              className="col-span-2 sm:col-span-1 min-h-[46px] px-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Radio className="w-4 h-4" />
              <span>Next Ch</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* VCR Deck Transport Controls & Chapter Buttons */}
            {activeTape && (
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!activeTape.unlocked}
                      onClick={() => {
                        setIsPlaying((p) => !p);
                        soundEngine.playCasinoCard();
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-extrabold text-xs flex items-center gap-1.5"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlaying ? 'Pause Reel' : 'Play Feature'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!activeTape.unlocked}
                      onClick={() => {
                        const nextIdx = (chapterIndex + 1) % activeTape.chapters.length;
                        handleSelectChapter(nextIdx);
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 font-bold text-xs flex items-center gap-1.5"
                    >
                      <SkipForward className="w-4 h-4" />
                      <span>Next Chapter</span>
                    </button>

                    <button
                      type="button"
                      disabled={!activeTape.unlocked}
                      onClick={() => {
                        handleSelectChapter(0);
                        setIsPlaying(true);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold text-xs flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Rewind</span>
                    </button>
                  </div>

                  {activeChapter?.commercialTitle && activeTape.unlocked && (
                    <button
                      type="button"
                      onClick={() => setShowCommercial((c) => !c)}
                      className="min-h-[44px] px-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold text-xs"
                    >
                      {showCommercial ? 'Resume Feature' : '1986 Sponsor Spot'}
                    </button>
                  )}
                </div>

                {/* Chapter Tabs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeTape.chapters.map((ch, idx) => {
                    const watched = activeTape.watchedChapters.includes(idx);
                    const active = idx === chapterIndex;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={!activeTape.unlocked}
                        onClick={() => handleSelectChapter(idx)}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600 disabled:opacity-45'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono text-cyan-300">
                            Reel {idx + 1} · {ch.durationLabel}
                          </div>
                          <div className="text-xs font-bold truncate">{ch.title}</div>
                        </div>
                        {watched && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Director Choice inside chapter */}
                {activeTape.unlocked && activeChapter?.choicePrompt && (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-400/40 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Interactive Syndicate Scene Choice: {activeChapter.choicePrompt.question}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeChapter.choicePrompt.options.map((opt, oIdx) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            const res = gameState.resolveVhsChapterChoice(activeTape.id, chapterIndex, oIdx);
                            setChoiceFeedback(res.message);
                          }}
                          className="min-h-[46px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-pink-500/20 hover:from-amber-500/35 hover:to-pink-500/35 border border-amber-400/45 text-left text-xs font-bold text-white"
                        >
                          <div>{opt.label}</div>
                          <div className="text-[10px] font-mono text-emerald-300 mt-0.5">
                            {opt.rewardClean ? `+$${opt.rewardClean.toLocaleString()} Clean ` : ''}
                            {opt.rewardRespect ? `+${opt.rewardRespect} Respect` : ''}
                          </div>
                        </button>
                      ))}
                    </div>
                    {choiceFeedback && (
                      <div className="px-3 py-2 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
                        {choiceFeedback}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Complete 1986 VHS Cassette Shelf */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 uppercase tracking-wider">
                <span>1986 VHS Cassette Library ({unlockedCount}/{gameState.vhsTapes.length} Found)</span>
                <span className="text-[11px] font-mono text-purple-300">Purple cassettes on Miami/Havana Radar</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {gameState.vhsTapes.map((tape) => {
                  const selected = tape.id === activeTape?.id;
                  return (
                    <button
                      key={tape.id}
                      type="button"
                      onClick={() => handleSelectTape(tape)}
                      className={`min-h-[78px] p-3 rounded-xl border text-left transition-colors flex flex-col justify-between gap-1.5 ${
                        selected
                          ? 'bg-pink-950/55 border-pink-400 text-white'
                          : tape.unlocked
                          ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400/50'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-extrabold leading-snug">{tape.title}</span>
                        {tape.unlocked ? (
                          <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                            {tape.watchedChapters.length}/{tape.chapters.length}
                          </span>
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {tape.unlocked
                          ? `${tape.genre} · ${tape.runtimeLabel}`
                          : `Pickup (${tape.pickupCoords.zone === 'cuba' ? 'Havana' : 'Miami'}): ${tape.pickupCoords.hint}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};
