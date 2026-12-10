/**
 * Narrative Endings Screen: Multiple Endings based on Syndicate Alliances & Status
 * Wrapped in ResponsiveSheet for portrait and landscape mobile responsiveness.
 */

import React from 'react';
import { gameState } from '../game/gameState';
import { ResponsiveSheet } from './ResponsiveSheet';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { X } from 'lucide-react';

export const EndingModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const endingType = gameState.currentEndingUnlocked || 'kingpin';

  const getEndingDetails = () => {
    switch (endingType) {
      case 'kingpin':
        return {
          title: 'ENDING A: THE WORLD IS YOURS',
          subtitle: 'Undisputed Kingpin of South Florida',
          badgeColor: 'bg-yellow-500 text-slate-950',
          bannerImage: VICE_ARTWORK.starMansion,
          narrative:
            "From the bloodstained refugee camps of Mariel to the pinnacle of Star Island, you stand before the gilded globe inscribed 'The World Is Yours'. Rival cartels have been dismantled. You have conquered Miami.",
          quote: '"Me, I always tell the truth. Even when I lie. And right now? The world is mine."',
        };
      case 'betrayal':
        return {
          title: 'ENDING B: SCARRED LEGACY',
          subtitle: 'The Paranoia of Absolute Power',
          badgeColor: 'bg-red-600 text-white',
          bannerImage: VICE_ARTWORK.fortBiscayne,
          narrative:
            'You reached the zenith, but greed and suspicion eroded the loyalty of your closest lieutenants. Whispers in the VIP lounges turned into open mutiny.',
          quote: '"You need people like me so you can point your fingers and say, that\'s the bad guy."',
        };
      case 'tycoon':
      default:
        return {
          title: 'ENDING C: THE CLEAN SYNDICATE',
          subtitle: 'Legitimate Corporate Empire',
          badgeColor: 'bg-emerald-500 text-slate-950',
          bannerImage: VICE_ARTWORK.titleSkyline,
          narrative:
            'Through financial brilliance and offshore trusts, you successfully transitioned your illicit fortunes into real estate, luxury resorts, and Wall Street holdings.',
          quote: '"The biggest crimes in this country aren\'t done with submachine guns. They\'re done with fountain pens."',
        };
    }
  };

  const details = getEndingDetails();

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-3xl" accentBorderClass="border-yellow-500/40">
      <div className="relative h-48 sm:h-60 w-full overflow-hidden border-b border-yellow-500/30 shrink-0">
        <SafeViceImage
          src={details.bannerImage}
          alt="Vice Syndicate Ending"
          className="w-full h-full object-cover brightness-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-black/70 text-slate-200 flex items-center justify-center"
          aria-label="Close ending"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3">
          <CharacterPortrait characterId="tony" size={56} />
          <div>
            <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${details.badgeColor}`}>
              {details.subtitle}
            </span>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white font-display mt-1">
              {details.title}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{details.narrative}</p>

        <blockquote className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-yellow-300 italic">
          {details.quote}
        </blockquote>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400">Clean Wealth</span>
            <div className="text-sm sm:text-base font-bold text-emerald-400 tabular-nums">
              ${gameState.player.cleanCash.toLocaleString()}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400">Respect</span>
            <div className="text-sm sm:text-base font-bold text-yellow-400 tabular-nums">
              {gameState.player.respect} / 1000
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400">Properties</span>
            <div className="text-sm sm:text-base font-bold text-cyan-400 tabular-nums">
              {gameState.properties.filter((p) => p.owned).length}/{gameState.properties.length}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[11px] text-slate-400">Territories</span>
            <div className="text-sm sm:text-base font-bold text-pink-400 tabular-nums">
              {gameState.turfTerritories.filter((t) => t.faction === 'player').length} Districts
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-sm shadow-lg"
        >
          Continue Free-Roam Empire
        </button>
      </div>
    </ResponsiveSheet>
  );
};
