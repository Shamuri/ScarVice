/**
 * 1986 Vice Syndicate Life, Politics, Security & Nightlife Modals
 * - CityHallModal: Political Bribery, Endorsements, Campaign Trail, Elections & Policy Bills
 * - BodyguardModal: Hire & Deploy Live 3D Protective Detail
 * - BedroomModal: Rest/Sleep Clock Advance, Suite Romance, Wardrobe Mirror & Private Vault
 * - StripClubModal: Interactive Colony V & Tropicana Habana Stage, Velvet Booth & VIP Upgrades
 * - NpcDialogueModal: Live Street & Interior NPC Conversations & Favors
 */

import React, { useState } from 'react';
import { gameState } from '../game/gameState';
import { soundEngine } from '../audio/soundEngine';
import { ResponsiveSheet } from './ResponsiveSheet';
import { CharacterPortrait, SafeViceImage, VICE_ARTWORK } from './ViceArtwork';
import { BedroomMood, CinematicCutsceneData, NpcConversationPrompt, OutfitId, PoliticalOffice } from '../game/types';
import { useEffect } from 'react';
import {
  Award,
  Bed,
  Crown,
  DollarSign,
  FileText,
  Globe,
  Heart,
  Landmark,
  MessageSquare,
  MonitorPlay,
  Music,
  Shield,
  ShieldAlert,
  Shirt,
  Sparkles,
  Target,
  Tv,
  Users,
  Wine,
  X,
} from 'lucide-react';

