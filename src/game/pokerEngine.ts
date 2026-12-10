/**
 * Texas Hold'em Poker Engine (Player + 3 AI Syndicate NPCs with Bluffing & Tells)
 * Deterministic 7-card -> best-5-card hand evaluator & multi-street betting state machine.
 */

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface PokerCard {
  suit: Suit;
  rank: number; // 2..14 (14 = Ace)
  label: string; // '2'..'A'
}

export interface EvaluatedHand {
  category: number; // 0 High Card .. 8 Straight Flush
  name: string;
  tiebreakers: number[];
}

export interface PokerSeat {
  id: string;
  name: string;
  title: string;
  isPlayer: boolean;
  chips: number;
  holeCards: PokerCard[];
  currentBet: number;
  totalCommitted: number;
  folded: boolean;
  allIn: boolean;
  actedThisStreet: boolean;
  lastAction: string;
  tellCue: string;
  bluffing: boolean;
  aggression: number; // 0..1
  bluffRate: number; // 0..1
}

export type HoldemPhase = 'idle' | 'preflop' | 'flop' | 'turn' | 'river' | 'showdown';

export interface SidePotSlice {
  label: string;
  amount: number;
  eligibleIds: string[];
}

export interface HoldemTableState {
  phase: HoldemPhase;
  buyIn: number;
  smallBlind: number;
  bigBlind: number;
  handNumber: number;
  tournamentBlindLevel: number;
  pot: number;
  potBreakdown: SidePotSlice[];
  currentBet: number;
  minRaise: number;
  dealerIndex: number;
  sbIndex: number;
  bbIndex: number;
  turnIndex: number;
  deck: PokerCard[];
  communityCards: PokerCard[];
  seats: PokerSeat[];
  winnerSummary: string | null;
  actionLog: string[];
}

const RANK_LABELS: Record<number, string> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export function createShuffledDeck(): PokerCard[] {
  const suits: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
  const deck: PokerCard[] = [];
  for (const suit of suits) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ suit, rank, label: RANK_LABELS[rank] });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function evaluateFiveCards(cards: PokerCard[]): EvaluatedHand {
  const ranks = cards.map((c) => c.rank).sort((a, b) => b - a);
  const isFlush = cards.every((c) => c.suit === cards[0].suit);

  const uniqueRanks = Array.from(new Set(ranks));
  let straightHigh = 0;
  if (uniqueRanks.length === 5) {
    if (uniqueRanks[0] - uniqueRanks[4] === 4) {
      straightHigh = uniqueRanks[0];
    } else if (
      uniqueRanks[0] === 14 &&
      uniqueRanks[1] === 5 &&
      uniqueRanks[2] === 4 &&
      uniqueRanks[3] === 3 &&
      uniqueRanks[4] === 2
    ) {
      straightHigh = 5; // Wheel straight A-2-3-4-5
    }
  }

  const counts = new Map<number, number>();
  ranks.forEach((r) => counts.set(r, (counts.get(r) || 0) + 1));
  const groups = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || b[0] - a[0]);

  if (isFlush && straightHigh > 0) {
    return {
      category: 8,
      name: straightHigh === 14 ? 'Royal Flush' : 'Straight Flush',
      tiebreakers: [straightHigh],
    };
  }
  if (groups[0][1] === 4) {
    return { category: 7, name: 'Four of a Kind', tiebreakers: [groups[0][0], groups[1][0]] };
  }
  if (groups[0][1] === 3 && groups[1][1] === 2) {
    return { category: 6, name: 'Full House', tiebreakers: [groups[0][0], groups[1][0]] };
  }
  if (isFlush) {
    return { category: 5, name: 'Flush', tiebreakers: ranks };
  }
  if (straightHigh > 0) {
    return { category: 4, name: 'Straight', tiebreakers: [straightHigh] };
  }
  if (groups[0][1] === 3) {
    return {
      category: 3,
      name: 'Three of a Kind',
      tiebreakers: [groups[0][0], ...groups.slice(1).map((g) => g[0])],
    };
  }
  if (groups[0][1] === 2 && groups[1][1] === 2) {
    return {
      category: 2,
      name: 'Two Pair',
      tiebreakers: [groups[0][0], groups[1][0], groups[2][0]],
    };
  }
  if (groups[0][1] === 2) {
    return {
      category: 1,
      name: 'One Pair',
      tiebreakers: [groups[0][0], ...groups.slice(1).map((g) => g[0])],
    };
  }
  return { category: 0, name: 'High Card', tiebreakers: ranks };
}

