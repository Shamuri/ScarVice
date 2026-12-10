/**
 * Core Game Types for Vice Syndicate 1986
 */

export type WeatherType = 'clear' | 'sunset' | 'night' | 'storm';
export type SeasonType = 'spring' | 'summer' | 'fall' | 'winter';
export type GraphicsQuality = 'auto' | 'high' | 'performance';
export type TouchControlsMode = 'auto' | 'always' | 'off';
export type CameraMode = 'overhead' | 'chase' | 'first_person' | 'free';
export type WorldZone = 'mainland' | 'cuba';
export type TvChannel = 'action' | 'romance' | 'sports' | 'weather';

export interface TvBroadcastInfo {
  channel: TvChannel;
  channelNumber: number;
  title: string;
  category: string;
  blurb: string;
  broadcastTime: string;
  sponsor: string;
}

export interface RomanceDialogueChoice {
  id: string;
  text: string;
  partnerResponse: string;
  intimacyDelta: number;
  respectDelta: number;
  statusText: string;
}

export interface RomanceStoryBeat {
  id: string;
  setting: string;
  prompt: string;
  mood: BedroomMood;
  choices: RomanceDialogueChoice[];
}

export type ControlPreset = 'arcade' | 'drift_pro' | 'touch_split';
export type OutfitId =
  | 'white_suit'
  | 'tuxedo'
  | 'hawaiian'
  | 'vest'
  | 'wetsuit'
  | 'military_bdu'
  | 'velvet_jacket';

export type BedroomMood = 'neon_suite' | 'candlelight' | 'havana_balcony';

export interface CinematicCutsceneData {
  title: string;
  subtitle: string;
  characterId: string;
  characterName: string;
  quote: string;
  isBedroom?: boolean;
  initialMood?: BedroomMood;
  partnerId?: string;
}

export type InteriorId =
  | 'havana_bodega'
  | 'babylon_club'
  | 'flamingo_hotel'
  | 'star_mansion'
  | 'sun_bank'
  | 'colony_strip'
  | 'port_warehouse'
  | 'gun_shop'
  | 'car_dealer'
  | 'diner_west'
  | 'diner_east'
  | 'city_hall'
  | 'havana_cantina'
  | 'havana_casino'
  | 'havana_cabaret'
  | 'havana_bank'
  | 'havana_armory'
  | 'record_studio'
  | 'import_brokerage'
  | 'dive_marina'
  | 'couture_boutique'
  | 'military_bunker'
  | 'bowling_alley'
  | 'roller_rink'
  | 'police_station'
  | 'race_track'
  | 'football_stadium'
  | 'dive_bar'
  | 'mia_hangar'
  | 'havana_palace'
  | 'havana_cigar_factory'
  | 'havana_salsa_club'
  | 'havana_cathedral';

export interface WorldClockState {
  totalMinutes: number;
  minute: number;
  hour: number;
  day: number;
  month: number;
  year: number;
  season: SeasonType;
}

export interface RadarBlip {
  x: number;
  z: number;
  kind:
    | 'cop'
    | 'cartel'
    | 'neon'
    | 'dockyard'
    | 'syndicate'
    | 'bodyguard'
    | 'traffic'
    | 'boat'
    | 'plane'
    | 'customs'
    | 'landmark'
    | 'mission'
    | 'smuggle'
    | 'military'
    | 'reef'
    | 'salvage'
    | 'side_biz'
    | 'stadium'
    | 'racetrack'
    | 'police'
    | 'fish'
    | 'shipwreck'
    | 'heli'
    | 'sub'
    | 'tank'
    | 'vhs_tape'
    | 'companion';
  label?: string;
}

export type MocapPoseCue =
  | 'idle'
  | 'walk'
  | 'sprint'
  | 'aim'
  | 'dance'
  | 'nightlife'
  | 'swim'
  | 'slash'
  | 'salute'
  | 'lean'
  | 'point'
  | 'toast'
  | 'threaten'
  | 'embrace';

export type CurrencyCode = 'USD' | 'CUP' | 'CHF';

