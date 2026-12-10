/**
 * 1980s Vice City Business, Smuggling, Dive Gear, Couture & Enforcement Modals
 * - Ammu-Vice Gun Shop (Firearms + Melee Knives + Dive Gear Upgrade)
 * - Sunshine Motors Showroom (Cars/4x4, Boats/Yachts, Aircraft/F-16)
 * - Vice Burger / Tropicana Taco Fast-Food Diner
 * - Havana Sea & Air Smuggling Terminal
 * - Local Enforcement Payoff & Friendly Patrol Desk
 * - SideBusinessModal (Record Studio, Import Brokerage, Dive Marina, Couture Boutique)
 * - WardrobeBoutiqueModal (7 Outfits + Military BDU + Wetsuit + Velvet Jacket)
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { OutfitId } from '../game/types';
import { ResponsiveSheet } from './ResponsiveSheet';
import { SafeViceImage, VICE_ARTWORK, WeaponIllustration } from './ViceArtwork';
import {
  Anchor,
  Briefcase,
  Car,
  Crosshair,
  Plane,
  Shield,
  ShieldAlert,
  Shirt,
  Utensils,
  Users,
  Waves,
  X,
} from 'lucide-react';

// --- 1. AMMU-VICE GUN SHOP, BLADES & DIVE RIG ---
export const GunShopModal: React.FC<{
  onClose: () => void;
  initialFocus?: 'weapons' | 'dive_gear';
  onWeaponChanged?: () => void;
}> = ({ onClose, initialFocus = 'weapons', onWeaponChanged }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const [tab, setTab] = useState<'weapons' | 'dive_gear'>(initialFocus);
  const firearmOrder = ['pistol', 'uzi', 'shotgun', 'm16'] as const;
  const knifeOrder = ['switchblade', 'combat_knife', 'machete'] as const;

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-red-500/40">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-red-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          {tab === 'dive_gear' ? (
            <Waves className="w-5 h-5 text-cyan-400" />
          ) : (
            <Crosshair className="w-5 h-5 text-red-400" />
          )}
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              {tab === 'dive_gear' ? 'Biscayne Reef Dive Rig & Armory' : 'Ammu-Vice Armory, Blades & Dive Gear'}
            </h2>
            <p className="text-[11px] text-slate-400">
              Clean Cash: <span className="text-emerald-400 font-bold tabular-nums">${gameState.player.cleanCash.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Armory"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-slate-800 bg-slate-900/60 shrink-0">
        <button
          type="button"
          onClick={() => setTab('weapons')}
          className={`flex-1 min-h-[44px] text-xs font-bold ${
            tab === 'weapons' ? 'text-red-400 border-b-2 border-red-500 bg-red-500/10' : 'text-slate-400'
          }`}
        >
          Firearms & Knives
        </button>
        <button
          type="button"
          onClick={() => setTab('dive_gear')}
          className={`flex-1 min-h-[44px] text-xs font-bold ${
            tab === 'dive_gear' ? 'text-cyan-300 border-b-2 border-cyan-400 bg-cyan-500/10' : 'text-slate-400'
          }`}
        >
          Scuba Rebreather (Lv.{gameState.scuba.diveGearLevel})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        <div className="relative h-28 rounded-xl overflow-hidden border border-slate-800">
          <SafeViceImage
            src={tab === 'dive_gear' ? VICE_ARTWORK.biscayneMarina : VICE_ARTWORK.fortBiscayne}
            alt={tab === 'dive_gear' ? 'Biscayne Reef Dive Rig' : 'Fort Biscayne Armory'}
            className="w-full h-full object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-2.5 left-3 text-xs font-mono uppercase tracking-wider text-amber-300">
            {tab === 'dive_gear' ? 'BISCAYNE BAY REEF & SALVAGE GEAR' : 'AMMU-VICE TACTICAL ORDNANCE & BLADES'}
          </div>
        </div>

        {banner && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        {tab === 'dive_gear' ? (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Biscayne Scuba Rebreather</h3>
                  <p className="text-xs text-cyan-300">
                    Current Rig: Level {gameState.scuba.diveGearLevel} · Max Oxygen {gameState.scuba.maxOxygen}s
                  </p>
                </div>
                <Waves className="w-6 h-6 text-cyan-400" />
              </div>
              <p className="text-xs text-slate-300">
                Press <strong className="text-cyan-300">[F]</strong> in Biscayne Bay or off a stopped boat to dive beneath the reefs, explore shipwrecks, and crack sunken salvage crates (<strong className="text-amber-300">[E]</strong>).
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Tank O2</div>
                  <div className="font-bold text-cyan-300 font-mono">{gameState.scuba.maxOxygen}s</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Salvage Crates</div>
                  <div className="font-bold text-emerald-400 font-mono">{gameState.scuba.salvageCollected}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Gear Level</div>
                  <div className="font-bold text-amber-300 font-mono">{gameState.scuba.diveGearLevel} / 3</div>
                </div>
              </div>
              <button
                type="button"
                disabled={gameState.scuba.diveGearLevel >= 3}
                onClick={() => {
                  const res = gameState.upgradeDiveGear();
                  setBanner(res.message);
                }}
                className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-45 text-white font-extrabold text-xs"
              >
                {gameState.scuba.diveGearLevel >= 3
                  ? 'Maxed Out (Deep-Sea Syndicate Rebreather · 240s O2)'
                  : `Upgrade Scuba Rebreather ($${(gameState.scuba.diveGearLevel === 1 ? 6500 : 14500).toLocaleString()})`}
              </button>

              {gameState.player.weapons.speargun && (
                <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">Reef Speargun [8]</div>
                    <div className="text-[11px] text-cyan-300 font-mono tabular-nums">
                      Spears: {gameState.player.weapons.speargun.ammo}/{gameState.player.weapons.speargun.maxAmmo}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={gameState.player.weapons.speargun.ammo >= gameState.player.weapons.speargun.maxAmmo}
                      onClick={() => {
                        if (gameState.buyWeaponAmmo('speargun')) setBanner('Loaded Reef Speargun bolts!');
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-cyan-600 disabled:opacity-45 text-white font-bold text-xs"
                    >
                      +Spears ($350)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameState.player.activeWeapon = 'speargun';
                        onWeaponChanged?.();
                        gameState.notify();
                        setBanner('Equipped Reef Speargun [8]!');
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-bold text-xs"
                    >
                      Equip
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Kevlar Vest Station */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-cyan-500/35 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Heavy Kevlar Ballistic Vest</h3>
                <p className="text-xs text-cyan-300">
                  Current Armor: <span className="font-mono tabular-nums">{Math.round(gameState.player.armor)}/{gameState.player.maxArmor}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={gameState.player.armor >= gameState.player.maxArmor || gameState.player.cleanCash < 950}
                onClick={() => {
                  if (gameState.buyKevlarArmor()) setBanner('Fitted fresh Kevlar Ballistic Vest!');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cyan-500 disabled:opacity-40 text-slate-950 font-extrabold text-xs whitespace-nowrap"
              >
                Refill ($950)
              </button>
            </div>

            {/* Firearms Catalog */}
            <div className="space-y-2.5">
              {firearmOrder.map((key) => {
                const w = gameState.player.weapons[key];
                if (!w) return null;
                const ammoCost = Math.floor(w.price * 0.25);
                const isEquipped = gameState.player.activeWeapon === key;
                return (
                  <div
                    key={key}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isEquipped ? 'bg-slate-900 border-amber-400/60' : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                        <WeaponIllustration type={w.type} className="w-12 h-6 text-amber-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{w.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                          DMG {w.damage} · AMMO {w.ammo}/{w.maxAmmo}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={w.ammo >= w.maxAmmo || gameState.player.cleanCash < ammoCost}
                        onClick={() => {
                          if (gameState.buyWeaponAmmo(key)) setBanner(`Loaded ${w.name} ammunition!`);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-bold text-xs whitespace-nowrap"
                      >
                        +Ammo (${ammoCost})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameState.player.activeWeapon = key;
                          soundEngine.playCasinoCard();
                          onWeaponChanged?.();
                          gameState.notify();
                          setBanner(`Equipped ${w.name}`);
                        }}
                        className={`min-h-[44px] px-3.5 rounded-xl font-bold text-xs whitespace-nowrap ${
                          isEquipped
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        }`}
                      >
                        {isEquipped ? 'Equipped' : 'Equip'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Silent Melee Knives */}
            <div className="pt-2 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-pink-300">
                Silent Close-Quarters Knives (Zero Police Gunfire Heat)
              </div>
              {knifeOrder.map((key) => {
                const w = gameState.player.weapons[key];
                if (!w) return null;
                const isEquipped = gameState.player.activeWeapon === key;
                const owned = w.ammo > 0;
                return (
                  <div
                    key={key}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isEquipped ? 'bg-slate-900 border-pink-400/70' : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                        <WeaponIllustration type="knife" className="w-12 h-6 text-pink-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{w.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                          DMG {w.damage} · Reach {w.range}m · Silent Melee
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!owned && gameState.player.cleanCash < w.price}
                      onClick={() => {
                        if (gameState.buyWeaponAmmo(key)) {
                          onWeaponChanged?.();
                          setBanner(`Equipped ${w.name}!`);
                        }
                      }}
                      className={`min-h-[44px] px-4 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 ${
                        isEquipped
                          ? 'bg-pink-500 text-white'
                          : owned
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                          : 'bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white'
                      }`}
                    >
                      {isEquipped ? 'Equipped' : owned ? 'Equip Blade' : `Buy ($${w.price.toLocaleString()})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </ResponsiveSheet>
  );
};

// --- 2. SUNSHINE MOTORS SHOWROOM (CARS, SUVS, BOATS & AIRCRAFT) ---
export const CarDealershipModal: React.FC<{
  onClose: () => void;
  onVehicleChanged: () => void;
}> = ({ onClose, onVehicleChanged }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'land' | 'boat' | 'plane'>('all');

  const filteredVehicles = gameState.vehicles.filter((v) => {
    if (filter === 'boat') return v.type === 'boat';
    if (filter === 'plane') return v.type === 'plane';
    if (filter === 'land') return v.type !== 'boat' && v.type !== 'plane';
    return true;
  });

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-cyan-500/40">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Car className="w-5 h-5 text-cyan-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Sunshine Motors & Fleet Brokers '86
            </h2>
            <p className="text-[11px] text-slate-400">
              Clean Cash: <span className="text-emerald-400 font-bold tabular-nums">${gameState.player.cleanCash.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Showroom"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-slate-800 bg-slate-900/60 overflow-x-auto shrink-0">
        {[
          { id: 'all' as const, label: 'All Fleet' },
          { id: 'land' as const, label: 'Cars & 4x4' },
          { id: 'boat' as const, label: 'Boats & Yachts' },
          { id: 'plane' as const, label: 'Planes & F-16' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`flex-1 min-h-[42px] px-3 text-xs font-bold whitespace-nowrap ${
              filter === t.id ? 'text-cyan-300 border-b-2 border-cyan-400 bg-cyan-500/10' : 'text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-slate-950">
        <div className="relative h-28 rounded-xl overflow-hidden border border-cyan-500/25">
          <SafeViceImage
            src={
              filter === 'boat'
                ? VICE_ARTWORK.biscayneMarina
                : filter === 'plane'
                ? VICE_ARTWORK.fortBiscayne
                : VICE_ARTWORK.commerceStrip
            }
            alt="Sunshine Motors Fleet Showroom"
            className="w-full h-full object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-2.5 left-3 text-xs font-mono uppercase tracking-wider text-cyan-300">
            {filter === 'boat'
              ? 'BISCAYNE MARINA VESSELS'
              : filter === 'plane'
              ? 'MIA & FORT BISCAYNE AIRCRAFT'
              : "1986 EXOTIC SHOWROOM & 4X4 FLEET"}
          </div>
        </div>

        {banner && (
          <div className="px-3 py-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-xs text-cyan-200">
            {banner}
          </div>
        )}

        {filteredVehicles.map((v) => {
          const isActive = gameState.activeVehicleId === v.id;
          const unitLabel = v.type === 'boat' || v.type === 'plane' ? 'KTS' : 'MPH';
          const speedVal = v.type === 'boat' || v.type === 'plane' ? v.maxSpeed : Math.round(v.maxSpeed * 2.05);
          return (
            <div
              key={v.id}
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isActive ? 'bg-slate-900 border-cyan-400' : 'bg-slate-900/75 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl border border-white/25 shrink-0 flex items-center justify-center text-[10px] font-bold uppercase text-white/90 shadow-inner"
                  style={{ backgroundColor: v.color }}
                >
                  {v.type === 'boat' ? 'SEA' : v.type === 'plane' ? 'AIR' : 'CAR'}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">{v.name}</div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                    TOP {speedVal} {unitLabel} · ACCEL {v.accel} · ARMOR {v.maxHealth}
                    {v.variant ? ` · ${v.variant.replace('_', ' ').toUpperCase()}` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!v.owned && gameState.player.cleanCash < v.price}
                onClick={() => {
                  if (gameState.buyVehicle(v.id)) {
                    onVehicleChanged();
                    setBanner(
                      v.type === 'boat' || v.type === 'plane'
                        ? `${v.name} registered to your Vice fleet!`
                        : `${v.name} keys handed over! Parked outside.`
                    );
                  }
                }}
                className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950'
                    : v.owned
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    : 'bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white'
                }`}
              >
                {isActive ? 'Active Ride' : v.owned ? 'Select Ride' : `Buy ($${v.price.toLocaleString()})`}
              </button>
            </div>
          );
        })}
      </div>
    </ResponsiveSheet>
  );
};

// --- 3. 1980S FAST-FOOD DINERS ---
export const FastFoodModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const isTaco = gameState.currentInterior === 'diner_east';

  const menu = isTaco
    ? [
        { name: 'Cuban Cafecito & Pastelito', desc: '+25 Health boost', cost: 65, hp: 25, arm: 0 },
        { name: 'Tropicana Triple Carne Combo', desc: '+55 Health + 15 Armor', cost: 160, hp: 55, arm: 15 },
        { name: 'El Jefe Family Platter', desc: 'Full Health + 50 Armor', cost: 450, hp: 100, arm: 50 },
      ]
    : [
        { name: 'Neon Milkshake & Fries', desc: '+25 Health boost', cost: 65, hp: 25, arm: 0 },
        { name: 'Vice Double Smash Burger', desc: '+55 Health + 15 Armor', cost: 160, hp: 55, arm: 15 },
        { name: '80s Drive-In Feast', desc: 'Full Health + 50 Armor', cost: 450, hp: 100, arm: 50 },
      ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-lg" accentBorderClass="border-amber-400/40">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-amber-400/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Utensils className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              {isTaco ? 'Tropicana Taco Express' : 'Vice Burger & Shakes'}
            </h2>
            <p className="text-[11px] text-slate-400">
              HP {Math.round(gameState.player.health)}/100 · Clean ${gameState.player.cleanCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Diner"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-slate-950">
        {banner && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        {menu.map((item) => (
          <div
            key={item.name}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{item.name}</div>
              <div className="text-xs text-amber-300">{item.desc}</div>
            </div>
            <button
              type="button"
              disabled={gameState.player.cleanCash < item.cost}
              onClick={() => {
                if (gameState.buyFastFoodMeal(item.cost, item.hp, item.arm)) {
                  setBanner(`Served ${item.name}!`);
                }
              }}
              className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-xs whitespace-nowrap shrink-0"
            >
              Order (${item.cost})
            </button>
          </div>
        ))}
      </div>
    </ResponsiveSheet>
  );
};

// --- 4. HAVANA SMUGGLING RUNS (SEA FLEET & AIRPORT FLEET) ---
export const HavanaSmuggleModal: React.FC<{
  initialMode: 'sea_boat' | 'air_plane';
  onClose: () => void;
  onLaunchSmuggle: (
    mode: 'sea_boat' | 'air_plane',
    direction: 'to_havana' | 'from_havana',
    cargoName: string,
    buyInCost: number,
    payoutClean: number,
    payoutDirty: number,
    vehicleId?: string
  ) => boolean;
}> = ({ initialMode, onClose, onLaunchSmuggle }) => {
  const [mode, setMode] = useState<'sea_boat' | 'air_plane'>(initialMode);
  const [direction, setDirection] = useState<'to_havana' | 'from_havana'>('to_havana');
  const [selectedCraftId, setSelectedCraftId] = useState<string>(
    initialMode === 'air_plane' ? 'plane_cessna' : 'boat_marina'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const seaFleet = [
    { id: 'boat_marina', name: "Scarab '86 Speedboat", spec: '54 KTS · Fast Cutter' },
    { id: 'boat_dive_rig', name: 'Biscayne Reef Dive Cruiser', spec: '48 KTS · Scuba Rig' },
    { id: 'boat_gunboat', name: 'Fort Biscayne Gunboat', spec: '62 KTS · Armored Patrol' },
    { id: 'boat_yacht', name: 'Biscayne Motor Yacht', spec: '38 KTS · Heavy Deck' },
    { id: 'boat_yacht_vip', name: 'Biscayne Mega Yacht VIP', spec: '42 KTS · Luxury Deck' },
    { id: 'boat_catamaran', name: 'Key West Speed Catamaran', spec: '68 KTS · Twin Hull' },
    { id: 'boat_island', name: 'Harbor Interceptor Skiff', spec: '62 KTS · Agile Hull' },
    { id: 'boat_havana', name: 'Malecón Smuggler Skiff', spec: '60 KTS · Havana Pier' },
  ];

  const airFleet = [
    { id: 'plane_cessna', name: 'Cessna 310 Smuggler', spec: '68 KTS · Twin Prop' },
    { id: 'plane_seaplane', name: 'Dodo Beaver Seaplane', spec: '58 KTS · Amphibious' },
    { id: 'plane_floatplane', name: 'Amphibious Floatplane Elite', spec: '65 KTS · Open Water' },
    { id: 'plane_learjet', name: "Vice Learjet '86", spec: '94 KTS · Twin Jet' },
    { id: 'plane_gulfstream', name: 'Gulfstream IV Executive Jet', spec: '115 KTS · Executive Jet' },
    { id: 'plane_military_jet', name: 'F-16 Biscayne Interceptor', spec: '132 KTS · Supersonic' },
    { id: 'plane_havana', name: 'Havana Charter Cessna', spec: '70 KTS · Havana Strip' },
  ];

  const activeFleet = mode === 'sea_boat' ? seaFleet : airFleet;

  const routes = [
    {
      cargo: 'Cohiba Reserve Cigar Crates',
      buyIn: 1500,
      clean: 4500,
      dirty: 2500,
      tag: 'Low Heat',
    },
    {
      cargo: 'Untaxed Havana Club & Arms',
      buyIn: 4500,
      clean: 8500,
      dirty: 9500,
      tag: 'Medium Heat',
    },
    {
      cargo: 'Colombian Pure Shipment',
      buyIn: 10000,
      clean: 16000,
      dirty: 26000,
      tag: 'High Customs Heat',
    },
  ];

  const handleLaunch = (r: (typeof routes)[number]) => {
    const ok = onLaunchSmuggle(mode, direction, r.cargo, r.buyIn, r.clean, r.dirty, selectedCraftId);
    if (ok) {
      onClose();
    } else {
      setErrorMsg(
        gameState.smuggleRun.active
          ? 'Finish your active Havana run first!'
          : 'Insufficient cash for cargo buy-in!'
      );
    }
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-xl" accentBorderClass="border-cyan-400/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          {mode === 'sea_boat' ? (
            <Anchor className="w-5 h-5 text-cyan-400" />
          ) : (
            <Plane className="w-5 h-5 text-pink-400" />
          )}
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Havana Smuggling Operations
            </h2>
            <p className="text-[11px] text-slate-400">
              Multi-waypoint runs with USCG pursuit & Purity bonus
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Smuggling"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        <div className="relative h-28 rounded-xl overflow-hidden border border-cyan-500/25">
          <SafeViceImage
            src={mode === 'sea_boat' ? VICE_ARTWORK.biscayneMarina : VICE_ARTWORK.havanaMalecon}
            alt="Havana Smuggling Operations"
            className="w-full h-full object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-2.5 left-3 text-xs font-mono uppercase tracking-wider text-cyan-300">
            {mode === 'sea_boat' ? 'STRAITS OF FLORIDA SEA CORRIDOR' : 'HAVANA–MIAMI AIR CHARTER'}
          </div>
        </div>

        {errorMsg && (
          <div className="px-3 py-2 rounded-xl bg-red-950/75 border border-red-500/40 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('sea_boat');
              setSelectedCraftId('boat_marina');
            }}
            className={`min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border ${
              mode === 'sea_boat'
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900 text-slate-300 border-slate-700'
            }`}
          >
            <Anchor className="w-4 h-4" /> Sea Smuggling Fleet
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('air_plane');
              setSelectedCraftId('plane_cessna');
            }}
            className={`min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border ${
              mode === 'air_plane'
                ? 'bg-pink-500 text-white border-pink-300'
                : 'bg-slate-900 text-slate-300 border-slate-700'
            }`}
          >
            <Plane className="w-4 h-4" /> MIA Air Fleet
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {activeFleet.map((craft) => (
            <button
              key={craft.id}
              type="button"
              onClick={() => setSelectedCraftId(craft.id)}
              className={`min-h-[46px] p-2 rounded-xl text-left border transition-colors ${
                selectedCraftId === craft.id
                  ? 'bg-slate-900 border-cyan-400 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="text-[11px] font-bold truncate">{craft.name}</div>
              <div className="text-[10px] text-cyan-300 truncate">{craft.spec}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDirection('to_havana')}
            className={`min-h-[44px] rounded-xl font-bold text-xs border ${
              direction === 'to_havana'
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-slate-900 text-slate-300 border-slate-700'
            }`}
          >
            Miami -&gt; Havana
          </button>
          <button
            type="button"
            onClick={() => setDirection('from_havana')}
            className={`min-h-[44px] rounded-xl font-bold text-xs border ${
              direction === 'from_havana'
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-slate-900 text-slate-300 border-slate-700'
            }`}
          >
            Havana -&gt; Miami
          </button>
        </div>

        <div className="space-y-2.5 pt-1">
          {routes.map((r) => (
            <div
              key={r.cargo}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{r.cargo}</div>
                <div className="text-[11px] text-emerald-400 font-mono tabular-nums">
                  +${r.clean.toLocaleString()} Clean · +${r.dirty.toLocaleString()} Dirty · {r.tag}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleLaunch(r)}
                className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-xs whitespace-nowrap shrink-0"
              >
                Launch (${r.buyIn.toLocaleString()})
              </button>
            </div>
          ))}
        </div>
      </div>
    </ResponsiveSheet>
  );
};

// --- 5. LOCAL ENFORCEMENT PAYOFF & FRIENDLY SYNDICATE PATROLS ---
export const EnforcementModal: React.FC<{
  onClose: () => void;
  onDeployPatrol: () => void;
}> = ({ onClose, onDeployPatrol }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const immunitySecs = gameState.getPrecinctImmunitySeconds();
  const bribeCost = Math.max(2500, gameState.player.wantedLevel * 4500);
  const hiredAccountants = gameState.accountants.filter((a) => a.hired);

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-lg" accentBorderClass="border-purple-500/40">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-purple-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-purple-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Local Enforcement & Patrols
            </h2>
            <p className="text-[11px] text-slate-400">
              Clean Cash: <span className="text-emerald-400 font-bold tabular-nums">${gameState.player.cleanCash.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Enforcement"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        {banner && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/35 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">CPA Police Payoff Desk (28% Discount)</span>
            <span className="text-[11px] font-mono text-emerald-400">
              {hiredAccountants.length} CPA Ready
            </span>
          </div>
          {hiredAccountants.length === 0 ? (
            <p className="text-xs text-slate-400">
              Hire an Accountant in Vice Exchange -&gt; Broker CPAs to automate discounted police payoffs & 60s precinct retainers.
            </p>
          ) : (
            <div className="space-y-2">
              {hiredAccountants.map((acc) => (
                <div key={acc.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <strong className="text-cyan-300">{acc.name}</strong>
                    <span className="text-slate-400 tabular-nums">
                      Mode: {acc.policePayoffMode.replace('_', ' ')} · Paid ${acc.policePaidTotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const res = gameState.executeAccountantPolicePayoff(acc.id, 'clear');
                        setBanner(res.message);
                      }}
                      className="min-h-[40px] rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                    >
                      CPA Clear Stars
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = gameState.executeAccountantPolicePayoff(acc.id, 'retainer');
                        setBanner(res.message);
                      }}
                      className="min-h-[40px] rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
                    >
                      CPA 60s Immunity
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Clear Active Wanted Stars</span>
            <span className="text-sm font-bold text-red-400">
              {'★'.repeat(gameState.player.wantedLevel) || 'CLEAR'}
            </span>
          </div>
          <button
            type="button"
            disabled={gameState.player.wantedLevel === 0 || gameState.player.cleanCash < bribeCost}
            onClick={() => {
              if (gameState.payOffCops()) setBanner('Wanted stars wiped off the precinct blotter.');
            }}
            className="w-full min-h-[46px] rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-bold text-xs"
          >
            Pay Precinct Captain (${bribeCost.toLocaleString()} Clean)
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/35 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">60s Police Blind-Eye Immunity</span>
            <span className="text-xs font-mono text-cyan-400 tabular-nums">
              {immunitySecs > 0 ? `${immunitySecs}s ACTIVE` : 'OFF'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Metro-Dade patrols ignore red lights, customs smuggle launches, and street heat for 60 seconds.
          </p>
          <button
            type="button"
            disabled={gameState.player.cleanCash < 6000}
            onClick={() => {
              if (gameState.buyPrecinctImmunity(6000)) {
                setBanner('60s Precinct Blind-Eye Immunity activated!');
              }
            }}
            className="w-full min-h-[46px] rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <Shield className="w-4 h-4" /> Wire Enforcement Retainer ($6,000 Clean)
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-pink-500/35 space-y-2.5">
          <div className="text-sm font-bold text-white">Deploy Syndicate Patrol Squad</div>
          <p className="text-xs text-slate-400">
            Station 2 armed friendly Vice Enforcers nearby to secure your district and fight rival gangs.
          </p>
          <button
            type="button"
            disabled={gameState.player.cleanCash < 3500}
            onClick={() => {
              if (!gameState.chargePatrolSquadFee(3500)) return;
              onDeployPatrol();
              setBanner('Friendly Syndicate Patrol Squad deployed!');
            }}
            className="w-full min-h-[46px] rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Users className="w-4 h-4" /> Deploy Patrol Squad ($3,500 Clean)
          </button>
        </div>
      </div>
    </ResponsiveSheet>
  );
};

// --- 6. SIDE BUSINESS OPERATIONS DESK ---
export const SideBusinessModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const sideIds = [
    'prop_record_studio',
    'prop_import_brokerage',
    'prop_dive_marina',
    'prop_couture_boutique',
    'prop_dive_bar',
    'prop_race_track',
    'prop_football_stadium',
  ];
  const sideProps = gameState.properties.filter((p) => sideIds.includes(p.id));

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-emerald-500/40">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-emerald-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Briefcase className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Syndicate Side Business Operations
            </h2>
            <p className="text-[11px] text-slate-400">
              Clean ${gameState.player.cleanCash.toLocaleString()} · Dirty ${gameState.player.dirtyCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Side Business"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        {banner && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        {sideProps.map((prop) => (
          <div
            key={prop.id}
            className={`rounded-xl border overflow-hidden ${
              prop.owned ? 'bg-slate-900 border-emerald-500/45' : 'bg-slate-900/70 border-slate-800'
            }`}
          >
            <div className="relative h-24 w-full overflow-hidden border-b border-slate-800">
              <SafeViceImage
                src={prop.image}
                alt={prop.name}
                fallbackLabel={prop.name}
                className="w-full h-full object-cover brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/25 to-transparent" />
            </div>
            <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{prop.name}</h3>
                <p className="text-[11px] text-cyan-300">{prop.location}</p>
                <p className="text-xs text-slate-300 mt-1">{prop.description}</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                +${prop.incomeRate}/min
              </span>
            </div>

            {prop.owned ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
                <div className="text-slate-300 tabular-nums">
                  Vault: <strong className="text-emerald-400">${prop.stashCleanCash.toLocaleString()} Clean</strong> ·{' '}
                  <strong className="text-red-400">${prop.stashDirtyCash.toLocaleString()} Dirty</strong>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (gameState.depositPropertyDirty(prop.id, 5000)) {
                        setBanner(`Moved $5,000 dirty into ${prop.name} books.`);
                      } else {
                        setBanner('Need $5,000 dirty cash.');
                      }
                    }}
                    className="min-h-[38px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
                  >
                    Wash $5k
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const got = gameState.collectPropertyStash(prop.id);
                      setBanner(got > 0 ? `Collected $${got.toLocaleString()} clean cash!` : 'Vault clean balance is empty.');
                    }}
                    className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                  >
                    Collect
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={gameState.player.cleanCash < prop.price}
                onClick={() => {
                  if (gameState.buyProperty(prop.id)) {
                    setBanner(`Acquired ${prop.name}! Passive revenue & laundering active.`);
                  }
                }}
                className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-xs"
              >
                Acquire Front (${prop.price.toLocaleString()} Clean · Launder ${prop.launderRate}/min)
              </button>
            )}
            </div>
          </div>
        ))}
      </div>
    </ResponsiveSheet>
  );
};

// --- 7. VICE COUTURE WARDROBE BOUTIQUE ---
export const WardrobeBoutiqueModal: React.FC<{
  onClose: () => void;
  onOutfitUpdated: () => void;
}> = ({ onClose, onOutfitUpdated }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const catalog: Array<{ id: OutfitId; name: string; cost: number; desc: string }> = [
    { id: 'white_suit', name: 'White Silk Suit (Montana)', cost: 0, desc: 'Classic 1986 Miami kingpin tailoring.' },
    { id: 'tuxedo', name: 'Midnight Black Tuxedo', cost: 0, desc: 'Formal Babylon & high-stakes lounge attire.' },
    { id: 'hawaiian', name: 'South Beach Floral Shirt', cost: 0, desc: 'Breezy Ocean Drive casual cover.' },
    { id: 'vest', name: 'Tactical Enforcer Vest', cost: 0, desc: 'Reinforced raid gear for turf clashes.' },
    { id: 'velvet_jacket', name: 'Burgundy Velvet Club Jacket', cost: 6200, desc: 'Custom couture cut for Miami & Havana VIP nights.' },
    { id: 'wetsuit', name: 'Biscayne Scuba Wetsuit', cost: 2800, desc: 'Neoprene dive suit engineered for underwater salvage.' },
    { id: 'military_bdu', name: 'Fort Biscayne Tactical BDU', cost: 9500, desc: 'Grants stealth gate clearance inside Fort Biscayne base.' },
  ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-xl" accentBorderClass="border-pink-400/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Shirt className="w-5 h-5 text-pink-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Vice Couture Designer Boutique
            </h2>
            <p className="text-[11px] text-slate-400">
              Clean Cash: <span className="text-emerald-400 font-bold tabular-nums">${gameState.player.cleanCash.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Couture Boutique"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 bg-slate-950">
        {banner && (
          <div className="px-3 py-2 rounded-xl bg-pink-950/70 border border-pink-500/40 text-xs text-pink-200">
            {banner}
          </div>
        )}

        {catalog.map((item) => {
          const owned = gameState.player.ownedOutfits.includes(item.id);
          const active = gameState.player.outfit === item.id;
          return (
            <div
              key={item.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                active ? 'bg-slate-900 border-pink-400' : 'bg-slate-900/75 border-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{item.name}</div>
                <div className="text-xs text-cyan-300">{item.desc}</div>
              </div>
              <button
                type="button"
                disabled={!owned && gameState.player.cleanCash < item.cost}
                onClick={() => {
                  if (owned) {
                    gameState.setOutfit(item.id);
                    onOutfitUpdated();
                    soundEngine.playCasinoWin();
                    setBanner(`Equipped ${item.name} (-2 Wanted Stars)!`);
                  } else if (gameState.buyOutfit(item.id, item.cost)) {
                    onOutfitUpdated();
                    setBanner(`Purchased & tailored ${item.name}!`);
                  }
                }}
                className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : owned
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    : 'bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white'
                }`}
              >
                {active ? 'Active' : owned ? 'Wear' : `Buy ($${item.cost.toLocaleString()})`}
              </button>
            </div>
          );
        })}
      </div>
    </ResponsiveSheet>
  );
};