export function compareEvaluatedHands(a: EvaluatedHand, b: EvaluatedHand): number {
  if (a.category !== b.category) return a.category - b.category;
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i++) {
    const diff = (a.tiebreakers[i] || 0) - (b.tiebreakers[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function evaluateBestHand(cards: PokerCard[]): EvaluatedHand {
  if (cards.length < 5) {
    const sorted = cards.map((c) => c.rank).sort((a, b) => b - a);
    if (cards.length >= 2 && cards[0].rank === cards[1].rank) {
      return { category: 1, name: 'Pocket Pair', tiebreakers: sorted };
    }
    return { category: 0, name: 'High Card', tiebreakers: sorted };
  }

  let best: EvaluatedHand | null = null;
  const n = cards.length;
  for (let i = 0; i < n - 4; i++) {
    for (let j = i + 1; j < n - 3; j++) {
      for (let k = j + 1; k < n - 2; k++) {
        for (let l = k + 1; l < n - 1; l++) {
          for (let m = l + 1; m < n; m++) {
            const candidate = evaluateFiveCards([cards[i], cards[j], cards[k], cards[l], cards[m]]);
            if (!best || compareEvaluatedHands(candidate, best) > 0) {
              best = candidate;
            }
          }
        }
      }
    }
  }
  return best!;
}

export function createInitialHoldemTable(buyIn = 5000): HoldemTableState {
  const bigBlind = Math.max(100, Math.round(buyIn * 0.04));
  const smallBlind = Math.round(bigBlind / 2);

  return {
    phase: 'idle',
    buyIn,
    smallBlind,
    bigBlind,
    handNumber: 0,
    tournamentBlindLevel: 1,
    pot: 0,
    potBreakdown: [],
    currentBet: 0,
    minRaise: bigBlind,
    dealerIndex: 0,
    sbIndex: 1,
    bbIndex: 2,
    turnIndex: 0,
    deck: [],
    communityCards: [],
    winnerSummary: null,
    actionLog: ['Take a seat and buy in to deal against 3 Vice Syndicate rivals.'],
    seats: [
      {
        id: 'player',
        name: 'Tony Montana (You)',
        title: 'Syndicate Boss',
        isPlayer: true,
        chips: buyIn,
        holeCards: [],
        currentBet: 0,
        totalCommitted: 0,
        folded: false,
        allIn: false,
        actedThisStreet: false,
        lastAction: 'Ready',
        tellCue: '',
        bluffing: false,
        aggression: 0.5,
        bluffRate: 0,
      },
      {
        id: 'npc_carlos',
        name: 'Carlos "El Tiburón"',
        title: 'Street Shark',
        isPlayer: false,
        chips: buyIn,
        holeCards: [],
        currentBet: 0,
        totalCommitted: 0,
        folded: false,
        allIn: false,
        actedThisStreet: false,
        lastAction: 'Waiting',
        tellCue: 'Tapping gold ring',
        bluffing: false,
        aggression: 0.72,
        bluffRate: 0.28,
      },
      {
        id: 'npc_duchess',
        name: 'Valeria "Duchess"',
        title: 'Babylon VIP',
        isPlayer: false,
        chips: buyIn,
        holeCards: [],
        currentBet: 0,
        totalCommitted: 0,
        folded: false,
        allIn: false,
        actedThisStreet: false,
        lastAction: 'Waiting',
        tellCue: 'Stone-cold poker face',
        bluffing: false,
        aggression: 0.45,
        bluffRate: 0.16,
      },
      {
        id: 'npc_manny',
        name: 'Manny "Wildcard"',
        title: 'High-Roller Enforcer',
        isPlayer: false,
        chips: buyIn,
        holeCards: [],
        currentBet: 0,
        totalCommitted: 0,
        folded: false,
        allIn: false,
        actedThisStreet: false,
        lastAction: 'Waiting',
        tellCue: 'Chewing Havana cigar',
        bluffing: false,
        aggression: 0.82,
        bluffRate: 0.36,
      },
    ],
  };
}

function nextActiveSeat(seats: PokerSeat[], fromIdx: number): number {
  const count = seats.length;
  for (let step = 1; step <= count; step++) {
    const idx = (fromIdx + step) % count;
    if (!seats[idx].folded && !seats[idx].allIn && seats[idx].chips > 0) {
      return idx;
    }
  }
  return -1;
}

function postBlind(seat: PokerSeat, amount: number): number {
  const paid = Math.min(seat.chips, amount);
  seat.chips -= paid;
  seat.currentBet += paid;
  seat.totalCommitted += paid;
  if (seat.chips === 0) seat.allIn = true;
  return paid;
}

export function startHoldemHand(prev: HoldemTableState): HoldemTableState {
  const seats = prev.seats.map((s) => ({
    ...s,
    holeCards: [] as PokerCard[],
    currentBet: 0,
    totalCommitted: 0,
    folded: s.chips <= 0,
    allIn: false,
    actedThisStreet: false,
    lastAction: s.chips <= 0 ? 'Busted Out' : 'In Hand',
    tellCue: s.isPlayer ? '' : 'Studying cards',
    bluffing: false,
  }));

  // Refill broke AI seats so table always stays 4-handed
  seats.forEach((s) => {
    if (!s.isPlayer && s.chips <= 0) {
      s.chips = prev.buyIn;
      s.folded = false;
      s.lastAction = 'Re-bought';
    }
  });

  const handNumber = prev.handNumber + 1;
  const tournamentBlindLevel = Math.floor((handNumber - 1) / 4) + 1;
  const baseBigBlind = Math.max(100, Math.round(prev.buyIn * 0.04));
  const bigBlind = baseBigBlind * tournamentBlindLevel;
  const smallBlind = Math.round(bigBlind / 2);

  const deck = createShuffledDeck();
  const dealerIndex = (prev.dealerIndex + 1) % seats.length;
  const sbIndex = (dealerIndex + 1) % seats.length;
  const bbIndex = (dealerIndex + 2) % seats.length;

  let pot = 0;
  pot += postBlind(seats[sbIndex], smallBlind);
  seats[sbIndex].lastAction = `SB $${seats[sbIndex].currentBet}`;
  pot += postBlind(seats[bbIndex], bigBlind);
  seats[bbIndex].lastAction = `BB $${seats[bbIndex].currentBet}`;

  seats.forEach((s) => {
    if (!s.folded) {
      s.holeCards = [deck.pop()!, deck.pop()!];
    }
  });

  const turnIndex = nextActiveSeat(seats, bbIndex);

  return {
    ...prev,
    phase: 'preflop',
    smallBlind,
    bigBlind,
    handNumber,
    tournamentBlindLevel,
    pot,
    potBreakdown: buildSidePots(seats),
    currentBet: bigBlind,
    minRaise: bigBlind,
    dealerIndex,
    sbIndex,
    bbIndex,
    turnIndex: turnIndex === -1 ? 0 : turnIndex,
    deck,
    communityCards: [],
    seats,
    winnerSummary: null,
    actionLog: [
      `Hand #${handNumber} (Lvl ${tournamentBlindLevel}) · Blinds $${smallBlind}/$${bigBlind}.`,
      ...prev.actionLog.slice(0, 4),
    ],
  };
}

function estimateNpcStrength(seat: PokerSeat, community: PokerCard[]): number {
  if (community.length === 0) {
    const [a, b] = seat.holeCards;
    const high = Math.max(a.rank, b.rank);
    const low = Math.min(a.rank, b.rank);
    let score = (high + low) / 28;
    if (a.rank === b.rank) score += 0.34;
    if (a.suit === b.suit) score += 0.08;
    if (Math.abs(a.rank - b.rank) <= 2) score += 0.06;
    return Math.min(1, score);
  }
  const evalHand = evaluateBestHand([...seat.holeCards, ...community]);
  return Math.min(1, 0.2 + evalHand.category * 0.14 + (evalHand.tiebreakers[0] || 7) / 70);
}

export function buildSidePots(seats: PokerSeat[]): SidePotSlice[] {
  const levels = Array.from(
    new Set(seats.filter((s) => s.totalCommitted > 0).map((s) => s.totalCommitted))
  ).sort((a, b) => a - b);

  const slices: SidePotSlice[] = [];
  let prevCap = 0;

  levels.forEach((cap) => {
    let sliceAmount = 0;
    const eligibleIds: string[] = [];
    seats.forEach((s) => {
      const layer = Math.max(0, Math.min(s.totalCommitted, cap) - prevCap);
      sliceAmount += layer;
      if (!s.folded && s.totalCommitted >= cap) {
        eligibleIds.push(s.id);
      }
    });
    if (sliceAmount > 0) {
      slices.push({
        label: slices.length === 0 ? 'Main Pot' : `Side Pot ${slices.length}`,
        amount: sliceAmount,
        eligibleIds,
      });
    }
    prevCap = cap;
  });

  return slices;
}

function resolveShowdown(state: HoldemTableState): HoldemTableState {
  const deck = [...state.deck];
  const community = [...state.communityCards];
  while (community.length < 5 && deck.length > 0) {
    community.push(deck.pop()!);
  }

  const contenders = state.seats.filter((s) => !s.folded);
  if (contenders.length === 1) {
    const winner = contenders[0];
    const seats = state.seats.map((s) =>
      s.id === winner.id ? { ...s, chips: s.chips + state.pot, lastAction: `Won $${state.pot}` } : s
    );
    return {
      ...state,
      phase: 'showdown',
      deck,
      communityCards: community,
      potBreakdown: buildSidePots(state.seats),
      seats,
      winnerSummary: `${winner.name} wins $${state.pot.toLocaleString()} uncontested!`,
      actionLog: [`${winner.name} takes $${state.pot.toLocaleString()} pot.`, ...state.actionLog.slice(0, 4)],
    };
  }

  const evalById = new Map<string, EvaluatedHand>();
  contenders.forEach((seat) => {
    evalById.set(seat.id, evaluateBestHand([...seat.holeCards, ...community]));
  });

  const potSlices = buildSidePots(state.seats);
  const payouts = new Map<string, number>();
  const sliceSummaries: string[] = [];

  if (potSlices.length === 0) {
    // Fallback if pot posted cleanly
    const equalShare = Math.floor(state.pot / contenders.length);
    contenders.forEach((c) => payouts.set(c.id, equalShare));
  } else {
    potSlices.forEach((slice) => {
      const eligibleSeats = contenders.filter((c) => slice.eligibleIds.includes(c.id));
      const pool = eligibleSeats.length > 0 ? eligibleSeats : contenders;
      let bestEval: EvaluatedHand | null = null;
      let sliceWinners: PokerSeat[] = [];

      pool.forEach((seat) => {
        const handEval = evalById.get(seat.id)!;
        if (!bestEval) {
          bestEval = handEval;
          sliceWinners = [seat];
        } else {
          const cmp = compareEvaluatedHands(handEval, bestEval);
          if (cmp > 0) {
            bestEval = handEval;
            sliceWinners = [seat];
          } else if (cmp === 0) {
            sliceWinners.push(seat);
          }
        }
      });

      const baseShare = Math.floor(slice.amount / sliceWinners.length);
      let rem = slice.amount - baseShare * sliceWinners.length;
      sliceWinners.forEach((w) => {
        const oddChip = rem > 0 ? 1 : 0;
        if (rem > 0) rem--;
        payouts.set(w.id, (payouts.get(w.id) || 0) + baseShare + oddChip);
      });
      const names = sliceWinners.map((w) => w.name).join(' & ');
      sliceSummaries.push(`${slice.label}: ${names} ($${slice.amount.toLocaleString()} · ${bestEval!.name})`);
    });
  }

  const seats = state.seats.map((s) => {
    if (s.folded) return s;
    const h = evalById.get(s.id)!;
    const wonAmt = payouts.get(s.id) || 0;
    return {
      ...s,
      chips: s.chips + wonAmt,
      lastAction: wonAmt > 0 ? `WON $${wonAmt.toLocaleString()} (${h.name})` : h.name,
    };
  });

  const summary = sliceSummaries.join(' | ');

  return {
    ...state,
    phase: 'showdown',
    deck,
    communityCards: community,
    potBreakdown: potSlices,
    seats,
    winnerSummary: summary,
    actionLog: [summary, ...state.actionLog.slice(0, 4)],
  };
}

function advanceStreetOrTurn(state: HoldemTableState): HoldemTableState {
  const activeNotFolded = state.seats.filter((s) => !s.folded);
  if (activeNotFolded.length <= 1) {
    return resolveShowdown(state);
  }

  const canAct = state.seats.filter((s) => !s.folded && !s.allIn && s.chips > 0);
  const allMatched = state.seats.every(
    (s) => s.folded || s.allIn || (s.actedThisStreet && s.currentBet === state.currentBet)
  );

  if (allMatched || canAct.length === 0) {
    // Advance to next street
    const deck = [...state.deck];
    const communityCards = [...state.communityCards];
    let nextPhase: HoldemPhase = state.phase;

    if (state.phase === 'preflop') {
      communityCards.push(deck.pop()!, deck.pop()!, deck.pop()!);
      nextPhase = 'flop';
    } else if (state.phase === 'flop') {
      communityCards.push(deck.pop()!);
      nextPhase = 'turn';
    } else if (state.phase === 'turn') {
      communityCards.push(deck.pop()!);
      nextPhase = 'river';
    } else if (state.phase === 'river') {
      return resolveShowdown(state);
    }

    if (canAct.length <= 1) {
      // Everyone else is all-in -> run out board to showdown
      return resolveShowdown({ ...state, deck, communityCards, phase: nextPhase });
    }

    const seats = state.seats.map((s) => ({
      ...s,
      currentBet: 0,
      actedThisStreet: false,
      lastAction: s.folded ? 'Folded' : s.allIn ? 'All-In' : 'Waiting',
    }));
    const firstTurn = nextActiveSeat(seats, state.dealerIndex);

    return {
      ...state,
      phase: nextPhase,
      deck,
      communityCards,
      currentBet: 0,
      seats,
      turnIndex: firstTurn === -1 ? 0 : firstTurn,
    };
  }

  const nextIdx = nextActiveSeat(state.seats, state.turnIndex);
  if (nextIdx === -1) return resolveShowdown(state);
  return { ...state, turnIndex: nextIdx };
}

export function applyHoldemAction(
  prev: HoldemTableState,
  action: 'fold' | 'check_call' | 'raise' | 'all_in',
  raiseIncrement = prev.bigBlind
): HoldemTableState {
  if (prev.phase === 'idle' || prev.phase === 'showdown') return prev;

  const seats = prev.seats.map((s) => ({ ...s }));
  const actor = seats[prev.turnIndex];
  if (!actor || actor.folded || actor.allIn) return prev;

  let pot = prev.pot;
  let currentBet = prev.currentBet;
  const toCall = Math.max(0, currentBet - actor.currentBet);
  let logEntry = '';

  if (action === 'fold') {
    actor.folded = true;
    actor.actedThisStreet = true;
    actor.lastAction = 'Folded';
    logEntry = `${actor.name} folded.`;
  } else if (action === 'check_call') {
    if (toCall === 0) {
      actor.actedThisStreet = true;
      actor.lastAction = 'Check';
      logEntry = `${actor.name} checked.`;
    } else {
      const paid = Math.min(actor.chips, toCall);
      actor.chips -= paid;
      actor.currentBet += paid;
      actor.totalCommitted += paid;
      pot += paid;
      actor.actedThisStreet = true;
      if (actor.chips === 0) actor.allIn = true;
      actor.lastAction = actor.allIn ? 'All-In Call' : `Call $${paid}`;
      logEntry = `${actor.name} called $${paid}.`;
    }
  } else if (action === 'raise' || action === 'all_in') {
    const desiredTotalBet =
      action === 'all_in'
        ? actor.currentBet + actor.chips
        : Math.max(currentBet + raiseIncrement, actor.currentBet + toCall + raiseIncrement);
    const needed = Math.max(0, desiredTotalBet - actor.currentBet);
    const paid = Math.min(actor.chips, needed);
    actor.chips -= paid;
    actor.currentBet += paid;
    actor.totalCommitted += paid;
    pot += paid;
    if (actor.chips === 0) actor.allIn = true;

    if (actor.currentBet > currentBet) {
      currentBet = actor.currentBet;
      // Other non-folded players must respond to raise
      seats.forEach((s, idx) => {
        if (idx !== prev.turnIndex && !s.folded && !s.allIn) {
          s.actedThisStreet = false;
        }
      });
    }
    actor.actedThisStreet = true;
    actor.lastAction = actor.allIn ? `ALL-IN $${actor.currentBet}` : `Raise to $${actor.currentBet}`;
    logEntry = `${actor.name} ${actor.allIn ? 'went ALL-IN!' : `raised to $${actor.currentBet}.`}`;
  }

  return advanceStreetOrTurn({
    ...prev,
    seats,
    pot,
    potBreakdown: buildSidePots(seats),
    currentBet,
    actionLog: [logEntry, ...prev.actionLog.slice(0, 5)],
  });
}

export function stepNpcHoldemTurn(prev: HoldemTableState): HoldemTableState {
  if (prev.phase === 'idle' || prev.phase === 'showdown') return prev;
  const actor = prev.seats[prev.turnIndex];
  if (!actor || actor.isPlayer) return prev;

  const strength = estimateNpcStrength(actor, prev.communityCards);
  const toCall = Math.max(0, prev.currentBet - actor.currentBet);
  const isBluffing = strength < 0.42 && Math.random() < actor.bluffRate;

  const nextSeats = prev.seats.map((s, idx) => {
    if (idx !== prev.turnIndex) return s;
    const tellCue = isBluffing
      ? Math.random() < 0.5
        ? 'Glancing rapidly at your stack (Bluff Tell?)'
        : 'Over-confident smirk, shifting chips'
      : strength > 0.72
      ? 'Quietly gripping cards tight'
      : 'Calm breathing, neutral posture';
    return { ...s, bluffing: isBluffing, tellCue };
  });

  const updated = { ...prev, seats: nextSeats };
  const effectiveStrength = isBluffing ? 0.84 : strength + (actor.aggression - 0.5) * 0.14;

  if (toCall === 0) {
    if (effectiveStrength > 0.66 && actor.chips > prev.bigBlind) {
      return applyHoldemAction(updated, 'raise', prev.bigBlind);
    }
    return applyHoldemAction(updated, 'check_call');
  }

  // Facing a bet
  const callRatio = toCall / Math.max(1, actor.chips);
  if (effectiveStrength < 0.34 && callRatio > 0.18) {
    return applyHoldemAction(updated, 'fold');
  }
  if (effectiveStrength > 0.78 && Math.random() < 0.55 && actor.chips > toCall + prev.bigBlind) {
    return applyHoldemAction(updated, 'raise', prev.bigBlind);
  }
  return applyHoldemAction(updated, 'check_call');
}
