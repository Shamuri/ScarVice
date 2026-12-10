/**
 * Empire & Property Management Dashboard
 * Wrapped in ResponsiveSheet for portrait bottom-sheet and landscape/desktop responsiveness.
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { SafeViceImage } from './ViceArtwork';
import { Building, Sparkles, Check, ArrowRight, X, RefreshCw, Shield, ArrowLeftRight, Globe } from 'lucide-react';
import { CurrencyCode, EnforcerRole, Property, StripClubUpgradeKey } from '../game/types';

export const EmpireDashboardModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [selectedProperty, setSelectedProperty] = useState<Property>(gameState.properties[0]);
  const [launderAmount, setLaunderAmount] = useState<number>(10000);
  const [activeTab, setActiveTab] = useState<'properties' | 'laundering' | 'fx' | 'stripclub' | 'enforcers'>('properties');
  const [fxFrom, setFxFrom] = useState<CurrencyCode>('USD');
  const [fxTo, setFxTo] = useState<CurrencyCode>('CUP');
  const [fxAmount, setFxAmount] = useState<number>(5000);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleBuy = (prop: Property) => {
    const success = gameState.buyProperty(prop.id);
    if (!success) {
      setFeedback('Insufficient clean funds to acquire this property. Launder dirty cash first.');
    } else {
      setSelectedProperty({ ...prop });
      setFeedback(`Acquired ${prop.name}! Passive revenue active.`);
    }
  };

  const handleLaunder = () => {
    if (gameState.player.dirtyCash < launderAmount) {
      setFeedback('Not enough dirty cash for that laundry order.');
      return;
    }
    const washed = gameState.launderCash(launderAmount, 15);
    if (washed) {
      setFeedback(`Laundered $${launderAmount.toLocaleString()} dirty cash into clean funds.`);
    }
  };

  const toggleStripClubUpgrade = (key: StripClubUpgradeKey, cost: number) => {
    if (gameState.stripClubUpgrades[key]) return;
    if (!gameState.upgradeStripClub(key, cost)) {
      setFeedback('Insufficient clean funds for this upgrade.');
      return;
    }
    setFeedback('Babylon Club upgrade installed!');
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-5xl" accentBorderClass="border-pink-500/35">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/20 bg-gradient-to-r from-purple-950/60 via-slate-900 to-pink-950/60 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Building className="w-5 h-5 text-pink-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold tracking-wider text-pink-400 font-display uppercase truncate">
              Vice Empire & Fronts
            </h2>
            <p className="text-[11px] text-slate-400 truncate">Safehouses, Laundering & Nightlife</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-slate-400">Dirty</div>
            <div className="text-xs sm:text-sm font-bold text-red-400 tabular-nums">
              ${gameState.player.dirtyCash.toLocaleString()}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400">Clean</div>
            <div className="text-xs sm:text-sm font-bold text-emerald-400 tabular-nums">
              ${gameState.player.cleanCash.toLocaleString()}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center"
            aria-label="Close empire"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('properties')}
          className={`flex-1 min-h-[48px] px-3 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === 'properties'
              ? 'text-pink-400 border-b-2 border-pink-500 bg-pink-500/10'
              : 'text-slate-400'
          }`}
        >
          <Building className="w-4 h-4" /> Real Estate
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('laundering')}
          className={`flex-1 min-h-[48px] px-3 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === 'laundering'
              ? 'text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/10'
              : 'text-slate-400'
          }`}
        >
          <RefreshCw className="w-4 h-4" /> Laundering
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('fx')}
          className={`flex-1 min-h-[48px] px-3 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === 'fx'
              ? 'text-cyan-300 border-b-2 border-cyan-400 bg-cyan-500/10'
              : 'text-slate-400'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" /> FX Desk
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stripclub')}
          className={`flex-1 min-h-[48px] px-3 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === 'stripclub'
              ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-500/10'
              : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Babylon Club
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('enforcers')}
          className={`flex-1 min-h-[48px] px-3 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === 'enforcers'
              ? 'text-amber-400 border-b-2 border-amber-500 bg-amber-500/10'
              : 'text-slate-400'
          }`}
        >
          <Shield className="w-4 h-4" /> Enforcer Ops
        </button>
      </div>

      {feedback && (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-cyan-300 flex items-center justify-between shrink-0">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold px-2 py-1">
            OK
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950">
        {activeTab === 'properties' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-2.5">
              {gameState.properties.map((prop) => (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => {
                    setSelectedProperty(prop);
                    soundEngine.playCasinoCard();
                  }}
                  className={`w-full min-h-[56px] p-3 rounded-xl border text-left transition-all ${
                    selectedProperty.id === prop.id
                      ? 'bg-slate-900 border-pink-500'
                      : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-100 truncate">{prop.name}</span>
                    {prop.owned ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 shrink-0">
                        OWNED
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-yellow-400 tabular-nums shrink-0">
                        ${prop.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mt-0.5">
                    <span className="truncate">{prop.location}</span>
                    <span className="uppercase font-mono text-[10px] text-cyan-400 shrink-0">{prop.type}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
              <div>
                <div className="relative h-40 sm:h-48 rounded-xl overflow-hidden border border-slate-700 mb-3">
                  <SafeViceImage
                    src={selectedProperty.image}
                    alt={selectedProperty.name}
                    fallbackLabel={selectedProperty.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-white font-display truncate">
                        {selectedProperty.name}
                      </h3>
                      <p className="text-xs text-slate-300 truncate">{selectedProperty.location}</p>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 mb-3">{selectedProperty.description}</p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Passive Revenue</span>
                    <div className="text-sm sm:text-base font-bold text-emerald-400 tabular-nums">
                      +${selectedProperty.incomeRate}/min
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] text-slate-400">Laundering Cap</span>
                    <div className="text-sm sm:text-base font-bold text-cyan-400 tabular-nums">
                      ${selectedProperty.launderRate}/min
                    </div>
                  </div>
                </div>
              </div>

              {selectedProperty.owned ? (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400" /> Active Safehouse
                    </span>
                    <span>Security Lvl {selectedProperty.securityLevel}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-400">Safe Vault: </span>
                      <strong className="text-emerald-400 tabular-nums">
                        ${selectedProperty.stashCleanCash.toLocaleString()} Clean
                      </strong>
                      <span className="text-slate-600 mx-1.5">·</span>
                      <strong className="text-red-400 tabular-nums">
                        ${selectedProperty.stashDirtyCash.toLocaleString()} Dirty
                      </strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (gameState.depositPropertyDirty(selectedProperty.id, 5000)) {
                            setFeedback(`Deposited $5,000 dirty into ${selectedProperty.name} vault.`);
                          } else {
                            setFeedback('Need $5,000 dirty cash to deposit.');
                          }
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
                      >
                        Deposit $5k Dirty
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const got = gameState.collectPropertyStash(selectedProperty.id);
                          setFeedback(
                            got > 0
                              ? `Collected $${got.toLocaleString()} clean cash from vault!`
                              : 'Safe vault clean balance is empty.'
                          );
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        Collect Clean
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBuy(selectedProperty)}
                  className="w-full min-h-[48px] bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 font-bold rounded-xl shadow-lg text-sm"
                >
                  Acquire Property (${selectedProperty.price.toLocaleString()} Clean)
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'laundering' && (
          <div className="max-w-xl mx-auto p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-white font-display">Offshore Laundering Engine</h3>
            <p className="text-xs text-slate-300">
              Wash illicit street cash into untraceable clean funds through your fronts (-15% fee).
            </p>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around">
              <div>
                <span className="text-xs text-slate-400">Dirty Cash</span>
                <div className="text-base font-bold text-red-400 tabular-nums">
                  ${gameState.player.dirtyCash.toLocaleString()}
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-600" />
              <div>
                <span className="text-xs text-slate-400">Clean Payout</span>
                <div className="text-base font-bold text-emerald-400 tabular-nums">
                  +${Math.floor(launderAmount * 0.85).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {[5000, 10000, 25000, 50000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setLaunderAmount(amt)}
                  className={`min-h-[44px] px-3.5 text-xs font-semibold rounded-lg border ${
                    launderAmount === amt
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  ${amt.toLocaleString()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleLaunder}
              className="w-full min-h-[48px] bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold rounded-xl shadow-lg"
            >
              Wash ${launderAmount.toLocaleString()} Dirty Cash
            </button>
          </div>
        )}

        {activeTab === 'fx' && (() => {
          const fx = gameState.currencyExchange;
          const buildSparklinePoints = (vals: number[], width: number, height: number) => {
            if (!vals || vals.length < 2) return `0,${height / 2} ${width},${height / 2}`;
            const min = Math.min(...vals);
            const max = Math.max(...vals);
            const span = Math.max(0.001, max - min);
            return vals
              .map((v, i) => {
                const x = (i / (vals.length - 1)) * width;
                const y = height - 4 - ((v - min) / span) * (height - 8);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(' ');
          };
          const toUsdVal = (c: CurrencyCode, amt: number) =>
            c === 'USD' ? amt : c === 'CUP' ? amt / fx.usdPerCup : amt / fx.usdPerChf;
          const fromUsdVal = (c: CurrencyCode, usd: number) =>
            c === 'USD' ? usd : c === 'CUP' ? usd * fx.usdPerCup : usd * fx.usdPerChf;
          const zoneBonus =
            (gameState.worldZone === 'cuba' && (fxFrom === 'USD' || fxTo === 'CUP')) ||
            (gameState.worldZone === 'mainland' && fxTo === 'CHF')
              ? 1.035
              : 1.0;
          const estOut =
            fxFrom === fxTo
              ? fxAmount
              : Math.max(
                  1,
                  Math.round(fromUsdVal(fxTo, toUsdVal(fxFrom, fxAmount) * (1 - fx.spreadPct / 100) * zoneBonus))
                );

          return (
            <div className="space-y-4 max-w-4xl mx-auto">
              {/* Balances & Market Headline */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-cyan-500/35 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                      MIAMI ↔ HAVANA ↔ ZURICH FX TELETYPE · SPREAD {fx.spreadPct}%
                    </div>
                    <p className="text-xs text-slate-200 truncate">{fx.lastHeadline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    gameState.tickFxMarkets();
                    gameState.notify();
                    soundEngine.playKeypadBeep(5);
                    setFeedback('Updated live Miami-Havana-Zurich FX spot quotes.');
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh Quotes
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-emerald-500/35">
                  <div className="text-[10px] font-mono uppercase text-slate-400">Clean USD Wallet</div>
                  <div className="text-xl font-extrabold text-emerald-400 tabular-nums mt-0.5">
                    ${gameState.player.cleanCash.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Local Miami tender</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900 border border-amber-500/35 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-slate-400">Cuban Peso (CUP)</div>
                    <div className="text-xl font-extrabold text-amber-300 tabular-nums mt-0.5">
                      {fx.cubanPesos.toLocaleString()} CUP
                    </div>
                    <div className="text-[11px] text-cyan-300 font-mono mt-1">1 USD = {fx.usdPerCup.toFixed(2)} CUP</div>
                  </div>
                  <svg width="72" height="32" className="shrink-0">
                    <polyline
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2"
                      points={buildSparklinePoints(fx.historyUsdCup, 72, 32)}
                    />
                  </svg>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900 border border-cyan-500/35 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono uppercase text-slate-400">Zurich Offshore (CHF)</div>
                    <div className="text-xl font-extrabold text-cyan-300 tabular-nums mt-0.5">
                      {fx.offshoreChf.toLocaleString()} CHF
                    </div>
                    <div className="text-[11px] text-emerald-300 font-mono mt-1">1 USD = {fx.usdPerChf.toFixed(3)} CHF</div>
                  </div>
                  <svg width="72" height="32" className="shrink-0">
                    <polyline
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      points={buildSparklinePoints(fx.historyUsdChf, 72, 32)}
                    />
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Spot Currency Swap Form */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wide">Spot Currency Arbitrage Desk</h3>
                    <span className="text-[10px] font-mono text-amber-300">
                      {gameState.worldZone === 'cuba' ? '+3.5% Havana Bonus' : '+3.5% Zurich Wire Bonus'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Sell Currency</label>
                      <div className="grid grid-cols-3 gap-1">
                        {(['USD', 'CUP', 'CHF'] as CurrencyCode[]).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setFxFrom(code)}
                            className={`min-h-[44px] rounded-lg text-xs font-extrabold border ${
                              fxFrom === code
                                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                                : 'bg-slate-950 text-slate-300 border-slate-700'
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Buy Currency</label>
                      <div className="grid grid-cols-3 gap-1">
                        {(['USD', 'CUP', 'CHF'] as CurrencyCode[]).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setFxTo(code)}
                            className={`min-h-[44px] rounded-lg text-xs font-extrabold border ${
                              fxTo === code
                                ? 'bg-pink-600 text-white border-pink-400'
                                : 'bg-slate-950 text-slate-300 border-slate-700'
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[1000, 5000, 15000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setFxAmount(amt)}
                        className={`min-h-[44px] px-3 rounded-lg text-xs font-bold border ${
                          fxAmount === amt
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-950 text-slate-300 border-slate-700'
                        }`}
                      >
                        {amt.toLocaleString()} {fxFrom}
                      </button>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Estimated Payout</span>
                    <span className="text-sm font-extrabold text-emerald-400 tabular-nums">
                      +{estOut.toLocaleString()} {fxTo}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={fxFrom === fxTo}
                    onClick={() => {
                      const res = gameState.exchangeCurrency(fxFrom, fxTo, fxAmount);
                      setFeedback(res.message);
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-extrabold text-xs uppercase"
                  >
                    Execute FX Swap ({fxFrom} → {fxTo})
                  </button>
                </div>

                {/* Dirty Cash Zurich Offshore Wire */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-pink-500/35 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                      Swiss Offshore Dirty-Cash Wire
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Route untaxed street cash straight into numbered Zurich CHF reserves via Panamanian shell brokers, shielding capital from IRS freezes.
                    </p>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400">Available Dirty USD</span>
                      <span className="font-extrabold text-rose-400 tabular-nums">
                        ${gameState.player.dirtyCash.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[5000, 15000, 35000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          const res = gameState.wireDirtyToOffshore(amt);
                          setFeedback(res.message);
                        }}
                        className="min-h-[48px] px-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-extrabold text-xs"
                      >
                        Wire ${(amt / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === 'stripclub' && (
          <div className="max-w-2xl mx-auto space-y-3">
            {[
              {
                key: 'vipChampagne' as const,
                title: 'VIP Dom Pérignon Champagne Booths',
                desc: '+25% passive clean revenue from high-rollers',
                cost: 15000,
              },
              {
                key: 'neonLighting' as const,
                title: 'Custom Laser & Neon Light Rig',
                desc: 'Attracts high-net-worth VIPs and celebrities',
                cost: 25000,
              },
              {
                key: 'eliteBouncers' as const,
                title: 'Fortified Bouncer Unit & Metal Detectors',
                desc: '-50% risk of rival cartel drive-by raids',
                cost: 35000,
              },
            ].map((up) => (
              <div
                key={up.key}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-sm font-bold text-white">{up.title}</h4>
                  <p className="text-xs text-slate-400">{up.desc}</p>
                </div>
                {gameState.stripClubUpgrades[up.key] ? (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-4 h-4" /> Active
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleStripClubUpgrade(up.key, up.cost)}
                    className="min-h-[44px] px-4 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-500 text-white"
                  >
                    Upgrade (${up.cost.toLocaleString()})
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'enforcers' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/30 text-xs text-slate-300">
              Assign Vice Syndicate Enforcers to wholesale contraband, move illicit inventory across your districts, or guard revenue fronts.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {gameState.enforcers.map((enf) => (
                <div
                  key={enf.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                    enf.hired ? 'bg-slate-900 border-amber-500/40' : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">{enf.name}</h4>
                        <div className="text-[11px] text-amber-300">{enf.title}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          enf.hired
                            ? 'bg-emerald-950 text-emerald-400'
                            : 'bg-pink-950 text-pink-300'
                        }`}
                      >
                        {enf.hired ? 'Deployed' : `$${enf.hireCost.toLocaleString()}`}
                      </span>
                    </div>

                    {enf.hired && (
                      <>
                        <div className="grid grid-cols-2 gap-2 text-[11px] p-2 rounded-lg bg-slate-950 border border-slate-800">
                          <div>
                            <span className="text-slate-400 block">Runs</span>
                            <strong className="text-white tabular-nums">{enf.runsCompleted}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Revenue</span>
                            <strong className="text-red-400 tabular-nums">
                              +${enf.revenueGenerated.toLocaleString()}
                            </strong>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 uppercase block">Operation Role</label>
                          <div className="grid grid-cols-3 gap-1">
                            {(['wholesale', 'distribute', 'guard'] as EnforcerRole[]).map((role) => (
                              <button
                                key={role}
                                type="button"
                                onClick={() =>
                                  gameState.updateEnforcerConfig(enf.id, role, enf.assignedTurfId)
                                }
                                className={`min-h-[34px] rounded text-[10px] font-bold capitalize border ${
                                  enf.role === role
                                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                                    : 'bg-slate-950 text-slate-300 border-slate-700'
                                }`}
                              >
                                {role}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 uppercase block">Assigned District</label>
                          <select
                            value={enf.assignedTurfId}
                            onChange={(e) =>
                              gameState.updateEnforcerConfig(enf.id, enf.role, e.target.value)
                            }
                            className="w-full min-h-[36px] px-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                          >
                            {gameState.turfTerritories.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  {enf.hired ? (
                    <div className="w-full min-h-[40px] rounded-xl bg-amber-950/50 border border-amber-500/35 text-amber-300 text-xs font-bold flex items-center justify-center">
                      Running {enf.role.toUpperCase()} Ops
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (gameState.hireEnforcer(enf.id)) {
                          setFeedback(`${enf.name} (${enf.title}) is now running contraband ops!`);
                        } else {
                          setFeedback('Insufficient clean funds to recruit this Enforcer.');
                        }
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-white font-extrabold text-xs"
                    >
                      Recruit Enforcer (${enf.hireCost.toLocaleString()})
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Contraband Ops Feed</div>
              {gameState.staffLogs.filter((l) => l.staffType === 'enforcer').length === 0 ? (
                <p className="text-xs text-slate-400">
                  Recruit an Enforcer above to automate illicit wholesale buys & district street distribution.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {gameState.staffLogs
                    .filter((l) => l.staffType === 'enforcer')
                    .slice(0, 8)
                    .map((log) => (
                      <div
                        key={log.id}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-200 truncate">
                          <strong className="text-amber-400">{log.staffName}:</strong> {log.summary}
                        </span>
                        <span className="font-mono font-bold text-red-400 shrink-0">
                          {log.deltaDirty >= 0 ? '+' : ''}${log.deltaDirty.toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};
