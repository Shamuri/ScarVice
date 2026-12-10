/**
 * Comprehensive 1986 Empire Hub Main Menu for Vice Syndicate: The World Is Yours
 * Features Overview & Launch (Continue / New Empire / Miami vs Havana Spawn),
 * Havana Diorama & Fleet Showcase with bespoke painted 1986 artwork,
 * Live 80s Radio & Audio Mixer, and Display / Control Settings.
 */

import React, { useEffect, useState } from 'react';
import { RADIO_STATIONS, soundEngine } from '../audio/soundEngine';
import { gameState } from '../game/gameState';
import { ControlPreset, GraphicsQuality, WeatherType } from '../game/types';
import {
  Anchor,
  Compass,
  MapPin,
  Play,
  Radio,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';

interface TitleScreenProps {
  onStartGame: (startZone: 'mainland' | 'cuba', freshStart: boolean) => void;
}

type HubTab = 'hub' | 'havana' | 'radio' | 'settings';

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartGame }) => {
  const [activeTab, setActiveTab] = useState<HubTab>('hub');
  const [startZone, setStartZone] = useState<'mainland' | 'cuba'>(
    gameState.worldZone === 'cuba' ? 'cuba' : 'mainland'
  );
  const [confirmFresh, setConfirmFresh] = useState<boolean>(false);
  const [station, setStation] = useState<number>(soundEngine.getRadioStation());
  const [musicVol, setMusicVol] = useState<number>(soundEngine.getMusicVolume());
  const [sfxVol, setSfxVol] = useState<number>(soundEngine.getSfxVolume());
  const [muted, setMuted] = useState<boolean>(soundEngine.isMuted());
  const [, setTrackRev] = useState<number>(0);
  const [, setTick] = useState<number>(0);

  const hasSaved = gameState.hasSavedProgress();

  useEffect(() => {
    const unsub = gameState.subscribe(() => setTick((t) => t + 1));
    return () => unsub();
  }, []);

  const launchGame = (zone: 'mainland' | 'cuba', freshStart: boolean) => {
    soundEngine.unlockAudio();
    if (soundEngine.getRadioStation() === 0) {
      soundEngine.setRadioStation(1);
    }
    onStartGame(zone, freshStart);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'BUTTON') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        launchGame(startZone, !hasSaved);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startZone, hasSaved]);

  const controlledTurfs = gameState.turfTerritories.filter((t) => t.faction === 'player').length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between pt-safe px-safe pb-safe p-4 sm:p-6 md:p-8 bg-slate-950 overflow-y-auto select-none">
      {/* Background Cinematic 1986 Skyline / Havana Backdrop */}
      <div className="fixed inset-0 pointer-events-none">
        <SafeViceImage
          src={activeTab === 'havana' || startZone === 'cuba' ? VICE_ARTWORK.havanaCastillo : VICE_ARTWORK.titleSkyline}
          alt="1986 Miami & Havana Skyline"
          className="w-full h-full object-cover brightness-[0.55] contrast-[1.14]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/85" />
        <div className="absolute inset-0 crt-overlay opacity-45" />
      </div>

      {/* Top Bar + Empire Hub Tab Navigation */}
      <header className="relative z-10 w-full max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded bg-black/75 border border-pink-500/45 text-pink-400 font-mono text-[11px] uppercase tracking-widest">
              MIAMI ↔ HAVANA · 1986
            </span>
            <span className="text-xs text-slate-300 font-mono hidden sm:inline">
              ${gameState.player.cleanCash.toLocaleString()} Clean · {controlledTurfs}/{gameState.turfTerritories.length} Turfs
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAudio();
              const next = !muted;
              soundEngine.setMuted(next);
              setMuted(next);
            }}
            className="min-h-[44px] px-3 rounded-xl bg-black/75 border border-slate-700/80 text-xs text-slate-200 flex items-center gap-1.5 hover:border-cyan-400/60"
            aria-label="Toggle audio mute"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            <span className="hidden sm:inline font-mono">{muted ? 'Muted' : RADIO_STATIONS[station]?.shortLabel}</span>
          </button>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Main Menu Tabs">
          {[
            { id: 'hub' as HubTab, label: 'Empire Hub', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'havana' as HubTab, label: 'Havana & Fleet', icon: <Compass className="w-4 h-4" /> },
            { id: 'radio' as HubTab, label: '80s Radio Mixer', icon: <Radio className="w-4 h-4" /> },
            { id: 'settings' as HubTab, label: 'Controls & Display', icon: <SlidersHorizontal className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                soundEngine.playCasinoCard();
                setActiveTab(tab.id);
              }}
              className={`min-h-[44px] px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 whitespace-nowrap border transition-colors ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white border-pink-300 shadow-[0_0_20px_rgba(255,42,133,0.4)]'
                  : 'bg-slate-900/85 text-slate-300 border-slate-700/80 hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Body */}
      <main className="relative z-10 w-full max-w-6xl mx-auto my-auto py-4">
        {activeTab === 'hub' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Left: Syndicate Branding, Spawn Selector & Launch Actions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3.5">
                <CharacterPortrait characterId="tony" size={62} />
                <div>
                  <div className="text-xs font-bold tracking-[0.22em] uppercase text-cyan-400 font-mono">
                    SOUTH FLORIDA & CUBA UNDERWORLD CHRONICLES
                  </div>
                  <h1 className="text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight font-display text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-400 to-amber-300 uppercase leading-none mt-1">
                    VICE SYNDICATE
                  </h1>
                </div>
              </div>

              <div className="text-base sm:text-xl font-bold font-retro text-yellow-300 tracking-[0.2em]">
                "THE WORLD IS YOURS" · FLORIDA STRAITS EDITION
              </div>

              <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl leading-relaxed">
                Rule Biscayne Bay to colonial Old Havana. Pilot contoured jets, twin-turbine helicopters, and deep-trench narco submarines, hijack police and military units on sight, launder empires, and expand every syndicate front across the Straits.
              </p>

              {/* Deployment Zone Selector */}
              <div className="p-3.5 rounded-2xl bg-slate-900/85 border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Starting Territory Deployment
                  </span>
                  <span className="text-slate-400">{startZone === 'cuba' ? 'Old Havana Harbor' : 'Little Havana Safehouse'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCasinoCard();
                      setStartZone('mainland');
                    }}
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-left transition-colors ${
                      startZone === 'mainland'
                        ? 'bg-pink-950/75 border-pink-400 text-white'
                        : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase">Miami Mainland</div>
                    <div className="text-[11px] text-slate-400">Little Havana, Star Island, Fort Biscayne</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCasinoCard();
                      setStartZone('cuba');
                    }}
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-left transition-colors ${
                      startZone === 'cuba'
                        ? 'bg-amber-950/75 border-amber-400 text-white'
                        : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase">Greater Havana, Cuba</div>
                    <div className="text-[11px] text-slate-400">Castillo del Morro, El Capitolio, Sub Slip</div>
                  </button>
                </div>
              </div>

              {/* Primary Launch Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => launchGame(startZone, !hasSaved)}
                  className="min-h-[54px] px-7 py-3.5 rounded-xl bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 hover:from-pink-500 hover:to-amber-400 text-white font-extrabold font-display tracking-wider text-base shadow-[0_0_28px_rgba(255,42,133,0.55)] flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98]"
                >
                  <Play className="w-5 h-5 fill-white" />
                  {hasSaved ? 'CONTINUE EMPIRE' : 'ENTER THE EMPIRE'}
                </button>

                {hasSaved && !confirmFresh && (
                  <button
                    type="button"
                    onClick={() => setConfirmFresh(true)}
                    className="min-h-[54px] px-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-400" />
                    NEW EMPIRE
                  </button>
                )}

                {hasSaved && confirmFresh && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmFresh(false);
                        launchGame(startZone, true);
                      }}
                      className="min-h-[54px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs"
                    >
                      CONFIRM RESET
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmFresh(false)}
                      className="min-h-[54px] px-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Empire Hub Bespoke Artwork Showcase & Stats */}
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border-2 border-pink-500/45 bg-slate-900 shadow-[0_0_32px_rgba(255,42,133,0.28)]">
                <div className="aspect-[16/10] relative">
                  <SafeViceImage
                    src={VICE_ARTWORK.empireHub}
                    alt="Vice Syndicate 1986 Empire Overview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                        SYNDICATE DOSSIER
                      </div>
                      <div className="text-sm font-display font-bold text-white uppercase">
                        Tony Montana · {gameState.weather.toUpperCase()}
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded bg-black/75 border border-amber-400/40 text-[10px] font-mono text-amber-300">
                      Respect {gameState.player.respect}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 divide-x divide-slate-800 bg-slate-950/90 text-center py-2.5 px-2">
                  <div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Clean</div>
                    <div className="text-xs sm:text-sm font-extrabold text-emerald-400 tabular-nums">
                      ${gameState.player.cleanCash.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Dirty</div>
                    <div className="text-xs sm:text-sm font-extrabold text-rose-400 tabular-nums">
                      ${gameState.player.dirtyCash.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Empire Turfs</div>
                    <div className="text-xs sm:text-sm font-extrabold text-cyan-300 tabular-nums">
                      {controlledTurfs}/{gameState.turfTerritories.length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveTab('havana')}
                  className="min-h-[44px] p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left"
                >
                  <div className="font-bold text-amber-300 uppercase">Havana & Deep Fleet</div>
                  <div className="text-slate-400 truncate">Helis, Subs & Castillo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('radio')}
                  className="min-h-[44px] p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left"
                >
                  <div className="font-bold text-pink-300 uppercase">80s Synth Radio</div>
                  <div className="text-slate-400 truncate">{RADIO_STATIONS[station]?.name}</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'havana' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
                  RECONNAISSANCE & EXPANDED ARSENAL
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold font-display text-white uppercase">
                  Greater Havana Diorama & Amphibious Fleet
                </h2>
              </div>
              <button
                type="button"
                onClick={() => launchGame('cuba', false)}
                className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-slate-950 font-extrabold text-xs uppercase flex items-center justify-center gap-2 shrink-0"
              >
                <Anchor className="w-4 h-4" />
                Deploy Straight to Havana
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  title: 'Castillo del Morro Fortress',
                  sub: 'North Harbor Headland · Beacon & Cannon Bastion',
                  desc: 'Stone ramparts, sentinel lighthouse lantern, and colonial battlements guarding Havana Harbor.',
                  img: VICE_ARTWORK.havanaCastillo,
                },
                {
                  title: 'El Capitolio & Prado Plaza',
                  sub: 'Central Havana · Domed Seat & Classic Sedans',
                  desc: 'Marble steps, gilded cupola, terracotta colonial townhouses, wrought-iron balconies, and evening streetlamps.',
                  img: VICE_ARTWORK.havanaCapitolio,
                },
                {
                  title: 'Twin-Turbine Attack & Syndicate Helis',
                  sub: 'Star Island · Fort Biscayne · El Nacional Helipad',
                  desc: 'Vertical rotor lift, forward cyclic dive pitch, tail rotor yaw, and 1st-person cockpit visibility.',
                  img: VICE_ARTWORK.gunshipHelicopter,
                },
                {
                  title: 'Deep-Trench Stealth & Narco Submarines',
                  sub: 'Port Pier 4 · Biscayne Reef · Malecón Sub Slip',
                  desc: 'Submerge to -17.6m in the Florida Straits Abyssal Trench with active hydrophone sonar pings and floodlights.',
                  img: VICE_ARTWORK.stealthSubmarine,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900/90 flex flex-col"
                >
                  <div className="aspect-[16/9] relative">
                    <SafeViceImage src={card.img} alt={card.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <div className="text-[10px] font-mono text-cyan-300 uppercase">{card.sub}</div>
                      <div className="text-sm font-display font-bold text-white uppercase">{card.title}</div>
                    </div>
                  </div>
                  <p className="p-3 text-xs text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'radio' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-pink-400">
                  PRECISION WEB AUDIO LOOKAHEAD ENGINE
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold font-display text-white uppercase">
                  1986 FM Radio Tuner & Volume Mixer
                </h2>
              </div>
              <button
                type="button"
                onClick={() => launchGame(startZone, !hasSaved)}
                className="min-h-[44px] px-5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs uppercase"
              >
                Launch With Current Mix
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {RADIO_STATIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAudio();
                    soundEngine.setRadioStation(st.id);
                    setStation(st.id);
                    setTrackRev((r) => r + 1);
                  }}
                  className={`min-h-[68px] p-3.5 rounded-2xl border text-left transition-all ${
                    station === st.id
                      ? 'bg-gradient-to-br from-pink-950/90 to-slate-900 border-pink-400 shadow-[0_0_20px_rgba(255,42,133,0.3)]'
                      : 'bg-slate-900/85 border-slate-800 hover:bg-slate-800/90'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white uppercase">{st.name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        station === st.id ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {station === st.id ? 'LIVE' : st.shortLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{st.genre}</div>
                </button>
              ))}
            </div>

            {(() => {
              const tracks = soundEngine.getStationTracks(station);
              const currentTrack = soundEngine.getCurrentTrackInfo();
              if (!tracks.length) return null;
              return (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-pink-500/35 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-pink-300">
                        STATION PLAYLIST · {RADIO_STATIONS[station]?.name}
                      </div>
                      <div className="text-sm font-extrabold text-white">
                        {currentTrack ? `${currentTrack.title} — ${currentTrack.artist} (${currentTrack.year})` : 'Live Feed'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlockAudio();
                          soundEngine.prevTrack();
                          setTrackRev((r) => r + 1);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1"
                      >
                        <SkipBack className="w-3.5 h-3.5" /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlockAudio();
                          soundEngine.nextTrack();
                          setTrackRev((r) => r + 1);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center gap-1"
                      >
                        Next <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {tracks.map((tr, idx) => {
                      const active = currentTrack?.id === tr.id;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            soundEngine.unlockAudio();
                            soundEngine.selectTrack(idx);
                            setTrackRev((r) => r + 1);
                          }}
                          className={`min-h-[52px] p-2.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-pink-950/75 border-pink-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{tr.title}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {tr.artist} · {tr.bpm} BPM
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-pink-300">
                  <span>Radio Music Volume</span>
                  <span className="font-mono">{Math.round(musicVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVol}
                  onChange={(e) => {
                    soundEngine.unlockAudio();
                    const v = parseFloat(e.target.value);
                    setMusicVol(v);
                    soundEngine.setMusicVolume(v);
                  }}
                  className="w-full accent-pink-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-cyan-300">
                  <span>Weapons, Sirens & Engines SFX</span>
                  <span className="font-mono">{Math.round(sfxVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sfxVol}
                  onChange={(e) => {
                    soundEngine.unlockAudio();
                    const v = parseFloat(e.target.value);
                    setSfxVol(v);
                    soundEngine.setSfxVolume(v);
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                  PRE-DEPLOYMENT CONFIGURATION
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold font-display text-white uppercase">
                  Graphics, Camera & Mobile Controls
                </h2>
              </div>
              <button
                type="button"
                onClick={() => launchGame(startZone, !hasSaved)}
                className="min-h-[44px] px-5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase"
              >
                Save & Deploy
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-cyan-300 uppercase">3D Performance Profile</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['auto', 'high', 'performance'] as GraphicsQuality[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => gameState.setQualityMode(mode)}
                      className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                        gameState.qualityMode === mode
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-bold text-pink-300 uppercase pt-2">Starting Time & Weather</div>
                <div className="grid grid-cols-4 gap-2">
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

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-pink-300 uppercase">Handling & Touch Controls</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'arcade', label: 'Arcade' },
                      { id: 'drift_pro', label: 'Drift Pro' },
                      { id: 'touch_split', label: 'Touch Split' },
                    ] as { id: ControlPreset; label: string }[]
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => gameState.setControlPreset(preset.id)}
                      className={`min-h-[44px] rounded-xl text-xs font-bold border ${
                        gameState.controlPreset === preset.id
                          ? 'bg-pink-500 text-white border-pink-300'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-bold text-cyan-300 uppercase pt-1">On-Screen Virtual Pad</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['auto', 'always', 'off'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => gameState.setTouchControlsMode(mode)}
                      className={`min-h-[44px] rounded-xl text-xs font-bold capitalize border ${
                        gameState.touchControlsMode === mode
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Camera Sensitivity</span>
                    <span className="font-mono text-cyan-300">{gameState.cameraSensitivity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    value={gameState.cameraSensitivity}
                    onChange={(e) => gameState.setCameraSensitivity(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => gameState.setInvertY(!gameState.invertY)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-between"
                  >
                    <span>Invert Pitch Axis</span>
                    <span className={gameState.invertY ? 'text-cyan-400' : 'text-slate-500'}>
                      {gameState.invertY ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Control Hint */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-[11px] sm:text-xs text-slate-300 font-mono shrink-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span>WASD / Stick Move</span>
          <span>·</span>
          <span>E Hijack Cop/Mil/Heli/Sub</span>
          <span>·</span>
          <span>F Climb/Descend</span>
          <span>·</span>
          <span>V Camera / 1st POV</span>
        </div>

        <div className="text-slate-400">1986 VICE EDITION</div>
      </footer>
    </div>
  );
};
