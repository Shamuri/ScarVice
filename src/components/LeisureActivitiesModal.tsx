/**
 * Leisure Activities, Sportsbook & Playable Mini-Games Suite:
 * Fishing & Reef Scuba Stats, 10-Pin Bowling, Pub Darts, Ammu-Vice Gun Range,
 * Horse & Greyhound Race Track, Orange Bowl Vice NFL Stadium, Roller Disco, & Honest Jobs.
 */

import React, { useEffect, useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import confetti from 'canvas-confetti';
import {
  Fish,
  Briefcase,
  Music,
  Trophy,
  Anchor,
  Target,
  Crosshair,
  Flag,
  Zap,
} from 'lucide-react';

interface FishCatch {
  name: string;
  weightLbs: number;
  value: number;
  rarity: 'common' | 'rare' | 'legendary';
}

export type LeisureTab = 'fishing' | 'bowling' | 'darts' | 'gun_range' | 'sports_track' | 'roller' | 'jobs';

export const LeisureActivitiesModal: React.FC<{
  onClose: () => void;
  initialTab?: LeisureTab;
}> = ({ onClose, initialTab = 'fishing' }) => {
  const [activeTab, setActiveTab] = useState<LeisureTab>(initialTab);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Fishing State
  const [fishingPhase, setFishingPhase] = useState<'idle' | 'cast' | 'biting' | 'reeling' | 'caught'>('idle');
  const [tension, setTension] = useState<number>(35);
  const [progress, setProgress] = useState<number>(0);
  const [currentCatch, setCurrentCatch] = useState<FishCatch | null>(null);

  // Playable Bowling State
  const [bowlingAim, setBowlingAim] = useState<number>(0);
  const [bowlingPower, setBowlingPower] = useState<number>(82);
  const [pinsStanding, setPinsStanding] = useState<boolean[]>(Array(10).fill(true));
  const [bowlingScore, setBowlingScore] = useState<number[]>([]);
  const [bowlingBanner, setBowlingBanner] = useState<string | null>(null);

  // Playable Darts State
  const [dartRound, setDartRound] = useState<number>(0);
  const [dartTotal, setDartTotal] = useState<number>(0);
  const [dartMarker, setDartMarker] = useState<number>(50);
  const [dartLog, setDartLog] = useState<string[]>([]);

  // Playable Gun Range State
  const [rangeActive, setRangeActive] = useState<boolean>(false);
  const [rangeTargets, setRangeTargets] = useState<boolean[]>([false, true, false, true, false, false]);
  const [rangeHits, setRangeHits] = useState<number>(0);
  const [rangeTime, setRangeTime] = useState<number>(15);

  // Horse/Dog Track & NFL Stadium State
  const [trackMode, setTrackMode] = useState<'horse' | 'dog'>('horse');
  const [trackWager, setTrackWager] = useState<number>(500);
  const [trackBetType, setTrackBetType] = useState<'win' | 'place'>('win');
  const [selectedRunnerIdx, setSelectedRunnerIdx] = useState<number>(0);
  const [nflWager, setNflWager] = useState<number>(500);

  useEffect(() => {
    if (activeTab !== 'darts') return;
    const id = window.setInterval(() => {
      setDartMarker((prev) => {
        const t = (Date.now() / 360) % (Math.PI * 2);
        return Math.round(50 + Math.sin(t) * 44);
      });
    }, 55);
    return () => clearInterval(id);
  }, [activeTab]);

  useEffect(() => {
    if (!rangeActive) return;
    const timer = window.setInterval(() => {
      setRangeTime((prev) => {
        if (prev <= 1) {
          setRangeActive(false);
          const payout = rangeHits * 95;
          gameState.recordMiniGameResult('gun_range', rangeHits * 100, payout);
          setFeedbackBanner(`Range Qualification Done! ${rangeHits} targets cleared · Earned $${payout.toLocaleString()}`);
          return 0;
        }
        return prev - 1;
      });
      setRangeTargets(() => {
        const arr = Array(6).fill(false);
        arr[Math.floor(Math.random() * 6)] = true;
        arr[Math.floor(Math.random() * 6)] = true;
        return arr;
      });
    }, 950);
    return () => clearInterval(timer);
  }, [rangeActive, rangeHits]);

  // Cast fishing line
  const handleCastLine = () => {
    soundEngine.playTireSkid();
    setFishingPhase('cast');
    setTension(30);
    setProgress(15);
    setFeedbackBanner('Line cast into Biscayne Bay... Waiting for strike...');

    setTimeout(() => {
      soundEngine.playPhoneRing();
      setFishingPhase('biting');
      setFeedbackBanner('STRIKE! A heavy fish hooked the lure! TAP REEL FAST!');
    }, 1500);
  };

  const handleReelIn = () => {
    if (fishingPhase !== 'biting' && fishingPhase !== 'reeling') return;
    setFishingPhase('reeling');
    soundEngine.playKeypadBeep(5);

    const newProgress = progress + 20;
    const newTension = tension + (Math.random() * 20 - 8);
    setTension(Math.min(100, Math.max(10, newTension)));
    setProgress(newProgress);

    if (newProgress >= 100) {
      const catches: FishCatch[] = [
        { name: 'Biscayne Silver Tarpon', weightLbs: 48, value: 950, rarity: 'rare' },
        { name: 'Cuban Black Grouper', weightLbs: 62, value: 1250, rarity: 'legendary' },
        { name: 'Florida Keys Red Snapper', weightLbs: 22, value: 550, rarity: 'common' },
        { name: 'Atlantic Golden Dorado (Mahi-Mahi)', weightLbs: 34, value: 850, rarity: 'rare' },
        { name: 'Spiny Coral Reef Lobster', weightLbs: 14, value: 420, rarity: 'common' },
        { name: 'Waterproof Havana Cohiba Stash', weightLbs: 30, value: 2400, rarity: 'legendary' },
      ];
      const caught = catches[Math.floor(Math.random() * catches.length)];
      setCurrentCatch(caught);
      setFishingPhase('caught');
      gameState.player.cleanCash += caught.value;
      gameState.player.respect += 12;
      soundEngine.playCasinoWin();
      confetti({ particleCount: 50, spread: 60 });
      setFeedbackBanner(
        `LANDED! ${caught.name} (${caught.weightLbs} lbs) — Sold for $${caught.value.toLocaleString()} (+12 Respect)`
      );
      gameState.notify();
    }
  };

  const handleRollBowling = () => {
    if (gameState.player.cleanCash < 50) {
      setBowlingBanner('Need $50 lane fee.');
      return;
    }
    gameState.player.cleanCash -= 50;
    soundEngine.playPinStrike();
    const accuracy = Math.max(0, 1 - Math.abs(bowlingAim) / 40);
    const powerFactor = bowlingPower / 100;
    const hitChance = Math.min(0.98, 0.35 + accuracy * 0.45 + powerFactor * 0.2);

    const nextPins = pinsStanding.map((up) => (up ? Math.random() > hitChance : false));
    const droppedNow = pinsStanding.filter((up, i) => up && !nextPins[i]).length;
    const allDown = nextPins.every((up) => !up);

    setPinsStanding(allDown ? Array(10).fill(true) : nextPins);
    const totalRound = droppedNow;
    setBowlingScore((prev) => [...prev.slice(-9), totalRound]);

    if (allDown && droppedNow >= 8) {
      confetti({ particleCount: 65, spread: 60 });
      setBowlingBanner(`STRIKE / CLEAR! Knocked ${droppedNow} pins! +$350 League Pot!`);
      gameState.recordMiniGameResult('bowling', 10, 350);
    } else {
      setBowlingBanner(`Knocked ${droppedNow} pins down! (${nextPins.filter(Boolean).length} standing).`);
      gameState.recordMiniGameResult('bowling', droppedNow, droppedNow * 25);
    }
  };

  const handleThrowDart = () => {
    const distFromCenter = Math.abs(dartMarker - 50);
    soundEngine.playDartHit();
    let pts = 5;
    let label = 'Outer Ring (5)';
    if (distFromCenter <= 5) {
      pts = 50;
      label = 'BULLSEYE (50)!';
    } else if (distFromCenter <= 12) {
      pts = 25;
      label = 'Inner Bull (25)';
    } else if (distFromCenter <= 22) {
      pts = 20;
      label = 'Triple 20 Sector (20)';
    } else if (distFromCenter <= 34) {
      pts = 12;
      label = '12 Wedge';
    }
    const nextRound = dartRound + 1;
    const nextTotal = dartTotal + pts;
    setDartLog((prev) => [...prev, label]);

    if (nextRound >= 3) {
      const payout = nextTotal * 6;
      gameState.recordMiniGameResult('darts', nextTotal, payout);
      setFeedbackBanner(`3-Dart Set Complete: ${nextTotal} pts! Won $${payout.toLocaleString()} bar pot.`);
      if (nextTotal >= 75) confetti({ particleCount: 55, spread: 50 });
      setDartRound(0);
      setDartTotal(0);
      setDartLog([]);
    } else {
      setDartRound(nextRound);
      setDartTotal(nextTotal);
    }
  };

  const handleHitRangeTarget = (idx: number) => {
    if (!rangeActive || !rangeTargets[idx]) return;
    soundEngine.playGunshot('pistol');
    setRangeHits((h) => h + 1);
    setRangeTargets((prev) => prev.map((v, i) => (i === idx ? false : v)));
  };

  const runners =
    trackMode === 'horse'
      ? [
          { name: 'Neon Thunderbolt', odds: 2.4, lane: '1 · Bay Filly' },
          { name: 'Star Island Prince', odds: 3.6, lane: '2 · White Stallion' },
          { name: 'Calle Ocho Comet', odds: 5.2, lane: '3 · Chestnut' },
          { name: 'Havana Clipper', odds: 7.5, lane: '4 · Longshot' },
        ]
      : [
          { name: 'Viper Streak', odds: 2.2, lane: '1 · Red Collar' },
          { name: 'Ocean Flash', odds: 3.4, lane: '2 · Cyan Collar' },
          { name: 'Miami Bullet', odds: 4.8, lane: '3 · Gold Collar' },
          { name: 'Tropicana Dash', odds: 6.5, lane: '4 · Black Collar' },
        ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-3xl" accentBorderClass="border-cyan-500/40">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/25 bg-gradient-to-r from-slate-950 via-cyan-950/40 to-slate-950 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <CharacterPortrait characterId="tony" size={44} />
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide truncate">
              Vice Sports, Lanes, Range & Leisure
            </h2>
            <p className="text-[11px] text-cyan-300 tabular-nums truncate">
              Clean <strong className="text-emerald-400 font-mono">${gameState.player.cleanCash.toLocaleString()}</strong> · Respect{' '}
              <strong className="text-amber-300">{gameState.player.respect}</strong>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center"
        >
          ✕
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 border-b border-slate-800 bg-slate-900/60 shrink-0 overflow-x-auto">
        {[
          { id: 'fishing', label: 'Scuba & Fish', icon: Fish, active: 'bg-cyan-500 text-slate-950' },
          { id: 'bowling', label: 'Bowling', icon: Trophy, active: 'bg-amber-400 text-slate-950' },
          { id: 'darts', label: 'Darts', icon: Target, active: 'bg-pink-500 text-white' },
          { id: 'gun_range', label: 'Gun Range', icon: Crosshair, active: 'bg-red-500 text-white' },
          { id: 'sports_track', label: 'Track & NFL', icon: Flag, active: 'bg-emerald-500 text-slate-950' },
          { id: 'roller', label: 'Roller Disco', icon: Music, active: 'bg-purple-500 text-white' },
          { id: 'jobs', label: 'Jobs', icon: Briefcase, active: 'bg-slate-200 text-slate-950' },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as LeisureTab)}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === t.id ? t.active : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-950">
        {feedbackBanner && (
          <div className="px-4 py-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-xs sm:text-sm text-cyan-200 flex items-center justify-between gap-2">
            <span>{feedbackBanner}</span>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="text-cyan-400 font-bold px-2 py-0.5"
            >
              OK
            </button>
          </div>
        )}

        {/* TAB 1: BISCAYNE REEF SCUBA STATS & FISHING */}
        {activeTab === 'fishing' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30">
                <div className="text-[10px] text-slate-400 uppercase">Reef Spearfishing</div>
                <div className="text-lg font-extrabold text-cyan-300 font-mono tabular-nums">
                  {gameState.scuba.spearFishCaught}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30">
                <div className="text-[10px] text-slate-400 uppercase">Shipwrecks Looted</div>
                <div className="text-lg font-extrabold text-amber-300 font-mono tabular-nums">
                  {gameState.scuba.sunkenShipsExplored}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30">
                <div className="text-[10px] text-slate-400 uppercase">Salvage Crates</div>
                <div className="text-lg font-extrabold text-emerald-400 font-mono tabular-nums">
                  {gameState.scuba.salvageCollected}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900 border border-cyan-500/30 overflow-hidden">
              <div className="relative h-28 w-full overflow-hidden border-b border-cyan-500/25">
                <SafeViceImage
                  src={VICE_ARTWORK.biscayneMarina}
                  alt="Biscayne Bay Deep-Sea Fishing Pier"
                  className="w-full h-full object-cover brightness-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
              </div>
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Anchor className="w-5 h-5 text-cyan-400" />
                      Deep-Sea Pier Fishing
                    </h3>
                    <p className="text-xs text-slate-400">
                      Equip key [8] Reef Speargun underwater to spear tarpon & loot sunken shipwrecks in Biscayne Bay, or fish from shore below.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Reel Progress: <strong className="text-cyan-400 font-mono">{progress}%</strong></span>
                    <span>Tension: <strong className="text-emerald-400 font-mono">{Math.round(tension)}%</strong></span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-150"
                      style={{ width: `${Math.min(100, progress)}%` }}
                    />
                  </div>
                  {fishingPhase === 'caught' && currentCatch && (
                    <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-white">{currentCatch.name}</div>
                        <div>{currentCatch.weightLbs} lbs · {currentCatch.rarity.toUpperCase()}</div>
                      </div>
                      <div className="text-sm font-bold text-emerald-400 font-mono">+${currentCatch.value.toLocaleString()}</div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {fishingPhase === 'idle' || fishingPhase === 'caught' ? (
                      <button
                        type="button"
                        onClick={handleCastLine}
                        className="min-h-[46px] px-6 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2"
                      >
                        <Fish className="w-4 h-4" /> Cast Line (Biscayne Bay)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleReelIn}
                        className="min-h-[48px] px-8 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm"
                      >
                        REEL IN NOW!
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PLAYABLE 10-PIN BOWLING */}
        {activeTab === 'bowling' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-amber-500/35 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Biscayne 10-Pin Lanes</h3>
                <p className="text-xs text-slate-400">
                  Best Frame: {gameState.records.bowlingHighScore} · Strikes: {gameState.records.bowlingStrikes}
                </p>
              </div>
              <span className="text-xs font-mono text-amber-300">$50 / Frame</span>
            </div>

            {bowlingBanner && (
              <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200">
                {bowlingBanner}
              </div>
            )}

            {/* 10-Pin Triangle Deck */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center gap-2">
              {[
                [6, 7, 8, 9],
                [3, 4, 5],
                [1, 2],
                [0],
              ].map((row, rIdx) => (
                <div key={rIdx} className="flex items-center gap-3">
                  {row.map((pinIdx) => (
                    <div
                      key={pinIdx}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                        pinsStanding[pinIdx]
                          ? 'bg-white text-slate-950 border-red-500'
                          : 'bg-slate-900 text-slate-600 border-slate-800'
                      }`}
                    >
                      {pinsStanding[pinIdx] ? 'I' : '·'}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Lane Hook Aim</span>
                  <span className="font-mono text-cyan-300">{bowlingAim > 0 ? `+${bowlingAim}` : bowlingAim}</span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  value={bowlingAim}
                  onChange={(e) => setBowlingAim(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Release Power</span>
                  <span className="font-mono text-amber-300">{bowlingPower}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={bowlingPower}
                  onChange={(e) => setBowlingPower(Number(e.target.value))}
                  className="w-full accent-pink-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleRollBowling}
              className="w-full min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm"
            >
              Roll 16lb Syndicate Ball ($50)
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto p-2 bg-slate-950 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400 shrink-0 mr-1">Frames:</span>
              {bowlingScore.length === 0 ? (
                <span className="text-slate-500 italic">Step up to the approach...</span>
              ) : (
                bowlingScore.map((sc, i) => (
                  <span key={i} className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-white">
                    {sc === 10 ? 'X' : sc}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PLAYABLE PUB DARTS */}
        {activeTab === 'darts' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-pink-500/35 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">South Keys Pub Dartboard</h3>
                <p className="text-xs text-slate-400">
                  High Score: {gameState.records.dartsHighScore} · Dart {dartRound + 1}/3 · Set Total {dartTotal}
                </p>
              </div>
              <Target className="w-5 h-5 text-pink-400" />
            </div>

            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="text-xs text-center text-cyan-300 font-mono">
                TAP THROW WHEN THE MARKER CROSSES THE CENTER BULLSEYE (50)
              </div>
              <div className="relative h-8 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
                <div className="absolute inset-y-0 left-[44%] right-[44%] bg-rose-600/75" />
                <div className="absolute inset-y-0 left-[32%] right-[32%] border-x border-amber-400/50" />
                <div
                  className="absolute top-0 bottom-0 w-2 bg-cyan-300 shadow-[0_0_12px_#00f0ff]"
                  style={{ left: `calc(${dartMarker}% - 4px)` }}
                />
              </div>
              {dartLog.length > 0 && (
                <div className="text-xs text-amber-300 text-center font-mono">{dartLog.join(' · ')}</div>
              )}
            </div>

            <button
              type="button"
              onClick={handleThrowDart}
              className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-extrabold text-sm"
            >
              Throw Brass Dart ({dartRound + 1} / 3)
            </button>
          </div>
        )}

        {/* TAB 4: AMMU-VICE INDOOR FIRING RANGE */}
        {activeTab === 'gun_range' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-red-500/40 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Ammu-Vice 25-Meter Indoor Range</h3>
                <p className="text-xs text-slate-400">
                  High Score: {gameState.records.gunRangeHighScore} · Accuracy {gameState.player.totalShotsFired > 0 ? Math.round((gameState.player.totalShotsHit / gameState.player.totalShotsFired) * 100) : 100}%
                </p>
              </div>
              <span className="text-sm font-mono font-bold text-amber-300 tabular-nums">
                {rangeActive ? `${rangeTime}s · ${rangeHits} HITS` : 'READY'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 p-4 rounded-xl bg-slate-950 border border-slate-800">
              {rangeTargets.map((active, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleHitRangeTarget(idx)}
                  className={`min-h-[84px] rounded-xl border-2 font-extrabold text-xs flex flex-col items-center justify-center transition-all ${
                    active && rangeActive
                      ? 'bg-rose-600 border-amber-300 text-white shadow-lg active:scale-95'
                      : 'bg-slate-900 border-slate-800 text-slate-600'
                  }`}
                >
                  <Crosshair className="w-5 h-5 mb-1" />
                  <span>{active && rangeActive ? 'SHOOT!' : `BAY ${idx + 1}`}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={rangeActive}
              onClick={() => {
                setRangeHits(0);
                setRangeTime(15);
                setRangeActive(true);
              }}
              className="w-full min-h-[48px] rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-45 text-white font-extrabold text-sm"
            >
              {rangeActive ? 'Drill In Progress...' : 'Start 15s Target Qualification'}
            </button>
          </div>
        )}

        {/* TAB 5: BISCAYNE DOWNS RACE TRACK & ORANGE BOWL VICE NFL STADIUM */}
        {activeTab === 'sports_track' && (
          <div className="space-y-4">
            {/* Race Track Pari-Mutuel Tote Board */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">Biscayne Downs Race Track</h3>
                  <p className="text-xs text-slate-400">
                    Race #{gameState.sports.raceNumber} · Last Winner: <strong className="text-amber-300">{gameState.sports.lastWinner}</strong>
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTrackMode('horse')}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
                      trackMode === 'horse' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Thoroughbreds
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackMode('dog')}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
                      trackMode === 'dog' ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Greyhounds
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {runners.map((r, i) => (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() => setSelectedRunnerIdx(i)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between ${
                      selectedRunnerIdx === i
                        ? 'bg-amber-950/50 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{r.name}</div>
                      <div className="text-[10px] text-slate-400">{r.lane}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">{r.odds}x</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex gap-1.5">
                  {[250, 500, 2000].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setTrackWager(w)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-bold tabular-nums ${
                        trackWager === w ? 'bg-yellow-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      ${w}
                    </button>
                  ))}
                  {(['win', 'place'] as const).map((bt) => (
                    <button
                      key={bt}
                      type="button"
                      onClick={() => setTrackBetType(bt)}
                      className={`min-h-[38px] px-2.5 rounded-lg text-xs font-bold uppercase ${
                        trackBetType === bt ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {bt}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const runner = runners[selectedRunnerIdx] || runners[0];
                    const res = gameState.resolveRaceBet(trackMode, runner.name, runner.odds, trackBetType, trackWager);
                    setFeedbackBanner(res.message);
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
                >
                  Place Track Ticket
                </button>
              </div>
            </div>

            {/* Orange Bowl Vice NFL Stadium */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Orange Bowl Vice NFL Stadium</h3>
                  <p className="text-xs text-slate-400">
                    Q{gameState.sports.footballQuarter} · {gameState.sports.footballClock}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono font-extrabold tabular-nums">
                  <span className="text-cyan-300">SHARKS {gameState.sports.footballHomeScore}</span>
                  <span className="text-slate-500 mx-2">-</span>
                  <span className="text-amber-300">TROPICS {gameState.sports.footballAwayScore}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-300">
                {gameState.sports.footballStatus}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  {[250, 500, 2000].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setNflWager(w)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-bold tabular-nums ${
                        nflWager === w ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      ${w}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = gameState.simulateFootballPlay('sharks', nflWager);
                      setFeedbackBanner(res.summary);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs"
                  >
                    Bet Sharks Drive
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = gameState.simulateFootballPlay('tropics', nflWager);
                      setFeedbackBanner(res.summary);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs"
                  >
                    Bet Tropics Drive
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = gameState.simulateFootballPlay();
                      setFeedbackBanner(res.summary);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-slate-800 text-white font-bold text-xs border border-slate-700"
                  >
                    Watch Next Drive
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: NEON PALMS ROLLER DISCO */}
        {activeTab === 'roller' && (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-purple-500/40 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Neon Palms 1986 Roller Disco</h3>
                <p className="text-xs text-slate-400">
                  Tricks Landed: {gameState.records.rollerTricks} · Strobe Floor Sessions
                </p>
              </div>
              <Zap className="w-5 h-5 text-purple-400" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { label: 'Quad-Spin Lap', score: 120, pay: 180 },
                { label: 'Disco Mirror Grind', score: 210, pay: 320 },
                { label: '80s Neon Backflip', score: 340, pay: 520 },
              ].map((trick) => (
                <button
                  key={trick.label}
                  type="button"
                  onClick={() => {
                    gameState.recordMiniGameResult('roller', trick.score, trick.pay);
                    setFeedbackBanner(`Stuck ${trick.label}! +$${trick.pay} prize & Respect boost.`);
                  }}
                  className="min-h-[54px] p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  {trick.label} (+${trick.pay})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: HONEST EMPLOYMENT */}
        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                id: 'job_bank' as const,
                title: 'Sun Bank Commercial Auditor',
                location: 'Downtown Financial District',
                wage: 1400,
                desc: 'Audit international trade credit slips (+14 Respect, +1% City Approval)',
                btn: 'bg-emerald-600 text-white',
              },
              {
                id: 'job_dock' as const,
                title: 'Biscayne Cargo Dockmaster',
                location: 'Port Miami Terminal 3',
                wage: 1100,
                desc: 'Supervise freight container arrivals (+14 Respect, +12 HP)',
                btn: 'bg-cyan-600 text-white',
              },
            ].map((j) => (
              <div key={j.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900 space-y-2.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">{j.title}</h4>
                    <span className="text-xs font-mono font-bold text-emerald-400">+${j.wage.toLocaleString()}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{j.location}</div>
                  <p className="text-xs text-slate-300 mt-1">{j.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.playLeisure(j.id);
                    setFeedbackBanner(res.message);
                  }}
                  className={`min-h-[44px] px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${j.btn}`}
                >
                  <Briefcase className="w-4 h-4" /> Clock In Honest Shift
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};
