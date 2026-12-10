/**
 * Adaptive In-Game HUD
 * - Portrait Mobile: Compact top perimeter bar + live radar + bottom-pinned 44px+ action bar
 * - Landscape Mobile: Compact top perimeter bar + top-center menu strip so bottom thumb zones stay clear
 * - Desktop: Perimeter status clusters, live radar minimap, camera toggle, nitro meter, and collapsible bottom dock
 * - Zero backdrop-filter over active WebGL canvas for crisp mobile & software-WebGL frame pacing
 */

import React, { useEffect, useRef, useState } from 'react';
import { gameState } from '../game/gameState';
import { RADIO_STATIONS, soundEngine } from '../audio/soundEngine';
import { useViewport } from '../hooks/useViewport';
import { CharacterPortrait, WeaponIllustration } from './ViceArtwork';
import { RadarMinimap, RadarSnapshot } from './RadarMinimap';
import {
  Phone,
  Map as MapIcon,
  DollarSign,
  Radio,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Award,
  Zap,
  SlidersHorizontal,
  Sun,
  Moon,
  CloudRain,
  Sunset,
  Camera,
  Fish,
  Waves,
  ShieldAlert,
  Tv,
  Heart,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { CameraMode, ControlPreset, GraphicsQuality, Weapon, WeatherType } from '../game/types';
import { AimSnapshot, ContextActionInfo } from '../game/threeEngine';

const CrosshairReticle: React.FC<{ getAimSnapshot: () => AimSnapshot | null }> = ({ getAimSnapshot }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const snap = getAimSnapshot();
      const root = rootRef.current;
      const ring = ringRef.current;
      const label = labelRef.current;
      if (root && ring && label) {
        if (!snap || !snap.active) {
          root.style.opacity = '0';
        } else {
          root.style.opacity = '1';
          root.style.left = `${snap.xPct}%`;
          root.style.top = `${snap.yPct}%`;
          const sizePx = snap.spreadPx * 2;
          ring.style.width = `${sizePx}px`;
          ring.style.height = `${sizePx}px`;
          ring.style.borderColor = snap.targetLocked ? '#f43f5e' : '#00f0ff';
          label.textContent = snap.targetLocked && snap.targetLabel ? snap.targetLabel : '';
          label.style.opacity = snap.targetLocked ? '1' : '0';
        }
      }
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [getAimSnapshot]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-75"
      style={{ left: '50%', top: '46%', opacity: 0 }}
    >
      <div
        ref={ringRef}
        className="relative rounded-full border-2 flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.35)]"
        style={{ width: 28, height: 28, borderColor: '#00f0ff' }}
      >
        <div className="w-1 h-1 rounded-full bg-white" />
      </div>
      <div
        ref={labelRef}
        className="mt-1 text-center text-[9px] font-extrabold font-mono tracking-widest text-rose-400 uppercase"
        style={{ opacity: 0 }}
      />
    </div>
  );
};

