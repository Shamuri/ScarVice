/**
 * Radial / Quadrant Weapon Wheel Overlay ([Q] / [Tab] or HUD Tap)
 * Supports all 7 weapons: 4 firearms + 3 silent melee knives.
 */

import React, { useState } from 'react';
import { Crosshair, ShieldAlert, ShoppingBag, X } from 'lucide-react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { WeaponIllustration } from './ViceArtwork';

interface WeaponWheelProps {
  isOpen: boolean;
  onClose: () => void;
  onWeaponChanged?: () => void;
}

const WEAPON_ORDER = [
  'fists',
  'pistol',
  'uzi',
  'shotgun',
  'm16',
  'switchblade',
  'combat_knife',
  'machete',
  'speargun',
] as const;

export const WeaponWheel: React.FC<WeaponWheelProps> = ({ isOpen, onClose, onWeaponChanged }) => {
  const [selectedId, setSelectedId] = useState<string>(gameState.player.activeWeapon);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeWeapon = gameState.player.weapons[selectedId] || gameState.player.weapons.pistol;
  const ammoCost = activeWeapon.isMelee ? activeWeapon.price : Math.floor(activeWeapon.price * 0.25);

  const equipWeapon = (id: string) => {
    const w = gameState.player.weapons[id];
    if (!w) return;
    if (w.isMelee && w.ammo === 0) {
      setSelectedId(id);
      setFeedback(`Unlock ${w.name} below for $${w.price.toLocaleString()} clean cash.`);
      return;
    }
    setSelectedId(id);
    gameState.player.activeWeapon = id;
    if (w.type === 'fists') soundEngine.playPunch();
    else if (w.isMelee) soundEngine.playKnifeSlash();
    else soundEngine.playCasinoCard();
    onWeaponChanged?.();
    gameState.notify();
    onClose();
  };

  const handleBuyAmmoOrBlade = (id: string) => {
    const ok = gameState.buyWeaponAmmo(id);
    if (ok) {
      const w = gameState.player.weapons[id];
      onWeaponChanged?.();
      setFeedback(w.isMelee ? `Unlocked & equipped ${w.name}!` : `Loaded fresh magazines for ${w.name}`);
    } else {
      setFeedback('Need more clean cash to purchase this equipment.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-slate-950 border-2 border-amber-400/50 shadow-[0_0_50px_rgba(251,191,36,0.2)] p-4 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Crosshair className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-amber-300 font-display">
                Vice Armory, Fists & Melee Wheel
              </h2>
              <p className="text-[11px] text-slate-400">
                Keys [0–8] · Equip bare knuckles, firearms, knives, or speargun · [Q] or [Esc] to close
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center"
            aria-label="Close weapon wheel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 9-Slot Armory Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {WEAPON_ORDER.map((key, idx) => {
            const w = gameState.player.weapons[key];
            if (!w) return null;
            const isEquipped = gameState.player.activeWeapon === key;
            const isFocused = selectedId === key;
            const isLockedMelee = Boolean(w.isMelee && w.ammo === 0);
            const ammoPct = w.isMelee ? (isLockedMelee ? 0 : 100) : Math.round((w.ammo / w.maxAmmo) * 100);

            return (
              <button
                key={key}
                type="button"
                onMouseEnter={() => setSelectedId(key)}
                onClick={() => equipWeapon(key)}
                className={`relative min-h-[108px] p-3 rounded-2xl border-2 text-left flex flex-col justify-between transition-all active:scale-95 ${
                  isEquipped
                    ? 'bg-gradient-to-br from-amber-950/70 to-slate-900 border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.25)]'
                    : isFocused
                    ? 'bg-slate-900 border-cyan-400/70'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-[10px] font-mono text-slate-300">
                    [{idx}]
                  </span>
                  {isEquipped ? (
                    <span className="text-[10px] font-extrabold uppercase text-amber-300">Equipped</span>
                  ) : w.underwaterOnly ? (
                    <span className="text-[10px] font-bold uppercase text-cyan-300">Reef / Spear</span>
                  ) : w.silent ? (
                    <span className="text-[10px] font-bold uppercase text-cyan-300">
                      {isLockedMelee ? `$${w.price}` : w.type === 'fists' ? 'Brawl' : 'Silent'}
                    </span>
                  ) : null}
                </div>

                <div className="my-1 flex items-center justify-center">
                  <WeaponIllustration
                    type={w.type}
                    className={`w-20 h-8 ${isEquipped ? 'text-amber-300' : w.isMelee ? 'text-pink-300' : 'text-cyan-300'}`}
                  />
                </div>

                <div>
                  <div className="text-xs font-extrabold text-white truncate">{w.name}</div>
                  <div className="flex items-center justify-between text-[11px] font-mono mt-1 tabular-nums">
                    <span className="text-slate-400">DMG {w.damage}</span>
                    <span className={isLockedMelee ? 'text-amber-400 font-bold' : w.ammo > 0 ? 'text-amber-400 font-bold' : 'text-red-400 font-bold'}>
                      {w.isMelee ? (isLockedMelee ? 'LOCKED' : w.type === 'fists' ? 'BRAWL' : 'MELEE') : `${w.ammo}/${w.maxAmmo}`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 mt-1 overflow-hidden">
                    <div
                      className={`h-full ${w.isMelee ? 'bg-cyan-400' : w.ammo > 0 ? 'bg-amber-400' : 'bg-red-500'}`}
                      style={{ width: `${ammoPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Weapon Inspector & Quick Ammo / Blade Purchase */}
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-white">{activeWeapon.name}</div>
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              Range {activeWeapon.range}m · RoF {Math.round(1000 / activeWeapon.fireRate)}/s
              {activeWeapon.underwaterOnly ? ' · Reef Spearfishing' : activeWeapon.silent ? ' · Silent Takedown' : ''}
            </div>
            {feedback && (
              <div className="text-[11px] text-emerald-300 flex items-center gap-1 pt-0.5">
                <ShieldAlert className="w-3.5 h-3.5" /> {feedback}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleBuyAmmoOrBlade(activeWeapon.id)}
            disabled={activeWeapon.isMelee ? activeWeapon.ammo > 0 : activeWeapon.ammo >= activeWeapon.maxAmmo}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {activeWeapon.type === 'fists'
                ? 'Always Equipped'
                : activeWeapon.isMelee
                ? activeWeapon.ammo > 0
                  ? 'Blade Owned'
                  : `Unlock Blade ($${ammoCost.toLocaleString()})`
                : `Buy Ammo ($${ammoCost.toLocaleString()})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
