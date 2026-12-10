/**
 * Vice Stock Exchange & Contraband Black Market Trading Terminal
 * Wrapped in ResponsiveSheet for portrait bottom-sheet and landscape/desktop responsiveness.
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { TrendingUp, Package, X, ArrowUpRight, ArrowDownRight, Briefcase, Shield } from 'lucide-react';
import { StockAsset, ContrabandItem, AccountantPoliceMode, AccountantStrategy } from '../game/types';

export const StockMarketModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'stocks' | 'contraband' | 'brokers'>('stocks');
  const [tradeShares, setTradeShares] = useState<number>(10);
  const [selectedStock, setSelectedStock] = useState<StockAsset>(gameState.stocks[0]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleStockTrade = (stock: StockAsset, isBuy: boolean) => {
    const success = gameState.tradeStock(stock.symbol, tradeShares, isBuy);
    if (!success) {
      setFeedback(isBuy ? 'Insufficient clean funds for this trade.' : 'Insufficient shares to sell.');
    } else {
      setSelectedStock({ ...stock });
      setFeedback(`${isBuy ? 'Bought' : 'Sold'} ${tradeShares} shares of ${stock.symbol}.`);
    }
  };

  const handleContrabandTrade = (item: ContrabandItem, isBuy: boolean) => {
    const success = gameState.tradeContraband(item.id, 1, isBuy);
    if (!success) {
      setFeedback(isBuy ? 'Insufficient cash to purchase contraband.' : 'No stock available to sell.');
    } else {
      setFeedback(`${isBuy ? 'Acquired' : 'Moved'} 1 ${item.unit} of ${item.name}.`);
    }
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-4xl" accentBorderClass="border-cyan-500/35">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-gradient-to-r from-blue-950/60 via-slate-900 to-cyan-950/60 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <TrendingUp className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold tracking-wider text-cyan-400 font-display uppercase truncate">
              Vice Exchange & Black Market
            </h2>
            <p className="text-[11px] text-slate-400 truncate">Equities & Illicit Supply Chains</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">Clean</span>
            <span className="text-xs sm:text-sm font-bold text-emerald-400 tabular-nums">
              ${gameState.player.cleanCash.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center"
            aria-label="Close market"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 shrink-0">
        <button
          type="button"
          onClick={() => setTab('stocks')}
          className={`flex-1 min-h-[48px] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
            tab === 'stocks'
              ? 'text-cyan-400 border-b-2 border-cyan-500 bg-cyan-500/10'
              : 'text-slate-400'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Equities
        </button>
        <button
          type="button"
          onClick={() => setTab('contraband')}
          className={`flex-1 min-h-[48px] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
            tab === 'contraband'
              ? 'text-amber-400 border-b-2 border-amber-500 bg-amber-500/10'
              : 'text-slate-400'
          }`}
        >
          <Package className="w-4 h-4" /> Black Market
        </button>
        <button
          type="button"
          onClick={() => setTab('brokers')}
          className={`flex-1 min-h-[48px] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
            tab === 'brokers'
              ? 'text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/10'
              : 'text-slate-400'
          }`}
        >
          <Briefcase className="w-4 h-4" /> Broker CPAs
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
        {tab === 'stocks' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-2.5">
              {gameState.stocks.map((s) => (
                <button
                  key={s.symbol}
                  type="button"
                  onClick={() => {
                    setSelectedStock(s);
                    soundEngine.playCasinoCard();
                  }}
                  className={`w-full min-h-[56px] p-3 rounded-xl border text-left transition-all ${
                    selectedStock.symbol === s.symbol
                      ? 'bg-slate-900 border-cyan-500'
                      : 'bg-slate-900/40 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white font-mono text-sm">{s.symbol}</span>
                    <span className="font-bold text-sm text-slate-200 tabular-nums">${s.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-xs">
                    <span className="text-slate-400 truncate max-w-[140px]">{s.name}</span>
                    <span
                      className={`flex items-center font-bold tabular-nums ${
                        s.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {s.change >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      {s.change}%
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="md:col-span-2 p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base sm:text-xl font-bold text-white font-display">
                      {selectedStock.name} ({selectedStock.symbol})
                    </h3>
                    <div className="text-xs text-slate-400">
                      Owned: <strong className="text-yellow-400 tabular-nums">{selectedStock.ownedShares}</strong> shares
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl sm:text-2xl font-bold text-cyan-400 tabular-nums font-mono">
                      ${selectedStock.price.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="h-24 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 flex items-end justify-between gap-1 mb-4">
                  {selectedStock.history.map((val, idx) => {
                    const min = Math.min(...selectedStock.history) * 0.9;
                    const max = Math.max(...selectedStock.history) * 1.1;
                    const heightPercent = ((val - min) / Math.max(1, max - min)) * 75 + 12;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <div
                          className="w-4 rounded-t bg-gradient-to-t from-cyan-600 to-cyan-400"
                          style={{ height: `${heightPercent}%` }}
                        />
                        <span className="text-[9px] text-slate-500 tabular-nums font-mono">${val.toFixed(0)}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs text-slate-400">Lot Size:</span>
                  <div className="flex gap-1.5">
                    {[10, 50, 200, 500].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setTradeShares(qty)}
                        className={`min-h-[40px] px-3 text-xs font-bold rounded-lg border ${
                          tradeShares === qty
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {qty}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleStockTrade(selectedStock, true)}
                  className="min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm"
                >
                  Buy {tradeShares} (${(tradeShares * selectedStock.price).toFixed(0)})
                </button>
                <button
                  type="button"
                  onClick={() => handleStockTrade(selectedStock, false)}
                  className="min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm"
                >
                  Sell {tradeShares}
                </button>
              </div>
            </div>
          </div>
        ) : tab === 'contraband' ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/35 text-xs text-slate-300 flex items-center justify-between gap-3">
              <span>Step on pure brick inventory in your lab to synthesize high-margin street bundles (-$950 reagents).</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gameState.contraband.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm sm:text-base">{item.name}</h4>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                        {item.unit}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      In Stash: <strong className="text-yellow-400 tabular-nums">{item.currentStock}</strong>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 mt-3">
                      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400">Wholesale</span>
                        <div className="text-sm font-bold text-slate-200 tabular-nums">
                          ${item.buyPrice.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400">Street Value</span>
                        <div className="text-sm font-bold text-emerald-400 tabular-nums">
                          ${item.sellPrice.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleContrabandTrade(item, true)}
                        className="min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                      >
                        Buy 1 (-${item.buyPrice.toLocaleString()})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleContrabandTrade(item, false)}
                        className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                      >
                        Sell 1 (+${item.sellPrice.toLocaleString()})
                      </button>
                    </div>
                    {(['yayo', 'coke_uncut'].includes(item.id)) && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = gameState.blendDrugBatch(item.id);
                          setFeedback(res.message);
                        }}
                        className="w-full min-h-[40px] rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                      >
                        Cut & Blend Pure Batch (-$950 Labs)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-slate-300">
              Hire syndicated Certified Public Accountants to execute automated live trades and negotiate discounted police payoffs & precinct retainers.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {gameState.accountants.map((acct) => (
                <div
                  key={acct.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                    acct.hired ? 'bg-slate-900 border-emerald-500/40' : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">{acct.name}</h4>
                        <div className="text-[11px] text-cyan-300">{acct.title}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          acct.hired
                            ? 'bg-emerald-950 text-emerald-400'
                            : 'bg-amber-950 text-amber-300'
                        }`}
                      >
                        {acct.hired ? `Active (${acct.brokerFeePct}% fee)` : `$${acct.hireCost.toLocaleString()}`}
                      </span>
                    </div>

                    {acct.hired && (
                      <>
                        <div className="grid grid-cols-2 gap-2 text-[11px] p-2 rounded-lg bg-slate-950 border border-slate-800">
                          <div>
                            <span className="text-slate-400 block">Trades</span>
                            <strong className="text-white tabular-nums">{acct.tradesExecuted}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Net P/L</span>
                            <strong
                              className={`tabular-nums ${
                                acct.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {acct.netProfit >= 0 ? '+' : ''}${acct.netProfit.toLocaleString()}
                            </strong>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] text-slate-400 uppercase block">Strategy</label>
                          <div className="grid grid-cols-3 gap-1">
                            {(['dividend', 'momentum', 'insider'] as AccountantStrategy[]).map((strat) => (
                              <button
                                key={strat}
                                type="button"
                                onClick={() =>
                                  gameState.updateAccountantConfig(acct.id, strat, acct.assignedSymbol)
                                }
                                className={`min-h-[34px] rounded text-[10px] font-bold capitalize border ${
                                  acct.strategy === strat
                                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                                    : 'bg-slate-950 text-slate-300 border-slate-700'
                                }`}
                              >
                                {strat}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 uppercase block">Desk Focus</label>
                          <select
                            value={acct.assignedSymbol}
                            onChange={(e) =>
                              gameState.updateAccountantConfig(acct.id, acct.strategy, e.target.value)
                            }
                            className="w-full min-h-[36px] px-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                          >
                            <option value="auto">AUTO · Top Movers</option>
                            {gameState.stocks.map((st) => (
                              <option key={st.symbol} value={st.symbol}>
                                {st.symbol} · ${st.price.toFixed(0)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="p-2.5 rounded-xl bg-slate-950 border border-purple-500/30 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-purple-300 font-bold uppercase flex items-center gap-1">
                              <Shield className="w-3 h-3" /> Police Payoff Desk
                            </span>
                            <span className="text-slate-400 tabular-nums">
                              Paid ${acct.policePaidTotal.toLocaleString()}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {(
                              [
                                { id: 'off', label: 'Off' },
                                { id: 'auto_clear', label: 'Auto-Clear' },
                                { id: 'precinct_retainer', label: '60s Retainer' },
                              ] as Array<{ id: AccountantPoliceMode; label: string }>
                            ).map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => gameState.setAccountantPoliceMode(acct.id, m.id)}
                                className={`min-h-[32px] rounded text-[10px] font-bold border ${
                                  acct.policePayoffMode === m.id
                                    ? 'bg-purple-600 text-white border-purple-400'
                                    : 'bg-slate-900 text-slate-300 border-slate-700'
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                const res = gameState.executeAccountantPolicePayoff(acct.id, 'clear');
                                setFeedback(res.message);
                              }}
                              className="min-h-[34px] rounded bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-bold"
                            >
                              Wire Star Payoff
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const res = gameState.executeAccountantPolicePayoff(acct.id, 'retainer');
                                setFeedback(res.message);
                              }}
                              className="min-h-[34px] rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold"
                            >
                              Wire 60s Immunity
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {acct.hired ? (
                    <div className="w-full min-h-[40px] rounded-xl bg-emerald-950/60 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center justify-center">
                      Live Auto-Trading Every 5s
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (gameState.hireAccountant(acct.id)) {
                          setFeedback(`${acct.name} joined your brokerage desk!`);
                        } else {
                          setFeedback('Insufficient clean cash to retain this CPA.');
                        }
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold text-xs"
                    >
                      Hire CPA (${acct.hireCost.toLocaleString()})
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Live Broker Ledger</div>
              {gameState.staffLogs.filter((l) => l.staffType === 'accountant').length === 0 ? (
                <p className="text-xs text-slate-400">
                  No automated broker executions yet. Hire an Accountant above to start live desk trading.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {gameState.staffLogs
                    .filter((l) => l.staffType === 'accountant')
                    .slice(0, 8)
                    .map((log) => (
                      <div
                        key={log.id}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-200 truncate">
                          <strong className="text-cyan-400">{log.staffName}:</strong> {log.summary}
                        </span>
                        <span
                          className={`font-mono font-bold shrink-0 ${
                            log.deltaClean >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {log.deltaClean >= 0 ? '+' : ''}${log.deltaClean.toLocaleString()}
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
