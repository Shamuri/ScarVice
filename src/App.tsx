/**
 * Vice Syndicate: The World Is Yours (1986)
 * Main Game Application Entry Point
 * Integrates Three.js 3D Open World, Orientation-Adaptive HUD, Live Radar, Weapon Wheel,
 * Multi-Touch Thumbstick & Gestures, 1983 DynaTAC Brick Phone, Babylon Casino & Hold'em Poker,
 * Turf Map, Empire Fronts, and Stock Market.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CitySimulation, ContextActionInfo } from './game/threeEngine';
import { gameState } from './game/gameState';
import { soundEngine } from './audio/soundEngine';
import { useViewport } from './hooks/useViewport';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { TouchControls } from './components/TouchControls';
import { BrickPhoneModal } from './components/BrickPhoneModal';
import { TurfWarMapModal } from './components/TurfWarMapModal';
import { CasinoModal, CasinoTab } from './components/CasinoModal';
import { EmpireDashboardModal } from './components/EmpireDashboardModal';
import { StockMarketModal } from './components/StockMarketModal';
import { EndingModal } from './components/EndingModal';
import { WeaponWheel } from './components/WeaponWheel';
import {
  CarDealershipModal,
  EnforcementModal,
  FastFoodModal,
  GunShopModal,
  HavanaSmuggleModal,
  SideBusinessModal,
  WardrobeBoutiqueModal,
} from './components/BusinessModals';
import { CameraMode, CinematicCutsceneData, Mission } from './game/types';
import {
  BarModal,
  CityHallModal,
  BodyguardModal,
  BedroomModal,
  PoliceStationModal,
  StripClubModal,
  NpcDialogueModal,
} from './components/PoliticsAndLifeModals';
import { CinematicCutsceneModal } from './components/CinematicCutsceneModal';
import { LeisureActivitiesModal, LeisureTab } from './components/LeisureActivitiesModal';
import { TvBroadcastModal } from './components/TvBroadcastModal';
import { MobileRomanceModal } from './components/MobileRomanceModal';
import { HangarModal } from './components/HangarModal';
import { Anchor } from 'lucide-react';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<CitySimulation | null>(null);
  const viewport = useViewport();

  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<
    | 'none'
    | 'phone'
    | 'map'
    | 'casino'
    | 'empire'
    | 'stocks'
    | 'ending'
    | 'gun_shop'
    | 'car_dealer'
    | 'diner'
    | 'enforcement'
    | 'smuggle_sea'
    | 'smuggle_air'
    | 'politics'
    | 'bodyguards'
    | 'bedroom'
    | 'strip_club'
    | 'npc_dialogue'
    | 'cinematic'
    | 'leisure'
    | 'dive_gear'
    | 'side_business'
    | 'wardrobe_boutique'
    | 'bar'
    | 'police_station'
    | 'tv'
    | 'romance'
    | 'hangar'
    | 'cuba_palace'
  >('none');
  const [romancePartnerId, setRomancePartnerId] = useState<string>('love_carmen');
  const [cinematicData, setCinematicData] = useState<CinematicCutsceneData>({
    title: 'Miami Nights Cinematic',
    subtitle: 'Biscayne Bay 1986',
    characterId: 'love_carmen',
    characterName: 'Carmen Hastings',
    quote: 'The world is yours, Tony. But keep your eyes on the horizon.',
  });
  const [casinoInitialTab, setCasinoInitialTab] = useState<CasinoTab>('blackjack');
  const [leisureInitialTab, setLeisureInitialTab] = useState<LeisureTab>('fishing');
  const [weaponWheelOpen, setWeaponWheelOpen] = useState<boolean>(false);
  const [contextAction, setContextAction] = useState<ContextActionInfo | null>(null);
  const [transitionFlash, setTransitionFlash] = useState<boolean>(false);
  const [, setRerenderKey] = useState<number>(0);

  // Initialize Three.js 3D Open-World City Simulation once
  useEffect(() => {
    if (!canvasMountRef.current) return;

    const sim = new CitySimulation(canvasMountRef.current);
    simulationRef.current = sim;

    sim.onContextActionChange = (action) => {
      setContextAction(action);
    };

    sim.onNpcTalk = (_prompt) => {
      setActiveModal('npc_dialogue');
    };

    sim.onInteriorStation = (modalKind) => {
      setWeaponWheelOpen(false);
      if (modalKind === 'poker') {
        setCasinoInitialTab('poker');
        setActiveModal('casino');
      } else if (modalKind === 'casino') {
        setCasinoInitialTab('blackjack');
        setActiveModal('casino');
      } else if (modalKind === 'bowling') {
        setLeisureInitialTab('bowling');
        setActiveModal('leisure');
      } else if (modalKind === 'darts') {
        setLeisureInitialTab('darts');
        setActiveModal('leisure');
      } else if (modalKind === 'roller_skate') {
        setLeisureInitialTab('roller');
        setActiveModal('leisure');
      } else if (modalKind === 'gun_range') {
        setLeisureInitialTab('gun_range');
        setActiveModal('leisure');
      } else if (modalKind === 'race_bet' || modalKind === 'football_bet') {
        setLeisureInitialTab('sports_track');
        setActiveModal('leisure');
      } else if (modalKind === 'bar_drink') {
        setActiveModal('bar');
      } else if (modalKind === 'jail_desk') {
        setActiveModal('police_station');
      } else if (modalKind === 'tv_watch') {
        setActiveModal('tv');
      } else if (modalKind === 'hangar') {
        setActiveModal('hangar');
      } else if (modalKind === 'cuba_palace') {
        setActiveModal('cuba_palace');
      } else {
        setActiveModal(modalKind);
      }
    };

    sim.onTransitionEffect = () => {
      setTransitionFlash(true);
      window.setTimeout(() => setTransitionFlash(false), 220);
    };

    const unsubscribe = gameState.subscribe(() => {
      setRerenderKey((prev) => prev + 1);

      if (gameState.currentEndingUnlocked) {
        setActiveModal((prev) => (prev === 'none' ? 'ending' : prev));
      }
    });

    return () => {
      unsubscribe();
      sim.dispose();
      simulationRef.current = null;
    };
  }, []);

  // Sync simulation input gating with active modals / title screen
  useEffect(() => {
    simulationRef.current?.setModalOpen(!gameStarted || activeModal !== 'none' || weaponWheelOpen);
  }, [gameStarted, activeModal, weaponWheelOpen]);

  // Keep 3D camera framing synced with portrait vs landscape orientation
  useEffect(() => {
    simulationRef.current?.setOrientation(viewport.isPortrait);
  }, [viewport.isPortrait]);

  // Keyboard Shortcuts for Desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted) return;
      const key = e.key.toLowerCase();

      if (e.key === 'Escape') {
        setWeaponWheelOpen(false);
        setActiveModal('none');
      } else if (key === 'q' || e.key === 'Tab') {
        if (activeModal === 'none') {
          e.preventDefault();
          setWeaponWheelOpen((prev) => !prev);
          soundEngine.playCasinoCard();
        }
      } else if (key === 'p') {
        setWeaponWheelOpen(false);
        setActiveModal((prev) => (prev === 'phone' ? 'none' : 'phone'));
        soundEngine.playKeypadBeep(5);
      } else if (key === 'm') {
        setWeaponWheelOpen(false);
        setActiveModal((prev) => (prev === 'map' ? 'none' : 'map'));
        soundEngine.playCasinoCard();
      } else if (key === 'c' && activeModal === 'none') {
        setWeaponWheelOpen(false);
        setCasinoInitialTab('blackjack');
        setActiveModal('casino');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, activeModal]);

  const handleStartGame = (startZone: 'mainland' | 'cuba' = 'mainland', freshStart: boolean = false) => {
    soundEngine.unlockAudio();
    if (freshStart) {
      gameState.resetEmpireProgress();
      simulationRef.current?.syncPlayerVehicle();
      simulationRef.current?.syncOutfitAppearance();
      simulationRef.current?.syncBodyguards();
    }
    simulationRef.current?.syncCompanionActor();
    gameState.gameplayActive = true;
    gameState.setExitGrace(2800);
    setGameStarted(true);
    if (startZone === 'cuba') {
      simulationRef.current?.fastTravelTo(332, 8);
    } else if (freshStart) {
      simulationRef.current?.fastTravelTo(-50, 65);
    }
    soundEngine.playPhoneRing();
  };

  const handleFastTravel = useCallback((x: number, z: number) => {
    simulationRef.current?.fastTravelTo(x, z);
  }, []);

  const handleResprayCar = (hex: number) => {
    simulationRef.current?.resprayCar(hex);
  };

  const handleTriggerContextAction = () => {
    simulationRef.current?.triggerContextAction();
  };

  const handleSelectMission = (mis: Mission) => {
    gameState.activeMission = mis;
    if (mis.targetCoords && simulationRef.current) {
      simulationRef.current.fastTravelTo(mis.targetCoords.x, mis.targetCoords.z);
    }
    simulationRef.current?.syncMissionBeacon();
    gameState.notify();
  };

  const getRadarSnapshot = useCallback(() => {
    return simulationRef.current?.getRadarSnapshot() ?? null;
  }, []);

  const getAimSnapshot = useCallback(() => {
    return simulationRef.current?.getAimSnapshot() ?? null;
  }, []);

  const handleCycleCamera = () => {
    gameState.cycleCameraMode();
    simulationRef.current?.onCameraModeChanged();
  };

  const handleSelectCamera = (mode: CameraMode) => {
    gameState.setCameraMode(mode);
    simulationRef.current?.onCameraModeChanged();
  };

  const showTouchControls =
    gameStarted &&
    activeModal === 'none' &&
    !weaponWheelOpen &&
    (gameState.touchControlsMode === 'always' ||
      (gameState.touchControlsMode === 'auto' && (viewport.hasTouch || viewport.isMobile)));

  return (
    <div
      className="relative w-screen h-[100dvh] overflow-hidden bg-slate-950 font-sans"
      style={{ touchAction: 'none' }}
    >
      {/* 3D WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full z-0 cursor-crosshair"
        style={{ touchAction: 'none' }}
      />

      {/* Seamless Interior / Arrest Camera Transition Vignette */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-slate-950 transition-opacity duration-200 ${
          transitionFlash ? 'opacity-85' : 'opacity-0'
        }`}
      />

      {/* Intoxication Drunk-Vision Amber Tint when BAC >= 0.08 */}
      {gameStarted && gameState.player.bac >= 0.08 && (
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-amber-900/20"
          style={{ opacity: Math.min(0.45, gameState.player.bac * 1.8) }}
        />
      )}

      {/* Florida Straits Zone Transit Confirmation Prompt Modal */}
      {gameStarted && gameState.zoneTransitPrompt !== null && (
        <div className="pointer-events-auto fixed inset-0 z-40 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 rounded-2xl bg-slate-900 border-2 border-cyan-400/60 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center">
              <Anchor className="w-7 h-7 text-cyan-300" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-pink-400">
              Florida Straits Border Patrol
            </div>
            <h2 className="text-xl font-extrabold text-white font-display uppercase tracking-wide">
              {gameState.zoneTransitPrompt === 'cuba' ? 'Cross Florida Straits to Havana?' : 'Cross Straits Back to Miami?'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              You are approaching the international territorial waters boundary. Proceed with territorial transit or turn back?
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => simulationRef.current?.dismissZoneTransitPrompt()}
                className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
              >
                Turn Back
              </button>
              <button
                type="button"
                onClick={() => simulationRef.current?.triggerZoneTransit(gameState.zoneTransitPrompt!)}
                className="min-h-[46px] px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
              >
                Proceed Across
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Florida Straits Zone Transit Cutscene Overlay */}
      {gameStarted && gameState.zoneTransitActive && (
        <div className="pointer-events-auto fixed inset-0 z-40 bg-slate-950/95 flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 rounded-2xl bg-slate-900 border-2 border-cyan-400/60 text-center space-y-3 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center">
              <Anchor className="w-7 h-7 text-cyan-300" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-pink-400">
              Florida Straits Transit Corridor
            </div>
            <h2 className="text-xl font-extrabold text-white font-display uppercase tracking-wide">
              {gameState.worldZone === 'cuba' ? 'Crossing to Greater Havana' : 'Crossing Straits...'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {gameState.statusBanner || 'Streaming dedicated regional terrain, maritime patrol routes, and skyline detail...'}
            </p>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <div className="h-full w-2/3 bg-gradient-to-r from-cyan-400 via-pink-500 to-amber-400" />
            </div>
          </div>
        </div>
      )}

      {/* Title Screen Overlay */}
      {!gameStarted && <TitleScreen onStartGame={handleStartGame} />}

      {/* Adaptive In-Game HUD */}
      {gameStarted && (
        <GameHUD
          onOpenPhone={() => setActiveModal('phone')}
          onOpenMap={() => setActiveModal('map')}
          onOpenCasino={() => {
            setCasinoInitialTab('blackjack');
            setActiveModal('casino');
          }}
          onOpenEmpire={() => setActiveModal('empire')}
          onOpenStocks={() => setActiveModal('stocks')}
          onOpenLeisure={() => {
            setLeisureInitialTab('fishing');
            setActiveModal('leisure');
          }}
          onOpenWeaponWheel={() => setWeaponWheelOpen((prev) => !prev)}
          onCycleCamera={handleCycleCamera}
          onSelectCamera={handleSelectCamera}
          onFastTravel={handleFastTravel}
          getRadarSnapshot={getRadarSnapshot}
          getAimSnapshot={getAimSnapshot}
          contextAction={contextAction}
          onTriggerContextAction={handleTriggerContextAction}
          onCycleWeapon={(dir) => {
            gameState.cycleWeapon(dir);
            simulationRef.current?.syncPlayerWeaponMesh();
          }}
          onToggleDive={() => simulationRef.current?.toggleScubaDive()}
          onOpenTv={() => setActiveModal('tv')}
          onCompanionUpdated={() => simulationRef.current?.syncCompanionActor()}
          onReturnToMainMenu={() => {
            gameState.gameplayActive = false;
            gameState.notify();
            setGameStarted(false);
            setActiveModal('none');
          }}
          showTouchControls={showTouchControls}
        />
      )}

      {/* Multi-Touch Virtual Thumbstick & Action Pedals */}
      <TouchControls
        visible={showTouchControls}
        isPortrait={viewport.isPortrait}
        inVehicle={gameState.inVehicle}
        inPlane={gameState.inPlane}
        inHeli={gameState.inHeli}
        inSub={gameState.inSub}
        inWater={gameState.scuba.inWater}
        isDiving={gameState.scuba.isDiving}
        inInterior={gameState.currentInterior !== null}
        contextButtonText={contextAction?.buttonText || null}
        onAnalogMove={(x, y) => simulationRef.current?.setAnalogInput(x, y)}
        onTouchStateChange={(opts) => simulationRef.current?.setTouchControls(opts)}
        onShootOnce={() => simulationRef.current?.shoot()}
        onToggleVehicle={handleTriggerContextAction}
        onToggleDive={() => simulationRef.current?.toggleScubaDive()}
        onCycleWeapon={(dir) => {
          gameState.cycleWeapon(dir);
          simulationRef.current?.syncPlayerWeaponMesh();
        }}
      />

      {/* Radial / Quadrant Weapon Wheel */}
      <WeaponWheel
        isOpen={weaponWheelOpen && gameStarted && activeModal === 'none'}
        onClose={() => setWeaponWheelOpen(false)}
        onWeaponChanged={() => simulationRef.current?.syncPlayerWeaponMesh()}
      />

      {/* Active Modals / Bottom Sheets */}
      {activeModal === 'phone' && (
        <BrickPhoneModal
          onClose={() => setActiveModal('none')}
          onSelectMission={handleSelectMission}
          onResprayCar={handleResprayCar}
          onOutfitUpdated={() => simulationRef.current?.syncOutfitAppearance()}
          onDeployPatrol={() => {
            const sim = simulationRef.current;
            if (sim) sim.deployFriendlyPatrol(sim.playerPos.x, sim.playerPos.z);
          }}
          onOpenBodyguards={() => setActiveModal('bodyguards')}
          onOpenCityHall={() => setActiveModal('politics')}
          onCompanionChanged={() => simulationRef.current?.syncCompanionActor()}
          onTriggerCinematic={(data) => {
            setCinematicData(data);
            setActiveModal('cinematic');
          }}
        />
      )}

      {activeModal === 'map' && (
        <TurfWarMapModal
          onClose={() => setActiveModal('none')}
          onFastTravel={handleFastTravel}
          onDeployPatrol={(x, z) => simulationRef.current?.deployFriendlyPatrol(x, z)}
        />
      )}

      {activeModal === 'casino' && (
        <CasinoModal
          initialTab={casinoInitialTab}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'empire' && <EmpireDashboardModal onClose={() => setActiveModal('none')} />}

      {activeModal === 'stocks' && <StockMarketModal onClose={() => setActiveModal('none')} />}

      {(activeModal === 'gun_shop' || activeModal === 'dive_gear') && (
        <GunShopModal
          initialFocus={activeModal === 'dive_gear' ? 'dive_gear' : 'weapons'}
          onClose={() => setActiveModal('none')}
          onWeaponChanged={() => simulationRef.current?.syncPlayerWeaponMesh()}
        />
      )}

      {activeModal === 'side_business' && (
        <SideBusinessModal onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'wardrobe_boutique' && (
        <WardrobeBoutiqueModal
          onClose={() => setActiveModal('none')}
          onOutfitUpdated={() => simulationRef.current?.syncOutfitAppearance()}
        />
      )}

      {activeModal === 'car_dealer' && (
        <CarDealershipModal
          onClose={() => setActiveModal('none')}
          onVehicleChanged={() => simulationRef.current?.syncPlayerVehicle()}
        />
      )}

      {activeModal === 'diner' && <FastFoodModal onClose={() => setActiveModal('none')} />}

      {(activeModal === 'politics' || activeModal === 'cuba_palace') && (
        <CityHallModal
          initialTab={activeModal === 'cuba_palace' ? 'cuba_president' : 'campaign'}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'hangar' && (
        <HangarModal
          onClose={() => setActiveModal('none')}
          onDeployToEngine={(id, hex, spot) => simulationRef.current?.deployHangarAircraft(id, hex, spot)}
        />
      )}

      {activeModal === 'bodyguards' && (
        <BodyguardModal
          onClose={() => setActiveModal('none')}
          onBodyguardsUpdated={() => simulationRef.current?.syncBodyguards()}
        />
      )}

      {activeModal === 'bedroom' && (
        <BedroomModal
          onClose={() => setActiveModal('none')}
          onOutfitUpdated={() => simulationRef.current?.syncOutfitAppearance()}
          onTriggerCinematic={(data) => {
            setCinematicData(data);
            setActiveModal('cinematic');
          }}
          onOpenTv={() => setActiveModal('tv')}
          onOpenRomance={(partnerId) => {
            if (partnerId) setRomancePartnerId(partnerId);
            setActiveModal('romance');
          }}
          onCompanionChanged={() => simulationRef.current?.syncCompanionActor()}
        />
      )}

      {activeModal === 'strip_club' && (
        <StripClubModal
          onClose={() => setActiveModal('none')}
          onTriggerCinematic={(data) => {
            setCinematicData(data);
            setActiveModal('cinematic');
          }}
        />
      )}

      {activeModal === 'npc_dialogue' && gameState.activeNpcPrompt && (
        <NpcDialogueModal
          prompt={gameState.activeNpcPrompt}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'cinematic' && (
        <CinematicCutsceneModal
          title={cinematicData.title}
          subtitle={cinematicData.subtitle}
          characterId={cinematicData.characterId}
          characterName={cinematicData.characterName}
          quote={cinematicData.quote}
          isBedroom={cinematicData.isBedroom}
          initialMood={cinematicData.initialMood}
          partnerId={cinematicData.partnerId}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'leisure' && (
        <LeisureActivitiesModal
          initialTab={leisureInitialTab}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'bar' && (
        <BarModal
          onClose={() => setActiveModal('none')}
          onOpenDarts={() => {
            setLeisureInitialTab('darts');
            setActiveModal('leisure');
          }}
        />
      )}

      {activeModal === 'police_station' && (
        <PoliceStationModal onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'tv' && (
        <TvBroadcastModal
          onClose={() => setActiveModal('none')}
          onOpenRomance={() => setActiveModal('romance')}
        />
      )}

      {activeModal === 'romance' && (
        <MobileRomanceModal
          initialPartnerId={romancePartnerId}
          onClose={() => setActiveModal('none')}
          onCompanionChanged={() => simulationRef.current?.syncCompanionActor()}
        />
      )}

      {(activeModal === 'smuggle_sea' || activeModal === 'smuggle_air') && (
        <HavanaSmuggleModal
          initialMode={activeModal === 'smuggle_air' ? 'air_plane' : 'sea_boat'}
          onClose={() => setActiveModal('none')}
          onLaunchSmuggle={(mode, direction, cargoName, buyInCost, payoutClean, payoutDirty, vehicleId) =>
            simulationRef.current?.launchHavanaSmuggle(
              mode,
              direction,
              cargoName,
              buyInCost,
              payoutClean,
              payoutDirty,
              vehicleId
            ) ?? false
          }
        />
      )}

      {activeModal === 'enforcement' && (
        <EnforcementModal
          onClose={() => setActiveModal('none')}
          onDeployPatrol={() => {
            const sim = simulationRef.current;
            if (sim) sim.deployFriendlyPatrol(sim.playerPos.x, sim.playerPos.z);
          }}
        />
      )}

      {activeModal === 'ending' && <EndingModal onClose={() => setActiveModal('none')} />}
    </div>
  );
}
