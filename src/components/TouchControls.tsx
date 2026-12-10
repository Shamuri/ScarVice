/**
 * Multi-Touch Virtual Thumbstick & Gesture Action Controls
 * Supports simultaneous steering/movement + combat/driving pedals,
 * swipe-up to enter/exit vehicle, and responsive portrait/landscape thumb zones.
 */

import React, { useRef, useState } from 'react';
import { Anchor, ArrowDown, ArrowUp, Car, Crosshair, Disc, DoorOpen, Plane, Volume2, Waves, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface TouchControlsProps {
  visible: boolean;
  isPortrait: boolean;
  inVehicle: boolean;
  inPlane?: boolean;
  inHeli?: boolean;
  inSub?: boolean;
  inWater?: boolean;
  isDiving?: boolean;
  inInterior?: boolean;
  contextButtonText?: string | null;
  onAnalogMove: (x: number, y: number) => void;
  onTouchStateChange: (opts: {
    gas?: boolean;
    brake?: boolean;
    sprint?: boolean;
    shooting?: boolean;
    nitro?: boolean;
    climb?: number;
  }) => void;
  onShootOnce: () => void;
  onToggleVehicle: () => void;
  onToggleDive?: () => void;
  onCycleWeapon: (dir: 1 | -1) => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  visible,
  isPortrait,
  inVehicle,
  inPlane = false,
  inHeli = false,
  inSub = false,
  inWater = false,
  isDiving = false,
  inInterior = false,
  contextButtonText = null,
  onAnalogMove,
  onTouchStateChange,
  onShootOnce,
  onToggleVehicle,
  onToggleDive,
  onCycleWeapon,
}) => {
  const stickRef = useRef<HTMLDivElement>(null);
  const stickPointerId = useRef<number | null>(null);
  const stickCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stickActive, setStickActive] = useState<boolean>(false);
  const [sprintLocked, setSprintLocked] = useState<boolean>(false);

  if (!visible) return null;

  const maxRadius = isPortrait ? 32 : 38;

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickPointerId.current !== null || !stickRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stickPointerId.current = e.pointerId;
    const rect = stickRef.current.getBoundingClientRect();
    stickCenter.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    setStickActive(true);
    updateStick(e.clientX, e.clientY);
  };

  const updateStick = (clientX: number, clientY: number) => {
    const dx = clientX - stickCenter.current.x;
    const dy = clientY - stickCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clampedDist;
    const ky = Math.sin(angle) * clampedDist;
    setKnobOffset({ x: kx, y: ky });

    // Normalize: X = right (+1) / left (-1), Y = forward (+1 up) / backward (-1 down)
    onAnalogMove(kx / maxRadius, -ky / maxRadius);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== stickPointerId.current) return;
    e.stopPropagation();
    updateStick(e.clientX, e.clientY);
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== stickPointerId.current) return;
    e.stopPropagation();
    stickPointerId.current = null;
    setStickActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onAnalogMove(0, 0);
  };

  // Swipe pad handler for quick gestures (Swipe Up = Car, Swipe Left/Right = Weapons)
  const handleGestureStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleGestureEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dy) > 36 && dy < 0 && Math.abs(dy) > Math.abs(dx)) {
      onToggleVehicle();
    } else if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      onCycleWeapon(dx > 0 ? 1 : -1);
    }
  };

  const bottomOffsetClass = isPortrait ? 'bottom-[76px]' : 'bottom-3';
  const showScubaPad = !inVehicle && !inInterior && (inWater || isDiving);

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 ${bottomOffsetClass} z-20 flex items-end justify-between gap-2 px-3 sm:px-6 pb-safe`}
      style={{ touchAction: 'none' }}
    >
      {/* LEFT THUMB ZONE: Virtual Analog Thumbstick */}
      <div className="pointer-events-auto flex flex-col items-center gap-1.5 shrink-0">
        <div
          ref={stickRef}
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          className={`relative rounded-full border-2 flex items-center justify-center transition-colors ${
            isPortrait ? 'w-[92px] h-[92px]' : 'w-[108px] h-[108px]'
          } ${
            stickActive
              ? 'bg-slate-950/75 border-cyan-400 shadow-[0_0_24px_rgba(0,240,255,0.35)]'
              : 'bg-slate-950/55 border-white/20'
          }`}
          style={{ touchAction: 'none' }}
          aria-label="Movement and steering thumbstick"
        >
          {/* Crosshair Axis Guides */}
          <div className="absolute inset-3.5 rounded-full border border-white/10 pointer-events-none" />
          <div
            className={`${
              isPortrait ? 'w-10 h-10' : 'w-12 h-12'
            } rounded-full bg-gradient-to-br from-pink-500 to-cyan-400 border-2 border-white shadow-lg pointer-events-none transition-transform duration-75`}
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          />
        </div>
        <span className="text-[10px] font-mono text-slate-300/90 bg-slate-950/75 px-2 py-0.5 rounded">
          {inHeli
            ? 'BANK / YAW'
            : inPlane
            ? 'BANK / YAW'
            : inSub
            ? 'HYDRO / YAW'
            : inVehicle
            ? 'STEER'
            : showScubaPad
            ? 'SWIM'
            : 'MOVE'}
        </span>
      </div>

      {/* RIGHT THUMB ZONE: Vehicle / Flight / Scuba / Foot Combat Controls */}
      <div className="pointer-events-auto flex flex-col items-end gap-1.5 max-w-[66vw] sm:max-w-none">
        {/* Gesture Swipe Strip (Swipe Up: Car · Swipe L/R: Weapon) */}
        <div
          onPointerDown={handleGestureStart}
          onPointerUp={handleGestureEnd}
          className="px-2.5 py-1 rounded-xl bg-slate-950/75 border border-white/15 text-[10px] font-mono text-cyan-300 flex items-center gap-1.5 min-h-[36px]"
          style={{ touchAction: 'none' }}
        >
          <span>↕ Car</span>
          <span className="text-slate-600">·</span>
          <span>↔ Weap</span>
        </div>

        {inVehicle ? (
          <div className="flex flex-col items-end gap-1.5">
            {/* Top Utility / Flight Row */}
            <div className="flex flex-wrap justify-end items-center gap-1.5">
              {(inPlane || inHeli || inSub) && (
                <>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onTouchStateChange(inSub ? { climb: 1 } : { climb: 1, gas: true });
                    }}
                    onPointerUp={() => onTouchStateChange(inSub ? { climb: 0 } : { climb: 0, gas: false })}
                    onPointerCancel={() => onTouchStateChange(inSub ? { climb: 0 } : { climb: 0, gas: false })}
                    onPointerLeave={() => onTouchStateChange(inSub ? { climb: 0 } : { climb: 0, gas: false })}
                    className="min-w-[48px] min-h-[44px] px-2 rounded-xl bg-cyan-950/90 border-2 border-cyan-400 text-cyan-200 font-extrabold text-[9px] flex flex-col items-center justify-center active:scale-95"
                    style={{ touchAction: 'none' }}
                    aria-label={inSub ? 'Ascend submarine' : 'Climb altitude'}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>{inSub ? 'ASCEND' : 'CLIMB'}</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onTouchStateChange({ climb: -1 });
                    }}
                    onPointerUp={() => onTouchStateChange({ climb: 0 })}
                    onPointerCancel={() => onTouchStateChange({ climb: 0 })}
                    onPointerLeave={() => onTouchStateChange({ climb: 0 })}
                    className="min-w-[48px] min-h-[44px] px-2 rounded-xl bg-indigo-950/90 border-2 border-indigo-400 text-indigo-200 font-extrabold text-[9px] flex flex-col items-center justify-center active:scale-95"
                    style={{ touchAction: 'none' }}
                    aria-label={inSub ? 'Dive submarine' : 'Descend altitude'}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    <span>DIVE</span>
                  </button>
                </>
              )}

              {isPortrait && (
                <>
                  <button
                    type="button"
                    onClick={onToggleVehicle}
                    className="min-w-[46px] min-h-[44px] px-2 rounded-xl bg-slate-950/85 border border-amber-400/50 text-amber-300 font-bold text-[9px] flex flex-col items-center justify-center active:scale-95"
                    aria-label="Exit vehicle"
                  >
                    {inPlane || inHeli ? (
                      <Plane className="w-3.5 h-3.5" />
                    ) : inSub ? (
                      <Anchor className="w-3.5 h-3.5" />
                    ) : (
                      <Car className="w-3.5 h-3.5" />
                    )}
                    <span className="mt-0.5">EXIT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => soundEngine.playCarHorn()}
                    className="min-w-[46px] min-h-[44px] px-2 rounded-xl bg-slate-950/85 border border-slate-700 text-slate-200 font-bold text-[9px] flex flex-col items-center justify-center active:scale-95"
                    aria-label="Car horn"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="mt-0.5">HORN</span>
                  </button>
                </>
              )}
            </div>

            {/* Primary Pedal Row */}
            <div className="flex items-end gap-1.5 sm:gap-2">
              {!isPortrait && (
                <>
                  <button
                    type="button"
                    onClick={onToggleVehicle}
                    className="min-w-[46px] min-h-[46px] px-2.5 rounded-2xl bg-slate-950/85 border border-amber-400/50 text-amber-300 font-bold text-xs flex flex-col items-center justify-center active:scale-95"
                    aria-label="Exit vehicle"
                  >
                    {inPlane || inHeli ? (
                      <Plane className="w-4 h-4" />
                    ) : inSub ? (
                      <Anchor className="w-4 h-4" />
                    ) : (
                      <Car className="w-4 h-4" />
                    )}
                    <span className="text-[9px] mt-0.5">EXIT</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => soundEngine.playCarHorn()}
                    className="min-w-[46px] min-h-[46px] px-2.5 rounded-2xl bg-slate-950/85 border border-slate-700 text-slate-200 font-bold text-xs flex flex-col items-center justify-center active:scale-95"
                    aria-label="Car horn"
                  >
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    <span className="text-[9px] mt-0.5">HORN</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchStateChange({ nitro: true, gas: true });
                }}
                onPointerUp={() => onTouchStateChange({ nitro: false, gas: false })}
                onPointerCancel={() => onTouchStateChange({ nitro: false, gas: false })}
                onPointerLeave={() => onTouchStateChange({ nitro: false, gas: false })}
                className="min-w-[48px] min-h-[50px] px-2.5 rounded-2xl bg-amber-950/90 border-2 border-amber-400/80 text-amber-300 font-extrabold text-xs flex flex-col items-center justify-center active:scale-95"
                style={{ touchAction: 'none' }}
                aria-label="Nitro boost"
              >
                <Zap className="w-4 h-4" />
                <span className="text-[9px] mt-0.5">
                  {inSub ? 'SURGE' : inPlane || inHeli ? 'BOOST' : 'NITRO'}
                </span>
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchStateChange({ brake: true });
                }}
                onPointerUp={() => onTouchStateChange({ brake: false })}
                onPointerCancel={() => onTouchStateChange({ brake: false })}
                onPointerLeave={() => onTouchStateChange({ brake: false })}
                className="min-w-[50px] min-h-[50px] px-2.5 rounded-2xl bg-rose-950/85 border-2 border-rose-500/70 text-rose-200 font-extrabold text-xs flex flex-col items-center justify-center active:scale-95"
                style={{ touchAction: 'none' }}
              >
                <Disc className="w-4 h-4" />
                <span className="text-[9px] mt-0.5">
                  {inSub ? 'REVERSE' : inPlane || inHeli ? 'AIRBRK' : 'DRIFT'}
                </span>
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchStateChange({ gas: true });
                }}
                onPointerUp={() => onTouchStateChange({ gas: false })}
                onPointerCancel={() => onTouchStateChange({ gas: false })}
                onPointerLeave={() => onTouchStateChange({ gas: false })}
                className="min-w-[58px] min-h-[58px] sm:min-h-[64px] px-3.5 rounded-2xl bg-gradient-to-t from-emerald-700 to-emerald-500 border-2 border-emerald-300 text-slate-950 font-extrabold text-xs shadow-lg active:scale-95"
                style={{ touchAction: 'none' }}
              >
                {inPlane || inHeli || inSub ? 'THROTTLE' : 'GAS'}
              </button>
            </div>
          </div>
        ) : showScubaPad ? (
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchStateChange({ climb: 1 });
                }}
                onPointerUp={() => onTouchStateChange({ climb: 0 })}
                onPointerCancel={() => onTouchStateChange({ climb: 0 })}
                onPointerLeave={() => onTouchStateChange({ climb: 0 })}
                className="min-w-[48px] min-h-[44px] px-2 rounded-2xl bg-cyan-950/90 border-2 border-cyan-400 text-cyan-200 font-extrabold text-[10px] flex flex-col items-center justify-center active:scale-95"
                style={{ touchAction: 'none' }}
                aria-label="Swim up"
              >
                <ArrowUp className="w-4 h-4" />
                <span>UP</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTouchStateChange({ climb: -1 });
                }}
                onPointerUp={() => onTouchStateChange({ climb: 0 })}
                onPointerCancel={() => onTouchStateChange({ climb: 0 })}
                onPointerLeave={() => onTouchStateChange({ climb: 0 })}
                className="min-w-[48px] min-h-[44px] px-2 rounded-2xl bg-teal-950/90 border-2 border-teal-400 text-teal-200 font-extrabold text-[10px] flex flex-col items-center justify-center active:scale-95"
                style={{ touchAction: 'none' }}
                aria-label="Dive deeper"
              >
                <ArrowDown className="w-4 h-4" />
                <span>DIVE</span>
              </button>
            </div>
            <div className="flex flex-wrap justify-end items-end gap-1.5">
              {onToggleDive && (
                <button
                  type="button"
                  onClick={onToggleDive}
                  className="min-w-[50px] min-h-[46px] px-2.5 rounded-2xl bg-cyan-500 text-slate-950 border border-cyan-200 font-extrabold text-[10px] flex flex-col items-center justify-center active:scale-95"
                >
                  <Waves className="w-4 h-4" />
                  <span>{isDiving ? 'SURFACE' : 'SCUBA'}</span>
                </button>
              )}
              {contextButtonText && (
                <button
                  type="button"
                  onClick={onToggleVehicle}
                  className="min-w-[50px] min-h-[46px] px-2.5 rounded-2xl bg-yellow-400 text-slate-950 border border-yellow-200 font-extrabold text-[10px] flex flex-col items-center justify-center active:scale-95"
                >
                  <DoorOpen className="w-4 h-4" />
                  <span className="uppercase">{contextButtonText}</span>
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onShootOnce();
                  onTouchStateChange({ shooting: true });
                }}
                onPointerUp={() => onTouchStateChange({ shooting: false })}
                onPointerCancel={() => onTouchStateChange({ shooting: false })}
                onPointerLeave={() => onTouchStateChange({ shooting: false })}
                className="min-w-[60px] min-h-[60px] rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 border-2 border-cyan-200 text-slate-950 font-extrabold text-xs shadow-lg flex flex-col items-center justify-center active:scale-95"
                style={{ touchAction: 'none' }}
                aria-label="Fire speargun"
              >
                <Crosshair className="w-5 h-5" />
                <span className="text-[9px] mt-0.5">SPEAR</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-end gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onToggleVehicle}
              className={`min-w-[48px] min-h-[48px] px-2.5 rounded-2xl border font-bold text-xs flex flex-col items-center justify-center active:scale-95 ${
                contextButtonText
                  ? 'bg-yellow-400 text-slate-950 border-yellow-200 shadow-lg'
                  : 'bg-slate-950/85 border-cyan-400/40 text-cyan-300'
              }`}
              aria-label={contextButtonText || 'Enter vehicle or building'}
            >
              {contextButtonText && contextButtonText !== 'Drive' ? (
                <DoorOpen className="w-4 h-4" />
              ) : (
                <Car className="w-4 h-4" />
              )}
              <span className="text-[9px] mt-0.5 uppercase font-extrabold">
                {contextButtonText || 'CAR'}
              </span>
            </button>

            {!inInterior && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const next = !sprintLocked;
                    setSprintLocked(next);
                    onTouchStateChange({ sprint: next });
                  }}
                  className={`min-w-[46px] min-h-[46px] px-2.5 rounded-2xl border font-bold text-xs flex flex-col items-center justify-center active:scale-95 ${
                    sprintLocked
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-950/85 border-slate-700 text-slate-200'
                  }`}
                  aria-label="Toggle sprint"
                >
                  <Zap className="w-4 h-4" />
                  <span className="text-[9px] mt-0.5">RUN</span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onShootOnce();
                    onTouchStateChange({ shooting: true });
                  }}
                  onPointerUp={() => onTouchStateChange({ shooting: false })}
                  onPointerCancel={() => onTouchStateChange({ shooting: false })}
                  onPointerLeave={() => onTouchStateChange({ shooting: false })}
                  className="min-w-[62px] min-h-[62px] sm:min-w-[66px] sm:min-h-[66px] rounded-full bg-gradient-to-br from-pink-600 to-rose-600 border-2 border-pink-300 text-white font-extrabold text-xs shadow-[0_0_24px_rgba(255,42,133,0.55)] flex flex-col items-center justify-center active:scale-95"
                  style={{ touchAction: 'none' }}
                  aria-label="Fire weapon"
                >
                  <Crosshair className="w-5 h-5" />
                  <span className="text-[9px] mt-0.5">FIRE</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
