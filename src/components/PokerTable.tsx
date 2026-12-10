/**
 * Texas Hold'em Poker Table UI (Player + 3 AI Syndicate NPCs with Tells & Bluffing)
 * Embedded inside CasinoModal and accessible directly from Babylon Club & Colony Strip Club.
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import {
  HoldemTableState,
  PokerCard,
  applyHoldemAction,
  createInitialHoldemTable,
  evaluateBestHand,
  startHoldemHand,
  stepNpcHoldemTurn,
} from '../game/pokerEngine';
import { Club, Diamond, Eye, Heart, Spade } from 'lucide-react';

export const PokerTable: React.FC = () => {
  const [buyInTier, setBuyInTier] = useState<number>(5000);
  const [table, setTable] = useState<HoldemTableState>(() => createInitialHoldemTable(5000));
  const [boughtIn, setBoughtIn] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const playerSeat = table.seats[0];
  const isPlayerTurn =
    table.phase !== 'idle' &&
    table.phase !== 'showdown' &&
    table.turnIndex === 0 &&
    !playerSeat.folded &&
    !playerSeat.allIn;

  // Step AI rival turns smoothly
  useEffect(() => {
    if (table.phase === 'idle' || table.phase === 'showdown') return;
    if (table.turnIndex === 0) return;

    const timer = window.setTimeout(() => {
      setTable((prev) => {
        const next = stepNpcHoldemTurn(prev);
        soundEngine.playCasinoCard();
        if (next.phase === 'showdown' && next.winnerSummary?.includes('Tony Montana')) {
          confetti({ particleCount: 70, spread: 60 });
          soundEngine.playCasinoWin();
        }
        return next;
      });
    }, 520);

    return () => clearTimeout(timer);
  }, [table]);

  const handleBuyInAndDeal = () => {
    if (!boughtIn) {
      if (gameState.player.cleanCash < buyInTier) {
        setNotice(`Need $${buyInTier.toLocaleString()} clean cash to buy into this table.`);
        return;
      }
      gameState.player.cleanCash -= buyInTier;
      gameState.notify();
      setBoughtIn(true);
      const fresh = createInitialHoldemTable(buyInTier);
      setNotice(null);
      setTable(startHoldemHand(fresh));
      soundEngine.playCasinoCard();
    } else {
      if (playerSeat.chips <= 0) {
        setBoughtIn(false);
        setNotice('Out of table chips! Buy in again to keep playing.');
        return;
      }
      setTable((prev) => startHoldemHand(prev));
      soundEngine.playCasinoCard();
    }
  };

  const handleCashOut = () => {
    if (!boughtIn) return;
    if (playerSeat.chips > 0) {
      gameState.player.cleanCash += playerSeat.chips;
      soundEngine.playCashRegister();
      gameState.notify();
    }
    setBoughtIn(false);
    setTable(createInitialHoldemTable(buyInTier));
    setNotice(`Cashed out $${playerSeat.chips.toLocaleString()} clean chips.`);
  };

  const handlePlayerAction = (action: 'fold' | 'check_call' | 'raise' | 'all_in') => {
    if (!isPlayerTurn) return;
    soundEngine.playCasinoCard();
    setTable((prev) => {
      const next = applyHoldemAction(prev, action, prev.bigBlind * 2);
      if (next.phase === 'showdown' && next.winnerSummary?.includes('Tony Montana')) {
        confetti({ particleCount: 75, spread: 65 });
        soundEngine.playCasinoWin();
      }
      return next;
    });
  };

  const renderSuit = (suit: PokerCard['suit']) => {
    switch (suit) {
      case 'spades':
        return <Spade className="w-3 h-3 text-slate-900" />;
      case 'hearts':
        return <Heart className="w-3 h-3 text-rose-600 fill-rose-600" />;
      case 'diamonds':
        return <Diamond className="w-3 h-3 text-amber-500 fill-amber-500" />;
      case 'clubs':
        return <Club className="w-3 h-3 text-slate-900" />;
    }
  };

  const renderCard = (card?: PokerCard, hidden = false) => {
    if (!card || hidden) {
      return (
        <div className="w-11 h-16 sm:w-12 sm:h-18 rounded-lg bg-gradient-to-br from-rose-900 to-slate-950 border border-rose-500/50 flex items-center justify-center shadow-md">
          <span className="text-[9px] font-bold text-rose-300 tracking-wider">VICE</span>
        </div>
      );
    }
    return (
      <div className="w-11 h-16 sm:w-12 sm:h-18 rounded-lg bg-white text-slate-900 p-1 flex flex-col justify-between shadow-md border border-slate-200">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold leading-none">{card.label}</span>
          {renderSuit(card.suit)}
        </div>
        <div className="text-center text-sm font-black leading-none">{card.label}</div>
        <div className="flex justify-end">{renderSuit(card.suit)}</div>
      </div>
    );
  };

  const toCall = Math.max(0, table.currentBet - playerSeat.currentBet);
  const playerBestHand =
    playerSeat.holeCards.length === 2
      ? evaluateBestHand([...playerSeat.holeCards, ...table.communityCards]).name
      : null;

  return (
    <div className="space-y-4">
      {/* Buy-in & Cash-out Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-400 mr-1">Buy-In:</span>
          {[2500, 5000, 15000].map((tier) => (
            <button
              key={tier}
              type="button"
              disabled={boughtIn}
              onClick={() => {
                setBuyInTier(tier);
                setTable(createInitialHoldemTable(tier));
              }}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-bold border tabular-nums ${
                buyInTier === tier
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-800 text-slate-300 border-slate-700 disabled:opacity-50'
              }`}
            >
              ${tier.toLocaleString()}
            </button>
          ))}
        </div>

        {boughtIn && (
          <button
            type="button"
            disabled={table.phase !== 'idle' && table.phase !== 'showdown'}
            onClick={handleCashOut}
            className="min-h-[40px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-bold"
          >
            Cash Out (${playerSeat.chips.toLocaleString()})
          </button>
        )}
      </div>

      {notice && (
        <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-amber-500/40 text-xs text-amber-300">
          {notice}
        </div>
      )}

      {/* 3 AI Rivals Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {table.seats.slice(1).map((npc, idx) => {
          const seatIdx = idx + 1;
          const activeTurn = table.phase !== 'idle' && table.phase !== 'showdown' && table.turnIndex === seatIdx;
          const revealCards = table.phase === 'showdown' && !npc.folded;
          return (
            <div
              key={npc.id}
              className={`p-3 rounded-xl border transition-colors ${
                activeTurn
                  ? 'bg-slate-900 border-yellow-400 shadow-lg'
                  : npc.folded
                  ? 'bg-slate-950/60 border-slate-800/60 opacity-60'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{npc.name}</div>
                  <div className="text-[10px] text-slate-400">{npc.title}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-emerald-400 tabular-nums">
                    ${npc.chips.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-amber-300 font-semibold">{npc.lastAction}</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  {npc.holeCards.length > 0 ? (
                    npc.holeCards.map((c, ci) => (
                      <React.Fragment key={ci}>{renderCard(c, !revealCards)}</React.Fragment>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-500 italic">Waiting for deal</span>
                  )}
                </div>
                {npc.tellCue && !npc.folded && (
                  <div className="text-[10px] text-cyan-300 flex items-center gap-1 text-right max-w-[130px]">
                    <Eye className="w-3 h-3 shrink-0" />
                    <span className="line-clamp-2">{npc.tellCue}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Emerald Felt Community Board */}
      <div className="p-4 rounded-2xl bg-emerald-950/55 border border-emerald-500/35 flex flex-col items-center gap-3">
        <div className="flex items-center justify-between w-full text-xs font-mono">
          <span className="text-emerald-300 uppercase font-bold">{table.phase}</span>
          <span className="text-yellow-400 font-extrabold text-sm tabular-nums">
            POT: ${table.pot.toLocaleString()}
          </span>
          <span className="text-slate-300 tabular-nums">Bet: ${table.currentBet.toLocaleString()}</span>
        </div>

        <div className="flex flex-wrap justify-center gap-2 min-h-[72px] items-center">
          {table.communityCards.length === 0 ? (
            <span className="text-xs text-emerald-200/60 italic">Community cards appear on the Flop</span>
          ) : (
            table.communityCards.map((c, i) => <React.Fragment key={i}>{renderCard(c)}</React.Fragment>)
          )}
        </div>

        {table.winnerSummary && (
          <div className="px-4 py-1.5 rounded-lg bg-slate-950/90 border border-yellow-400/50 text-yellow-300 text-xs font-bold text-center">
            {table.winnerSummary}
          </div>
        )}
      </div>

      {/* Player Hand & Betting Controls */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-pink-500/35 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-pink-400 uppercase tracking-wider">
              Your Hand {playerBestHand ? `· ${playerBestHand}` : ''}
            </div>
            <div className="text-xs text-slate-300 tabular-nums">
              Table Stack: <span className="text-emerald-400 font-bold">${playerSeat.chips.toLocaleString()}</span> ·{' '}
              {playerSeat.lastAction}
            </div>
          </div>

          <div className="flex gap-2">
            {playerSeat.holeCards.length > 0 ? (
              playerSeat.holeCards.map((c, i) => <React.Fragment key={i}>{renderCard(c)}</React.Fragment>)
            ) : (
              <span className="text-xs text-slate-500 italic">Buy in to receive hole cards</span>
            )}
          </div>
        </div>

        {table.phase === 'idle' || table.phase === 'showdown' ? (
          <button
            type="button"
            onClick={handleBuyInAndDeal}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm shadow-lg"
          >
            {boughtIn ? 'Deal Next Holdem Hand' : `Buy In & Deal ($${buyInTier.toLocaleString()})`}
          </button>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => handlePlayerAction('fold')}
              className="min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-rose-300 font-bold text-xs border border-rose-500/30"
            >
              Fold
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => handlePlayerAction('check_call')}
              className="min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs"
            >
              {toCall === 0 ? 'Check' : `Call $${Math.min(toCall, playerSeat.chips).toLocaleString()}`}
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn || playerSeat.chips <= toCall}
              onClick={() => handlePlayerAction('raise')}
              className="min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs"
            >
              Raise +${(table.bigBlind * 2).toLocaleString()}
            </button>
            <button
              type="button"
              disabled={!isPlayerTurn || playerSeat.chips <= 0}
              onClick={() => handlePlayerAction('all_in')}
              className="min-h-[46px] rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-bold text-xs"
            >
              All-In
            </button>
          </div>
        )}

        <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 truncate">
          {table.actionLog[0]}
        </div>
      </div>
    </div>
  );
};