interface GameHUDProps {
  onOpenPhone: () => void;
  onOpenMap: () => void;
  onOpenCasino: () => void;
  onOpenEmpire: () => void;
  onOpenStocks: () => void;
  onOpenLeisure: () => void;
  onOpenWeaponWheel: () => void;
  onCycleCamera: () => void;
  onSelectCamera: (mode: CameraMode) => void;
  onFastTravel: (x: number, z: number) => void;
  getRadarSnapshot: () => RadarSnapshot | null;
  getAimSnapshot: () => AimSnapshot | null;
  contextAction: ContextActionInfo | null;
  onTriggerContextAction: () => void;
  onCycleWeapon: (dir: 1 | -1) => void;
  onToggleDive?: () => void;
  onReturnToMainMenu?: () => void;
  onOpenTv?: () => void;
  onCompanionUpdated?: () => void;
  showTouchControls: boolean;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  onOpenPhone,
  onOpenMap,
  onOpenCasino,
  onOpenEmpire,
  onOpenStocks,
  onOpenLeisure,
  onOpenWeaponWheel,
  onCycleCamera,
  onSelectCamera,
  onFastTravel,
  getRadarSnapshot,
  getAimSnapshot,
  contextAction,
  onTriggerContextAction,
  onCycleWeapon,
  onToggleDive,
  onReturnToMainMenu,
  onOpenTv,
  onCompanionUpdated,
  showTouchControls,
}) => {
  const { isPortrait, isMobile, isCompactLandscape } = useViewport();
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(soundEngine.isMuted());
  const [musicVol, setMusicVol] = useState<number>(soundEngine.getMusicVolume());
  const [sfxVol, setSfxVol] = useState<number>(soundEngine.getSfxVolume());
  const [currentStation, setCurrentStation] = useState<number>(soundEngine.getRadioStation());
  const [, setTrackRev] = useState<number>(0);

  const weaponSwipeStart = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h') {
        setHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-clear transient status banner after 4.5s
  useEffect(() => {
    if (!gameState.statusBanner) return;
    const t = window.setTimeout(() => {
      gameState.statusBanner = null;
      gameState.notify();
    }, 4500);
    return () => clearTimeout(t);
  }, [gameState.statusBanner]);

  const interiorNames: Record<string, string> = {
    havana_bodega: 'Little Havana Safehouse',
    babylon_club: 'The Babylon VIP Lounge',
    flamingo_hotel: 'Flamingo Hotel Lobby',
    star_mansion: 'Star Island Mansion',
    sun_bank: 'SunBank Miami Vault',
    colony_strip: 'Colony Strip Club',
    port_warehouse: 'Port Miami Pier 4 Warehouse',
    gun_shop: 'Ammu-Vice Armory',
    car_dealer: 'Sunshine Motors Showroom',
    diner_west: 'Vice Burger & Shakes',
    diner_east: 'Tropicana Taco Express',
    city_hall: 'Miami City Hall',
    havana_cantina: 'Malecón Colonial Cantina',
    havana_casino: 'El Nacional Casino',
    havana_cabaret: 'Tropicana Habana Cabaret',
    havana_bank: 'Banco de La Habana',
    havana_armory: 'Havana Armory Depot',
    record_studio: 'Neon Palms 80s Record Studio',
    import_brokerage: 'Biscayne Import/Export Brokerage',
    dive_marina: 'Biscayne Reef Dive Marina',
    couture_boutique: 'Vice Couture Designer Boutique',
    military_bunker: 'Fort Biscayne Command Bunker',
    bowling_alley: 'Biscayne 10-Pin Lanes',
    roller_rink: 'Neon Palms Roller Disco',
    police_station: 'Metro-Dade Police Precinct',
    race_track: 'Biscayne Downs Race Track',
    football_stadium: 'Orange Bowl Vice Stadium',
    dive_bar: 'South Keys Dive Bar & Darts',
    mia_hangar: "MIA '86 Personal Hangar",
    havana_palace: 'El Palacio Presidencial',
    havana_cigar_factory: 'Fábrica Cohiba',
    havana_salsa_club: 'La Floridita Salsa Club',
    havana_cathedral: 'Catedral de San Cristóbal',
  };

  const cameraLabel: Record<CameraMode, string> = {
    overhead: 'Overhead',
    chase: 'Chase',
    first_person: '1st POV',
    free: 'Free 360',
  };

  const activeWeapon: Weapon =
    gameState.player.weapons[gameState.player.activeWeapon] || gameState.player.weapons.pistol;

  const cycleRadio = () => {
    const next = (currentStation + 1) % RADIO_STATIONS.length;
    soundEngine.setRadioStation(next);
    setCurrentStation(next);
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    soundEngine.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const getStationLabel = (st: number): string => {
    return RADIO_STATIONS[st]?.name || 'Off';
  };

  const cycleWeather = () => {
    const order: WeatherType[] = ['sunset', 'night', 'clear', 'storm'];
    const idx = order.indexOf(gameState.weather);
    gameState.setWeather(order[(idx + 1) % order.length]);
  };

  const getWeatherIcon = () => {
    switch (gameState.weather) {
      case 'clear':
        return <Sun className="w-4 h-4 text-amber-300" />;
      case 'night':
        return <Moon className="w-4 h-4 text-indigo-300" />;
      case 'storm':
        return <CloudRain className="w-4 h-4 text-sky-300" />;
      default:
        return <Sunset className="w-4 h-4 text-pink-400" />;
    }
  };

  const renderMenuButtons = (compact = false) => (
    <>
      <button
        type="button"
        onClick={onOpenPhone}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Brick Phone [P]"
      >
        <Phone className="w-4 h-4 text-pink-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Phone</span>
      </button>

      <button
        type="button"
        onClick={onOpenMap}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Turf Map [M]"
      >
        <MapIcon className="w-4 h-4 text-cyan-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Map</span>
      </button>

      <button
        type="button"
        onClick={onOpenCasino}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Babylon Casino & Poker [C]"
      >
        <Award className="w-4 h-4 text-yellow-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Casino</span>
      </button>

      <button
        type="button"
        onClick={onOpenEmpire}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Empire Fronts"
      >
        <DollarSign className="w-4 h-4 text-emerald-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Empire</span>
      </button>

      <button
        type="button"
        onClick={onOpenStocks}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Stocks & Contraband"
      >
        <Zap className="w-4 h-4 text-amber-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Market</span>
      </button>

      <button
        type="button"
        onClick={onOpenLeisure}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title="Fishing & Leisure Activities"
      >
        <Fish className="w-4 h-4 text-cyan-400" />
        <span className={compact ? 'hidden sm:inline' : ''}>Leisure</span>
      </button>

      {onOpenTv && (
        <button
          type="button"
          onClick={onOpenTv}
          className={`${
            compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
          } rounded-xl bg-slate-900 hover:bg-slate-800 border border-pink-500/35 text-pink-200 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
          title="1986 CRT TV & Full-Length VHS Theater"
        >
          <Tv className="w-4 h-4 text-pink-400" />
          <span className={compact ? 'hidden sm:inline' : ''}>VHS</span>
        </button>
      )}

      <button
        type="button"
        onClick={onCycleCamera}
        className={`${
          compact ? 'min-h-[44px] px-2.5' : 'min-h-[44px] px-3'
        } rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0`}
        title={`Camera Mode: ${cameraLabel[gameState.cameraMode]} [V]`}
      >
        <Camera className="w-4 h-4 text-cyan-400" />
        <span className={compact ? 'hidden md:inline' : ''}>{cameraLabel[gameState.cameraMode]}</span>
      </button>

      <button
        type="button"
        onClick={cycleRadio}
        className="min-h-[44px] px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold flex items-center gap-1.5 text-pink-300 transition-colors whitespace-nowrap shrink-0"
        title={`Cycle Radio [R] · ${soundEngine.getCurrentTrackInfo()?.title || getStationLabel(currentStation)}`}
      >
        <Radio className="w-4 h-4 text-pink-400" />
        <span className="truncate max-w-[78px] hidden md:inline">{getStationLabel(currentStation)}</span>
      </button>

      <button
        type="button"
        onClick={cycleWeather}
        className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-center transition-colors shrink-0"
        title={`Weather: ${gameState.weather}`}
        aria-label="Cycle weather"
      >
        {getWeatherIcon()}
      </button>

      <button
        type="button"
        onClick={() => setSettingsOpen((p) => !p)}
        className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
          settingsOpen
            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
            : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200'
        }`}
        title="Graphics, Camera & Control Presets"
        aria-label="Display settings"
      >
        <SlidersHorizontal className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={toggleMute}
        className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 flex items-center justify-center transition-colors shrink-0"
        title="Toggle Audio"
        aria-label="Toggle audio mute"
      >
        {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
      </button>
    </>
  );

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-20 flex flex-col justify-between pt-safe px-safe pb-safe overflow-hidden">
      {gameState.scuba.isDiving && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-cyan-900/20 via-teal-950/15 to-cyan-950/35" />
      )}
      <CrosshairReticle getAimSnapshot={getAimSnapshot} />
      {/* TOP PERIMETER BAR */}
      <div className="flex items-start justify-between gap-2 w-full">
        {/* Top-Left Status Cluster + Live Tactical Radar */}
        <div className="flex flex-col items-start gap-2">
          <div className="pointer-events-auto flex flex-col gap-1.5 p-2.5 sm:p-3 rounded-xl bg-slate-950/90 border border-slate-800 shadow-xl max-w-[54vw] sm:max-w-none">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-20 sm:w-28">
                <div className="flex justify-between text-[10px] font-bold text-red-400 mb-0.5">
                  <span>HP</span>
                  <span className="tabular-nums">{Math.round(gameState.player.health)}</span>
                </div>
                <div className="w-full h-1.5 sm:h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all duration-150"
                    style={{ width: `${Math.max(0, gameState.player.health)}%` }}
                  />
                </div>
              </div>

              <div className="w-20 sm:w-28">
                <div className="flex justify-between text-[10px] font-bold text-cyan-400 mb-0.5">
                  <span>ARM</span>
                  <span className="tabular-nums">{Math.round(gameState.player.armor)}</span>
                </div>
                <div className="w-full h-1.5 sm:h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-150"
                    style={{ width: `${Math.max(0, gameState.player.armor)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4 pt-1 border-t border-slate-800/80 text-xs">
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-mono block leading-none">Clean</span>
                <span className="text-xs sm:text-sm font-extrabold text-emerald-400 font-display tabular-nums">
                  ${gameState.player.cleanCash.toLocaleString()}
                </span>
              </div>
              <div className="border-l border-slate-800 pl-2.5 sm:pl-4">
                <span className="text-[9px] text-slate-400 uppercase font-mono block leading-none">Dirty</span>
                <span className="text-xs sm:text-sm font-extrabold text-red-400 font-display tabular-nums">
                  ${gameState.player.dirtyCash.toLocaleString()}
                </span>
              </div>
              {!isPortrait && (
                <div className="border-l border-slate-800 pl-3 hidden sm:block">
                  <span className="text-[9px] text-slate-400 uppercase font-mono block leading-none">Respect</span>
                  <span className="text-sm font-extrabold text-yellow-400 font-display tabular-nums">
                    {gameState.player.respect}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Live Tactical Radar Minimap + 1-Tap Fast Travel */}
          {!isCompactLandscape && (
            <RadarMinimap
              getSnapshot={getRadarSnapshot}
              onOpenMap={onOpenMap}
              onFastTravel={onFastTravel}
              inInterior={gameState.currentInterior !== null}
              compact={isMobile}
            />
          )}
        </div>

        {/* Landscape Mobile Top-Center Compact Dock (keeps bottom thumb zones 100% open) */}
        {isCompactLandscape && (
          <div className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-2xl bg-slate-950/92 border border-slate-800 shadow-xl overflow-x-auto max-w-[52vw]">
            {renderMenuButtons(true)}
          </div>
        )}

        {/* Top-Right Cluster: Wanted Stars + Weapon Wheel Card + Active Mission */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            {/* Tap for Weapon Wheel / Swipe L-R to quick cycle */}
            <div
              onClick={() => {
                if (weaponSwipeStart.current === null) onOpenWeaponWheel();
              }}
              onPointerDown={(e) => {
                weaponSwipeStart.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (weaponSwipeStart.current !== null) {
                  const dx = e.clientX - weaponSwipeStart.current;
                  weaponSwipeStart.current = null;
                  if (Math.abs(dx) > 25) {
                    onCycleWeapon(dx > 0 ? 1 : -1);
                  } else {
                    onOpenWeaponWheel();
                  }
                }
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-amber-400/50 shadow-xl cursor-pointer active:scale-95 transition-transform min-h-[44px]"
              style={{ touchAction: 'none' }}
              title="Tap for Weapon Wheel [Q] or swipe to cycle"
            >
              <WeaponIllustration type={activeWeapon.type} className="text-amber-400 w-9 h-4 sm:w-11 sm:h-5" />
              <div className="text-right">
                <div className="text-[10px] font-bold text-white leading-none">
                  {activeWeapon.type.toUpperCase()} · [Q]
                </div>
                <div className="text-xs font-extrabold text-amber-400 font-mono tabular-nums leading-tight">
                  {activeWeapon.isMelee ? 'MELEE' : activeWeapon.ammo}
                </div>
              </div>
            </div>

            {/* Wanted Stars */}
            <div className="flex items-center gap-0.5 px-2.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 shadow-xl">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-sm sm:text-base leading-none ${
                    star <= gameState.player.wantedLevel ? 'text-red-500' : 'text-slate-700'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
          </div>

          {/* Active Mission Pill */}
          {gameState.activeMission && !isCompactLandscape && (
            <div className="max-w-[180px] sm:max-w-xs px-3 py-2 rounded-xl bg-slate-950/88 border border-amber-500/30 text-right shadow-xl">
              <div className="text-[9px] uppercase tracking-wider text-amber-400 font-bold font-mono">
                OBJECTIVE
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-white truncate">{gameState.activeMission.title}</div>
              <p className="text-[10px] text-slate-300 line-clamp-1 hidden sm:block">
                {gameState.activeMission.objective}
              </p>
            </div>
          )}

          {/* Havana Smuggling Run Live Timer & Purity */}
          {gameState.smuggleRun.active && (
            <div className="max-w-[220px] sm:max-w-xs px-3 py-2 rounded-xl bg-slate-950/92 border border-cyan-400/55 text-right shadow-xl">
              <div className="text-[9px] uppercase tracking-wider text-cyan-300 font-bold font-mono">
                SMUGGLE ({gameState.smuggleRun.waypointsCleared + 1}/{gameState.smuggleRun.totalWaypoints}) · {Math.ceil(gameState.smuggleRun.timeRemaining)}S
              </div>
              <div className="text-[11px] font-bold text-white truncate">
                {gameState.smuggleRun.cargoName}
              </div>
              <div className="text-[10px] font-mono text-emerald-400">
                Purity {gameState.smuggleRun.purityBonus}% · {gameState.smuggleRun.vehicleName}
              </div>
            </div>
          )}

          {/* Precinct Blind-Eye Immunity Badge */}
          {gameState.getPrecinctImmunitySeconds() > 0 && (
            <div className="px-3 py-1 rounded-xl bg-slate-950/92 border border-emerald-400/50 text-[11px] font-bold text-emerald-300 font-mono tabular-nums shadow-xl">
              POLICE PAYOFF: {gameState.getPrecinctImmunitySeconds()}S
            </div>
          )}

          {/* Speedometer + Altitude + Nitro Gauge when driving car or piloting boat/plane */}
          {gameState.inVehicle && (
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 shadow-xl space-y-1 min-w-[136px]">
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="text-lg sm:text-xl font-extrabold text-cyan-400 font-display tabular-nums leading-none">
                  {gameState.vehicleSpeed}
                </span>
                <span className="text-[10px] text-cyan-300 font-mono">
                  {gameState.inBoat || gameState.inPlane || gameState.inHeli || gameState.inSub ? 'KTS' : 'MPH'}
                </span>
              </div>
              <div className="space-y-0.5 pt-1 border-t border-slate-800">
                <div className="flex justify-between text-[9px] font-bold text-rose-400">
                  <span>CRAFT HP</span>
                  <span className="tabular-nums">{Math.round(gameState.vehicleHealth)}/{Math.round(gameState.vehicleMaxHealth)}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${gameState.vehicleFireLevel > 0 ? 'bg-amber-500' : 'bg-rose-500'}`}
                    style={{ width: `${Math.max(0, Math.min(100, (gameState.vehicleHealth / Math.max(1, gameState.vehicleMaxHealth)) * 100))}%` }}
                  />
                </div>
                {gameState.vehicleDamageZone && (
                  <div className="text-[9px] font-extrabold font-mono text-rose-400 uppercase tracking-wide">
                    ⚠ {gameState.vehicleDamageZone.replace('_', ' ')}
                  </div>
                )}
                {gameState.vehicleArmed && (
                  <div className="text-[9px] font-extrabold font-mono text-cyan-300 uppercase tracking-wide">
                    ⚔ ORDNANCE ARMED
                  </div>
                )}
              </div>
              {(gameState.inPlane || gameState.inHeli) && !gameState.inSub && (
                <div className="flex items-center justify-between text-[10px] font-mono text-amber-300 border-t border-slate-800 pt-0.5">
                  <span>{gameState.inHeli ? 'ROTOR ALT' : 'ALT'}</span>
                  <span className="tabular-nums font-bold">{gameState.aircraftAltitude} FT</span>
                </div>
              )}
              {gameState.inSub && (
                <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 border-t border-slate-800 pt-0.5">
                  <span>SUB DEPTH</span>
                  <span className="tabular-nums font-bold">{gameState.subDepth.toFixed(1)} M</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono text-amber-300">NOS</span>
                <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-100"
                    style={{ width: `${Math.round(gameState.nitroCharge)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Scuba Diving Oxygen & Depth Pill */}
          {(gameState.scuba.inWater || gameState.scuba.isDiving) && (
            <div className="px-3 py-2 rounded-xl bg-slate-950/92 border border-cyan-400/55 shadow-xl space-y-1.5 min-w-[148px]">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-cyan-300 font-bold">
                  <Waves className="w-3.5 h-3.5" />
                  {gameState.scuba.isDiving ? `DEPTH ${gameState.scuba.depth.toFixed(1)}M` : 'BISCAYNE WATER'}
                </span>
                <span className="text-white font-bold tabular-nums">
                  {Math.round(gameState.scuba.oxygen)}/{gameState.scuba.maxOxygen}s
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    gameState.scuba.oxygen < 25 ? 'bg-rose-500' : 'bg-cyan-400'
                  }`}
                  style={{
                    width: `${Math.max(0, Math.min(100, (gameState.scuba.oxygen / Math.max(1, gameState.scuba.maxOxygen)) * 100))}%`,
                  }}
                />
              </div>
              {onToggleDive && (
                <button
                  type="button"
                  onClick={onToggleDive}
                  className="w-full min-h-[30px] px-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-extrabold uppercase"
                >
                  {gameState.scuba.isDiving ? '[F] Surface' : '[F] Scuba Dive'}
                </button>
              )}
            </div>
          )}

          {/* Fort Biscayne Restricted Zone Alert */}
          {(gameState.militaryBase.trespassing || gameState.militaryBase.alarmActive) && (
            <div className="px-3 py-1.5 rounded-xl bg-red-950/95 border border-red-400/70 text-[11px] font-bold text-red-200 flex items-center gap-1.5 shadow-xl">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                {gameState.militaryBase.clearanceActive
                  ? 'FORT BISCAYNE · CLEARANCE ACTIVE'
                  : 'FORT BISCAYNE RESTRICTED ZONE'}
              </span>
            </div>
          )}

          {/* BAC Intoxication & DUI Risk Alert */}
          {gameState.player.bac > 0 && (
            <div
              className={`px-3 py-1 rounded-xl bg-slate-950/92 border text-[11px] font-bold font-mono tabular-nums shadow-xl ${
                gameState.player.bac >= 0.08
                  ? 'border-amber-400/80 text-amber-300'
                  : 'border-cyan-500/45 text-cyan-200'
              }`}
            >
              BAC {gameState.player.bac.toFixed(2)}% {gameState.player.bac >= 0.08 ? '· DUI RISK' : '· BUZZED'}
            </div>
          )}

          {/* Police Custody / Drunk Tank Status */}
          {gameState.jail.inCustody && (
            <div className="px-3 py-1.5 rounded-xl bg-blue-950/95 border border-blue-400/70 text-[11px] font-bold text-blue-200 font-mono tabular-nums shadow-xl">
              {gameState.jail.mode === 'drunk_tank' ? 'DRUNK TANK' : 'HOLDING CELL'} ·{' '}
              {Math.max(0, Math.ceil((gameState.jail.releaseTimestamp - Date.now()) / 1000))}S LEFT
            </div>
          )}

          {/* Active 3D Girlfriend Companion Card */}
          {(() => {
            const comp = gameState.getActiveCompanion();
            if (!comp) return null;
            return (
              <div className="max-w-[230px] sm:max-w-xs px-3 py-2 rounded-xl bg-slate-950/92 border border-rose-500/50 shadow-xl space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CharacterPortrait characterId={comp.id} size={26} />
                    <div className="min-w-0 text-left">
                      <div className="text-[11px] font-extrabold text-white truncate flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                        <span>{comp.name.split(' ')[0]}</span>
                      </div>
                      <div className="text-[9px] font-mono uppercase text-rose-300">
                        {gameState.companion.followMode.replace('_', ' ')} · {comp.relationshipScore}%
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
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
                        onCompanionUpdated?.();
                      }}
                      className="min-h-[28px] px-2 rounded bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-[10px]"
                    >
                      Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameState.dismissCompanion();
                        onCompanionUpdated?.();
                      }}
                      className="min-h-[28px] px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px]"
                    >
                      Bye
                    </button>
                  </div>
                </div>
                {gameState.companion.lastBanter && (
                  <div className="text-[10px] text-slate-300 italic line-clamp-2 text-left">
                    {gameState.companion.lastBanter}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Interior Badge when inside a building */}
          {gameState.currentInterior && (
            <div className="px-3 py-1 rounded-xl bg-slate-950/92 border border-pink-500/50 text-[11px] font-bold text-pink-300 shadow-xl">
              {interiorNames[gameState.currentInterior] || 'Interior'}
              {['star_mansion', 'flamingo_hotel', 'babylon_club', 'police_station'].includes(
                gameState.currentInterior
              )
                ? ` · ${gameState.interiorFloor}F`
                : ''}
            </div>
          )}
        </div>
      </div>

      {/* BUSTED ARREST METER & TRANSIENT STATUS BANNER */}
      <div className="flex flex-col items-center gap-2 pointer-events-none">
        {gameState.bustedProgress > 0 && (
          <div className="w-64 sm:w-80 px-4 py-2.5 rounded-2xl bg-slate-950/95 border-2 border-red-500 shadow-[0_0_28px_rgba(239,68,68,0.45)]">
            <div className="flex items-center justify-between text-xs font-extrabold tracking-wider uppercase mb-1">
              <span className="text-red-400">POLICE APPREHENDING!</span>
              <span className="text-blue-400 font-mono tabular-nums">{Math.round(gameState.bustedProgress)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-blue-500 transition-all duration-75"
                style={{ width: `${Math.min(100, gameState.bustedProgress)}%` }}
              />
            </div>
          </div>
        )}

        {gameState.statusBanner && (
          <div className="pointer-events-auto px-4 py-2 rounded-xl bg-slate-950/95 border border-pink-500/60 text-white text-xs sm:text-sm font-bold shadow-2xl text-center max-w-md">
            {gameState.statusBanner}
          </div>
        )}
      </div>

      {/* QUALITY, CAMERA & CONTROL PRESETS POPOVER */}
      {settingsOpen && (
        <div className="pointer-events-auto self-center sm:self-end w-full max-w-xs p-4 rounded-2xl bg-slate-950/96 border border-cyan-500/40 shadow-2xl space-y-3 z-30 max-h-[68vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Graphics & Controls</span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              {gameState.currentFps} FPS · {gameState.activeRenderScale}x
            </span>
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1.5">Camera Perspective [V]</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(['overhead', 'chase', 'first_person', 'free'] as CameraMode[]).map((cam) => (
                <button
                  key={cam}
                  type="button"
                  onClick={() => onSelectCamera(cam)}
                  className={`min-h-[38px] rounded-lg text-[11px] font-bold capitalize border transition-colors ${
                    gameState.cameraMode === cam
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {cameraLabel[cam]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1.5">Handling & Control Preset</div>
            <div className="grid grid-cols-3 gap-1.5">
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
                  className={`min-h-[38px] rounded-lg text-[11px] font-bold border transition-colors ${
                    gameState.controlPreset === preset.id
                      ? 'bg-pink-500 text-white border-pink-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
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
              className="w-full min-h-[36px] px-3 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-between"
            >
              <span>Invert Camera Pitch</span>
              <span className={gameState.invertY ? 'text-cyan-400' : 'text-slate-500'}>
                {gameState.invertY ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1.5">3D Performance Profile</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['auto', 'high', 'performance'] as GraphicsQuality[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => gameState.setQualityMode(mode)}
                  className={`min-h-[38px] rounded-lg text-xs font-bold capitalize border transition-colors ${
                    gameState.qualityMode === mode
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1.5">On-Screen Touch Pad</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['auto', 'always', 'off'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => gameState.setTouchControlsMode(mode)}
                  className={`min-h-[38px] rounded-lg text-xs font-bold capitalize border transition-colors ${
                    gameState.touchControlsMode === mode
                      ? 'bg-pink-500 text-white border-pink-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400 mb-1.5">Time & Weather</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['sunset', 'night', 'clear', 'storm'] as WeatherType[]).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => gameState.setWeather(w)}
                  className={`min-h-[36px] rounded-lg text-[11px] font-bold capitalize border transition-colors ${
                    gameState.weather === w
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-800">
            {(() => {
              const curTrack = soundEngine.getCurrentTrackInfo();
              return (
                <div className="p-2.5 rounded-xl bg-slate-900 border border-pink-500/30 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono text-pink-300">
                    <span>{getStationLabel(currentStation)}</span>
                    <span>{curTrack ? `${curTrack.bpm} BPM` : 'LIVE'}</span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {curTrack ? `${curTrack.title} — ${curTrack.artist}` : RADIO_STATIONS[currentStation]?.genre}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.prevTrack();
                        setTrackRev((r) => r + 1);
                      }}
                      className="min-h-[34px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1"
                    >
                      <SkipBack className="w-3 h-3" /> Prev
                    </button>
                    <button
                      type="button"
                      onClick={cycleRadio}
                      className="min-h-[34px] rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold text-[11px]"
                    >
                      Station
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.nextTrack();
                        setTrackRev((r) => r + 1);
                      }}
                      className="min-h-[34px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center justify-center gap-1"
                    >
                      Next <SkipForward className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })()}
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Radio Music Volume</span>
              <span className="font-mono text-pink-300">{Math.round(musicVol * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVol}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMusicVol(v);
                soundEngine.setMusicVolume(v);
              }}
              className="w-full accent-pink-400"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>SFX & Engine Volume</span>
              <span className="font-mono text-cyan-300">{Math.round(sfxVol * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={sfxVol}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setSfxVol(v);
                soundEngine.setSfxVolume(v);
              }}
              className="w-full accent-cyan-400"
            />
          </div>

          {onReturnToMainMenu && (
            <button
              type="button"
              onClick={onReturnToMainMenu}
              className="w-full min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider"
            >
              Return to Main Menu
            </button>
          )}
        </div>
      )}

      {/* CONTEXTUAL INTERACTION TOAST */}
      {contextAction && (
        <div
          className={`pointer-events-auto self-center ${
            showTouchControls ? (isPortrait ? 'mb-36' : 'mb-24') : 'mb-16'
          } px-4 py-2 rounded-full bg-slate-950/95 border ${
            contextAction.kind === 'dive'
              ? 'border-cyan-400/70 text-cyan-200'
              : contextAction.kind === 'raid'
              ? 'border-red-400/70 text-red-200'
              : 'border-yellow-400/60 text-yellow-300'
          } text-xs font-bold shadow-2xl flex items-center gap-2.5`}
        >
          <span>{contextAction.label}</span>
          <button
            type="button"
            onClick={onTriggerContextAction}
            className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-extrabold uppercase active:scale-95 transition-transform ${
              contextAction.kind === 'dive'
                ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                : contextAction.kind === 'raid'
                ? 'bg-red-500 hover:bg-red-400 text-white'
                : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950'
            }`}
          >
            {contextAction.buttonText}
          </button>
        </div>
      )}

      {/* BOTTOM NAVIGATION DOCK */}
      {isPortrait && isMobile ? (
        <div className="pointer-events-auto w-full flex items-center justify-between gap-1 p-1.5 rounded-2xl bg-slate-950/95 border border-slate-800 shadow-2xl overflow-x-auto">
          {renderMenuButtons(true)}
        </div>
      ) : !isCompactLandscape ? (
        <div className="relative flex items-end justify-center w-full">
          <div className="pointer-events-auto flex flex-col items-center">
            <button
              type="button"
              onClick={() => setHudCollapsed(!hudCollapsed)}
              className="mb-1 px-3 py-1 rounded-t-lg bg-slate-900 border-t border-x border-slate-800 text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              {hudCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Show Controls [H]
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> Cinema View [H]
                </>
              )}
            </button>

            <div
              className={`flex items-center gap-1.5 p-2 rounded-2xl bg-slate-950/95 border border-slate-800 shadow-2xl transition-all duration-200 ${
                hudCollapsed ? 'translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
              }`}
            >
              {renderMenuButtons(false)}
            </div>
          </div>
        </div>
      ) : (
        <div />
      )}
    </div>
  );
};