export interface CurrencyExchangeState {
  cubanPesos: number;
  offshoreChf: number;
  usdPerCup: number;
  usdPerChf: number;
  spreadPct: number;
  historyUsdCup: number[];
  historyUsdChf: number[];
  lastHeadline: string;
}

export interface VhsChapter {
  id: string;
  title: string;
  durationLabel: string;
  cameraAngle: string;
  visualTheme: 'neon_heist' | 'havana_noir' | 'babylon_stage' | 'palm_chase' | 'bank_vault';
  narration: string;
  dialogueSpeaker: string;
  dialogueLine: string;
  commercialTitle?: string;
  commercialCopy?: string;
  choicePrompt?: {
    question: string;
    options: Array<{
      label: string;
      outcome: string;
      rewardClean?: number;
      rewardRespect?: number;
    }>;
  };
}

export interface VhsTapeItem {
  id: string;
  title: string;
  subtitle: string;
  runtimeLabel: string;
  genre: string;
  unlocked: boolean;
  watchedChapters: number[];
  pickupCoords: { x: number; z: number; zone: WorldZone; hint: string };
  chapters: VhsChapter[];
}

export interface CompanionState {
  activePartnerId: string | null;
  followMode: 'follow' | 'wait' | 'date_out';
  activeDateSpot: string | null;
  lastBanter: string;
  sharedMemories: string[];
}

export interface ScubaState {
  isDiving: boolean;
  inWater: boolean;
  oxygen: number;
  maxOxygen: number;
  depth: number;
  diveGearLevel: number;
  salvageCollected: number;
  spearFishCaught: number;
  sunkenShipsExplored: number;
}

export interface JailState {
  inCustody: boolean;
  mode: 'drunk_tank' | 'holding_cell';
  reason: string;
  bailAmount: number;
  bribeAmount: number;
  releaseTimestamp: number;
}

export interface SportsBettingState {
  raceNumber: number;
  lastWinner: string;
  raceHistory: string[];
  footballHomeScore: number;
  footballAwayScore: number;
  footballQuarter: number;
  footballClock: string;
  footballStatus: string;
}

export interface MiniGameRecords {
  bowlingHighScore: number;
  bowlingStrikes: number;
  dartsHighScore: number;
  gunRangeHighScore: number;
  rollerTricks: number;
}

export interface MilitaryBaseState {
  trespassing: boolean;
  alarmActive: boolean;
  raidCooldown: number;
  raidsCompleted: number;
  clearanceActive: boolean;
}

export interface SmuggleRunState {
  active: boolean;
  mode: 'none' | 'sea_boat' | 'air_plane';
  direction: 'to_havana' | 'from_havana';
  cargoName: string;
  vehicleName: string;
  payoutClean: number;
  payoutDirty: number;
  purityBonus: number;
  targetCoords: { x: number; z: number };
  routePoints: Array<{ x: number; z: number }>;
  waypointsCleared: number;
  totalWaypoints: number;
  customsAlert: string;
  timeRemaining: number;
}

export interface Weapon {
  id: string;
  name: string;
  type: 'pistol' | 'uzi' | 'shotgun' | 'm16' | 'knife' | 'fists' | 'speargun';
  damage: number;
  fireRate: number;
  ammo: number;
  maxAmmo: number;
  price: number;
  range: number;
  spread: number;
  pellets: number;
  recoil: number;
  icon: string;
  isMelee?: boolean;
  silent?: boolean;
  underwaterOnly?: boolean;
}

export type VehicleHitZone = 'engine_hood' | 'fuselage_body' | 'tail_rotor' | 'hull_side' | 'fuel_tank';

export interface VehicleData {
  id: string;
  name: string;
  type: 'sports' | 'muscle' | 'police' | 'van' | 'boat' | 'plane' | 'heli' | 'sub' | 'tank';
  variant?:
    | 'supercar'
    | 'classic'
    | 'suv'
    | 'dive_boat'
    | 'yacht'
    | 'jet'
    | 'military_4x4'
    | 'military_jet'
    | 'military_boat'
    | 'attack_heli'
    | 'sub_narco'
    | 'sub_military'
    | 'heavy_tank';
  maxSpeed: number;
  accel: number;
  handling: number;
  health: number;
  maxHealth: number;
  color: string;
  secondaryColor?: string;
  price: number;
  owned: boolean;
}