// --- 1. MIAMI CITY HALL & POLITICAL CAMPAIGN HQ ---
export const CityHallModal: React.FC<{
  onClose: () => void;
  initialTab?: 'campaign' | 'bribes' | 'endorsements' | 'bills' | 'cuba' | 'cuba_president';
}> = ({ onClose, initialTab = 'campaign' }) => {
  const [tab, setTab] = useState<'campaign' | 'bribes' | 'endorsements' | 'bills' | 'cuba' | 'cuba_president'>(initialTab);
  const [banner, setBanner] = useState<string | null>(null);

  const p = gameState.politics;
  const officeOrder: PoliticalOffice[] = ['citizen', 'councilor', 'vice_mayor', 'mayor'];
  const currentIdx = officeOrder.indexOf(p.office);
  const nextOffice = currentIdx < officeOrder.length - 1 ? officeOrder[currentIdx + 1] : null;
  const nextFee = nextOffice === 'councilor' ? 10000 : nextOffice === 'vice_mayor' ? 25000 : 50000;
  const nextTarget = nextOffice === 'councilor' ? 45 : nextOffice === 'vice_mayor' ? 62 : 76;
  const projectedScore = Math.round(p.approvalRating + p.campaignMomentum * 0.25 - p.scandalRisk * 0.35);

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-4xl" accentBorderClass="border-amber-400/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-amber-400/20 bg-gradient-to-r from-slate-900 via-blue-950/50 to-slate-900 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Landmark className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-white font-display uppercase tracking-wide truncate">
              Miami City Hall & Political Machine
            </h2>
            <p className="text-[11px] text-amber-300 truncate">
              Office: {gameState.getOfficeTitle()} · Clean ${gameState.player.cleanCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center shrink-0"
          aria-label="Close City Hall"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Standing Bar */}
      <div className="grid grid-cols-5 gap-2 px-4 sm:px-6 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs shrink-0">
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Approval</span>
          <span className="font-bold text-emerald-400 tabular-nums">{p.approvalRating}%</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Momentum</span>
          <span className="font-bold text-cyan-400 tabular-nums">{p.campaignMomentum}%</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Scandal Risk</span>
          <span className="font-bold text-rose-400 tabular-nums">{p.scandalRisk}%</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Super PAC</span>
          <span className="font-bold text-pink-400 tabular-nums">${p.pacFunds.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Projected Vote</span>
          <span className="font-bold text-amber-300 tabular-nums">{projectedScore}%</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 overflow-x-auto shrink-0">
        {[
          { id: 'campaign', label: 'Run for Office', icon: Crown },
          { id: 'bribes', label: 'Bribe Officials', icon: DollarSign },
          { id: 'endorsements', label: 'Endorsements', icon: Award },
          { id: 'bills', label: 'City Bills', icon: FileText },
          { id: 'cuba', label: 'Cuba Policy', icon: Globe },
          { id: 'cuba_president', label: 'President of Cuba', icon: Landmark },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`flex-1 min-h-[46px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === t.id
                  ? 'text-amber-300 border-b-2 border-amber-400 bg-amber-500/10'
                  : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950 space-y-4">
        {banner && (
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200 flex items-center justify-between gap-2">
            <span>{banner}</span>
            <button type="button" onClick={() => setBanner(null)} className="font-bold px-2">
              OK
            </button>
          </div>
        )}

        {tab === 'campaign' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900 border border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-mono">
                  {nextOffice ? 'Next Ballot Tier' : 'Highest Civic Rank'}
                </div>
                <h3 className="text-lg font-bold text-white font-display">
                  {nextOffice ? `Run for ${gameState.getOfficeTitle(nextOffice)}` : 'Mayor Tony Montana — City Controlled'}
                </h3>
                {nextOffice && (
                  <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
                    Projected Vote: <strong className="text-cyan-300">{projectedScore}%</strong> / {nextTarget}% needed to win
                  </p>
                )}
              </div>
              {nextOffice && (
                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.contestNextElection();
                    setBanner(res.message);
                  }}
                  className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-extrabold text-xs whitespace-nowrap shrink-0"
                >
                  Call Election (${nextFee.toLocaleString()})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  kind: 'rally' as const,
                  title: 'Calle Ocho & Ocean Drive Rally',
                  desc: '+8% Approval · +22% Momentum',
                  cost: 5000,
                  accent: 'bg-cyan-500 text-slate-950',
                },
                {
                  kind: 'media' as const,
                  title: '1986 TV & Radio Blitz',
                  desc: '+10% Approval (14% w/ Camila) · -10% Scandal',
                  cost: 9500,
                  accent: 'bg-pink-600 text-white',
                },
                {
                  kind: 'charity' as const,
                  title: 'Civic Hospital Charity Gala',
                  desc: '+11% Approval · -18% Scandal · +35 Respect',
                  cost: 12000,
                  accent: 'bg-emerald-500 text-slate-950',
                },
                {
                  kind: 'smear' as const,
                  title: 'Leak Opponent Slush Dossier',
                  desc: '+30% Momentum · +12% Scandal Risk',
                  cost: 7500,
                  accent: 'bg-purple-600 text-white',
                },
              ].map((act) => (
                <div key={act.kind} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">{act.title}</h4>
                    <p className="text-xs text-slate-300 mt-1">{act.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = gameState.runCampaignAction(act.kind);
                      setBanner(res.message);
                    }}
                    className={`min-h-[44px] rounded-xl font-bold text-xs ${act.accent}`}
                  >
                    Fund Action (${act.cost.toLocaleString()})
                  </button>
                </div>
              ))}
            </div>

            {/* Dark-Money Super PAC & Press Conference Spin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-slate-900 border border-pink-500/35 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Vice 1986 Super PAC</h4>
                  <span className="text-xs font-mono text-pink-300 tabular-nums">
                    ${p.pacFunds.toLocaleString()} Warchest
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Channel clean profits into PAC ads to raise Momentum & Approval while cooling scandal risk.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[5000, 15000, 30000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        const res = gameState.donateToPac(amt);
                        setBanner(res.message);
                      }}
                      className="min-h-[42px] rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs"
                    >
                      +${(amt / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/35 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Live Press Conference Spin</h4>
                  <span className="text-xs font-mono text-cyan-300">$6,500 Fee</span>
                </div>
                <p className="text-xs text-slate-400">
                  Address Vice Herald reporters to shape scandal optics, stocks, or street momentum.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { stance: 'tough_on_crime' as const, label: 'Law & Order' },
                    { stance: 'pro_business' as const, label: 'Free Market' },
                    { stance: 'populist' as const, label: 'Populist' },
                  ].map((sp) => (
                    <button
                      key={sp.stance}
                      type="button"
                      onClick={() => {
                        const res = gameState.deliverPressSpin(sp.stance);
                        setBanner(res.message);
                      }}
                      className="min-h-[42px] px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-200 font-bold text-[11px]"
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'bribes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {p.officials.map((off) => (
              <div
                key={off.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  off.bribed ? 'bg-slate-900 border-emerald-500/45' : 'bg-slate-900/75 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white">{off.name}</h4>
                      <div className="text-xs text-cyan-300">{off.role}</div>
                      <div className="text-[11px] text-slate-400">{off.district}</div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                      {off.loyalty}% Loyal
                    </span>
                  </div>
                  <p className="text-xs text-amber-200 mt-2.5">{off.perkSummary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.bribeOfficial(off.id);
                    setBanner(res.message);
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-xs ${
                    off.bribed
                      ? 'bg-emerald-900/80 border border-emerald-500/40 text-emerald-200'
                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                  }`}
                >
                  {off.bribed
                    ? `Renew Discreet Payoff ($${off.bribeCost.toLocaleString()})`
                    : `Bribe Official ($${off.bribeCost.toLocaleString()})`}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'endorsements' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {p.endorsements.map((end) => (
              <div
                key={end.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  end.endorsed ? 'bg-slate-900 border-amber-400/50' : 'bg-slate-900/75 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">{end.group}</h4>
                    <span className="text-xs font-bold text-emerald-400 tabular-nums">
                      +{end.bonusApproval}% Vote
                    </span>
                  </div>
                  <div className="text-xs text-pink-300 mt-0.5">
                    {end.leader} · Min {end.minRespect} Respect
                  </div>
                  <p className="text-xs text-slate-300 mt-2">{end.description}</p>
                </div>

                <button
                  type="button"
                  disabled={end.endorsed}
                  onClick={() => {
                    const res = gameState.solicitEndorsement(end.id);
                    setBanner(res.message);
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-xs ${
                    end.endorsed
                      ? 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  {end.endorsed ? 'Endorsed Coalition' : `Secure Endorsement ($${end.supportCost.toLocaleString()})`}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'bills' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {p.bills.map((bill) => (
              <div
                key={bill.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  bill.enacted ? 'bg-slate-900 border-cyan-400/50' : 'bg-slate-900/75 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">{bill.title}</h4>
                    <span className="text-[11px] font-mono text-amber-300 uppercase shrink-0">
                      {gameState.getOfficeTitle(bill.requiredOffice)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2">{bill.summary}</p>
                </div>

                <button
                  type="button"
                  disabled={bill.enacted}
                  onClick={() => {
                    const res = gameState.enactPolicyBill(bill.id);
                    setBanner(res.message);
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-xs ${
                    bill.enacted
                      ? 'bg-cyan-950 border border-cyan-400/40 text-cyan-300'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                  }`}
                >
                  {bill.enacted ? 'Enacted Into City Law' : `Pass Bill ($${bill.enactCost.toLocaleString()})`}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'cuba' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-400/35 text-xs text-slate-300">
              Backchannel Havana Treaties, Port Captain payoffs, and Florida Straits embargo exemptions boost smuggling purity and shield your docks from Customs heat.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(p.cubaActions || []).map((act) => (
                <div
                  key={act.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                    act.enacted ? 'bg-slate-900 border-emerald-400/50' : 'bg-slate-900/75 border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-white">{act.title}</h4>
                      <span className="text-[10px] font-mono text-amber-300 uppercase shrink-0">Havana</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-2">{act.summary}</p>
                  </div>
                  <button
                    type="button"
                    disabled={act.enacted}
                    onClick={() => {
                      const res = gameState.enactCubaAction(act.id);
                      setBanner(res.message);
                    }}
                    className={`min-h-[44px] rounded-xl font-bold text-xs ${
                      act.enacted
                        ? 'bg-emerald-950 border border-emerald-400/40 text-emerald-300'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {act.enacted ? 'Active Havana Accord' : `Ratify ($${act.cost.toLocaleString()})`}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'cuba_president' && p.cubaGovernance && (
          <div className="space-y-4">
            <div className="relative h-32 rounded-2xl overflow-hidden border border-amber-400/40">
              <SafeViceImage src={VICE_ARTWORK.havanaPalacio} alt="El Palacio Presidencial Havana" className="w-full h-full object-cover brightness-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-amber-300 font-mono">El Palacio de la Revolución</div>
                  <h3 className="text-lg font-extrabold text-white font-display uppercase">{gameState.getCubaOfficeTitle(p.cubaGovernance.cubaOffice)}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.contestCubaOffice();
                    setBanner(res.message);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-extrabold text-xs"
                >
                  {p.cubaGovernance.cubaOffice === 'president_of_cuba' ? 'Term in Office Active' : 'Contest Havana Office'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Treasury</span>
                <span className="text-sm font-bold text-emerald-400 tabular-nums font-mono">${p.cubaGovernance.treasuryM}M</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">National Debt</span>
                <span className="text-sm font-bold text-rose-400 tabular-nums font-mono">${p.cubaGovernance.nationalDebtM}M</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">GDP Growth</span>
                <span className="text-sm font-bold text-cyan-400 tabular-nums font-mono">{p.cubaGovernance.gdpGrowthPct}%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Crime Rate</span>
                <span className="text-sm font-bold text-amber-400 tabular-nums font-mono">{p.cubaGovernance.crimeRatePct}%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Approval</span>
                <span className="text-sm font-bold text-yellow-400 tabular-nums font-mono">{p.cubaGovernance.approvalPct}%</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/35 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Sovereign Budget & Settle Quarter Q{p.cubaGovernance.quartersServed + 1}</h4>
                  <p className="text-xs text-slate-400">Balance national debt, public services, policing, and tax rates.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = gameState.advanceCubaFiscalQuarter();
                    setBanner(res.message);
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
                >
                  Settle Fiscal Quarter
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                {[
                  { key: 'taxRatePct' as const, label: 'Tax Rate %', val: p.cubaGovernance.taxRatePct, min: 8, max: 45 },
                  { key: 'healthcare' as const, label: 'Healthcare Budget %', val: p.cubaGovernance.budgets.healthcare, min: 10, max: 45 },
                  { key: 'policing' as const, label: 'Policing Budget %', val: p.cubaGovernance.budgets.policing, min: 10, max: 45 },
                  { key: 'infrastructure' as const, label: 'Infrastructure Budget %', val: p.cubaGovernance.budgets.infrastructure, min: 10, max: 45 },
                  { key: 'defense' as const, label: 'Military Defense %', val: p.cubaGovernance.budgets.defense, min: 10, max: 45 },
                ].map((sl) => (
                  <div key={sl.key} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>{sl.label}</span>
                      <span className="font-mono text-amber-300">{sl.val}%</span>
                    </div>
                    <input
                      type="range"
                      min={sl.min}
                      max={sl.max}
                      value={sl.val}
                      onChange={(e) => gameState.adjustCubaBudget(sl.key, Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Sovereign Presidential Decrees</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {p.cubaGovernance.decrees.map((dec) => (
                  <div
                    key={dec.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                      dec.enacted ? 'bg-slate-900 border-emerald-400/50' : 'bg-slate-900/75 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white">{dec.title}</h4>
                        <span className="text-[10px] font-mono text-cyan-300 uppercase shrink-0">${dec.costClean.toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2">{dec.summary}</p>
                    </div>
                    <button
                      type="button"
                      disabled={dec.enacted || p.cubaGovernance!.cubaOffice !== 'president_of_cuba'}
                      onClick={() => {
                        const res = gameState.enactCubaDecree(dec.id);
                        setBanner(res.message);
                      }}
                      className={`min-h-[44px] rounded-xl font-bold text-xs ${
                        dec.enacted
                          ? 'bg-emerald-950 border border-emerald-400/40 text-emerald-300'
                          : 'bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950'
                      }`}
                    >
                      {dec.enacted ? 'Decree Enacted' : p.cubaGovernance!.cubaOffice !== 'president_of_cuba' ? 'Requires President of Cuba' : `Sign Decree ($${dec.costClean.toLocaleString()})`}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};

// --- 6. SOUTH KEYS DIVE BAR & HAVANA CANTINA (ALCOHOL & DARTS) ---
export const BarModal: React.FC<{
  onClose: () => void;
  onOpenDarts?: () => void;
}> = ({ onClose, onOpenDarts }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const bac = gameState.player.bac;
  const isDui = bac >= 0.08;

  const drinks = [
    { name: 'Cold Key West Lager', desc: '+12 HP · +0.03% BAC', cost: 35, bacGain: 0.03 },
    { name: 'Cuban Mojito Classic', desc: '+14 HP · +0.04% BAC', cost: 55, bacGain: 0.04 },
    { name: 'Double Añejo Rum Neat', desc: '+16 HP · +0.07% BAC', cost: 110, bacGain: 0.07 },
    { name: '1986 Vice Hurricane Pitcher', desc: '+20 HP · +0.10% BAC (Instant DUI Threshold)', cost: 185, bacGain: 0.1 },
  ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-lg" accentBorderClass="border-amber-500/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-amber-500/25 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Wine className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              {gameState.currentInterior === 'havana_cantina' ? 'Malecón Colonial Cantina' : 'South Keys Dive Bar'}
            </h2>
            <p className="text-[11px] text-slate-400 tabular-nums">
              Clean ${gameState.player.cleanCash.toLocaleString()} · BAC {bac.toFixed(2)}%
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Bar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        <div
          className={`p-3.5 rounded-xl border space-y-1.5 ${
            isDui ? 'bg-amber-950/55 border-amber-400/60' : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span className={isDui ? 'text-amber-300' : 'text-cyan-300'}>
              {isDui ? 'OVER 0.08% DUI LIMIT — RISKS ARREST IF DRIVING' : 'BLOOD ALCOHOL LEVEL'}
            </span>
            <span className="font-mono text-white tabular-nums">{bac.toFixed(2)}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all ${isDui ? 'bg-amber-400' : 'bg-cyan-400'}`}
              style={{ width: `${Math.min(100, (bac / 0.25) * 100)}%` }}
            />
          </div>
        </div>

        {banner && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        {drinks.map((d) => (
          <div
            key={d.name}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{d.name}</div>
              <div className="text-xs text-amber-300">{d.desc}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                const res = gameState.drinkAlcohol(d.name, d.cost, d.bacGain);
                setBanner(res.message);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs whitespace-nowrap shrink-0"
            >
              Pour (${d.cost})
            </button>
          </div>
        ))}

        {onOpenDarts && (
          <button
            type="button"
            onClick={onOpenDarts}
            className="w-full min-h-[46px] rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2"
          >
            <Target className="w-4 h-4" /> Step Up to Bar Dartboard
          </button>
        )}
      </div>
    </ResponsiveSheet>
  );
};

// --- 7. METRO-DADE POLICE STATION, JAIL & DRUNK TANK DESK ---
export const PoliceStationModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const [secsLeft, setSecsLeft] = useState<number>(() =>
    Math.max(0, Math.ceil((gameState.jail.releaseTimestamp - Date.now()) / 1000))
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecsLeft(Math.max(0, Math.ceil((gameState.jail.releaseTimestamp - Date.now()) / 1000)));
    }, 500);
    return () => clearInterval(id);
  }, []);

  const j = gameState.jail;

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-lg" accentBorderClass="border-blue-500/50">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-blue-500/25 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-blue-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Metro-Dade Police Precinct & Booking
            </h2>
            <p className="text-[11px] text-blue-300 tabular-nums">
              Clean ${gameState.player.cleanCash.toLocaleString()} · Dirty ${gameState.player.dirtyCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Precinct Desk"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        {banner && (
          <div className="px-3.5 py-2.5 rounded-xl bg-blue-950/75 border border-blue-400/50 text-xs text-blue-200">
            {banner}
          </div>
        )}

        {j.inCustody ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-blue-950/45 border border-blue-400/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  {j.mode === 'drunk_tank' ? 'DUI DRUNK TANK CUSTODY' : 'PRECINCT HOLDING CELL'}
                </span>
                <span className="text-xs font-mono font-bold text-white tabular-nums">
                  Auto-Release: {secsLeft}s
                </span>
              </div>
              <p className="text-xs text-slate-200">{j.reason}</p>
              <p className="text-[11px] text-slate-400">
                While booked, the precinct exit door remains locked. Post bail, slip cash to the Desk Sergeant, attempt a cell latch breakout, or sober up until release.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const res = gameState.payJailBail();
                setBanner(res.message);
              }}
              className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
            >
              Pay Official Bail (${j.bailAmount.toLocaleString()} Clean)
            </button>

            <button
              type="button"
              onClick={() => {
                const res = gameState.bribeJailSergeant();
                setBanner(res.message);
              }}
              className="w-full min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs"
            >
              Bribe Desk Sergeant (${j.bribeAmount.toLocaleString()} Cash · 25s Immunity)
            </button>

            <button
              type="button"
              onClick={() => {
                const res = gameState.attemptJailBreakout();
                setBanner(res.message);
              }}
              className="w-full min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs"
            >
              Force Cell Latch & Break Out (+Wanted Heat)
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/35 text-xs text-emerald-300">
              You are currently a free citizen on the precinct floor. Walk toward the front glass exit doors anytime to return to downtown Miami.
            </div>
            <button
              type="button"
              disabled={gameState.player.wantedLevel === 0}
              onClick={() => {
                if (gameState.payOffCops()) setBanner('Precinct Captain cleared all active warrants!');
                else setBanner('Need clean cash (or zero active stars) to clear record.');
              }}
              className="w-full min-h-[46px] rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-45 text-white font-bold text-xs"
            >
              Clear Wanted Stars at Front Desk
            </button>
            <button
              type="button"
              onClick={() => {
                if (gameState.buyPrecinctImmunity(6000)) setBanner('60s Blind-Eye Precinct Retainer active!');
                else setBanner('Need $6,000 clean cash.');
              }}
              className="w-full min-h-[46px] rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
            >
              Purchase 60s Precinct Retainer ($6,000 Clean)
            </button>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
};

// --- 2. HIREABLE 3D BODYGUARD SQUAD ---
export const BodyguardModal: React.FC<{
  onClose: () => void;
  onBodyguardsUpdated: () => void;
}> = ({ onClose, onBodyguardsUpdated }) => {
  const [banner, setBanner] = useState<string | null>(null);

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-cyan-400/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-cyan-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Executive Bodyguard Squad
            </h2>
            <p className="text-[11px] text-slate-400">
              Live 3D protection detail · Clean ${gameState.player.cleanCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Bodyguards"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        {banner && (
          <div className="px-3 py-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-xs text-cyan-200">
            {banner}
          </div>
        )}

        <p className="text-xs text-slate-300">
          Recruited bodyguards spawn directly beside you in Miami and Havana, follow your movement, and engage hostile gangs and pursuing officers automatically.
        </p>

        {gameState.bodyguards.map((bg) => (
          <div
            key={bg.id}
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              bg.hired && bg.active
                ? 'bg-slate-900 border-cyan-400/60'
                : bg.hired
                ? 'bg-slate-900 border-slate-700'
                : 'bg-slate-900/65 border-slate-800'
            }`}
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400 shrink-0" />
                <h4 className="text-sm font-bold text-white truncate">{bg.name}</h4>
                <span className="text-[11px] font-mono text-amber-300 uppercase">{bg.weaponType}</span>
              </div>
              <div className="text-xs text-cyan-300">{bg.specialty}</div>
              <div className="text-xs text-slate-400">{bg.description}</div>
              <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                HP {bg.maxHealth} · Upkeep ${bg.upkeepPerMin}/min
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const res = gameState.hireBodyguard(bg.id);
                setBanner(res.message);
                onBodyguardsUpdated();
              }}
              className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs whitespace-nowrap shrink-0 ${
                bg.hired && bg.active
                  ? 'bg-emerald-500 text-slate-950'
                  : bg.hired
                  ? 'bg-slate-700 text-white'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
              }`}
            >
              {bg.hired
                ? bg.active
                  ? 'Active on Detail (Tap to Stand Down)'
                  : 'Standby (Tap to Deploy)'
                : `Hire ($${bg.hireCost.toLocaleString()})`}
            </button>
          </div>
        ))}
      </div>
    </ResponsiveSheet>
  );
};

// --- 3. IMMERSIVE PENTHOUSE & HAVANA BEDROOM SUITE ---
export const BedroomModal: React.FC<{
  onClose: () => void;
  onOutfitUpdated: () => void;
  onTriggerCinematic?: (data: CinematicCutsceneData) => void;
  onOpenTv?: () => void;
  onOpenRomance?: (partnerId?: string) => void;
  onCompanionChanged?: () => void;
}> = ({ onClose, onOutfitUpdated, onTriggerCinematic, onOpenTv, onOpenRomance, onCompanionChanged }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string>(gameState.loveInterests[0]?.id || 'love_carmen');
  const [selectedMood, setSelectedMood] = useState<BedroomMood>('neon_suite');

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const outfits: Array<{ id: OutfitId; label: string; cost: number; tag: string }> = [
    { id: 'white_suit', label: 'White Suit', cost: 0, tag: 'Owned' },
    { id: 'tuxedo', label: 'Black Tux', cost: 0, tag: 'Owned' },
    { id: 'hawaiian', label: 'Vice Floral', cost: 0, tag: 'Owned' },
    { id: 'vest', label: 'Tactical Vest', cost: 0, tag: 'Owned' },
    { id: 'wetsuit', label: 'Scuba Wetsuit', cost: 2800, tag: '+35% O2' },
    { id: 'military_bdu', label: 'Military BDU', cost: 9500, tag: 'Base Pass' },
    { id: 'velvet_jacket', label: 'Velvet Jacket', cost: 6200, tag: '80s Couture' },
  ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-pink-500/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <Bed className="w-5 h-5 text-pink-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              Private Master Bedroom & Vault Suite
            </h2>
            <p className="text-[11px] text-slate-400 font-mono tabular-nums">
              {pad2(gameState.clock.hour)}:{pad2(gameState.clock.minute)} · {gameState.getSeasonLabel()} · Clean $
              {gameState.player.cleanCash.toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Suite"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 bg-slate-950">
        {banner && (
          <div className="px-3.5 py-2.5 rounded-xl bg-pink-950/60 border border-pink-500/40 text-xs text-pink-200">
            {banner}
          </div>
        )}

        {/* Sleep & Recovery */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" /> Rest & Advance Clock
          </div>
          <p className="text-xs text-slate-300">
            Sleep restores full Health & Kevlar Armor, cools up to 3 Wanted Stars, and advances the live Miami/Havana calendar.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { hrs: 4, label: 'Power Nap (4h)' },
              { hrs: 8, label: 'Full Night (8h)' },
              { hrs: 24, label: 'Lay Low (1 Day)' },
            ].map((opt) => (
              <button
                key={opt.hrs}
                type="button"
                onClick={() => {
                  const res = gameState.bedroomRest(opt.hrs);
                  setBanner(res.message);
                }}
                className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Private Evening With Partner + Interactive Bedroom Cutscene */}
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/35 space-y-3">
          <div className="relative h-28 rounded-xl overflow-hidden border border-rose-500/30">
            <SafeViceImage
              src={selectedMood === 'havana_balcony' ? VICE_ARTWORK.havanaCastillo : VICE_ARTWORK.bedroomRomance}
              alt="Private Suite Mood Preview"
              className={`w-full h-full object-cover ${
                selectedMood === 'candlelight' ? 'sepia-[0.25] saturate-150 brightness-90' : 'brightness-90'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-2 left-3 right-3 text-sm font-bold text-white flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" /> Invite Romantic Partner to Suite
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {gameState.loveInterests.map((love) => (
              <button
                key={love.id}
                type="button"
                onClick={() => setSelectedPartner(love.id)}
                className={`p-2 rounded-xl border text-left transition-colors ${
                  selectedPartner === love.id
                    ? 'bg-rose-950/70 border-rose-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CharacterPortrait characterId={love.id} size={32} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{love.name.split(' ')[0]}</div>
                    <div className="text-[10px] text-rose-300 tabular-nums">{love.relationshipScore}%</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'neon_suite' as const, label: 'Neon Penthouse' },
              { id: 'candlelight' as const, label: 'Candlelight' },
              { id: 'havana_balcony' as const, label: 'Havana Balcony' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMood(m.id)}
                className={`min-h-[36px] rounded-lg text-[11px] font-bold border ${
                  selectedMood === m.id
                    ? 'bg-pink-600 border-pink-400 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const res = gameState.bedroomRest(6, selectedPartner);
                setBanner(res.message);
                if (res.success && onTriggerCinematic) {
                  const partner = gameState.loveInterests.find((l) => l.id === selectedPartner) || gameState.loveInterests[0];
                  onTriggerCinematic({
                    title: 'Private Suite Rendezvous',
                    subtitle: `${partner.name} · Intimate Suite Encounter`,
                    characterId: partner.id,
                    characterName: partner.name,
                    quote: partner.dialogueHistory[0] || 'Rest easy, Tony. Tonight the skyline is all ours.',
                    isBedroom: true,
                    initialMood: selectedMood,
                    partnerId: partner.id,
                  });
                }
              }}
              className="w-full min-h-[46px] px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-xs"
            >
              Private Evening (+14% Bond & Cutscene)
            </button>
            {onOpenRomance && (
              <button
                type="button"
                onClick={() => onOpenRomance(selectedPartner)}
                className="w-full min-h-[46px] px-3 rounded-xl bg-pink-950/80 hover:bg-pink-900 border border-pink-400/50 text-pink-200 font-bold text-xs flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 text-rose-400" />
                <span>Intimate Dialogue Scene (VN)</span>
              </button>
            )}
          </div>
          {onOpenTv && (
            <button
              type="button"
              onClick={onOpenTv}
              className="w-full min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2"
            >
              <Tv className="w-4 h-4" />
              <span>Turn On 1986 CRT Television & Full-Length VHS Theater</span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                const res = gameState.setActiveCompanion(selectedPartner, 'follow');
                onCompanionChanged?.();
                setBanner(res.message);
              }}
              className="min-h-[44px] px-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              <span>Bring Partner Into 3D World</span>
            </button>
            <button
              type="button"
              disabled={!gameState.companion.activePartnerId}
              onClick={() => {
                gameState.dismissCompanion();
                onCompanionChanged?.();
                setBanner('Companion returned to the suite.');
              }}
              className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-200 font-bold text-xs"
            >
              Dismiss Active Companion
            </button>
          </div>
        </div>

        {/* Wardrobe Closet */}
        <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/30 space-y-2.5">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Shirt className="w-4 h-4 text-cyan-400" /> Suite Walk-In Wardrobe (Cools 2 Stars)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {outfits.map((o) => {
              const owned = gameState.player.ownedOutfits.includes(o.id);
              const active = gameState.player.outfit === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    if (owned) {
                      gameState.setOutfit(o.id);
                      onOutfitUpdated();
                      soundEngine.playCasinoWin();
                      setBanner(`Changed into ${o.label}.`);
                    } else if (gameState.buyOutfit(o.id, o.cost)) {
                      onOutfitUpdated();
                      setBanner(`Purchased & equipped ${o.label}!`);
                    } else {
                      setBanner(`Need $${o.cost.toLocaleString()} clean cash for ${o.label}.`);
                    }
                  }}
                  className={`min-h-[46px] px-2 py-1.5 rounded-xl text-xs font-bold border flex flex-col items-center justify-center ${
                    active
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : owned
                      ? 'bg-slate-950 text-slate-200 border-slate-700 hover:border-cyan-400'
                      : 'bg-slate-950 text-amber-300 border-amber-500/40'
                  }`}
                >
                  <span>{o.label}</span>
                  <span className="text-[10px] opacity-80">
                    {active ? 'EQUIPPED' : owned ? o.tag : `$${o.cost.toLocaleString()}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Private Wall Vault */}
        <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-400">Private Suite Safe</div>
            <div className="text-base font-bold text-emerald-400 tabular-nums font-mono">
              ${gameState.player.bankDeposit.toLocaleString()}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (gameState.depositBank(5000)) setBanner('Locked $5,000 inside suite vault.');
                else setBanner('Need $5,000 clean cash.');
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
            >
              Deposit $5k
            </button>
            <button
              type="button"
              onClick={() => {
                if (gameState.withdrawBank(5000)) setBanner('Withdrew $5,000 from suite vault.');
                else setBanner('Insufficient vault balance.');
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs"
            >
              Withdraw $5k
            </button>
          </div>
        </div>
      </div>
    </ResponsiveSheet>
  );
};

// --- 4. ENHANCED STRIP CLUB & CABARET INTERACTION SUITE ---
export const StripClubModal: React.FC<{
  onClose: () => void;
  onTriggerCinematic?: (data: {
    title: string;
    subtitle: string;
    characterId: string;
    characterName: string;
    quote: string;
  }) => void;
}> = ({ onClose, onTriggerCinematic }) => {
  const [banner, setBanner] = useState<string | null>(null);
  const isHavana = gameState.currentInterior === 'havana_cabaret';

  const experiences = [
    {
      kind: 'tip_dancer' as const,
      title: 'Make It Rain on Headline Stage',
      desc: 'Shower singles on the main stage dancers (+15 Respect, +20 HP)',
      cost: 250,
      accent: 'bg-pink-600 text-white',
    },
    {
      kind: 'private_dance' as const,
      title: 'Reserve Velvet Curtain Booth',
      desc: 'Private 1-on-1 booth show with house favorites (+28 Respect, Full HP)',
      cost: 900,
      accent: 'bg-rose-600 text-white',
    },
    {
      kind: 'stage_dj' as const,
      title: 'Flash FM 1986 Synth DJ Takeover',
      desc: 'Drop neon synth anthems across the floor (+18 Respect)',
      cost: 400,
      accent: 'bg-cyan-500 text-slate-950',
    },
    {
      kind: 'champagne_toast' as const,
      title: 'Dom Pérignon VIP Bottle Service',
      desc: 'Host local powerbrokers (+45 Respect, +40 Armor, +2% Approval)',
      cost: 1500,
      accent: 'bg-amber-400 text-slate-950',
    },
    {
      kind: 'backstage_vip' as const,
      title: 'Backstage Penthouse After-Hours',
      desc: 'Full HP & Kevlar, +65 Respect, +8% Valeria Bond',
      cost: 2400,
      accent: 'bg-purple-600 text-white',
    },
  ];

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-2xl" accentBorderClass="border-pink-500/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-pink-500/25 bg-gradient-to-r from-fuchsia-950/60 via-slate-900 to-rose-950/60 shrink-0">
        <div className="flex items-center gap-2.5">
          <Music className="w-5 h-5 text-pink-400" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display uppercase tracking-wide">
              {isHavana ? 'Tropicana Habana Cabaret' : 'Colony Strip Club & Velvet VIP'}
            </h2>
            <p className="text-[11px] text-slate-300">
              Respect: <span className="text-amber-300 font-bold tabular-nums">{gameState.player.respect}</span> · Clean{' '}
              <span className="text-emerald-400 font-bold tabular-nums">${gameState.player.cleanCash.toLocaleString()}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Strip Club"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950">
        {banner && (
          <div className="px-3.5 py-2.5 rounded-xl bg-pink-950/70 border border-pink-500/40 text-xs text-pink-200">
            {banner}
          </div>
        )}

        {/* Interactive 1986 VHS Tape Deck & Stage Laser Rig */}
        <div className="rounded-xl bg-slate-900 border-2 border-pink-500/40 overflow-hidden">
          <div className="relative h-36 w-full overflow-hidden border-b border-pink-500/25">
            <SafeViceImage
              src={
                (gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights') === 'havana_heat'
                  ? VICE_ARTWORK.havanaMalecon
                  : (gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights') === 'velvet_vip'
                  ? VICE_ARTWORK.bedroomRomance
                  : VICE_ARTWORK.babylonClub
              }
              alt="1986 VHS Stage Tape"
              className={`w-full h-full object-cover transition-transform duration-300 ${
                gameState.stripClubUpgrades.vhsPlaying ? 'scale-105 brightness-105 saturate-125' : 'brightness-75'
              }`}
            />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none opacity-65" />
            <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-red-600/90 text-white font-bold">
                {gameState.stripClubUpgrades.vhsPlaying ? 'VHS PLAY · SP STEREO' : 'VHS PAUSED'}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-950/85 text-cyan-300">
                STAGE LASER LV.{gameState.stripClubUpgrades.laserStageLevel || 1}
              </span>
            </div>
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white drop-shadow">
                {
                  [
                    { id: 'neon_nights', label: 'Neon Stage Showreel (1986)' },
                    { id: 'velvet_vip', label: 'Velvet Booth Encore Tape' },
                    { id: 'havana_heat', label: 'Tropicana Habana Cabaret' },
                    { id: 'laser_show', label: 'Flash FM Champagne Finale' },
                  ].find((t) => t.id === (gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights'))?.label
                }
              </span>
              <button
                type="button"
                onClick={() => {
                  const ok = gameState.tipNightlifePerformer(100);
                  setBanner(ok ? 'Threw $100 bills onto the stage! (+15 Respect, +18 HP)' : 'Need $100 clean cash.');
                }}
                className="min-h-[34px] px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] shrink-0"
              >
                Throw $100
              </button>
            </div>
          </div>

          <div className="p-3 space-y-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 'neon_nights', label: 'Tape 1: Neon' },
                { id: 'velvet_vip', label: 'Tape 2: Velvet' },
                { id: 'havana_heat', label: 'Tape 3: Havana' },
                { id: 'laser_show', label: 'Tape 4: Finale' },
              ].map((tape) => {
                const active = (gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights') === tape.id;
                return (
                  <button
                    key={tape.id}
                    type="button"
                    onClick={() => {
                      gameState.setStripClubVhs(tape.id, true, gameState.stripClubUpgrades.laserStageLevel || 1);
                      soundEngine.playKeypadBeep(6);
                    }}
                    className={`min-h-[38px] px-2 rounded-lg text-[11px] font-bold border ${
                      active
                        ? 'bg-pink-600 border-pink-300 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    {tape.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextPlay = !gameState.stripClubUpgrades.vhsPlaying;
                    gameState.setStripClubVhs(
                      gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights',
                      nextPlay,
                      gameState.stripClubUpgrades.laserStageLevel || 1
                    );
                    soundEngine.playCasinoCard();
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-cyan-500 text-slate-950 font-extrabold text-xs flex items-center gap-1"
                >
                  <MonitorPlay className="w-3.5 h-3.5" />
                  {gameState.stripClubUpgrades.vhsPlaying ? 'Pause VHS' : 'Play VHS'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameState.setStripClubVhs('neon_nights', true, 3);
                    soundEngine.playKeypadBeep(4);
                    setBanner('Rewound VHS deck & maxed stage laser strobes!');
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs"
                >
                  Rewind
                </button>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      gameState.setStripClubVhs(
                        gameState.stripClubUpgrades.selectedVhsTape || 'neon_nights',
                        gameState.stripClubUpgrades.vhsPlaying ?? true,
                        lvl
                      )
                    }
                    className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-bold border ${
                      (gameState.stripClubUpgrades.laserStageLevel || 1) === lvl
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Laser {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {experiences.map((exp) => (
            <div
              key={exp.kind}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-white">{exp.title}</div>
                <div className="text-xs text-pink-300 mt-0.5">{exp.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = gameState.stripClubInteraction(exp.kind);
                  setBanner(res.message);
                  if (res.success && onTriggerCinematic) {
                    onTriggerCinematic({
                      title: exp.title,
                      subtitle: isHavana ? 'Tropicana Habana Cabaret · 1986' : 'Colony Strip Club & Velvet VIP Lounge',
                      characterId: 'love_valeria',
                      characterName: 'Valeria Cruz',
                      quote: isHavana
                        ? 'Under the Havana stars, tonight the rhythm belongs to the syndicate.'
                        : 'Welcome to the inner circle, Tony. Champagne is already on ice.',
                    });
                  }
                }}
                className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs whitespace-nowrap shrink-0 ${exp.accent}`}
              >
                Enjoy (${exp.cost.toLocaleString()})
              </button>
            </div>
          ))}
        </div>

        {/* Venue Upgrades */}
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
          <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Club Ownership Upgrades</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { key: 'vipChampagne' as const, label: 'VIP Champagne (+25% Yield)', cost: 15000 },
              { key: 'neonLighting' as const, label: 'Laser Neon Rig (+15% Yield)', cost: 22000 },
              { key: 'eliteBouncers' as const, label: 'Elite Bouncers', cost: 28000 },
            ].map((up) => {
              const owned = gameState.stripClubUpgrades[up.key];
              return (
                <button
                  key={up.key}
                  type="button"
                  disabled={owned}
                  onClick={() => {
                    if (gameState.upgradeStripClub(up.key, up.cost)) {
                      setBanner(`Installed ${up.label}!`);
                    } else {
                      setBanner(`Need $${up.cost.toLocaleString()} clean cash.`);
                    }
                  }}
                  className={`min-h-[44px] p-2 rounded-xl text-xs font-bold border ${
                    owned
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-amber-400'
                  }`}
                >
                  {owned ? `${up.label} · ACTIVE` : `${up.label} ($${up.cost.toLocaleString()})`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ResponsiveSheet>
  );
};

// --- 5. STREET & INTERIOR NPC CONVERSATION PROMPT ---
export const NpcDialogueModal: React.FC<{
  prompt: NpcConversationPrompt;
  onClose: () => void;
}> = ({ prompt, onClose }) => {
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  return (
    <ResponsiveSheet onClose={onClose} maxWidthClass="max-w-lg" accentBorderClass="border-cyan-400/45">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquare className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-base font-bold text-white truncate">{prompt.npcName}</h2>
            <p className="text-[11px] text-cyan-300 truncate">
              {prompt.npcRole}
              {prompt.district ? ` · ${prompt.district}` : ''}
              {prompt.gestureCue ? ` · Pose: ${prompt.gestureCue.toUpperCase()}` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] rounded-xl text-slate-300 hover:bg-white/10 flex items-center justify-center"
          aria-label="Close Dialogue"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 sm:p-5 space-y-3 bg-slate-950">
        {prompt.contextTag && (
          <div className="inline-block px-2.5 py-0.5 rounded bg-slate-900 border border-pink-500/35 text-[10px] font-mono uppercase tracking-wider text-pink-300">
            {prompt.contextTag}
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white italic">
          {prompt.greeting}
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-cyan-500/25 text-xs text-slate-200">
          <strong className="text-cyan-300 block mb-1 uppercase tracking-wider text-[10px]">Street Word</strong>
          {prompt.rumor}
        </div>

        {resultMsg ? (
          <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
            {resultMsg}
          </div>
        ) : prompt.choices && prompt.choices.length > 0 ? (
          <div className="space-y-2 pt-1">
            {prompt.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const res = gameState.resolveNpcFavor(ch.favorKind);
                  setResultMsg(`${ch.outcome} · ${res.message}`);
                }}
                className="w-full min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-left text-xs font-bold text-cyan-200"
              >
                {ch.label}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              const res = gameState.resolveNpcFavor(prompt.favorKind);
              setResultMsg(res.message);
            }}
            className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs"
          >
            {prompt.favorLabel}
          </button>
        )}
      </div>
    </ResponsiveSheet>
  );
};
