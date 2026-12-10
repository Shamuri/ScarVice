/**
 * 1980s Babylon VIP Casino Lounge: Blackjack, Hold'em Poker, Roulette & Video Poker CRT
 * Wrapped in ResponsiveSheet for portrait bottom-sheet and landscape/desktop responsiveness.
 */

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { BabylonCrest, CharacterPortrait } from './ViceArtwork';
import { PokerTable } from './PokerTable';
import { Spade, Diamond, Club, Heart, RotateCcw, Users, X, Monitor, Dices, Sparkles } from 'lucide-react';

interface Card {
  suit: 'spades' | 'hearts' | 'diamonds' | 'clubs';
  value: number;
  name: string;
}

interface NpcGambler {
  id: string;
  name: string;
  title: string;
  avatarId: string;
  hand: Card[];
  status: 'idle' | 'playing' | 'standing' | 'bust' | 'won' | 'lost';
  score: number;
  bet: number;
  dialogue: string;
}

export type CasinoTab = 'blackjack' | 'roulette' | 'poker' | 'videopoker' | 'slots' | 'craps';

export const CasinoModal: React.FC<{
  onClose: () => void;
  initialTab?: CasinoTab;
}> = ({ onClose, initialTab = 'blackjack' }) => {
  const [activeGame, setActiveGame] = useState<CasinoTab>(initialTab);
  const [betAmount, setBetAmount] = useState<number>(500);

  // Blackjack State with active NPC players
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [splitHand, setSplitHand] = useState<Card[] | null>(null);
  const [activeSplit, setActiveSplit] = useState<boolean>(false);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [insuranceTaken, setInsuranceTaken] = useState<boolean>(false);
  const [bjStatus, setBjStatus] = useState<'idle' | 'playing' | 'player_won' | 'dealer_won' | 'push' | 'bust'>('idle');
  const [bjMessage, setBjMessage] = useState<string>('Place your bet to deal.');
  const [npcGamblers, setNpcGamblers] = useState<NpcGambler[]>([
    {
      id: 'gato',
      name: 'Vicente "El Gato"',
      title: 'Cartel High-Roller',
      avatarId: 'vicente_gato',
      hand: [],
      status: 'idle',
      score: 0,
      bet: 1500,
      dialogue: 'Deal the cards, dealer. Tonight I leave with the casino vault.',
    },
    {
      id: 'victoria',
      name: 'Victoria Sterling',
      title: 'Wall Street Financier',
      avatarId: 'victoria_sterling',
      hand: [],
      status: 'idle',
      score: 0,
      bet: 2500,
      dialogue: 'Statistics favor the player on this shoe. Double or nothing.',
    },
  ]);

  // Roulette State
  const [roulettePick, setRoulettePick] = useState<'red' | 'black' | 'even' | 'odd' | number>('red');
  const [spinning, setSpinning] = useState<boolean>(false);
  const [rouletteResult, setRouletteResult] = useState<number | null>(null);
  const [rouletteMessage, setRouletteMessage] = useState<string>('Select your bet and spin the wheel.');

  // Video Poker State (5-card Jacks or Better CRT)
  const [vpCards, setVpCards] = useState<Card[]>([]);
  const [vpHeld, setVpHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [vpPhase, setVpPhase] = useState<'deal' | 'draw'>('deal');
  const [vpMessage, setVpMessage] = useState<string>('Place bet & tap Deal for 5-Card Jacks or Better.');

  // 1986 Neon Slots State
  const SLOT_REELS = ['7', 'DIAMOND', 'PALM', 'BAR', 'CHERRY', 'CROWN'] as const;
  const [slotReels, setSlotReels] = useState<[string, string, string]>(['7', '7', '7']);
  const [slotSpinning, setSlotSpinning] = useState<boolean>(false);
  const [slotMessage, setSlotMessage] = useState<string>('Pull the lever for Vice Neon 777 Jackpots!');

  // Craps Dice State
  const [crapsBetType, setCrapsBetType] = useState<'pass' | 'dont_pass' | 'field' | 'seven_eleven'>('pass');
  const [crapsDice, setCrapsDice] = useState<[number, number]>([4, 3]);
  const [crapsPoint, setCrapsPoint] = useState<number | null>(null);
  const [crapsMessage, setCrapsMessage] = useState<string>('Select Pass Line, Field, or 7/11 and roll the bones.');

  const calculateHandScore = (hand: Card[]): number => {
    let total = 0;
    let aces = 0;
    hand.forEach((c) => {
      if (c.value === 1) {
        aces++;
        total += 11;
      } else if (c.value > 10) {
        total += 10;
      } else {
        total += c.value;
      }
    });
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    return total;
  };

  const drawCard = (): Card => {
    const suits: Card['suit'][] = ['spades', 'hearts', 'diamonds', 'clubs'];
    const suit = suits[Math.floor(Math.random() * suits.length)];
    const val = Math.floor(Math.random() * 13) + 1;
    const names = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    return { suit, value: val, name: names[val - 1] };
  };

  const gamingMult = gameState.hasPolicyBill('gaming_act') ? 1.25 : 1.0;

  // --- BLACKJACK ENGINE ---
  const startBlackjack = () => {
    if (gameState.player.cleanCash < betAmount) {
      setBjMessage('Insufficient clean cash! Launder funds first.');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    soundEngine.playCasinoCard();

    const p1 = drawCard();
    const p2 = drawCard();
    const d1 = drawCard();
    const d2 = drawCard();

    setPlayerHand([p1, p2]);
    setSplitHand(null);
    setActiveSplit(false);
    setDealerHand([d1, d2]);
    setInsuranceTaken(false);
    setBjStatus('playing');
    setBjMessage('Your turn. Tap Hit, Stand, Double, or Split.');

    const updatedNpcs: NpcGambler[] = npcGamblers.map((npc) => {
      const cards = [drawCard(), drawCard()];
      let score = calculateHandScore(cards);
      while (score < 16) {
        cards.push(drawCard());
        score = calculateHandScore(cards);
      }
      let status: NpcGambler['status'] = 'playing';
      let dialogue = '';
      if (score === 21) {
        status = 'won';
        dialogue = `Natural 21! ${npc.name} claps enthusiastically.`;
      } else if (score > 21) {
        status = 'bust';
        dialogue = `Busted with ${score}! "Maldición, dealer's deck is spicy."`;
      } else {
        status = 'standing';
        dialogue = `Stands on ${score}. "${score} is solid against dealer's show."`;
      }
      return {
        ...npc,
        hand: cards,
        score,
        status,
        dialogue,
      };
    });
    setNpcGamblers(updatedNpcs);

    const pScore = calculateHandScore([p1, p2]);
    if (pScore === 21) {
      const payout = Math.floor(betAmount * 2.5 * gamingMult);
      gameState.player.cleanCash += payout;
      setBjStatus('player_won');
      setBjMessage(`BLACKJACK! 3:2 payout ($${payout.toLocaleString()})!`);
      confetti({ particleCount: 70, spread: 60 });
      soundEngine.playCasinoWin();
    }
    gameState.notify();
  };

  const hitBlackjack = () => {
    if (bjStatus !== 'playing') return;
    soundEngine.playCasinoCard();
    const newCard = drawCard();
    if (activeSplit && splitHand) {
      const newSplit = [...splitHand, newCard];
      setSplitHand(newSplit);
      if (calculateHandScore(newSplit) > 21) {
        setBjMessage('Split hand Bust! Playing main hand.');
        setActiveSplit(false);
      }
    } else {
      const newHand = [...playerHand, newCard];
      setPlayerHand(newHand);
      if (calculateHandScore(newHand) > 21) {
        setBjStatus('bust');
        setBjMessage('Bust! Over 21.');
      }
    }
  };

  const doubleDownBlackjack = () => {
    if (bjStatus !== 'playing' || playerHand.length !== 2) return;
    if (gameState.player.cleanCash < betAmount) {
      setBjMessage('Need additional bet amount to Double Down.');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    soundEngine.playCasinoCard();
    const newCard = drawCard();
    const newHand = [...playerHand, newCard];
    setPlayerHand(newHand);
    const score = calculateHandScore(newHand);
    if (score > 21) {
      setBjStatus('bust');
      setBjMessage('Double Down Bust!');
    } else {
      standBlackjack();
    }
  };

  const splitBlackjackPairs = () => {
    if (bjStatus !== 'playing' || playerHand.length !== 2 || playerHand[0].value !== playerHand[1].value) return;
    if (gameState.player.cleanCash < betAmount) {
      setBjMessage('Need additional bet amount to Split Pairs.');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    soundEngine.playCasinoCard();
    setPlayerHand([playerHand[0], drawCard()]);
    setSplitHand([playerHand[1], drawCard()]);
    setActiveSplit(true);
    setBjMessage('Pairs split! Playing first hand.');
  };

  const takeInsurance = () => {
    if (bjStatus !== 'playing' || insuranceTaken || dealerHand[0]?.value !== 1) return;
    const insCost = Math.floor(betAmount / 2);
    if (gameState.player.cleanCash < insCost) {
      setBjMessage('Insufficient clean cash for Insurance.');
      return;
    }
    gameState.player.cleanCash -= insCost;
    setInsuranceTaken(true);
    soundEngine.playCasinoCard();
    if (calculateHandScore(dealerHand) === 21) {
      gameState.player.cleanCash += insCost * 3;
      setBjMessage('Dealer had Blackjack! Insurance pays 2:1.');
      soundEngine.playCasinoWin();
    } else {
      setBjMessage('Insurance placed. Dealer did not have Blackjack.');
    }
  };

  const standBlackjack = () => {
    if (bjStatus !== 'playing') return;
    if (activeSplit && splitHand) {
      setActiveSplit(false);
      setBjMessage('Main hand standing. Resolving split hand.');
      return;
    }
    soundEngine.playCasinoCard();

    const currentDealer = [...dealerHand];
    let dScore = calculateHandScore(currentDealer);
    const pScore = calculateHandScore(playerHand);

    while (dScore < 17) {
      currentDealer.push(drawCard());
      dScore = calculateHandScore(currentDealer);
    }
    setDealerHand(currentDealer);

    if (dScore > 21 || pScore > dScore) {
      const payout = Math.floor(betAmount * 2 * gamingMult);
      gameState.player.cleanCash += payout;
      setBjStatus('player_won');
      setBjMessage(`You win! ($${payout.toLocaleString()}) (${pScore} vs Dealer ${dScore > 21 ? 'Bust' : dScore})`);
      confetti({ particleCount: 60, spread: 50 });
      soundEngine.playCasinoWin();
    } else if (pScore === dScore) {
      gameState.player.cleanCash += betAmount;
      setBjStatus('push');
      setBjMessage(`Push! (${pScore} each). Bet returned.`);
      setBjStatus('dealer_won');
      setBjMessage(`Dealer wins (${dScore} vs ${pScore}).`);
    }

    setNpcGamblers((prev) =>
      prev.map((npc) => {
        if (npc.status === 'bust') return npc;
        if (dScore > 21 || npc.score > dScore) {
          return {
            ...npc,
            status: 'won',
            dialogue: `Won with ${npc.score}! "Babylon casino owes me another vintage Dom Pérignon!"`,
          };
        } else if (npc.score === dScore) {
          return {
            ...npc,
            status: 'standing',
            dialogue: `Pushed with ${npc.score}. "We live to bet another shoe."`,
          };
        } else {
          return {
            ...npc,
            status: 'lost',
            dialogue: `Beaten by dealer ${dScore}. "Cold deck! Next hand is mine."`,
          };
        }
      })
    );
    gameState.notify();
  };

  // --- ROULETTE ENGINE ---
  const spinRoulette = () => {
    if (spinning) return;
    if (gameState.player.cleanCash < betAmount) {
      setRouletteMessage('Insufficient clean cash!');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    setSpinning(true);
    setRouletteMessage('Ball spinning on wheel...');
    soundEngine.playCasinoCard();

    setTimeout(() => {
      const outcome = Math.floor(Math.random() * 37);
      setRouletteResult(outcome);
      setSpinning(false);

      const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
      const isRed = redNumbers.includes(outcome);
      const isBlack = outcome > 0 && !isRed;
      const isEven = outcome > 0 && outcome % 2 === 0;
      const isOdd = outcome > 0 && outcome % 2 === 1;

      let won = false;
      let multiplier = 0;

      if (roulettePick === 'red' && isRed) {
        won = true;
        multiplier = 2;
      } else if (roulettePick === 'black' && isBlack) {
        won = true;
        multiplier = 2;
      } else if (roulettePick === 'even' && isEven) {
        won = true;
        multiplier = 2;
      } else if (roulettePick === 'odd' && isOdd) {
        won = true;
        multiplier = 2;
      } else if (typeof roulettePick === 'number' && roulettePick === outcome) {
        won = true;
        multiplier = 36;
      }

      if (won) {
        const payout = Math.floor(betAmount * multiplier * gamingMult);
        gameState.player.cleanCash += payout;
        setRouletteMessage(
          `LANDED ON ${outcome} ${outcome === 0 ? 'GREEN' : isRed ? 'RED' : 'BLACK'} · WON $${payout.toLocaleString()}!`
        );
        confetti({ particleCount: 80, spread: 70 });
        soundEngine.playCasinoWin();
      } else {
        setRouletteMessage(
          `Landed on ${outcome} ${outcome === 0 ? 'GREEN' : isRed ? 'RED' : 'BLACK'}. House wins.`
        );
      }
      gameState.notify();
    }, 1500);
  };

  // --- VIDEO POKER ENGINE (Jacks or Better) ---
  const startVideoPoker = () => {
    if (gameState.player.cleanCash < betAmount) {
      setVpMessage('Insufficient clean cash!');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    soundEngine.playCasinoCard();

    const initial = [drawCard(), drawCard(), drawCard(), drawCard(), drawCard()];
    setVpCards(initial);
    setVpHeld([false, false, false, false, false]);
    setVpPhase('draw');
    setVpMessage('Tap cards to HOLD, then tap Draw for final hand.');
    gameState.notify();
  };

  const toggleVpHold = (idx: number) => {
    if (vpPhase !== 'draw') return;
    const next = [...vpHeld];
    next[idx] = !next[idx];
    setVpHeld(next);
    soundEngine.playKeypadBeep(5);
  };

  const drawVideoPoker = () => {
    if (vpPhase !== 'draw') return;
    soundEngine.playCasinoCard();

    const finalHand = vpCards.map((c, i) => (vpHeld[i] ? c : drawCard()));
    setVpCards(finalHand);
    setVpPhase('deal');

    // Evaluate Jacks or Better hand rank
    const values = finalHand.map((c) => c.value).sort((a, b) => a - b);
    const suits = finalHand.map((c) => c.suit);
    const isFlush = suits.every((s) => s === suits[0]);
    const isStraight =
      values[4] - values[0] === 4 && new Set(values).size === 5;
    const valueCounts: Record<number, number> = {};
    values.forEach((v) => {
      valueCounts[v] = (valueCounts[v] || 0) + 1;
    });
    const counts = Object.values(valueCounts).sort((a, b) => b - a);

    let mult = 0;
    let rankName = 'No Win';

    if (isFlush && isStraight && values[0] === 10) {
      mult = 250;
      rankName = 'ROYAL FLUSH!';
    } else if (isFlush && isStraight) {
      mult = 50;
      rankName = 'Straight Flush!';
    } else if (counts[0] === 4) {
      mult = 25;
      rankName = 'Four of a Kind!';
    } else if (counts[0] === 3 && counts[1] === 2) {
      mult = 9;
      rankName = 'Full House!';
    } else if (isFlush) {
      mult = 6;
      rankName = 'Flush!';
    } else if (isStraight) {
      mult = 4;
      rankName = 'Straight!';
    } else if (counts[0] === 3) {
      mult = 3;
      rankName = 'Three of a Kind!';
    } else if (counts[0] === 2 && counts[1] === 2) {
      mult = 2;
      rankName = 'Two Pair!';
    } else if (counts[0] === 2) {
      // Check if pair is Jacks, Queens, Kings, or Aces (11, 12, 13, 1)
      const pairVal = Number(Object.keys(valueCounts).find((k) => valueCounts[Number(k)] === 2));
      if (pairVal === 1 || pairVal >= 11) {
        mult = 1;
        rankName = 'Jacks or Better!';
      }
    }

    if (mult > 0) {
      const payout = Math.floor(betAmount * mult * gamingMult);
      gameState.player.cleanCash += payout;
      setVpMessage(`${rankName} Won $${payout.toLocaleString()} (${mult}x)!`);
      confetti({ particleCount: 75, spread: 65 });
      soundEngine.playCasinoWin();
    } else {
      setVpMessage(`${rankName}. Better luck next draw.`);
    }
    gameState.notify();
  };

  const renderSuitIcon = (suit: Card['suit']) => {
    switch (suit) {
      case 'spades':
        return <Spade className="w-3.5 h-3.5 text-slate-800" />;
      case 'hearts':
        return <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />;
      case 'diamonds':
        return <Diamond className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />;
      case 'clubs':
        return <Club className="w-3.5 h-3.5 text-slate-800" />;
    }
  };

  // --- 1986 NEON SLOTS ENGINE ---
  const spinSlots = () => {
    if (slotSpinning) return;
    if (gameState.player.cleanCash < betAmount) {
      setSlotMessage('Insufficient clean cash for slot wager!');
      return;
    }
    gameState.player.cleanCash -= betAmount;
    setSlotSpinning(true);
    setSlotMessage('Reels spinning...');
    soundEngine.playSlotSpin();
    gameState.notify();

    window.setTimeout(() => {
      const r1 = SLOT_REELS[Math.floor(Math.random() * SLOT_REELS.length)];
      const r2 = SLOT_REELS[Math.floor(Math.random() * SLOT_REELS.length)];
      const r3 = SLOT_REELS[Math.floor(Math.random() * SLOT_REELS.length)];
      setSlotReels([r1, r2, r3]);
      setSlotSpinning(false);

      let mult = 0;
      let label = 'No Line Match';
      if (r1 === r2 && r2 === r3) {
        if (r1 === '7') {
          mult = 25;
          label = 'TRIPLE 777 JACKPOT!';
        } else if (r1 === 'DIAMOND' || r1 === 'CROWN') {
          mult = 12;
          label = `TRIPLE ${r1}!`;
        } else {
          mult = 6;
          label = `TRIPLE ${r1}!`;
        }
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        mult = r1 === '7' && (r2 === '7' || r3 === '7') ? 3 : 1.5;
        label = 'Two-of-a-Kind Line!';
      }

      if (mult > 0) {
        const payout = Math.floor(betAmount * mult * gamingMult);
        gameState.player.cleanCash += payout;
        setSlotMessage(`${label} Won $${payout.toLocaleString()} (${mult}x)!`);
        if (mult >= 6) confetti({ particleCount: 75, spread: 70 });
        soundEngine.playCasinoWin();
      } else {
        setSlotMessage('No match on center payline. Spin again!');
      }
      gameState.notify();
    }, 800);
  };

  // --- CRAPS DICE ENGINE ---
  const rollCraps = () => {
    if (gameState.player.cleanCash < betAmount) {
      setCrapsMessage('Insufficient clean cash for craps table!');
      return;
    }
    soundEngine.playDiceRoll();
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const total = d1 + d2;
    setCrapsDice([d1, d2]);

    if (crapsBetType === 'field') {
      gameState.player.cleanCash -= betAmount;
      if ([2, 3, 4, 9, 10, 11, 12].includes(total)) {
        const mult = total === 2 || total === 12 ? 3 : 2;
        const payout = Math.floor(betAmount * mult * gamingMult);
        gameState.player.cleanCash += payout;
        setCrapsMessage(`Rolled ${total} (${d1}+${d2}) · FIELD WINS $${payout.toLocaleString()}!`);
        soundEngine.playCasinoWin();
      } else {
        setCrapsMessage(`Rolled ${total} (${d1}+${d2}) · House takes Field bet.`);
      }
      gameState.notify();
      return;
    }

    if (crapsBetType === 'seven_eleven') {
      gameState.player.cleanCash -= betAmount;
      if (total === 7 || total === 11) {
        const payout = Math.floor(betAmount * 4.5 * gamingMult);
        gameState.player.cleanCash += payout;
        setCrapsMessage(`YO-${total}! (${d1}+${d2}) · Won $${payout.toLocaleString()}!`);
        confetti({ particleCount: 60, spread: 55 });
        soundEngine.playCasinoWin();
      } else {
        setCrapsMessage(`Rolled ${total} (${d1}+${d2}) · Missed 7/11 prop.`);
      }
      gameState.notify();
      return;
    }

    // Pass Line / Don't Pass
    if (crapsPoint === null) {
      gameState.player.cleanCash -= betAmount;
      if (total === 7 || total === 11) {
        if (crapsBetType === 'pass') {
          const payout = Math.floor(betAmount * 2 * gamingMult);
          gameState.player.cleanCash += payout;
          setCrapsMessage(`Come-out ${total}! Pass Line wins $${payout.toLocaleString()}!`);
          soundEngine.playCasinoWin();
        } else {
          setCrapsMessage(`Come-out ${total}. Don't Pass loses.`);
        }
      } else if (total === 2 || total === 3 || total === 12) {
        if (crapsBetType === 'dont_pass' && total !== 12) {
          const payout = Math.floor(betAmount * 2 * gamingMult);
          gameState.player.cleanCash += payout;
          setCrapsMessage(`Craps ${total}! Don't Pass wins $${payout.toLocaleString()}!`);
          soundEngine.playCasinoWin();
        } else if (crapsBetType === 'dont_pass' && total === 12) {
          gameState.player.cleanCash += betAmount;
          setCrapsMessage('Boxcars 12 — Don\'t Pass pushes (bet returned).');
        } else {
          setCrapsMessage(`Craps ${total}. Pass Line loses.`);
        }
      } else {
        setCrapsPoint(total);
        setCrapsMessage(`Point established at ${total}! Roll again to hit ${total} before 7.`);
      }
    } else {
      if (total === crapsPoint) {
        setCrapsPoint(null);
        if (crapsBetType === 'pass') {
          const payout = Math.floor(betAmount * 2 * gamingMult);
          gameState.player.cleanCash += payout;
          setCrapsMessage(`HIT THE POINT ${total}! Pass Line pays $${payout.toLocaleString()}!`);
          confetti({ particleCount: 65, spread: 60 });
          soundEngine.playCasinoWin();
        } else {
          setCrapsMessage(`Shooter made point ${total}. Don't Pass loses.`);
        }
      } else if (total === 7) {
        setCrapsPoint(null);
        if (crapsBetType === 'dont_pass') {
          const payout = Math.floor(betAmount * 2 * gamingMult);
          gameState.player.cleanCash += payout;
          setCrapsMessage(`SEVEN OUT! Don't Pass pays $${payout.toLocaleString()}!`);
          soundEngine.playCasinoWin();
        } else {
          setCrapsMessage(`Seven Out (${d1}+${d2})! Point cleared.`);
        }
      } else {
        setCrapsMessage(`Rolled ${total} (${d1}+${d2}) — Point stays at ${crapsPoint}. Roll again!`);
      }
    }
    gameState.notify();
  };

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-4xl" accentBorderClass="border-pink-500/35">
      {/* Header Marquee */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/20 bg-gradient-to-r from-purple-950/60 via-slate-900 to-pink-950/60 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <BabylonCrest className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold tracking-wider text-pink-400 font-display uppercase truncate">
              Babylon VIP Casino & Cabaret
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              South Beach 1986 · {gameState.hasPolicyBill('gaming_act') ? 'Gaming Act Active (1.25x Payouts)' : 'Standard House'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-yellow-500/40 text-yellow-400 text-xs sm:text-sm font-semibold tabular-nums">
            ${gameState.player.cleanCash.toLocaleString()}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center"
            aria-label="Close casino"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Game Switcher Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 shrink-0 overflow-x-auto">
        {[
          { id: 'blackjack' as const, label: 'Blackjack', icon: Spade },
          { id: 'slots' as const, label: 'Neon Slots', icon: Sparkles },
          { id: 'craps' as const, label: 'Craps', icon: Dices },
          { id: 'videopoker' as const, label: 'Video Poker', icon: Monitor },
          { id: 'poker' as const, label: "Hold'em", icon: Users },
          { id: 'roulette' as const, label: 'Roulette', icon: RotateCcw },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveGame(t.id)}
              className={`flex-1 min-h-[48px] px-3 py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeGame === t.id
                  ? 'text-pink-400 border-b-2 border-pink-500 bg-pink-500/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950 space-y-4">
        {activeGame !== 'poker' && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs sm:text-sm font-medium text-slate-300">Wager:</div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[100, 500, 2000, 10000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBetAmount(amt)}
                  className={`min-h-[44px] px-3 text-xs font-semibold rounded-lg border transition-all tabular-nums ${
                    betAmount === amt
                      ? 'bg-yellow-400 text-slate-950 border-yellow-300'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  ${amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeGame === 'poker' ? (
          <PokerTable />
        ) : activeGame === 'blackjack' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/20">
              <div className="text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-2">
                Dealer {bjStatus !== 'playing' && dealerHand.length > 0 && `(${calculateHandScore(dealerHand)})`}
              </div>
              <div className="flex flex-wrap gap-2.5 min-h-[82px] items-center">
                {dealerHand.length === 0 ? (
                  <div className="text-xs text-slate-500 italic">Cards deal here</div>
                ) : (
                  dealerHand.map((c, i) => (
                    <div
                      key={i}
                      className={`w-14 h-20 rounded-lg flex flex-col justify-between p-1.5 shadow-lg ${
                        bjStatus === 'playing' && i === 1
                          ? 'bg-gradient-to-br from-red-900 to-red-950 border border-red-700'
                          : 'bg-white text-slate-900'
                      }`}
                    >
                      {bjStatus === 'playing' && i === 1 ? (
                        <div className="flex items-center justify-center h-full text-[10px] text-red-300 font-bold">
                          VICE
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs">{c.name}</span>
                            {renderSuitIcon(c.suit)}
                          </div>
                          <div className="text-center font-bold text-base">{c.name}</div>
                          <div className="flex justify-end">{renderSuitIcon(c.suit)}</div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="text-center py-2.5 px-4 rounded-xl bg-slate-900 border border-pink-500/30 text-pink-300 font-semibold text-xs sm:text-sm">
              {bjMessage}
            </div>

            {/* Active NPC High-Rollers at Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {npcGamblers.map((npc) => (
                <div key={npc.id} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CharacterPortrait characterId={npc.avatarId} size={36} />
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          {npc.name}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            npc.status === 'won' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' :
                            npc.status === 'bust' || npc.status === 'lost' ? 'bg-red-950 text-red-400 border border-red-500/40' :
                            npc.status === 'standing' ? 'bg-blue-950 text-blue-300 border border-blue-500/30' :
                            'bg-amber-950 text-amber-300 border border-amber-500/30'
                          }`}>
                            {npc.status === 'won' ? 'WINNER' : npc.status === 'bust' ? 'BUST' : npc.status === 'standing' ? `${npc.score} STAND` : npc.status}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">{npc.title} · Bet: ${npc.bet.toLocaleString()}</div>
                      </div>
                    </div>
                    {npc.hand.length > 0 && (
                      <span className="text-xs font-mono font-bold text-yellow-400">Score: {npc.score}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto min-h-[48px] py-0.5">
                    {npc.hand.length === 0 ? (
                      <div className="text-[11px] text-slate-500 italic">Waiting for next deal...</div>
                    ) : (
                      npc.hand.map((c, i) => (
                        <div key={i} className="w-8 h-12 rounded bg-white text-slate-900 p-1 flex flex-col justify-between shadow text-[9px] shrink-0">
                          <span className="font-bold leading-none">{c.name}</span>
                          <span className="text-center font-bold text-[11px] leading-none">{c.name}</span>
                          <div className="flex justify-end">{renderSuitIcon(c.suit)}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="text-[11px] text-slate-300 italic bg-slate-950/70 p-1.5 rounded border border-slate-800/80">
                    "{npc.dialogue}"
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-3">
              <div className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                Your Hand {playerHand.length > 0 && `(${calculateHandScore(playerHand)})`} {activeSplit && '· (Playing Split 1)'}
              </div>
              <div className="flex flex-wrap gap-2.5 min-h-[82px] items-center">
                {playerHand.length === 0 ? (
                  <div className="text-xs text-slate-500 italic">Tap Deal to play</div>
                ) : (
                  playerHand.map((c, i) => (
                    <div
                      key={i}
                      className="w-14 h-20 rounded-lg bg-white text-slate-900 flex flex-col justify-between p-1.5 shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{c.name}</span>
                        {renderSuitIcon(c.suit)}
                      </div>
                      <div className="text-center font-bold text-base">{c.name}</div>
                      <div className="flex justify-end">{renderSuitIcon(c.suit)}</div>
                    </div>
                  ))
                )}
              </div>

              {splitHand && (
                <>
                  <div className="text-xs uppercase tracking-widest text-cyan-400 font-semibold pt-2">
                    Split Hand 2 ({calculateHandScore(splitHand)}) {activeSplit && '· (Active)'}
                  </div>
                  <div className="flex flex-wrap gap-2.5 min-h-[82px] items-center">
                    {splitHand.map((c, i) => (
                      <div
                        key={i}
                        className="w-14 h-20 rounded-lg bg-white text-slate-900 flex flex-col justify-between p-1.5 shadow-lg"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">{c.name}</span>
                          {renderSuitIcon(c.suit)}
                        </div>
                        <div className="text-center font-bold text-base">{c.name}</div>
                        <div className="flex justify-end">{renderSuitIcon(c.suit)}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {bjStatus === 'idle' || bjStatus !== 'playing' ? (
                <button
                  type="button"
                  onClick={startBlackjack}
                  className="w-full sm:w-auto min-h-[48px] px-8 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold rounded-xl shadow-lg"
                >
                  Deal Cards (${betAmount.toLocaleString()})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={hitBlackjack}
                    className="min-h-[46px] px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                  >
                    Hit
                  </button>
                  <button
                    type="button"
                    onClick={standBlackjack}
                    className="min-h-[46px] px-6 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl"
                  >
                    {activeSplit ? 'Stand Split 1' : 'Stand'}
                  </button>
                  {playerHand.length === 2 && !splitHand && (
                    <button
                      type="button"
                      onClick={doubleDownBlackjack}
                      className="min-h-[46px] px-5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl"
                    >
                      Double Down
                    </button>
                  )}
                  {playerHand.length === 2 && playerHand[0].value === playerHand[1].value && !splitHand && (
                    <button
                      type="button"
                      onClick={splitBlackjackPairs}
                      className="min-h-[46px] px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl"
                    >
                      Split Pairs
                    </button>
                  )}
                  {dealerHand[0]?.value === 1 && !insuranceTaken && (
                    <button
                      type="button"
                      onClick={takeInsurance}
                      className="min-h-[46px] px-4 bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl"
                    >
                      Insurance (${Math.floor(betAmount / 2)})
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ) : activeGame === 'videopoker' ? (
          <div className="space-y-4">
            {/* CRT Video Poker Cabinet Display */}
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-cyan-500/40 shadow-inner space-y-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/30 via-slate-950/90 to-slate-950 pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between text-xs text-cyan-300 font-mono border-b border-cyan-500/20 pb-2">
                <span>JACKS OR BETTER CRT v1.986</span>
                <span>BET ${betAmount.toLocaleString()}</span>
              </div>

              <div className="relative z-10 text-center py-2 px-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-cyan-200 font-mono text-xs">
                {vpMessage}
              </div>

              <div className="relative z-10 grid grid-cols-5 gap-2">
                {vpCards.length === 0 ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-28 rounded-xl bg-slate-950 border border-cyan-500/30 flex items-center justify-center text-xs text-cyan-600 font-mono"
                    >
                      DEAL
                    </div>
                  ))
                ) : (
                  vpCards.map((c, i) => (
                    <div
                      key={i}
                      onClick={() => toggleVpHold(i)}
                      className={`h-28 rounded-xl bg-white text-slate-900 flex flex-col justify-between p-2 cursor-pointer transition-all relative shadow-lg ${
                        vpHeld[i] ? 'ring-4 ring-amber-400 scale-102 bg-amber-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{c.name}</span>
                        {renderSuitIcon(c.suit)}
                      </div>
                      <div className="text-center font-bold text-xl">{c.name}</div>
                      <div className="flex justify-between items-end">
                        <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${vpHeld[i] ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-600'}`}>
                          {vpHeld[i] ? 'HELD' : 'HOLD?'}
                        </span>
                        {renderSuitIcon(c.suit)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-center pt-1">
              {vpPhase === 'deal' ? (
                <button
                  type="button"
                  onClick={startVideoPoker}
                  className="w-full sm:w-auto min-h-[48px] px-8 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg"
                >
                  Deal Hand (${betAmount.toLocaleString()})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={drawVideoPoker}
                  className="w-full sm:w-auto min-h-[48px] px-8 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-extrabold rounded-xl shadow-lg"
                >
                  Draw / Finalize Hand
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-900 border border-cyan-500/30 flex flex-col items-center justify-center text-center">
              <div
                className={`w-24 h-24 rounded-full border-4 border-yellow-400 flex items-center justify-center text-2xl font-bold font-display ${
                  spinning ? 'animate-spin border-cyan-400 text-cyan-300' : 'text-yellow-400 bg-slate-950'
                }`}
              >
                {spinning ? '?' : rouletteResult !== null ? rouletteResult : '36'}
              </div>
              <div className="mt-3 text-xs sm:text-sm font-semibold text-cyan-300">{rouletteMessage}</div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['red', 'black', 'even', 'odd'] as const).map((pick) => (
                <button
                  key={pick}
                  type="button"
                  onClick={() => setRoulettePick(pick)}
                  className={`min-h-[44px] rounded-xl font-bold text-xs uppercase border transition-all ${
                    roulettePick === pick
                      ? 'bg-cyan-500 border-white text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  {pick} (2x)
                </button>
              ))}
            </div>

            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <div className="text-xs text-slate-400 mb-2">Straight Number (36:1):</div>
              <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-12 gap-1.5 text-xs">
                {Array.from({ length: 36 }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRoulettePick(num)}
                    className={`min-h-[40px] rounded text-center font-bold transition-all ${
                      roulettePick === num
                        ? 'bg-yellow-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={spinRoulette}
              disabled={spinning}
              className="w-full min-h-[48px] bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg"
            >
              {spinning ? 'Spinning...' : `Spin Wheel ($${betAmount.toLocaleString()})`}
            </button>
          </div>
        )}

        {activeGame === 'slots' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-pink-500/45 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-pink-300">
                <span>BABYLON 1986 NEON 777</span>
                <span>7-7-7 PAYS 25X</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {slotReels.map((sym, idx) => (
                  <div
                    key={idx}
                    className={`h-24 rounded-xl bg-slate-950 border-2 flex flex-col items-center justify-center font-display font-extrabold text-lg sm:text-2xl ${
                      slotSpinning
                        ? 'border-cyan-400 text-cyan-300'
                        : sym === '7'
                        ? 'border-amber-400 text-amber-300'
                        : 'border-pink-500/50 text-white'
                    }`}
                  >
                    <span>{slotSpinning ? '···' : sym}</span>
                  </div>
                ))}
              </div>
              <div className="text-center py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm font-semibold text-amber-300">
                {slotMessage}
              </div>
              <button
                type="button"
                onClick={spinSlots}
                disabled={slotSpinning}
                className="w-full min-h-[48px] bg-gradient-to-r from-pink-500 to-amber-500 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl shadow-lg"
              >
                {slotSpinning ? 'Spinning Reels...' : `Pull Lever ($${betAmount.toLocaleString()})`}
              </button>
            </div>
          </div>
        )}

        {activeGame === 'craps' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-emerald-950/35 border border-emerald-500/35 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-emerald-300">
                <span>BABYLON HIGH-STAKES CRAPS</span>
                <span>{crapsPoint ? `POINT: ${crapsPoint}` : 'COME-OUT ROLL'}</span>
              </div>
              <div className="flex items-center justify-center gap-5 py-2">
                {crapsDice.map((die, idx) => (
                  <div
                    key={idx}
                    className="w-16 h-16 rounded-xl bg-white text-slate-950 border-2 border-slate-300 shadow-lg flex items-center justify-center font-display font-extrabold text-3xl tabular-nums"
                  >
                    {die}
                  </div>
                ))}
              </div>
              <div className="text-center py-2 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm font-semibold text-cyan-200">
                {crapsMessage}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'pass' as const, label: 'Pass Line (2x)' },
                  { id: 'dont_pass' as const, label: "Don't Pass (2x)" },
                  { id: 'field' as const, label: 'Field (2x-3x)' },
                  { id: 'seven_eleven' as const, label: '7 / 11 Yo (4.5x)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={crapsPoint !== null && (opt.id === 'pass' || opt.id === 'dont_pass') && crapsBetType !== opt.id}
                    onClick={() => setCrapsBetType(opt.id)}
                    className={`min-h-[44px] px-2 rounded-xl text-xs font-bold border ${
                      crapsBetType === opt.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700 disabled:opacity-45'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={rollCraps}
                className="w-full min-h-[48px] bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold rounded-xl shadow-lg"
              >
                {crapsPoint ? `Roll for Point ${crapsPoint}` : `Roll Dice ($${betAmount.toLocaleString()})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};