export interface Property {
  id: string;
  name: string;
  type: 'safehouse' | 'stripclub' | 'casino' | 'hotel' | 'mansion' | 'studio' | 'brokerage' | 'marina' | 'boutique' | 'track' | 'stadium' | 'bar';
  location: string;
  coords: { x: number; z: number };
  incomeRate: number;
  launderRate: number;
  price: number;
  owned: boolean;
  securityLevel: number;
  stashDirtyCash: number;
  stashCleanCash: number;
  image: string;
  description: string;
}

export type StripClubUpgradeKey = 'vipChampagne' | 'neonLighting' | 'eliteBouncers';

export interface StripClubUpgrades {
  vipChampagne: boolean;
  neonLighting: boolean;
  eliteBouncers: boolean;
  selectedVhsTape?: string;
  vhsPlaying?: boolean;
  laserStageLevel?: number;
}

export type AccountantStrategy = 'dividend' | 'momentum' | 'insider';
export type AccountantPoliceMode = 'off' | 'auto_clear' | 'precinct_retainer';

export interface StaffAccountant {
  id: string;
  name: string;
  title: string;
  hired: boolean;
  hireCost: number;
  brokerFeePct: number;
  strategy: AccountantStrategy;
  assignedSymbol: string | 'auto';
  policePayoffMode: AccountantPoliceMode;
  policePaidTotal: number;
  tradesExecuted: number;
  netProfit: number;
}

export type EnforcerRole = 'wholesale' | 'guard' | 'distribute';

export interface StaffEnforcer {
  id: string;
  name: string;
  title: string;
  hired: boolean;
  hireCost: number;
  role: EnforcerRole;
  assignedTurfId: string;
  runsCompleted: number;
  revenueGenerated: number;
}

export interface StaffActivityLog {
  id: string;
  staffType: 'accountant' | 'enforcer';
  staffName: string;
  summary: string;
  deltaClean: number;
  deltaDirty: number;
  timestamp: number;
}

export interface BodyguardUnit {
  id: string;
  name: string;
  specialty: string;
  weaponType: 'pistol' | 'uzi' | 'shotgun' | 'm16';
  hireCost: number;
  upkeepPerMin: number;
  maxHealth: number;
  hired: boolean;
  active: boolean;
  outfitColor: number;
  description: string;
}

export type PoliticalOffice = 'citizen' | 'councilor' | 'vice_mayor' | 'mayor';

export interface PoliticalOfficial {
  id: string;
  name: string;
  role: string;
  district: string;
  bribeCost: number;
  loyalty: number;
  bribed: boolean;
  perkSummary: string;
}

export interface PoliticalEndorsement {
  id: string;
  group: string;
  leader: string;
  supportCost: number;
  minRespect: number;
  endorsed: boolean;
  bonusApproval: number;
  description: string;
}

export interface PolicyBill {
  id: string;
  title: string;
  summary: string;
  requiredOffice: PoliticalOffice;
  enactCost: number;
  enacted: boolean;
  effectTag: 'customs_waiver' | 'gaming_act' | 'pardon_charter' | 'tax_haven' | 'military_clearance' | 'pac_shield';
}

export interface CubaPolicyAction {
  id: string;
  title: string;
  summary: string;
  cost: number;
  enacted: boolean;
  effectTag: 'port_bribe' | 'embargo_loophole' | 'junta_pact' | 'sugar_rum_accord';
}

export type CubaOffice = 'outsider' | 'havana_councilor' | 'minister_interior' | 'president_of_cuba';

export interface CubaBudgetState {
  healthcare: number; // 10..40 (% of federal budget)
  policing: number;
  infrastructure: number;
  defense: number;
}

export interface CubaDecree {
  id: string;
  title: string;
  summary: string;
  costClean: number;
  enacted: boolean;
  effectTag: 'free_trade_straits' | 'fiscal_amnesty' | 'coastal_shield' | 'cultural_renaissance' | 'martial_law_flex';
}

export interface CubaGovernanceState {
  cubaOffice: CubaOffice;
  nationalDebtM: number; // Millions USD
  treasuryM: number;
  gdpGrowthPct: number;
  crimeRatePct: number;
  approvalPct: number;
  taxRatePct: number; // 8..45
  quartersServed: number;
  budgets: CubaBudgetState;
  decrees: CubaDecree[];
}

export type CareerTrackId =
  | 'commercial_pilot'
  | 'forensic_accountant'
  | 'precinct_consultant'
  | 'havana_diplomat'
  | 'marina_captain'
  | 'trauma_surgeon';

export interface CareerRecord {
  id: CareerTrackId;
  title: string;
  employer: string;
  rankIndex: number; // 0..3
  rankTitles: [string, string, string, string];
  xp: number;
  shiftsCompleted: number;
  certified: boolean;
  certCost: number;
  basePayClean: number;
  perkSummary: string;
}

export interface HangarState {
  selectedAircraftId: string;
  aircraftColorHex: string;
  deploySpot: 'mia_apron' | 'runway_09' | 'havana_strip';
}

export interface PoliticalState {
  office: PoliticalOffice;
  approvalRating: number;
  scandalRisk: number;
  campaignMomentum: number;
  pacFunds: number;
  officials: PoliticalOfficial[];
  endorsements: PoliticalEndorsement[];
  bills: PolicyBill[];
  cubaActions: CubaPolicyAction[];
  cubaGovernance?: CubaGovernanceState;
}

export interface Lieutenant {
  id: string;
  name: string;
  role: string;
  loyalty: number;
  cutPercentage: number;
  status: 'active' | 'discontent' | 'mutinous' | 'jailed';
  backstory: string;
  phoneQuote: string;
  avatar: string;
}

export interface LoveInterest {
  id: string;
  name: string;
  title: string;
  relationshipScore: number;
  status: 'acquaintance' | 'dating' | 'partner' | 'betrayed';
  mood: 'thrilled' | 'warm' | 'jealous' | 'guarded';
  favoriteActivity: string;
  datesCompleted: number;
  perk: string;
  dialogueHistory: string[];
  avatar: string;
  outfitHex?: number;
  companionPerk?: string;
}

export type NpcFavorKind = 'intel' | 'bribe_tip' | 'street_respect' | 'smuggle_lead' | 'salvage_tip';

export interface NpcConversationPrompt {
  npcName: string;
  npcRole: string;
  greeting: string;
  rumor: string;
  favorLabel: string;
  favorKind: NpcFavorKind;
  district?: string;
  contextTag?: string;
  gestureCue?: MocapPoseCue;
  choices?: Array<{
    label: string;
    outcome: string;
    favorKind: NpcFavorKind;
  }>;
}

export interface Mission {
  id: string;
  title: string;
  giver: string;
  rewardClean: number;
  rewardDirty: number;
  respectGain: number;
  targetCoords?: { x: number; z: number };
  description: string;
  objective: string;
  completed: boolean;
  type: 'story' | 'heist' | 'turf_war' | 'smuggle' | 'street_race';
}

export interface TurfTerritory {
  id: string;
  name: string;
  faction: 'player' | 'diaz' | 'neon' | 'dockyard';
  controlPercent: number;
  coords: { x: number; z: number; radius: number };
  revenueBonus: number;
  defended?: boolean;
}

export interface ContrabandItem {
  id: string;
  name: string;
  buyPrice: number;
  sellPrice: number;
  unit: string;
  riskFactor: number;
  currentStock: number;
}

export interface StockAsset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  ownedShares: number;
  history: number[];
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  armor: number;
  maxArmor: number;
  cleanCash: number;
  dirtyCash: number;
  respect: number;
  notoriety: number;
  wantedLevel: number;
  bac: number;
  outfit: OutfitId;
  activeWeapon: string;
  weapons: Record<string, Weapon>;
  ownedOutfits: OutfitId[];
  bankDeposit: number;
  totalKills: number;
  turfControlled: number;
  totalShotsFired: number;
  totalShotsHit: number;
}
