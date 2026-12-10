import { soundEngine } from '../audio/soundEngine';
import {
  AccountantPoliceMode,
  AccountantStrategy,
  BedroomMood,
  BodyguardUnit,
  CameraMode,
  CareerRecord,
  CareerTrackId,
  CompanionState,
  ContrabandItem,
  ControlPreset,
  CubaGovernanceState,
  CubaOffice,
  CurrencyCode,
  CurrencyExchangeState,
  EnforcerRole,
  GraphicsQuality,
  HangarState,
  InteriorId,
  JailState,
  Lieutenant,
  LoveInterest,
  MilitaryBaseState,
  MiniGameRecords,
  Mission,
  NpcConversationPrompt,
  NpcFavorKind,
  OutfitId,
  PlayerStats,
  PoliticalOffice,
  PoliticalState,
  Property,
  ScubaState,
  SeasonType,
  SmuggleRunState,
  SportsBettingState,
  StaffAccountant,
  StaffActivityLog,
  StaffEnforcer,
  StockAsset,
  StripClubUpgradeKey,
  StripClubUpgrades,
  TouchControlsMode,
  TurfTerritory,
  TvBroadcastInfo,
  TvChannel,
  VehicleData,
  VehicleHitZone,
  VhsTapeItem,
  Weapon,
  WeatherType,
  WorldClockState,
  WorldZone,
  RomanceStoryBeat,
} from './types';

export const INITIAL_WEAPONS: Record<string, Weapon> = {
  fists: {
    id: 'fists',
    name: 'Bare Knuckles (Brawler)',
    type: 'fists',
    damage: 28,
    fireRate: 300,
    ammo: 1,
    maxAmmo: 1,
    price: 0,
    range: 2.8,
    spread: 0,
    pellets: 1,
    recoil: 0.02,
    icon: 'Hand',
    isMelee: true,
    silent: true,
  },
  pistol: {
    id: 'pistol',
    name: 'Colt .45 Auto',
    type: 'pistol',
    damage: 34,
    fireRate: 320,
    ammo: 70,
    maxAmmo: 140,
    price: 350,
    range: 48,
    spread: 0.018,
    pellets: 1,
    recoil: 0.14,
    icon: 'Crosshair',
  },
  uzi: {
    id: 'uzi',
    name: 'MAC-10 9mm',
    type: 'uzi',
    damage: 22,
    fireRate: 92,
    ammo: 180,
    maxAmmo: 360,
    price: 1800,
    range: 52,
    spread: 0.048,
    pellets: 1,
    recoil: 0.1,
    icon: 'Zap',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Remington 870 12GA',
    type: 'shotgun',
    damage: 24,
    fireRate: 780,
    ammo: 35,
    maxAmmo: 70,
    price: 2400,
    range: 32,
    spread: 0.16,
    pellets: 5,
    recoil: 0.36,
    icon: 'Target',
  },
  m16: {
    id: 'm16',
    name: 'M16 Assault Rifle ("Little Friend")',
    type: 'm16',
    damage: 46,
    fireRate: 125,
    ammo: 210,
    maxAmmo: 420,
    price: 5500,
    range: 78,
    spread: 0.022,
    pellets: 1,
    recoil: 0.18,
    icon: 'Flame',
  },
  switchblade: {
    id: 'switchblade',
    name: "Pearl Switchblade '86",
    type: 'knife',
    damage: 48,
    fireRate: 330,
    ammo: 1,
    maxAmmo: 1,
    price: 450,
    range: 3.6,
    spread: 0,
    pellets: 1,
    recoil: 0.04,
    icon: 'Sword',
    isMelee: true,
    silent: true,
  },
  combat_knife: {
    id: 'combat_knife',
    name: 'Fort Biscayne Combat Knife',
    type: 'knife',
    damage: 74,
    fireRate: 350,
    ammo: 1,
    maxAmmo: 1,
    price: 1650,
    range: 4.1,
    spread: 0,
    pellets: 1,
    recoil: 0.05,
    icon: 'Sword',
    isMelee: true,
    silent: true,
  },
  machete: {
    id: 'machete',
    name: 'Cuban Cane Machete',
    type: 'knife',
    damage: 98,
    fireRate: 420,
    ammo: 1,
    maxAmmo: 1,
    price: 2900,
    range: 4.5,
    spread: 0,
    pellets: 1,
    recoil: 0.07,
    icon: 'Sword',
    isMelee: true,
    silent: true,
  },
  speargun: {
    id: 'speargun',
    name: 'Biscayne Reef Speargun',
    type: 'speargun',
    damage: 64,
    fireRate: 540,
    ammo: 24,
    maxAmmo: 48,
    price: 2200,
    range: 42,
    spread: 0.01,
    pellets: 1,
    recoil: 0.08,
    icon: 'Crosshair',
    silent: true,
  },
};

export const INITIAL_VEHICLES: VehicleData[] = [
  {
    id: 'veh_cheetah',
    name: "Cheetah '86 V12",
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 39,
    accel: 32,
    handling: 3.1,
    health: 100,
    maxHealth: 100,
    color: '#d90429',
    price: 0,
    owned: true,
  },
  {
    id: 'veh_infernus',
    name: 'Infernus Twin-Turbo',
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 46,
    accel: 38,
    handling: 3.4,
    health: 100,
    maxHealth: 100,
    color: '#f8fafc',
    price: 38000,
    owned: false,
  },
  {
    id: 'veh_stinger',
    name: 'Stinger GT Convertible',
    type: 'muscle',
    variant: 'classic',
    maxSpeed: 42,
    accel: 35,
    handling: 3.25,
    health: 120,
    maxHealth: 120,
    color: '#00f0ff',
    price: 24000,
    owned: false,
  },
  {
    id: 'veh_hermes',
    name: 'Cuban Hermes Custom',
    type: 'muscle',
    variant: 'classic',
    maxSpeed: 36,
    accel: 30,
    handling: 2.95,
    health: 150,
    maxHealth: 150,
    color: '#ff2a85',
    price: 16500,
    owned: false,
  },
  {
    id: 'veh_cheetah_turbo',
    name: "Cheetah Turbo Supercar '86",
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 49,
    accel: 44,
    handling: 3.85,
    health: 110,
    maxHealth: 110,
    color: '#fbbf24',
    price: 65000,
    owned: false,
  },
  {
    id: 'veh_testarossa',
    name: "Testarossa Spider '86",
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 48,
    accel: 42,
    handling: 3.75,
    health: 105,
    maxHealth: 105,
    color: '#ffffff',
    price: 78000,
    owned: false,
  },
  {
    id: 'veh_countach_gt',
    name: "1986 Countach LP5000 QV",
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 52,
    accel: 46,
    handling: 3.9,
    health: 115,
    maxHealth: 115,
    color: '#f43f5e',
    price: 118000,
    owned: false,
  },
  {
    id: 'veh_armored_limo',
    name: 'Syndicate Armored Coupe',
    type: 'van',
    variant: 'suv',
    maxSpeed: 34,
    accel: 28,
    handling: 2.75,
    health: 220,
    maxHealth: 220,
    color: '#1e293b',
    price: 54000,
    owned: false,
  },
  {
    id: 'veh_patriot_suv',
    name: 'Biscayne Executive 4x4 SUV',
    type: 'van',
    variant: 'suv',
    maxSpeed: 40,
    accel: 33,
    handling: 3.1,
    health: 260,
    maxHealth: 260,
    color: '#334155',
    price: 42000,
    owned: false,
  },
  {
    id: 'veh_humvee_mil',
    name: 'Fort Biscayne Tactical 4x4',
    type: 'van',
    variant: 'military_4x4',
    maxSpeed: 41,
    accel: 36,
    handling: 3.2,
    health: 360,
    maxHealth: 360,
    color: '#4d5d3d',
    price: 92000,
    owned: false,
  },
  {
    id: 'veh_cruiser_vintage',
    name: '1959 Havana Bel Air Classic',
    type: 'muscle',
    variant: 'classic',
    maxSpeed: 38,
    accel: 29,
    handling: 3.0,
    health: 140,
    maxHealth: 140,
    color: '#06b6d4',
    price: 19500,
    owned: false,
  },
  {
    id: 'veh_buick_gnx',
    name: '1987 Turbo Interceptor GNX',
    type: 'sports',
    variant: 'supercar',
    maxSpeed: 47,
    accel: 41,
    handling: 3.6,
    health: 125,
    maxHealth: 125,
    color: '#0f172a',
    price: 45000,
    owned: false,
  },
  {
    id: 'boat_marina',
    name: "Scarab '86 Speedboat",
    type: 'boat',
    maxSpeed: 54,
    accel: 40,
    handling: 3.8,
    health: 160,
    maxHealth: 160,
    color: '#38bdf8',
    price: 35000,
    owned: false,
  },
  {
    id: 'boat_dive_rig',
    name: 'Biscayne Reef Dive Cruiser',
    type: 'boat',
    variant: 'dive_boat',
    maxSpeed: 48,
    accel: 34,
    handling: 3.5,
    health: 220,
    maxHealth: 220,
    color: '#0ea5e9',
    price: 58000,
    owned: false,
  },
  {
    id: 'boat_gunboat',
    name: 'Fort Biscayne Patrol Gunboat',
    type: 'boat',
    variant: 'military_boat',
    maxSpeed: 62,
    accel: 46,
    handling: 4.0,
    health: 340,
    maxHealth: 340,
    color: '#475569',
    price: 145000,
    owned: false,
  },
  {
    id: 'boat_yacht',
    name: 'Biscayne Motor Yacht',
    type: 'boat',
    variant: 'yacht',
    maxSpeed: 38,
    accel: 25,
    handling: 2.8,
    health: 280,
    maxHealth: 280,
    color: '#ffffff',
    price: 120000,
    owned: false,
  },
  {
    id: 'boat_yacht_vip',
    name: "Biscayne VIP Mega Yacht 120'",
    type: 'boat',
    variant: 'yacht',
    maxSpeed: 42,
    accel: 30,
    handling: 3.0,
    health: 400,
    maxHealth: 400,
    color: '#f8fafc',
    price: 320000,
    owned: false,
  },
  {
    id: 'boat_catamaran',
    name: 'Key West Speed Catamaran',
    type: 'boat',
    maxSpeed: 68,
    accel: 50,
    handling: 4.2,
    health: 200,
    maxHealth: 200,
    color: '#fbbf24',
    price: 160000,
    owned: false,
  },
  {
    id: 'plane_cessna',
    name: 'Cessna 310 Smuggler',
    type: 'plane',
    maxSpeed: 68,
    accel: 35,
    handling: 3.5,
    health: 180,
    maxHealth: 180,
    color: '#e2e8f0',
    price: 85000,
    owned: false,
  },
  {
    id: 'plane_seaplane',
    name: 'Dodo Beaver Seaplane',
    type: 'plane',
    maxSpeed: 58,
    accel: 30,
    handling: 3.2,
    health: 200,
    maxHealth: 200,
    color: '#06b6d4',
    price: 110000,
    owned: false,
  },
  {
    id: 'plane_floatplane',
    name: 'Amphibious Floatplane Elite',
    type: 'plane',
    maxSpeed: 65,
    accel: 36,
    handling: 3.6,
    health: 220,
    maxHealth: 220,
    color: '#f43f5e',
    price: 180000,
    owned: false,
  },
  {
    id: 'plane_learjet',
    name: "Vice Learjet '86",
    type: 'plane',
    variant: 'jet',
    maxSpeed: 94,
    accel: 55,
    handling: 4.0,
    health: 260,
    maxHealth: 260,
    color: '#1e293b',
    price: 450000,
    owned: false,
  },
  {
    id: 'plane_gulfstream',
    name: 'Gulfstream IV Executive Jet',
    type: 'plane',
    variant: 'jet',
    maxSpeed: 115,
    accel: 65,
    handling: 4.5,
    health: 320,
    maxHealth: 320,
    color: '#f8fafc',
    price: 850000,
    owned: false,
  },
  {
    id: 'plane_military_jet',
    name: 'F-16 Biscayne Interceptor',
    type: 'plane',
    variant: 'military_jet',
    maxSpeed: 132,
    accel: 78,
    handling: 4.8,
    health: 380,
    maxHealth: 380,
    color: '#64748b',
    price: 1250000,
    owned: false,
  },
  {
    id: 'heli_vice',
    name: 'Bell 206 Vice JetRanger',
    type: 'heli',
    maxSpeed: 64,
    accel: 42,
    handling: 4.1,
    health: 220,
    maxHealth: 220,
    color: '#f8fafc',
    price: 265000,
    owned: false,
  },
  {
    id: 'heli_gunship',
    name: 'AH-1 Cobra Fort Biscayne Gunship',
    type: 'heli',
    variant: 'attack_heli',
    maxSpeed: 76,
    accel: 50,
    handling: 4.5,
    health: 360,
    maxHealth: 360,
    color: '#3f4d36',
    price: 940000,
    owned: false,
  },
  {
    id: 'sub_narco',
    name: 'Florida Straits Narco-Sub',
    type: 'sub',
    variant: 'sub_narco',
    maxSpeed: 40,
    accel: 26,
    handling: 3.1,
    health: 300,
    maxHealth: 300,
    color: '#1e293b',
    price: 380000,
    owned: false,
  },
  {
    id: 'veh_abrams_tank',
    name: 'M1A1 Fort Biscayne Heavy Tank',
    type: 'tank',
    variant: 'heavy_tank',
    maxSpeed: 28,
    accel: 24,
    handling: 2.2,
    health: 750,
    maxHealth: 750,
    color: '#46543a',
    price: 1150000,
    owned: false,
  },
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop_havana_safehouse',
    name: 'Little Havana Safehouse & Bodega',
    type: 'safehouse',
    location: 'Calle Ocho, Little Havana',
    coords: { x: -50, z: 52 },
    incomeRate: 210,
    launderRate: 850,
    price: 15000,
    owned: true,
    securityLevel: 1,
    stashDirtyCash: 4500,
    stashCleanCash: 2000,
    image: '/src/assets/images/havana_malecon_vista_1796643895814.jpg',
    description: 'Modest ground-floor bodega with fortified backroom stash and quick respray alley.',
  },
  {
    id: 'prop_babylon_club',
    name: 'The Babylon Nightclub & VIP Lounge',
    type: 'stripclub',
    location: 'South Beach Ocean Strip',
    coords: { x: 65, z: -10 },
    incomeRate: 1330,
    launderRate: 6200,
    price: 85000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/babylon_club_casino_1796566809507.jpg',
    description: 'Iconic neon art deco nightclub with champagne VIP booths and covert high-roller casino.',
  },
  {
    id: 'prop_port_warehouse',
    name: 'Port Miami Pier 4 Warehouse',
    type: 'safehouse',
    location: 'Miami Port Channel',
    coords: { x: 106, z: 70 },
    incomeRate: 560,
    launderRate: 2500,
    price: 45000,
    owned: false,
    securityLevel: 1,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/biscayne_marina_reef_1796643897008.jpg',
    description: 'Direct dock access with industrial forklift, contraband container racks, and speedboats.',
  },
  {
    id: 'prop_ocean_hotel',
    name: 'The Flamingo Art Deco Hotel',
    type: 'hotel',
    location: 'Ocean Drive & Causeway',
    coords: { x: 65, z: -70 },
    incomeRate: 1960,
    launderRate: 9800,
    price: 180000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/title_vice_skyline_1796566805069.jpg',
    description: 'Luxury pastel beachside resort with penthouse suite, pool bar, and legit hospitality cash flows.',
  },
  {
    id: 'prop_star_mansion',
    name: 'Star Island "The World Is Yours" Mega-Mansion',
    type: 'mansion',
    location: 'West Star Island Estate, Biscayne Bay',
    coords: { x: -64, z: -154 },
    incomeRate: 4500,
    launderRate: 21000,
    price: 500000,
    owned: false,
    securityLevel: 3,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/mansion_star_island_1796566807172.jpg',
    description: 'Palatial estate with circular driveway, gold globe fountain, private yacht pier, and panic room vault.',
  },
  {
    id: 'prop_havana_villa',
    name: 'Malecón Colonial Cantina & Suite',
    type: 'safehouse',
    location: 'Havana Waterfront Promenade',
    coords: { x: 318, z: -24 },
    incomeRate: 1100,
    launderRate: 5200,
    price: 92000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/havana_malecon_vista_1796643895814.jpg',
    description: 'Sunlit Cuban colonial safehouse with rum cellar, private harbor mooring, and Caribbean launder vault.',
  },
  {
    id: 'prop_malecon_cabaret',
    name: 'Tropicana Habana Cabaret',
    type: 'stripclub',
    location: 'East Havana Boulevard',
    coords: { x: 365, z: 32 },
    incomeRate: 1900,
    launderRate: 8500,
    price: 145000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/babylon_club_casino_1796566809507.jpg',
    description: 'Glamorous Havana cabaret lounge with live showgirls, high-stakes tables, and customs-free vaults.',
  },
  {
    id: 'prop_ocean_condo',
    name: 'Ocean Drive Luxury Condo Penthouse',
    type: 'safehouse',
    location: 'Ocean Drive High-Rise District',
    coords: { x: 65, z: -110 },
    incomeRate: 1960,
    launderRate: 5600,
    price: 68000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/cutscene_bedroom_romance_1796643895393.jpg',
    description: 'Modern oceanfront condo with panoramic balcony, safe vault, and private garage.',
  },
  {
    id: 'prop_bowling_alley',
    name: 'Biscayne Lanes & Billiard Hall',
    type: 'safehouse',
    location: 'Downtown Commercial Strip',
    coords: { x: -10, z: 20 },
    incomeRate: 2520,
    launderRate: 10000,
    price: 110000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
    description: 'Thriving 1980s bowling alley and bar with high cash turnover.',
  },
  {
    id: 'prop_roller_rink',
    name: 'Neon Palms Roller Skating Rink',
    type: 'stripclub',
    location: 'South Beach Entertainment Boulevard',
    coords: { x: 45, z: 45 },
    incomeRate: 2940,
    launderRate: 11900,
    price: 135000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/babylon_club_casino_1796566809507.jpg',
    description: 'Retro roller disco with synthesizer DJ booth, skate rental counter, and thriving beverage bar.',
  },
  {
    id: 'prop_fishing_dock',
    name: 'Biscayne Marina Fish House & Piers',
    type: 'safehouse',
    location: 'Marina Docks Canal',
    coords: { x: 120, z: 10 },
    incomeRate: 2240,
    launderRate: 8400,
    price: 95000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/biscayne_marina_reef_1796643897008.jpg',
    description: 'Bustling fishing port with refrigerated vaults, charter boats, and wholesale seafood distribution.',
  },
  {
    id: 'prop_havana_colonial_house',
    name: 'Old Havana Residential Villa & Courtyard',
    type: 'safehouse',
    location: 'Central Havana Plaza',
    coords: { x: 290, z: 40 },
    incomeRate: 1820,
    launderRate: 7000,
    price: 82000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/havana_malecon_vista_1796643895814.jpg',
    description: 'Historic Spanish courtyard residence with clay-tile roof, wrought-iron gates, and secure cash cellar.',
  },
  // --- NEW SIDE BUSINESSES ---
  {
    id: 'prop_record_studio',
    name: 'Neon Palms 80s Record Studio',
    type: 'studio',
    location: 'Downtown Synth Row',
    coords: { x: 26, z: 56 },
    incomeRate: 2100,
    launderRate: 7200,
    price: 72000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
    description: 'Analog 24-track recording studio pressing Miami synthwave, rock vinyls, and clean royalty checks.',
  },
  {
    id: 'prop_import_brokerage',
    name: 'Biscayne Import/Export Brokerage',
    type: 'brokerage',
    location: 'West Express Freight Corridor',
    coords: { x: -65, z: 41 },
    incomeRate: 2800,
    launderRate: 13500,
    price: 118000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/fort_biscayne_raid_1796643896599.jpg',
    description: 'Customs freight brokerage moving coffee, car parts, and off-manifest pallets with steep launder capacity.',
  },
  {
    id: 'prop_dive_marina',
    name: 'South Beach Reef Dive & Charter Marina',
    type: 'marina',
    location: 'Ocean Drive Pier & Reefs',
    coords: { x: 112, z: -28.5 },
    incomeRate: 2250,
    launderRate: 7800,
    price: 88000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/biscayne_marina_reef_1796643897008.jpg',
    description: 'Scuba outfitter, reef tour dock, and discreet salvage depot fueling Biscayne Bay underwater runs.',
  },
  {
    id: 'prop_couture_boutique',
    name: 'Vice Couture Designer Boutique',
    type: 'boutique',
    location: 'South Beach Fashion Mile',
    coords: { x: 65, z: 41 },
    incomeRate: 1850,
    launderRate: 6400,
    price: 64000,
    owned: false,
    securityLevel: 2,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
    description: '1986 Italian silk suits, designer eyewear, and high-margin cash boutique front.',
  },
  {
    id: 'prop_dive_bar',
    name: "Mac's Salty Anchor Dive Bar",
    type: 'bar',
    location: 'South Keys Boardwalk',
    coords: { x: -45, z: 188 },
    incomeRate: 1650,
    launderRate: 6200,
    price: 58000,
    owned: false,
    securityLevel: 1,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
    description: 'Neon neighborhood tavern featuring dartboards, heavy pours, jukebox rock, and discreet back-booth cash drops.',
  },
  {
    id: 'prop_race_track',
    name: 'Biscayne Downs & Greyhound Oval',
    type: 'track',
    location: 'North Biscayne Racing Complex',
    coords: { x: -165, z: -182 },
    incomeRate: 4200,
    launderRate: 18500,
    price: 265000,
    owned: false,
    securityLevel: 3,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
    description: 'Dual thoroughbred horse & greyhound racing complex with VIP tote boards and massive dirty-cash wash volume.',
  },
  {
    id: 'prop_football_stadium',
    name: 'Orange Bowl Vice Stadium',
    type: 'stadium',
    location: 'North Midtown Sports District',
    coords: { x: 18, z: -204 },
    incomeRate: 5600,
    launderRate: 24000,
    price: 440000,
    owned: false,
    securityLevel: 3,
    stashDirtyCash: 0,
    stashCleanCash: 0,
    image: '/src/assets/images/title_vice_skyline_1796566805069.jpg',
    description: '65,000-seat pro football arena hosting the Miami Sharks under floodlights with skybox concessions & turf sportsbook.',
  },
];

export const INITIAL_ACCOUNTANTS: StaffAccountant[] = [
  {
    id: 'acc_marcus',
    name: 'Marcus Vance, CPA',
    title: 'Wall Street Arbitrage & Police Retainer CPA',
    hired: false,
    hireCost: 9500,
    brokerFeePct: 6,
    strategy: 'momentum',
    assignedSymbol: 'auto',
    policePayoffMode: 'off',
    policePaidTotal: 0,
    tradesExecuted: 0,
    netProfit: 0,
  },
  {
    id: 'acc_elena',
    name: 'Irina Rostova',
    title: 'Swiss Trust Portfolio Manager',
    hired: false,
    hireCost: 14000,
    brokerFeePct: 5,
    strategy: 'dividend',
    assignedSymbol: 'SFB',
    policePayoffMode: 'off',
    policePaidTotal: 0,
    tradesExecuted: 0,
    netProfit: 0,
  },
  {
    id: 'acc_sal',
    name: 'Sal "Ticker" Costello',
    title: 'High-Risk Derivatives & Precinct Fixer',
    hired: false,
    hireCost: 22000,
    brokerFeePct: 8,
    strategy: 'insider',
    assignedSymbol: 'auto',
    policePayoffMode: 'off',
    policePaidTotal: 0,
    tradesExecuted: 0,
    netProfit: 0,
  },
];

export const INITIAL_BODYGUARDS: BodyguardUnit[] = [
  {
    id: 'bg_sal',
    name: 'Sal "Tank" Benedetti',
    specialty: 'Close-Quarters Breacher',
    weaponType: 'shotgun',
    hireCost: 4800,
    upkeepPerMin: 220,
    maxHealth: 180,
    hired: false,
    active: false,
    outfitColor: 988970,
    description: 'Carries a 12GA Remington shotgun and shadows Tony in tight street engagements.',
  },
  {
    id: 'bg_elena',
    name: 'Elena "Viper" Cruz',
    specialty: 'Ex-SWAT Tactical Marksman',
    weaponType: 'uzi',
    hireCost: 7200,
    upkeepPerMin: 340,
    maxHealth: 165,
    hired: false,
    active: false,
    outfitColor: 1976635,
    description: 'Rapid MAC-10 suppressive fire and high-speed pursuit defense around clubs and banks.',
  },
  {
    id: 'bg_rico',
    name: 'Mateo "Sombra" Delgado',
    specialty: 'Havana Black-Ops Rifleman',
    weaponType: 'm16',
    hireCost: 11500,
    upkeepPerMin: 520,
    maxHealth: 220,
    hired: false,
    active: false,
    outfitColor: 3223169,
    description: 'Heavy Kevlar specialist armed with an M16 assault rifle to shred ambushes and rival squads.',
  },
];

export const INITIAL_POLITICS: PoliticalState = {
  office: 'citizen',
  approvalRating: 34,
  scandalRisk: 14,
  campaignMomentum: 0,
  pacFunds: 0,
  officials: [
    {
      id: 'off_commish',
      name: 'Commissioner Frank Halstead',
      role: 'Metro-Dade Police Chief',
      district: 'Downtown Precinct',
      bribeCost: 18000,
      loyalty: 20,
      bribed: false,
      perkSummary: 'Cuts wanted escalation in half and extends precinct blind-eye coverage.',
    },
    {
      id: 'off_customs',
      name: 'Director Sofia Morales',
      role: 'Port & Customs Inspector',
      district: 'Port Miami & Straits',
      bribeCost: 22000,
      loyalty: 15,
      bribed: false,
      perkSummary: 'Suppresses Coast Guard patrols and boosts Havana cargo purity +15%.',
    },
    {
      id: 'off_judge',
      name: 'Judge Arthur Pendelton',
      role: 'Circuit Court Magistrate',
      district: 'Coral Gables',
      bribeCost: 28000,
      loyalty: 10,
      bribed: false,
      perkSummary: 'Quashes arrest penalties and wipes scandal risk on City Hall audits.',
    },
    {
      id: 'off_council',
      name: 'Councilman Victor Crane',
      role: 'Zoning & Casino Chair',
      district: 'Ocean Drive',
      bribeCost: 15000,
      loyalty: 25,
      bribed: false,
      perkSummary: 'Clears high-roller gambling permits and cuts property prices by 10%.',
    },
    {
      id: 'off_general',
      name: 'Gen. Marcus Sterling',
      role: 'Fort Biscayne Base Commander',
      district: 'Fort Biscayne Naval Station',
      bribeCost: 42000,
      loyalty: 12,
      bribed: false,
      perkSummary: 'Authorizes unrestricted Fort Biscayne airspace & gate clearance for Tony.',
    },
  ],
  endorsements: [
    {
      id: 'end_union',
      group: 'Dockworkers & Maritime Union',
      leader: 'Louie Fernandez',
      supportCost: 12000,
      minRespect: 150,
      endorsed: false,
      bonusApproval: 14,
      description: 'Secures Port Miami votes and speeds up Havana boat & warehouse dispatch.',
    },
    {
      id: 'end_herald',
      group: 'The Vice Herald Editorial Board',
      leader: 'Claire Donovan',
      supportCost: 20000,
      minRespect: 260,
      endorsed: false,
      bonusApproval: 18,
      description: 'Turns front-page coverage favorable and dampens political scandal spikes.',
    },
    {
      id: 'end_havana',
      group: 'Calle Ocho Business Coalition',
      leader: 'Don Ernesto Ruiz',
      supportCost: 15000,
      minRespect: 200,
      endorsed: false,
      bonusApproval: 16,
      description: 'Rallies Little Havana & Miami-Havana voters behind your syndicate ticket.',
    },
    {
      id: 'end_chamber',
      group: 'Sunshine Chamber of Commerce',
      leader: 'Harrison Sterling',
      supportCost: 30000,
      minRespect: 400,
      endorsed: false,
      bonusApproval: 22,
      description: 'Unlocks elite campaign donors and legitimizes beachfront casino holdings.',
    },
  ],
  bills: [
    {
      id: 'bill_freeport',
      title: 'Biscayne-Havana Freeport Waiver',
      summary: '+25% Havana smuggling payouts and drastically reduced customs radar checks.',
      requiredOffice: 'councilor',
      enactCost: 25000,
      enacted: false,
      effectTag: 'customs_waiver',
    },
    {
      id: 'bill_gaming',
      title: 'Vice Casino & Cabaret Deregulation Act',
      summary: '+25% Blackjack, Poker & Club profits across Babylon, El Nacional & Strip lounges.',
      requiredOffice: 'councilor',
      enactCost: 32000,
      enacted: false,
      effectTag: 'gaming_act',
    },
    {
      id: 'bill_pac_shield',
      title: 'Dark-Money Super PAC Immunity Shield',
      summary: 'Halves scandal risk from bribes & raids and adds passive approval per campaign blitz.',
      requiredOffice: 'councilor',
      enactCost: 28000,
      enacted: false,
      effectTag: 'pac_shield',
    },
    {
      id: 'bill_military_clearance',
      title: 'Fort Biscayne Defense Contractor Pass',
      summary: 'Grants legal military base gate access & disables automatic trespass sirens.',
      requiredOffice: 'vice_mayor',
      enactCost: 48000,
      enacted: false,
      effectTag: 'military_clearance',
    },
    {
      id: 'bill_pardon',
      title: 'Executive Task Force Reallocation',
      summary: '50% cheaper police bribes and automatic immunity from traffic & minor street stars.',
      requiredOffice: 'vice_mayor',
      enactCost: 55000,
      enacted: false,
      effectTag: 'pardon_charter',
    },
    {
      id: 'bill_tax_haven',
      title: 'Miami Offshore Corporate Haven Ordinance',
      summary: 'Slashes laundering fees in half (8%) and boosts CPA stock brokerage returns by +20%.',
      requiredOffice: 'mayor',
      enactCost: 85000,
      enacted: false,
      effectTag: 'tax_haven',
    },
  ],
  cubaActions: [
    {
      id: 'cuba_port_bribe',
      title: 'Havana Harbor Master Bribe',
      summary: 'Pays off Cuban coast patrol inspectors: +20% Havana smuggling payouts & harbor blind-eye.',
      cost: 24000,
      enacted: false,
      effectTag: 'port_bribe',
    },
    {
      id: 'cuba_embargo_loophole',
      title: 'Diplomatic Pouch Embargo Loophole',
      summary: 'Routes Cohiba & Caribbean shipments under diplomatic seal (-50% customs wanted spike).',
      cost: 38000,
      enacted: false,
      effectTag: 'embargo_loophole',
    },
    {
      id: 'cuba_junta_pact',
      title: 'Havana Military Junta Non-Aggression Pact',
      summary: 'Secures eastern airfield & Havana villa immunity plus +30% Havana front income.',
      cost: 55000,
      enacted: false,
      effectTag: 'junta_pact',
    },
    {
      id: 'cuba_sugar_rum',
      title: 'Caribbean Rum & Sugar Duty-Free Treaty',
      summary: 'Legalizes cross-strait beverage imports (+25% Havana & Dive Bar launder rate, +15% Approval).',
      cost: 42000,
      enacted: false,
      effectTag: 'sugar_rum_accord',
    },
  ],
  cubaGovernance: {
    cubaOffice: 'outsider',
    nationalDebtM: 8400,
    treasuryM: 1250,
    gdpGrowthPct: 2.1,
    crimeRatePct: 28,
    approvalPct: 44,
    taxRatePct: 22,
    quartersServed: 0,
    budgets: {
      healthcare: 24,
      policing: 22,
      infrastructure: 26,
      defense: 28,
    },
    decrees: [
      {
        id: 'dec_free_trade',
        title: 'Decree 86-A: Straits Free-Trade Corridor',
        summary: '+35% cross-strait smuggle & contraband margins + zero Havana harbor tariffs.',
        costClean: 65000,
        enacted: false,
        effectTag: 'free_trade_straits',
      },
      {
        id: 'dec_fiscal_amnesty',
        title: 'Decree 86-B: Sovereign Capital Repatriation',
        summary: 'Cuts dirty-cash laundering fees in half and stimulates +1.8% Cuban GDP.',
        costClean: 90000,
        enacted: false,
        effectTag: 'fiscal_amnesty',
      },
      {
        id: 'dec_coastal_shield',
        title: 'Decree 86-C: Naval Coastal Shield Authority',
        summary: 'Grants automatic diplomatic clearance for gunboats, helis, subs & tanks across Cuba.',
        costClean: 110000,
        enacted: false,
        effectTag: 'coastal_shield',
      },
      {
        id: 'dec_cultural_ren',
        title: 'Decree 86-D: Havana Cultural & Tourism Charter',
        summary: '+40% income from Havana Cabaret, Salsa Club, Cigar Factory & Cathedral Plaza.',
        costClean: 75000,
        enacted: false,
        effectTag: 'cultural_renaissance',
      },
      {
        id: 'dec_martial_flex',
        title: 'Decree 86-E: Presidential Immunity Mandate',
        summary: 'Drops crime rate by 8% and prevents Cuba police/military wanted stars below 3.',
        costClean: 140000,
        enacted: false,
        effectTag: 'martial_law_flex',
      },
    ],
  },
};

export const INITIAL_CAREERS: CareerRecord[] = [
  {
    id: 'commercial_pilot',
    title: 'Commercial Aviation & Charter',
    employer: 'Biscayne Executive Air',
    rankIndex: 0,
    rankTitles: ['First Officer', 'Charter Captain', 'Chief Fleet Pilot', 'Director of Flight Ops'],
    xp: 0,
    shiftsCompleted: 0,
    certified: true,
    certCost: 0,
    basePayClean: 2200,
    perkSummary: 'Unlocks Hangar maintenance discounts & +15% aircraft durability.',
  },
  {
    id: 'forensic_accountant',
    title: 'Forensic Banking & Equities',
    employer: 'SunBank Florida Trust',
    rankIndex: 0,
    rankTitles: ['Junior Auditor', 'Senior Compliance Officer', 'VP Offshore Audits', 'Managing Partner'],
    xp: 0,
    shiftsCompleted: 0,
    certified: true,
    certCost: 0,
    basePayClean: 1850,
    perkSummary: 'Improves legal laundering efficiency & boosts CPA dividend payouts.',
  },
  {
    id: 'precinct_consultant',
    title: 'Metro-Dade Tactical Consultant',
    employer: 'Metro-Dade Police HQ',
    rankIndex: 0,
    rankTitles: ['Ballistics Analyst', 'Vice Task Advisor', 'Special Liaison', 'Deputy Commissioner'],
    xp: 0,
    shiftsCompleted: 0,
    certified: false,
    certCost: 4500,
    basePayClean: 2600,
    perkSummary: 'Lowers precinct bail/bribe fees and grants legal tactical clearance.',
  },
  {
    id: 'havana_diplomat',
    title: 'Havana Cultural & Trade Envoy',
    employer: 'El Palacio de la Revolución',
    rankIndex: 0,
    rankTitles: ['Trade Attaché', 'Consular Secretary', 'Ministerial Envoy', 'Ambassador Extraordinary'],
    xp: 0,
    shiftsCompleted: 0,
    certified: false,
    certCost: 6500,
    basePayClean: 3100,
    perkSummary: 'Boosts Cuba Approval +3% per mission & raises Presidential vote weight.',
  },
  {
    id: 'marina_captain',
    title: 'Deep-Sea Salvage & Marine Charter',
    employer: 'Biscayne Reef Marine Co.',
    rankIndex: 0,
    rankTitles: ['Deckhand Mate', 'Reef Dive Master', 'Charter Skipper', 'Harbor Fleet Commodore'],
    xp: 0,
    shiftsCompleted: 0,
    certified: true,
    certCost: 0,
    basePayClean: 1950,
    perkSummary: 'Raises rare fishing & sunken shipwreck salvage values by +20%.',
  },
  {
    id: 'trauma_surgeon',
    title: 'Emergency Trauma Physician',
    employer: 'Mercy Hospital Miami',
    rankIndex: 0,
    rankTitles: ['ER Resident', 'Attending Surgeon', 'Chief of Trauma', 'Medical Director'],
    xp: 0,
    shiftsCompleted: 0,
    certified: false,
    certCost: 8500,
    basePayClean: 3400,
    perkSummary: 'Restores +40 HP per shift and prevents hospital cash loss when Wasted.',
  },
];

export const INITIAL_ENFORCERS: StaffEnforcer[] = [
  {
    id: 'enf_rico',
    name: 'Rico "El Toro" Vega',
    title: 'Calle Ocho Supply Runner',
    hired: false,
    hireCost: 7500,
    role: 'distribute',
    assignedTurfId: 'turf_little_havana',
    runsCompleted: 0,
    revenueGenerated: 0,
  },
  {
    id: 'enf_dante',
    name: 'Dante "Brick" Morales',
    title: 'Pier 4 Wholesale Quartermaster',
    hired: false,
    hireCost: 12000,
    role: 'wholesale',
    assignedTurfId: 'turf_port',
    runsCompleted: 0,
    revenueGenerated: 0,
  },
  {
    id: 'enf_nikki',
    name: 'Nikki "Razor" Cruz',
    title: 'Ocean Drive Security & Push Ops',
    hired: false,
    hireCost: 16500,
    role: 'guard',
    assignedTurfId: 'turf_ocean_drive',
    runsCompleted: 0,
    revenueGenerated: 0,
  },
];

export const INITIAL_LIEUTENANTS: Lieutenant[] = [
  {
    id: 'lt_manny',
    name: 'Manny "The Hammer" Ray',
    role: 'Chief Enforcer & Security',
    loyalty: 88,
    cutPercentage: 12,
    status: 'active',
    backstory:
      'Fought alongside you since the refugee camp. Fierce in gunfights, but questions your reckless ambition.',
    phoneQuote:
      'Boss, my boys got the perimeter locked down. Anyone steps on our turf, they leave in a trunk.',
    avatar: 'UserCheck',
  },
  {
    id: 'lt_gina',
    name: 'Gina Montana-Ross',
    role: 'Financial Director & Laundering',
    loyalty: 94,
    cutPercentage: 10,
    status: 'active',
    backstory: 'Whiz with offshore shell corporations and Swiss bank accounts. Keeps the IRS and DEA off your books.',
    phoneQuote:
      'Tony, the cash deposits look clean on paper. But watch your street heat—auditors sniff blood.',
    avatar: 'DollarSign',
  },
  {
    id: 'lt_carlos',
    name: 'Carlos Ortiz',
    role: 'Street Logistics & Chop Shop',
    loyalty: 76,
    cutPercentage: 15,
    status: 'active',
    backstory: 'Underground street racer turned fleet coordinator. Controls hot cars and getaway routes.',
    phoneQuote:
      'Just tuned up a twin-turbo Cheetah. Whenever you need to drop five stars, swing by my garage.',
    avatar: 'Truck',
  },
  {
    id: 'lt_alberto',
    name: 'Alberto "The Shark" Gomez',
    role: 'Black Market & Port Smuggling',
    loyalty: 68,
    cutPercentage: 18,
    status: 'active',
    backstory:
      'Ruthless arms and supply broker. Loyal only to cold cash. If cuts drop, he might sell you out to Diaz.',
    phoneQuote:
      "Got a fresh shipment of Colombian pure arriving at the pier tonight. Don't be late with the payment.",
    avatar: 'Anchor',
  },
];

export const INITIAL_LOVE_INTERESTS: LoveInterest[] = [
  {
    id: 'love_carmen',
    name: 'Carmen Hastings',
    title: 'High-Society Banker & Socialite',
    relationshipScore: 48,
    status: 'dating',
    mood: 'warm',
    favoriteActivity: 'Moonlit Biscayne Yacht Cruise',
    datesCompleted: 1,
    perk: '+20% laundering efficiency & political endorsement introductions',
    companionPerk: '-40% FX currency exchange spread & 1.25x Yacht / Bank charisma bonus',
    outfitHex: 0x9333ea,
    avatar: 'Heart',
    dialogueHistory: [
      "You don't play by their rules, Tony. That makes you dangerous... and intriguing.",
      "Meet me at the Flamingo terrace at sunset. Let's see if you can keep up with my circle.",
    ],
  },
  {
    id: 'love_valeria',
    name: 'Valeria Cruz',
    title: 'Babylon Club Chanteuse & Underworld Insider',
    relationshipScore: 62,
    status: 'dating',
    mood: 'thrilled',
    favoriteActivity: 'Late-Night Havana Cantina & Champagne',
    datesCompleted: 2,
    perk: 'Police raid warnings & discounted precinct bribe tips',
    companionPerk: 'Ride-along heat cooldown & +30% Club/Cabaret respect gains',
    outfitHex: 0xa21caf,
    avatar: 'Sparkles',
    dialogueHistory: [
      "I hear the whispers in the VIP booths. Diaz thinks you're getting too big for your suit.",
      'Stay safe out there, Tony. The city eats men like you for breakfast.',
    ],
  },
  {
    id: 'love_camila',
    name: 'Camila Navarro',
    title: 'Havana Investigative Journalist & Salon Hostess',
    relationshipScore: 35,
    status: 'acquaintance',
    mood: 'guarded',
    favoriteActivity: 'Espresso & Sunset Stroll along Malecón',
    datesCompleted: 0,
    perk: 'Kills City Hall scandals & feeds insider vice stock tips',
    companionPerk: 'Drops Havana Customs alert & reveals secret VHS & smuggler intel',
    outfitHex: 0x0ea5e9,
    avatar: 'Sparkles',
    dialogueHistory: [
      'Everyone in Havana knows who controls the boats tonight, Señor Montana.',
      "Bring me a real story—or a private table away from the microphones—and we'll talk.",
    ],
  },
];

export const INITIAL_VHS_TAPES: VhsTapeItem[] = [
  {
    id: 'vhs_babylon_86',
    title: 'Babylon After-Hours: Neon Confidential',
    subtitle: 'Full-Length Vice Syndicate Feature · Uncut Betamax/VHS Transfer',
    runtimeLabel: '1h 42m · 3 Chapters',
    genre: '1986 Crime Thriller',
    unlocked: true,
    watchedChapters: [],
    pickupCoords: { x: -48, z: 8, zone: 'mainland', hint: 'Babylon Club VIP Mezzanine' },
    chapters: [
      {
        id: 'bab_1',
        title: 'Reel 1: Velvet Ropes on Ocean Drive',
        durationLabel: '34:00',
        cameraAngle: 'Steadicam Low Dolly · 35mm Anamorphic',
        visualTheme: 'babylon_stage',
        narration:
          'Neon magenta floods wet Ocean Drive asphalt while twin Cheetah coupes idle beside the Babylon Club marquee.',
        dialogueSpeaker: 'Valeria Cruz',
        dialogueLine: '"Everyone downstairs thinks they own Miami, Tony. Up here, only the people holding the vault keys count."',
        commercialTitle: 'SUNSHINE MOTORS 1986 SALE',
        commercialCopy: 'Zero down on twin-turbo Cheetahs—cash in duffel bags welcomed until midnight!',
      },
      {
        id: 'bab_2',
        title: 'Reel 2: Ledger in the Champagne Booth',
        durationLabel: '36:20',
        cameraAngle: 'Slow Over-the-Shoulder Mocap Pan',
        visualTheme: 'neon_heist',
        narration:
          'Customs manifests slide across black glass beneath spinning purple mirrorballs as rival lookouts gather by the coat check.',
        dialogueSpeaker: 'Manny Ray',
        dialogueLine: '"Two cruisers outside, boss. Either we buy the sergeant off or we shoot straight through the back alley."',
        choicePrompt: {
          question: 'Direct the final act of Reel 2:',
          options: [
            { label: 'Slip the Police Captain an offshore envelope', outcome: 'Bribe accepted—respectable exit secured!', rewardRespect: 25 },
            { label: 'Signal the Babylon bouncers & seize the briefcase', outcome: 'Clean $2,200 cash & +30 Respect seized from the booth!', rewardClean: 2200, rewardRespect: 30 },
          ],
        },
      },
      {
        id: 'bab_3',
        title: 'Reel 3: Sunrise Over Biscayne Yacht Club',
        durationLabel: '31:40',
        cameraAngle: 'Helicopter Orbit Crane Shot',
        visualTheme: 'palm_chase',
        narration:
          'Engines roar off Pier 4 as twin Scarab hulls slice emerald swells toward Star Island before Metro-Dade choppers clear the clouds.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"First they tell you stay in line. Then you buy the line, the pier, and the whole damn bay."',
      },
    ],
  },
  {
    id: 'vhs_straits_express',
    title: 'Straits Express: Havana Midnight Run',
    subtitle: 'Uncensored Vice Documentary & Smuggling Chronicle',
    runtimeLabel: '1h 54m · 3 Chapters',
    genre: 'Havana Noir',
    unlocked: true,
    watchedChapters: [],
    pickupCoords: { x: 106, z: 82, zone: 'mainland', hint: 'Pier 4 Marina Boat Dock' },
    chapters: [
      {
        id: 'str_1',
        title: 'Reel 1: Lights Out at Pier 4',
        durationLabel: '38:15',
        cameraAngle: 'Pier-Level Tracking · Wet Lens',
        visualTheme: 'havana_noir',
        narration:
          'Salt fog blankets the Biscayne docks as diesel generators hum and unmarked crates load beneath the gantry cranes.',
        dialogueSpeaker: 'Alberto Gomez',
        dialogueLine: '"Coast Guard radar sweeps every four minutes. Stay low in the trough until Morro Castle appears."',
        commercialTitle: 'HAVANA HEAT CIGARS & RUM',
        commercialCopy: 'Hand-rolled in Vedado, smoked on Ocean Drive. Ask for the Presidente reserve.',
      },
      {
        id: 'str_2',
        title: 'Reel 2: Searchlights on El Morro',
        durationLabel: '41:10',
        cameraAngle: 'Dual Cockpit & Bow Gunner Cut',
        visualTheme: 'palm_chase',
        narration:
          'Halogen beams rake across the seawall while vintage 1950s convertibles flash headlights from the Malecón promenade.',
        dialogueSpeaker: 'Camila Navarro',
        dialogueLine: '"The harbor minister is watching from the balcony. Bring clean Pesos and the dock stays open."',
        choicePrompt: {
          question: 'Choose Tony’s crossing maneuver:',
          options: [
            { label: 'Cut throttles & drift silent past the customs buoy', outcome: 'Stealth crossing succeeded (+35 Respect)!', rewardRespect: 35 },
            { label: 'Bribe the lighthouse keeper with USD crisp bills', outcome: 'Found bonus contraband cache (+$2,800 Clean)!', rewardClean: 2800, rewardRespect: 20 },
          ],
        },
      },
      {
        id: 'str_3',
        title: 'Reel 3: Malecón Triumph',
        durationLabel: '34:35',
        cameraAngle: 'Grand Rooftop Pull-Back',
        visualTheme: 'havana_noir',
        narration:
          'Brass trumpets drift across colonial rooftops as the cargo clears customs and the syndicate toasts at La Floridita.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"From Mariel to the Presidential Palace—we came back with the keys to both coasts."',
      },
    ],
  },
  {
    id: 'vhs_vice_heat',
    title: "Miami Heatwave '86: Vault Protocol",
    subtitle: 'Late-Night Vice Network Feature Film',
    runtimeLabel: '1h 36m · 3 Chapters',
    genre: 'Heist Cinema',
    unlocked: true,
    watchedChapters: [],
    pickupCoords: { x: -42, z: -26, zone: 'mainland', hint: 'SunBank Plaza Steps' },
    chapters: [
      {
        id: 'vh_1',
        title: 'Reel 1: Blueprints at Flamingo Hotel',
        durationLabel: '32:00',
        cameraAngle: 'Neon Mirrorball Overhead',
        visualTheme: 'bank_vault',
        narration:
          'Red grease-pencil circles trace SunBank’s reinforced steel core across spread-out architectural blueprints.',
        dialogueSpeaker: 'Carmen Hastings',
        dialogueLine: '"Every vault has a timer, Tony. Knowing when the teller swaps keys is worth more than dynamite."',
        commercialTitle: 'DYNA-TAC BRICK PHONE 1986',
        commercialCopy: 'Close offshore wires from your convertible or speed cruiser. Batteries weigh only 2 lbs!',
      },
      {
        id: 'vh_2',
        title: 'Reel 2: Thermal Lance at Midnight',
        durationLabel: '33:45',
        cameraAngle: 'Tight Mocap Hands & Sparks',
        visualTheme: 'bank_vault',
        narration:
          'Magnesium sparks shower Italian marble as lock bolts retract inside the downtown vault chamber.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"Load the offshore gold bonds first—leave the traced serials for the newspapers."',
        choicePrompt: {
          question: 'Pick vault priority target:',
          options: [
            { label: 'Crack Swiss bearer deposit boxes', outcome: 'Recovered $3,400 clean reserve!', rewardClean: 3400, rewardRespect: 25 },
            { label: 'Wipe Metro-Dade audit tapes on the way out', outcome: 'Heat erased—+40 Street Respect!', rewardRespect: 40 },
          ],
        },
      },
      {
        id: 'vh_3',
        title: 'Reel 3: Star Island Champagne',
        durationLabel: '30:15',
        cameraAngle: 'Steadicam Mansion Staircase',
        visualTheme: 'neon_heist',
        narration:
          'Armored briefcases snap shut beside marble columns as the morning sun glints off Biscayne water.',
        dialogueSpeaker: 'Carmen Hastings',
        dialogueLine: '"Now you talk like a billionaire, Tony. Keep the offshore desk hot."',
      },
    ],
  },
  {
    id: 'vhs_beach_thunder',
    title: 'Ocean Drive Thunder (Hidden Tape #1)',
    subtitle: 'Found at South Beach Boardwalk Lifeguard Tower',
    runtimeLabel: '1h 28m · 3 Chapters',
    genre: 'Street Racing',
    unlocked: false,
    watchedChapters: [],
    pickupCoords: { x: 88, z: -64, zone: 'mainland', hint: 'Ocean Drive Beachfront Boardwalk' },
    chapters: [
      {
        id: 'bt_1',
        title: 'Reel 1: Twin-Turbo Starting Grid',
        durationLabel: '29:00',
        cameraAngle: 'Bumper Cam · 140 MPH',
        visualTheme: 'palm_chase',
        narration: 'Halogen pop-up headlights ignite along the palm-lined Ocean Drive strip.',
        dialogueSpeaker: 'Carlos Ortiz',
        dialogueLine: '"Nitrous hits at third gear—hold the drift past Flamingo Hotel or end up in the surf!"',
      },
      {
        id: 'bt_2',
        title: 'Reel 2: Causeway Airborne',
        durationLabel: '31:20',
        cameraAngle: 'Slow-Motion Bridge Crest',
        visualTheme: 'neon_heist',
        narration: 'Sparks erupt off asphalt as two V12 supercars clear the Star Island drawbridge crest.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"Nobody passes a Montana engine on my own causeway!"',
        choicePrompt: {
          question: 'Hit the final straightaway:',
          options: [
            { label: 'Engage twin-stage nitrous burst', outcome: 'Record lap bonus: +$3,000 & +45 Respect!', rewardClean: 3000, rewardRespect: 45 },
          ],
        },
      },
      {
        id: 'bt_3',
        title: 'Reel 3: Trophy at Sunset Pier',
        durationLabel: '27:40',
        cameraAngle: 'Crowd Celebration Orbit',
        visualTheme: 'babylon_stage',
        narration: 'Tires smoke over cheering South Beach spectators as the pink slip changes hands.',
        dialogueSpeaker: 'Valeria Cruz',
        dialogueLine: '"Fastest man in Miami—and you didn’t even crease your jacket."',
      },
    ],
  },
  {
    id: 'vhs_fort_biscayne',
    title: 'Fort Biscayne: Operation Red Sky (Hidden Tape #2)',
    subtitle: 'Found near Fort Biscayne Military Base Radar Gate',
    runtimeLabel: '1h 48m · 3 Chapters',
    genre: 'Military Action',
    unlocked: false,
    watchedChapters: [],
    pickupCoords: { x: -168, z: 122, zone: 'mainland', hint: 'Fort Biscayne North Command Gate' },
    chapters: [
      {
        id: 'fb_1',
        title: 'Reel 1: Armor Column Alpha',
        durationLabel: '35:10',
        cameraAngle: 'Low Tank Tread Tracking',
        visualTheme: 'neon_heist',
        narration: 'Searchlights sweep the concrete apron where battle tanks and attack choppers sit fueled for alert drills.',
        dialogueSpeaker: 'Colonel Vega',
        dialogueLine: '"Perimeter breached at Sector 4! Scramble gunships immediately!"',
      },
      {
        id: 'fb_2',
        title: 'Reel 2: Cobra Strike Over the Runway',
        durationLabel: '39:05',
        cameraAngle: 'HUD Gunner Lock-On',
        visualTheme: 'palm_chase',
        narration: 'Hydra rocket pods ripple across hangar roofs while an F-16 blasts skyward on full afterburner.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"They brought tanks to scare me—now the tanks belong to me!"',
        choicePrompt: {
          question: 'Extract from Fort Biscayne:',
          options: [
            { label: 'Hijack the fueled gunship off Pad Beta', outcome: 'Captured classified ordnance dividend (+$4,500)!', rewardClean: 4500, rewardRespect: 55 },
          ],
        },
      },
      {
        id: 'fb_3',
        title: 'Reel 3: Above the Clouds',
        durationLabel: '33:45',
        cameraAngle: 'Tail-Boom Chase Cam',
        visualTheme: 'havana_noir',
        narration: 'Leaving radar behind at 400 knots toward Cuban airspace.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"Next stop, El Palacio."',
      },
    ],
  },
  {
    id: 'vhs_palacio_coup',
    title: 'El Palacio: Shadow Cabinet (Hidden Tape #3)',
    subtitle: 'Found in Havana Plaza de la Revolución',
    runtimeLabel: '1h 58m · 3 Chapters',
    genre: 'Political Drama',
    unlocked: false,
    watchedChapters: [],
    pickupCoords: { x: 404, z: -24, zone: 'cuba', hint: 'El Palacio Presidencial Courtyard, Havana' },
    chapters: [
      {
        id: 'pc_1',
        title: 'Reel 1: Whispers Under the Dome',
        durationLabel: '40:00',
        cameraAngle: 'Marble Column Symmetry',
        visualTheme: 'havana_noir',
        narration: 'Ceiling fans spin slowly above mahogany tables while ministers debate sugar exports and Peso liquidity.',
        dialogueSpeaker: 'Camila Navarro',
        dialogueLine: '"One signature on the Straits Accord flips the currency market overnight, Señor Presidente."',
      },
      {
        id: 'pc_2',
        title: 'Reel 2: The Balcony Address',
        durationLabel: '38:50',
        cameraAngle: 'Wide Crowd Sweeping Steadicam',
        visualTheme: 'babylon_stage',
        narration: 'Thousands fill Havana Plaza under warm sodium lamps as vintage sedans honk down Avenida Central.',
        dialogueSpeaker: 'Tony Montana',
        dialogueLine: '"Today we open the harbor, balance the treasury, and answer to no cartel!"',
        choicePrompt: {
          question: 'Sign the midnight decree:',
          options: [
            { label: 'Authorize Straits Free Trade Reserves', outcome: 'Sovereign treasury bonus (+$5,000 Clean, +60 Respect)!', rewardClean: 5000, rewardRespect: 60 },
          ],
        },
      },
      {
        id: 'pc_3',
        title: 'Reel 3: Dual-Coast Emperor',
        durationLabel: '39:10',
        cameraAngle: 'Aerial Lighthouse Orbit',
        visualTheme: 'havana_noir',
        narration: 'From Miami skyscrapers to Havana limestone towers, one syndicate steers both flags.',
        dialogueSpeaker: 'Carmen Hastings',
        dialogueLine: '"History won’t call us criminals, Tony. It’ll call us the dynasty."',
      },
    ],
  },
];

export const TV_CHANNELS: TvBroadcastInfo[] = [
  {
    channel: 'action',
    channelNumber: 4,
    title: "Miami Heatwave '86: Midnight Sting",
    category: 'Action Thriller',
    blurb: 'Vice detectives pursue a cigarette-boat cartel across Biscayne Bay. Twin turboprops, explosions, and synthwave soundtrack.',
    broadcastTime: '11:00 PM EST',
    sponsor: 'Sun-Ray Sunglasses & Vice Speedboats',
  },
  {
    channel: 'romance',
    channelNumber: 7,
    title: 'Neon Whispers: Havana Nights',
    category: 'Late Night Romance',
    blurb: 'A sultry cabaret chanteuse and a daring smuggler share an intimate ocean balcony under golden candlelight.',
    broadcastTime: '11:30 PM EST',
    sponsor: 'Dom Pérignon & Silk Dreams Couture',
  },
  {
    channel: 'sports',
    channelNumber: 10,
    title: 'Orange Bowl Live Recap: Sharks vs Thunder',
    category: 'Sports Broadcast',
    blurb: 'Highlights from the Miami Sharks fourth-quarter drive, sideline blitzes, and post-game championship celebration.',
    broadcastTime: 'Live Primetime',
    sponsor: 'Gold Coast Lager & Daytona Performance Tires',
  },
  {
    channel: 'weather',
    channelNumber: 6,
    title: 'Marine Weather Desk: Florida Straits Alert',
    category: 'South Florida Weather',
    blurb: 'Tropical depression tracking northwest across Straits. Small craft advisories posted from Key West to Havana.',
    broadcastTime: 'Continuous Broadcast',
    sponsor: 'Metro Marine Radar Supply',
  },
];

export const ROMANCE_STORY_BEATS: Record<string, RomanceStoryBeat[]> = {
  love_carmen: [
    {
      id: 'carmen_1',
      setting: 'Penthouse Balcony Overlooking Biscayne Bay',
      prompt:
        'Carmen leans against the brass railing, the neon reflection of Ocean Drive rippling across the water. "You play with fire every night out there, Tony. When does the kingpin get to rest?"',
      mood: 'candlelight',
      choices: [
        {
          id: 'c_protect',
          text: '"When you\'re safe and our empire can never be touched."',
          partnerResponse:
            'She smiles softly, placing her hand gently over yours. "You carry the whole city on your shoulders, Tony. Tonight, let the city wait."',
          intimacyDelta: 12,
          respectDelta: 10,
          statusText: '+12 Intimacy · Carmen feels cherished & secure · Health Restored',
        },
        {
          id: 'c_passion',
          text: '"The world is ours tonight, Carmen. Look at that skyline."',
          partnerResponse:
            'Her laughter is breathless as she steps into your embrace. "Bold as ever. That fire in your eyes is why I chose you."',
          intimacyDelta: 16,
          respectDelta: 15,
          statusText: '+16 Intimacy · Passion ignited · Full Armor & Health Restored',
        },
        {
          id: 'c_reassure',
          text: '"Tomorrow is for business. Tonight is just you and me."',
          partnerResponse:
            'Her gaze softens as she rests her head against your chest. "Then don\'t let tomorrow get in the way of tonight."',
          intimacyDelta: 14,
          respectDelta: 8,
          statusText: '+14 Intimacy · Deep emotional bond forged',
        },
        {
          id: 'c_toast',
          text: 'Pour Dom Pérignon & trace the lights across Star Island',
          partnerResponse:
            'Crystal glasses clink against the salt air. "To never settling for half measures, Tony."',
          intimacyDelta: 10,
          respectDelta: 12,
          statusText: '+10 Intimacy · Midnight toast shared',
        },
      ],
    },
    {
      id: 'carmen_2',
      setting: 'Mirrored Master Suite · Silk & Amber Candlelight',
      prompt:
        'Soft Flash FM synth ballads hum from the hi-fi stereo while candles cast warm gold across the teak floorboards. Carmen slips off her heels and watches you silently. "Stay close tonight, okay?"',
      mood: 'neon_suite',
      choices: [
        {
          id: 'c2_slowdance',
          text: 'Pull her close for a slow dance across the darkened hardwood',
          partnerResponse:
            'She rests both hands around your collar, swaying effortlessly to the midnight vinyl. "Everyone fears you, Tony... nobody sees how gentle you can be here."',
          intimacyDelta: 16,
          respectDelta: 12,
          statusText: '+16 Intimacy · Slow-dance intimacy deepened',
        },
        {
          id: 'c2_confide',
          text: 'Promise her a Swiss trust deed so she is untouchable forever',
          partnerResponse:
            'Her eyes widen gently before softening. "You don\'t have to buy my heart, Tony. Just keep coming home alive."',
          intimacyDelta: 15,
          respectDelta: 18,
          statusText: '+15 Intimacy · +18 Respect · Ironclad trust',
        },
        {
          id: 'c2_kiss',
          text: 'Silently brush her hair back and whisper close in the candlelight',
          partnerResponse:
            'She exhales slowly against your shoulder, locking her fingers in yours as the rain taps the penthouse glass.',
          intimacyDelta: 20,
          respectDelta: 10,
          statusText: '+20 Intimacy · Unforgettable midnight spark',
        },
      ],
    },
    {
      id: 'carmen_3',
      setting: 'Golden Dawn · Ocean Terrace Overlooking Havana Straits',
      prompt:
        'First pink sunlight breaks across Biscayne Bay. Carmen wraps a silk robe around her shoulders with two cuban espressos on a silver tray. "You gave me a taste of paradise. Where do we sail next?"',
      mood: 'havana_balcony',
      choices: [
        {
          id: 'c3_havana',
          text: '"Havana Harbor at dusk. Just the yacht, the open water, and us."',
          partnerResponse:
            'She laughs softly and seals it with a warm morning kiss. "Pack the white linen suits, syndicate boss."',
          intimacyDelta: 18,
          respectDelta: 20,
          statusText: '+18 Intimacy · +20 Respect · Dawn pact sealed',
        },
        {
          id: 'c3_dynasty',
          text: '"Right here. We own every tower on this coastline before winter."',
          partnerResponse:
            '"Then I\'ll make sure the banks bow before noon," she promises with a knowing glint.',
          intimacyDelta: 14,
          respectDelta: 25,
          statusText: '+14 Intimacy · +25 Respect · +20% Banking Synergy',
        },
      ],
    },
  ],
  love_valeria: [
    {
      id: 'valeria_1',
      setting: 'Private VIP Champagne Lounge, Babylon Club',
      prompt:
        'Valeria sips vintage champagne as the bass rumbles through the marble floor. "The cartel thinks they run the nightlife, Tony. But you and I both know who holds the keys."',
      mood: 'neon_suite',
      choices: [
        {
          id: 'v_partner',
          text: '"We run this city together, Valeria. Equal partners."',
          partnerResponse:
            'Her eyes flash with fierce admiration. "An equal partner in Miami? That\'s rarer than diamonds. I won\'t let you down."',
          intimacyDelta: 16,
          respectDelta: 20,
          statusText: '+16 Intimacy · +20 Respect · Unbreakable syndicate alliance',
        },
        {
          id: 'v_allure',
          text: '"Forget the cartel tonight. You outshine every light in this club."',
          partnerResponse:
            'She tilts her head with a sultry, teasing grin. "Smooth talker. Lucky for you, I know you actually mean it."',
          intimacyDelta: 20,
          respectDelta: 10,
          statusText: '+20 Intimacy · Deep romance sparked',
        },
        {
          id: 'v_ambition',
          text: '"Soon, Babylon won\'t just be a club. It\'ll be an untouchable dynasty."',
          partnerResponse:
            'She raises her champagne flute with a proud, conspiratorial nod. "Here\'s to our empire, kingpin."',
          intimacyDelta: 14,
          respectDelta: 25,
          statusText: '+14 Intimacy · +25 Syndicate Respect',
        },
      ],
    },
    {
      id: 'valeria_2',
      setting: 'Backstage Greenroom · Velvet Booth Behind the Stage',
      prompt:
        'The late set wraps up in neon haze. Valeria pulls the heavy velvet curtain shut and traces the lapel of your jacket. "Tell me a secret nobody in Metro-Dade knows, Tony."',
      mood: 'candlelight',
      choices: [
        {
          id: 'v2_intel',
          text: '"Nobody gets closer to my heart—or my vault—than you do."',
          partnerResponse:
            'She leans in breathless, her crimson lips barely inches from yours. "Dangerous confession... good thing I keep every secret."',
          intimacyDelta: 18,
          respectDelta: 15,
          statusText: '+18 Intimacy · Backstage passion',
        },
        {
          id: 'v2_escape',
          text: '"Slip away with me up to the penthouse suite right now."',
          partnerResponse:
            'Without a word she hangs the "DO NOT DISTURB" sign on the latch and takes your hand.',
          intimacyDelta: 22,
          respectDelta: 12,
          statusText: '+22 Intimacy · Private suite escape',
        },
        {
          id: 'v2_toast',
          text: '"Every dirty rumor about me is only half as wild as what we\'ll build."',
          partnerResponse:
            'She laughs warmly, clinking glasses. "Good. I never fell for quiet men anyway."',
          intimacyDelta: 14,
          respectDelta: 18,
          statusText: '+14 Intimacy · +18 Respect',
        },
      ],
    },
    {
      id: 'valeria_3',
      setting: '3:00 AM Ocean Drive Balcony · Warm Coastal Breeze',
      prompt:
        'Neon palm reflections dance along wet cobblestones below. Valeria rests barefoot on the lounge sofa beside you. "Stay until sunrise?"',
      mood: 'havana_balcony',
      choices: [
        {
          id: 'v3_sunrise',
          text: '"Until the sun hits Biscayne Bay—and tomorrow night too."',
          partnerResponse:
            'She pulls the velvet throw around both of you with a contented sigh. "Then the night belongs to us, Tony."',
          intimacyDelta: 18,
          respectDelta: 15,
          statusText: '+18 Intimacy · Nightlong bond',
        },
        {
          id: 'v3_serenade',
          text: 'Hum the encore melody together looking out at the harbor ships',
          partnerResponse:
            'She closes her eyes with a serene smile, singing the final verse softly against your shoulder.',
          intimacyDelta: 16,
          respectDelta: 14,
          statusText: '+16 Intimacy · +Full Health & Armor',
        },
      ],
    },
  ],
  love_camila: [
    {
      id: 'camila_1',
      setting: 'Havana Harbor Villa Terrace under Warm Lanterns',
      prompt:
        'Camila watches the waves break gently along the Malecón seawall. "Everyone in Havana talks about the great Tony Montana. But beneath all the power and the headlines, who are you really?"',
      mood: 'havana_balcony',
      choices: [
        {
          id: 'ca_truth',
          text: '"A man who started with nothing, fighting to make something that lasts."',
          partnerResponse:
            'She looks at you with newfound respect, brushing a strand of hair behind her ear. "That honesty... it\'s rare in a man of your stature. I see you now, Tony."',
          intimacyDelta: 18,
          respectDelta: 15,
          statusText: '+18 Intimacy · Camila sees your true heart · Full Health Restored',
        },
        {
          id: 'ca_freedom',
          text: '"A man who came to Havana to give you a story you\'ll never forget."',
          partnerResponse:
            'A radiant smile lights up her face as the ocean breeze catches her dress. "Then write the first chapter with me tonight."',
          intimacyDelta: 20,
          respectDelta: 12,
          statusText: '+20 Intimacy · Irresistible Havana romance',
        },
        {
          id: 'ca_protect',
          text: '"Someone who will keep you safe from both governments and cartels."',
          partnerResponse:
            'Her hand brushes against yours on the terrace wall. "With you, for the first time in years, I believe it."',
          intimacyDelta: 16,
          respectDelta: 18,
          statusText: '+16 Intimacy · Absolute trust established',
        },
      ],
    },
    {
      id: 'camila_2',
      setting: 'Colonial Courtyard Lounge · Havana Moonlight',
      prompt:
        'Lanterns sway beneath louvered cedar shutters overlooking the lighthouse at Castillo del Morro. Camila sets her reporter notepad aside and refills your glass with aged añejo rum. "No interviews tonight—just truth."',
      mood: 'candlelight',
      choices: [
        {
          id: 'ca2_stroll',
          text: 'Take her hand and lean over the wrought-iron balcony overlooking the sea',
          partnerResponse:
            'She leans back gently against your chest as fishing boats drift across silver harbor waves. "Listen to the ocean, Tony. Nobody chases us up here."',
          intimacyDelta: 18,
          respectDelta: 14,
          statusText: '+18 Intimacy · Havana terrace serenity',
        },
        {
          id: 'ca2_promise',
          text: 'Touch her chin softly and promise never to leave her in harm\'s way',
          partnerResponse:
            'Her breath hitches as she closes the distance between you. "Then don\'t let go, Tony Montana."',
          intimacyDelta: 22,
          respectDelta: 16,
          statusText: '+22 Intimacy · Deepest passion',
        },
        {
          id: 'ca2_intel',
          text: 'Share secrets of El Nacional so she has tomorrow\'s boldest scoop',
          partnerResponse:
            'She smirks, slipping your cufflink playfully. "Careful—mixing business with pleasure makes you irresistible."',
          intimacyDelta: 15,
          respectDelta: 22,
          statusText: '+15 Intimacy · +22 Respect',
        },
      ],
    },
    {
      id: 'camila_3',
      setting: 'Dawn Over El Capitolio Dome & Malecón Boulevards',
      prompt:
        'Church bells chime softly across Old Havana as the sky turns amber and rose. Camila adjusts your silk collar. "Miami has your empire, Tony—does Havana still have your heart?"',
      mood: 'havana_balcony',
      choices: [
        {
          id: 'ca3_always',
          text: '"Havana always had my heart, Camila. Now you hold the key to it."',
          partnerResponse:
            'She pulls you into a lingering morning kiss against the terrace stone arch. "Then hurry back across the Straits whenever the city gets cold."',
          intimacyDelta: 20,
          respectDelta: 18,
          statusText: '+20 Intimacy · +18 Respect · Eternal Havana bond',
        },
        {
          id: 'ca3_empire',
          text: '"We\'ll build a safe harbor here together—away from everyone\'s reach."',
          partnerResponse:
            '"A fortress of our own over the sea," she whispers with shining eyes.',
          intimacyDelta: 18,
          respectDelta: 20,
          statusText: '+18 Intimacy · +20 Respect',
        },
      ],
    },
  ],
};

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'mis_01',
    title: 'The Mariel Welcome',
    giver: 'Manny Ray',
    rewardClean: 2500,
    rewardDirty: 5000,
    respectGain: 50,
    targetCoords: { x: -50, z: 20 },
    description:
      'Rival Diaz enforcers are ambushing our shipment along Calle Ocho. Eliminate them and secure the stash.',
    objective: 'Drive to Calle Ocho and neutralize the Diaz ambush',
    completed: false,
    type: 'story',
  },
  {
    id: 'mis_02',
    title: 'Midnight Ocean Sprint',
    giver: 'Carlos Ortiz',
    rewardClean: 4000,
    rewardDirty: 3000,
    respectGain: 40,
    targetCoords: { x: 40, z: -70 },
    description: 'Underground illegal street race down Ocean Boulevard against top South Beach racers.',
    objective: 'Win the 3-lap street race on Ocean Drive',
    completed: false,
    type: 'street_race',
  },
  {
    id: 'mis_03',
    title: "Smuggler's Run: Pier 4",
    giver: 'Alberto "The Shark" Gomez',
    rewardClean: 3500,
    rewardDirty: 12000,
    respectGain: 80,
    targetCoords: { x: 106, z: 78 },
    description: 'Intercept a container loaded with uncut Colombian supply at Pier 4 Marina before Vice patrols arrive.',
    objective: 'Reach Pier 4 Marina and secure the Havana contraband shipment',
    completed: false,
    type: 'smuggle',
  },
  {
    id: 'mis_04',
    title: 'The Babylon Takeover',
    giver: 'Gina Montana-Ross',
    rewardClean: 15000,
    rewardDirty: 35000,
    respectGain: 150,
    targetCoords: { x: 65, z: -1 },
    description:
      'Extort and take control of The Babylon Nightclub. Clear the corrupt security and install our own syndicate front.',
    objective: 'Eliminate corrupt bouncers and take control of The Babylon',
    completed: false,
    type: 'heist',
  },
  {
    id: 'mis_05',
    title: 'Say Hello: Diaz Estate Siege',
    giver: 'Tony Montana (You)',
    rewardClean: 80000,
    rewardDirty: 150000,
    respectGain: 300,
    targetCoords: { x: -64, z: -142 },
    description: 'The final showdown across the Biscayne Causeway. Storm Star Island Mansion and conquer the cartel.',
    objective: 'Cross the Star Island bridge, defeat cartel guards, and seize the mansion',
    completed: false,
    type: 'turf_war',
  },
];

export const INITIAL_TURF: TurfTerritory[] = [
  {
    id: 'turf_little_havana',
    name: 'Little Havana',
    faction: 'player',
    controlPercent: 85,
    coords: { x: -50, z: 52, radius: 46 },
    revenueBonus: 500,
  },
  {
    id: 'turf_ocean_drive',
    name: 'Ocean Drive Beachfront',
    faction: 'neon',
    controlPercent: 30,
    coords: { x: 65, z: -40, radius: 48 },
    revenueBonus: 1200,
  },
  {
    id: 'turf_downtown',
    name: 'Downtown & Financial Strip',
    faction: 'player',
    controlPercent: 60,
    coords: { x: 10, z: -10, radius: 45 },
    revenueBonus: 1800,
  },
  {
    id: 'turf_port',
    name: 'Miami Harbor & Airport',
    faction: 'dockyard',
    controlPercent: 20,
    coords: { x: 80, z: 85, radius: 55 },
    revenueBonus: 1500,
  },
  {
    id: 'turf_star_island',
    name: 'Star Island Estate Grounds',
    faction: 'diaz',
    controlPercent: 10,
    coords: { x: -64, z: -152, radius: 52 },
    revenueBonus: 3500,
  },
  {
    id: 'turf_havana',
    name: 'Havana Malecón & Harbor',
    faction: 'diaz',
    controlPercent: 15,
    coords: { x: 355, z: 25, radius: 85 },
    revenueBonus: 4200,
  },
];

export const INITIAL_CONTRABAND: ContrabandItem[] = [
  {
    id: 'coke_uncut',
    name: 'Colombian Pure (99% Uncut)',
    buyPrice: 12000,
    sellPrice: 26000,
    unit: 'Kilo Brick',
    riskFactor: 0.7,
    currentStock: 4,
  },
  {
    id: 'coke_cut',
    name: 'Street Cut Powder',
    buyPrice: 4500,
    sellPrice: 9200,
    unit: 'Bundle',
    riskFactor: 0.4,
    currentStock: 12,
  },
  {
    id: 'cuban_cigars',
    name: 'Cohiba Smuggled Cigars',
    buyPrice: 400,
    sellPrice: 1250,
    unit: 'Box of 25',
    riskFactor: 0.15,
    currentStock: 25,
  },
  {
    id: 'black_arms',
    name: 'Military MAC-10 Crates',
    buyPrice: 8500,
    sellPrice: 18000,
    unit: 'Crate (5 units)',
    riskFactor: 0.65,
    currentStock: 2,
  },
  {
    id: 'meth_ice',
    name: 'Vice Crystal Glass (94%)',
    buyPrice: 6200,
    sellPrice: 14800,
    unit: 'Pound Pack',
    riskFactor: 0.58,
    currentStock: 3,
  },
  {
    id: 'keywest_sinsemilla',
    name: 'Key West Sinsemilla Sensei',
    buyPrice: 1100,
    sellPrice: 2950,
    unit: 'Bale (10 lb)',
    riskFactor: 0.25,
    currentStock: 10,
  },
  {
    id: 'qualudes_86',
    name: "Rorer 714 Disco Biscuits '86",
    buyPrice: 2800,
    sellPrice: 7400,
    unit: 'Jar (500 tabs)',
    riskFactor: 0.45,
    currentStock: 6,
  },
  {
    id: 'havana_morphia',
    name: 'Havana Clinic Morphine Vials',
    buyPrice: 9400,
    sellPrice: 21500,
    unit: 'Case (24 vials)',
    riskFactor: 0.64,
    currentStock: 2,
  },
];

export const INITIAL_STOCKS: StockAsset[] = [
  {
    symbol: 'SFB',
    name: 'SunBank Florida Corp',
    price: 42.5,
    change: 2.4,
    ownedShares: 50,
    history: [40, 41, 41.5, 43, 42.5],
  },
  {
    symbol: 'NPT',
    name: 'Neon Petroleum Inc',
    price: 88,
    change: -1.8,
    ownedShares: 20,
    history: [92, 90, 89, 87, 88],
  },
  {
    symbol: 'VCT',
    name: 'Vice Cargo & Transp',
    price: 19.2,
    change: 5.6,
    ownedShares: 100,
    history: [16, 17, 18, 18.5, 19.2],
  },
  {
    symbol: 'BBY',
    name: 'Babylon Entertainment',
    price: 64,
    change: 8.2,
    ownedShares: 0,
    history: [55, 58, 60, 62, 64],
  },
];

export class GameStateStore {
  public player: PlayerStats;
  public vehicles: VehicleData[];
  public activeVehicleId: string;
  public properties: Property[];
  public stripClubUpgrades: StripClubUpgrades;
  public accountants: StaffAccountant[];
  public enforcers: StaffEnforcer[];
  public bodyguards: BodyguardUnit[];
  public politics: PoliticalState;
  public staffLogs: StaffActivityLog[];
  public clock: WorldClockState;
  public clockAccumulator: number;
  public activeNpcPrompt: NpcConversationPrompt | null;
  public lieutenants: Lieutenant[];
  public loveInterests: LoveInterest[];
  public missions: Mission[];
  public activeMission: Mission | null;
  public turfTerritories: TurfTerritory[];
  public contraband: ContrabandItem[];
  public stocks: StockAsset[];
  public gameplayActive: boolean;
  public exitGraceUntil: number;
  public inVehicle: boolean;
  public inBoat: boolean;
  public inPlane: boolean;
  public inHeli: boolean;
  public inSub: boolean;
  public inTank: boolean;
  public subDepth: number;
  public aircraftAltitude: number;
  public currentVehicleName: string;
  public vehicleSpeed: number;
  public vehicleHealth: number;
  public vehicleMaxHealth: number;
  public vehicleDamageZone: VehicleHitZone | null;
  public vehicleFireLevel: 0 | 1 | 2 | 3;
  public vehicleArmed: boolean;
  public isNearSafehouse: boolean;
  public isNearPayNSpray: boolean;
  public precinctImmunityUntil: number;
  public smuggleRun: SmuggleRunState;
  public scuba: ScubaState;
  public jail: JailState;
  public sports: SportsBettingState;
  public records: MiniGameRecords;
  public careers: CareerRecord[];
  public hangar: HangarState;
  public currencyExchange: CurrencyExchangeState;
  public vhsTapes: VhsTapeItem[];
  public companion: CompanionState;
  public interiorFloor: 1 | 2;
  public worldZone: WorldZone;
  public activeTvChannel: TvChannel;
  public zoneTransitActive: boolean;
  public zoneTransitPrompt: WorldZone | null;
  public militaryBase: MilitaryBaseState;
  public currentEndingUnlocked: 'kingpin' | 'betrayal' | 'tycoon' | null;
  public qualityMode: GraphicsQuality;
  public weather: WeatherType;
  public touchControlsMode: TouchControlsMode;
  public cameraMode: CameraMode;
  public controlPreset: ControlPreset;
  public cameraSensitivity: number;
  public invertY: boolean;
  public nitroCharge: number;
  public bankHeistCooldown: number;
  public currentFps: number;
  public activeRenderScale: number;
  public currentInterior: InteriorId | null;
  public bustedProgress: number;
  public statusBanner: string | null;
  public cutsceneActive: boolean = false;
  private listeners: Set<() => void> = new Set();
  private timer: number | null = null;

  constructor() {
    this.player = {
      health: 100,
      maxHealth: 100,
      armor: 100,
      maxArmor: 100,
      cleanCash: 12500,
      dirtyCash: 35000,
      respect: 180,
      notoriety: 25,
      wantedLevel: 0,
      bac: 0,
      outfit: 'white_suit',
      ownedOutfits: ['white_suit', 'tuxedo', 'hawaiian', 'vest'],
      activeWeapon: 'pistol',
      weapons: { ...INITIAL_WEAPONS },
      bankDeposit: 25000,
      totalKills: 0,
      turfControlled: 2,
      totalShotsFired: 0,
      totalShotsHit: 0,
    };
    this.vehicles = [...INITIAL_VEHICLES];
    this.activeVehicleId = 'veh_cheetah';
    this.properties = [...INITIAL_PROPERTIES];
    this.stripClubUpgrades = {
      vipChampagne: true,
      neonLighting: false,
      eliteBouncers: false,
      selectedVhsTape: 'tape_babylon_afterhours',
      vhsPlaying: false,
      laserStageLevel: 1,
    };
    this.accountants = [...INITIAL_ACCOUNTANTS];
    this.enforcers = [...INITIAL_ENFORCERS];
    this.bodyguards = [...INITIAL_BODYGUARDS];
    this.politics = JSON.parse(JSON.stringify(INITIAL_POLITICS)) as PoliticalState;
    this.staffLogs = [];
    this.clock = {
      totalMinutes: 1155,
      minute: 15,
      hour: 19,
      day: 12,
      month: 4,
      year: 1986,
      season: 'spring',
    };
    this.clockAccumulator = 0;
    this.activeNpcPrompt = null;
    this.lieutenants = [...INITIAL_LIEUTENANTS];
    this.loveInterests = [...INITIAL_LOVE_INTERESTS];
    this.missions = [...INITIAL_MISSIONS];
    this.activeMission = INITIAL_MISSIONS[0];
    this.turfTerritories = [...INITIAL_TURF];
    this.contraband = [...INITIAL_CONTRABAND];
    this.stocks = [...INITIAL_STOCKS];
    this.currencyExchange = {
      cubanPesos: 120000,
      offshoreChf: 8500,
      usdPerCup: 28.5,
      usdPerChf: 0.89,
      spreadPct: 2.2,
      historyUsdCup: [27.2, 27.9, 28.1, 28.8, 28.5],
      historyUsdChf: [0.91, 0.9, 0.88, 0.89, 0.89],
      lastHeadline: 'Biscayne & Havana FX Desk Open: Peso floats near 28.50 CUP/$1',
    };
    this.vhsTapes = JSON.parse(JSON.stringify(INITIAL_VHS_TAPES)) as VhsTapeItem[];
    this.companion = {
      activePartnerId: null,
      followMode: 'follow',
      activeDateSpot: null,
      lastBanter: '',
      sharedMemories: [],
    };
    this.gameplayActive = false;
    this.exitGraceUntil = 0;
    this.inVehicle = false;
    this.inBoat = false;
    this.inPlane = false;
    this.inHeli = false;
    this.inSub = false;
    this.inTank = false;
    this.subDepth = 0;
    this.aircraftAltitude = 0;
    this.currentVehicleName = "Cheetah '86 V12";
    this.vehicleSpeed = 0;
    this.vehicleHealth = 100;
    this.vehicleMaxHealth = 100;
    this.vehicleDamageZone = null;
    this.vehicleFireLevel = 0;
    this.vehicleArmed = false;
    this.isNearSafehouse = false;
    this.isNearPayNSpray = false;
    this.precinctImmunityUntil = 0;
    this.smuggleRun = {
      active: false,
      mode: 'none',
      direction: 'to_havana',
      cargoName: '',
      vehicleName: '',
      payoutClean: 0,
      payoutDirty: 0,
      purityBonus: 100,
      targetCoords: { x: 210, z: 85 },
      routePoints: [],
      waypointsCleared: 0,
      totalWaypoints: 0,
      customsAlert: '',
      timeRemaining: 0,
    };
    this.scuba = {
      isDiving: false,
      inWater: false,
      oxygen: 100,
      maxOxygen: 100,
      depth: 0,
      diveGearLevel: 1,
      salvageCollected: 0,
      spearFishCaught: 0,
      sunkenShipsExplored: 0,
    };
    this.jail = {
      inCustody: false,
      mode: 'holding_cell',
      reason: '',
      bailAmount: 2500,
      bribeAmount: 1800,
      releaseTimestamp: 0,
    };
    this.sports = {
      raceNumber: 1,
      lastWinner: 'Neon Rocket (#2)',
      raceHistory: ['Race #0: Neon Rocket (#2) 3.4:1'],
      footballHomeScore: 14,
      footballAwayScore: 10,
      footballQuarter: 2,
      footballClock: '08:42',
      footballStatus: 'Sharks 2nd & 6 at Own 38',
    };
    this.records = {
      bowlingHighScore: 0,
      bowlingStrikes: 0,
      dartsHighScore: 0,
      gunRangeHighScore: 0,
      rollerTricks: 0,
    };
    this.careers = JSON.parse(JSON.stringify(INITIAL_CAREERS)) as CareerRecord[];
    this.hangar = {
      selectedAircraftId: 'plane_cessna',
      aircraftColorHex: '#f8fafc',
      deploySpot: 'mia_apron',
    };
    this.interiorFloor = 1;
    this.worldZone = 'mainland';
    this.activeTvChannel = 'action';
    this.zoneTransitActive = false;
    this.zoneTransitPrompt = null;
    this.militaryBase = {
      trespassing: false,
      alarmActive: false,
      raidCooldown: 0,
      raidsCompleted: 0,
      clearanceActive: false,
    };
    this.currentEndingUnlocked = null;
    this.qualityMode = 'auto';
    this.weather = 'sunset';
    this.touchControlsMode = 'auto';
    this.cameraMode = 'overhead';
    this.controlPreset = 'arcade';
    this.cameraSensitivity = 1;
    this.invertY = false;
    this.nitroCharge = 100;
    this.bankHeistCooldown = 0;
    this.currentFps = 60;
    this.activeRenderScale = 1;
    this.currentInterior = null;
    this.bustedProgress = 0;
    this.statusBanner = null;
    this.loadFromStorage();
    this.player.wantedLevel = 0;
    this.bustedProgress = 0;
    this.currentInterior = null;
    this.interiorFloor = 1;
    this.jail.inCustody = false;
    this.scuba.isDiving = false;
    this.scuba.oxygen = this.scuba.maxOxygen;
    this.militaryBase.trespassing = false;
    this.militaryBase.alarmActive = false;
    this.updateMilitaryClearanceFlag();
    this.startSimulationClock();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public notify(): void {
    this.listeners.forEach((cb) => cb());
    this.saveToStorage();
  }

  public setExitGrace(ms = 2400): void {
    this.exitGraceUntil = Date.now() + ms;
  }

  public isExitGraceActive(): boolean {
    return Date.now() < this.exitGraceUntil;
  }

  public isPrecinctImmune(): boolean {
    return Date.now() < this.precinctImmunityUntil;
  }

  public getPrecinctImmunitySeconds(): number {
    return Math.max(0, Math.ceil((this.precinctImmunityUntil - Date.now()) / 1000));
  }

  public updateMilitaryClearanceFlag(): boolean {
    const isCubaPres = this.politics.cubaGovernance?.cubaOffice === 'president_of_cuba';
    const active =
      this.hasPolicyBill('military_clearance') ||
      this.isOfficialBribed('off_general') ||
      this.player.outfit === 'military_bdu' ||
      this.hasCubaDecree('coastal_shield') ||
      isCubaPres;
    this.militaryBase.clearanceActive = active;
    return active;
  }

  public hasCubaDecree(
    tag: NonNullable<PoliticalState['cubaGovernance']>['decrees'][number]['effectTag']
  ): boolean {
    return Boolean(this.politics.cubaGovernance?.decrees.some((d) => d.effectTag === tag && d.enacted));
  }

  public getCubaOfficeTitle(office: CubaOffice = this.politics.cubaGovernance?.cubaOffice || 'outsider'): string {
    switch (office) {
      case 'outsider':
        return 'Foreign Syndicate Tycoon';
      case 'havana_councilor':
        return 'Havana City Councilor';
      case 'minister_interior':
        return 'Minister of the Interior';
      case 'president_of_cuba':
        return 'President of Cuba';
    }
  }

  private pushStaffLog(entry: Omit<StaffActivityLog, 'id' | 'timestamp'>): void {
    this.staffLogs.unshift({
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    });
    if (this.staffLogs.length > 20) this.staffLogs.length = 20;
  }

  private startSimulationClock(): void {
    if (this.timer) return;
    this.timer = window.setInterval(() => {
      this.tick();
    }, 5000);
  }

  public getSeasonLabel(season: SeasonType = this.clock.season): string {
    switch (season) {
      case 'spring':
        return 'Spring';
      case 'summer':
        return 'Summer';
      case 'fall':
        return 'Fall Hurricane';
      case 'winter':
        return 'Winter Holiday';
    }
  }

  public getSeasonModifiers() {
    switch (this.clock.season) {
      case 'spring':
        return { clubMult: 1.05, smuggleMult: 1.05, stockDrift: 0.4, stormChance: 0.12 };
      case 'summer':
        return { clubMult: 1.25, smuggleMult: 1.1, stockDrift: 0.2, stormChance: 0.22 };
      case 'fall':
        return { clubMult: 1, smuggleMult: 1.35, stockDrift: -0.15, stormChance: 0.55 };
      case 'winter':
        return { clubMult: 1.3, smuggleMult: 1.15, stockDrift: 0.65, stormChance: 0.08 };
    }
  }

  public advanceRealtimeClock(dtSeconds: number): void {
    if (!this.gameplayActive) return;
    this.clockAccumulator += dtSeconds;
    if (this.clockAccumulator < 1.25) return;
    const minsToAdd = Math.floor(this.clockAccumulator / 1.25);
    this.clockAccumulator -= minsToAdd * 1.25;
    this.stepCalendarMinutes(minsToAdd);
  }

  public stepCalendarMinutes(mins: number): void {
    const prevSeason = this.clock.season;
    const prevHour = this.clock.hour;
    this.clock.totalMinutes += mins;
    const totalDays = Math.floor(this.clock.totalMinutes / 1440);
    const remMins = this.clock.totalMinutes % 1440;
    this.clock.hour = Math.floor(remMins / 60);
    this.clock.minute = remMins % 60;
    this.clock.day = (totalDays % 30) + 1;
    const totalMonths = Math.floor(totalDays / 30);
    this.clock.month = (totalMonths % 12) + 1;
    this.clock.year = 1986 + Math.floor(totalMonths / 12);
    const m = this.clock.month;
    const nextSeason: SeasonType =
      m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'fall' : 'winter';
    this.clock.season = nextSeason;
    if (nextSeason !== prevSeason) {
      this.statusBanner = `SEASON SHIFT: Welcome to ${this.getSeasonLabel(nextSeason)} ${this.clock.year}!`;
      if (nextSeason === 'fall' && Math.random() < 0.6) this.weather = 'storm';
      else if (nextSeason === 'summer') this.weather = 'clear';
      else if (nextSeason === 'winter') this.weather = 'sunset';
      this.notify();
    } else if (this.clock.hour !== prevHour && this.clock.hour % 6 === 0) {
      this.notify();
    }
  }

  public hasPolicyBill(tag: PoliticalState['bills'][number]['effectTag']): boolean {
    return this.politics.bills.some((b) => b.effectTag === tag && b.enacted);
  }

  public isOfficialBribed(id: string): boolean {
    return this.politics.officials.some((o) => o.id === id && o.bribed);
  }

  public hasCubaAction(tag: PoliticalState['cubaActions'][number]['effectTag']): boolean {
    return Boolean(this.politics.cubaActions?.some((c) => c.effectTag === tag && c.enacted));
  }

  public tick(): void {
    if (!this.gameplayActive) return;
    const seasonMods = this.getSeasonModifiers();
    const gamingBillMult = this.hasPolicyBill('gaming_act') ? 1.25 : 1;
    const taxHavenMult = this.hasPolicyBill('tax_haven') ? 1.2 : 1;
    const launderEfficiency = this.hasPolicyBill('tax_haven') ? 0.92 : 0.85;
    const cubaJuntaMult = this.hasCubaAction('junta_pact') ? 1.3 : 1;
    const cubaRumLaunderMult = this.hasCubaAction('sugar_rum_accord') ? 1.25 : 1;
    let incomeClean = 0;
    const clubMult =
      (this.stripClubUpgrades.vipChampagne ? 1.25 : 1) *
      (this.stripClubUpgrades.neonLighting ? 1.15 : 1) *
      seasonMods.clubMult *
      gamingBillMult;

    this.properties.forEach((prop) => {
      if (prop.owned) {
        const isHavana = prop.location.toLowerCase().includes('havana');
        const mult =
          (prop.type === 'stripclub' || prop.type === 'hotel' ? clubMult : 1) *
          (isHavana ? cubaJuntaMult : 1);
        const cleanInc = Math.floor((prop.incomeRate * mult) / 12);
        incomeClean += cleanInc;
        if (prop.stashDirtyCash > 0) {
          const launderBonus =
            (this.loveInterests.find((l) => l.id === 'love_carmen' && l.relationshipScore > 65) ? 1.2 : 1) *
            (isHavana || prop.type === 'bar' ? cubaRumLaunderMult : 1);
          const washAmount = Math.min(prop.stashDirtyCash, Math.floor((prop.launderRate * launderBonus) / 12));
          prop.stashDirtyCash -= washAmount;
          prop.stashCleanCash += Math.floor(washAmount * launderEfficiency);
        }
      }
    });

    // Gradual sobriety recovery & jail release countdown
    if (this.player.bac > 0) {
      this.player.bac = Math.max(0, parseFloat((this.player.bac - 0.012).toFixed(3)));
    }
    if (this.jail.inCustody && this.jail.releaseTimestamp > 0 && Date.now() >= this.jail.releaseTimestamp) {
      this.jail.inCustody = false;
      this.player.bac = 0;
      this.statusBanner =
        this.jail.mode === 'drunk_tank'
          ? 'SOBERED UP: Released from Metro-Dade Drunk Tank — drive safe!'
          : 'TIME SERVED: Precinct booking cleared you for release.';
    }

    let guardUpkeep = 0;
    this.bodyguards.forEach((bg) => {
      if (bg.hired && bg.active) guardUpkeep += Math.floor(bg.upkeepPerMin / 12);
    });
    this.player.cleanCash = Math.max(0, this.player.cleanCash + incomeClean - guardUpkeep);

    this.stocks.forEach((st) => {
      const deltaPercent = Math.random() * 8 - 3.7 + seasonMods.stockDrift;
      st.change = parseFloat(deltaPercent.toFixed(1));
      st.price = Math.max(5, parseFloat((st.price * (1 + deltaPercent / 100)).toFixed(2)));
      st.history.push(st.price);
      if (st.history.length > 8) st.history.shift();
    });

    this.tickFxMarkets();

    this.accountants.forEach((acc) => {
      if (!acc.hired) return;
      if (acc.policePayoffMode === 'auto_clear' && this.player.wantedLevel > 0) {
        const discount = this.hasPolicyBill('pardon_charter') ? 0.5 : 0.72;
        const cpaFee = Math.round(Math.max(1200, this.player.wantedLevel * 3200) * discount);
        if (this.player.cleanCash >= cpaFee) {
          this.player.cleanCash -= cpaFee;
          this.player.wantedLevel = 0;
          this.bustedProgress = 0;
          acc.policePaidTotal += cpaFee;
          soundEngine.updateSiren(0);
          this.statusBanner = `${acc.name} wired $${cpaFee.toLocaleString()} police payoff — Heat cleared!`;
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Wired precinct payoff (-$${cpaFee.toLocaleString()}) · Cleared Wanted Stars`,
            deltaClean: -cpaFee,
            deltaDirty: 0,
          });
        }
      } else if (acc.policePayoffMode === 'precinct_retainer' && !this.isPrecinctImmune()) {
        const retainerCost = this.hasPolicyBill('pardon_charter') ? 2600 : 4200;
        if (this.player.cleanCash >= retainerCost) {
          this.player.cleanCash -= retainerCost;
          this.player.wantedLevel = 0;
          this.bustedProgress = 0;
          this.precinctImmunityUntil = Date.now() + 60000;
          acc.policePaidTotal += retainerCost;
          soundEngine.updateSiren(0);
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Renewed 60s Precinct Retainer (-$${retainerCost.toLocaleString()})`,
            deltaClean: -retainerCost,
            deltaDirty: 0,
          });
        }
      }

      const targetStock =
        acc.assignedSymbol === 'auto'
          ? this.stocks.reduce((best, s) => (Math.abs(s.change) > Math.abs(best.change) ? s : best), this.stocks[0])
          : this.stocks.find((s) => s.symbol === acc.assignedSymbol) || this.stocks[0];
      if (!targetStock) return;
      const avg = targetStock.history.reduce((sum, p) => sum + p, 0) / Math.max(1, targetStock.history.length);

      if (acc.strategy === 'dividend') {
        if (targetStock.ownedShares > 0) {
          const dividend = Math.max(45, Math.round(targetStock.ownedShares * targetStock.price * 0.014 * taxHavenMult));
          const net = Math.round(dividend * (1 - acc.brokerFeePct / 100));
          this.player.cleanCash += net;
          acc.tradesExecuted++;
          acc.netProfit += net;
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Collected ${targetStock.symbol} quarterly trust dividend (+$${net.toLocaleString()})`,
            deltaClean: net,
            deltaDirty: 0,
          });
        } else if (this.player.cleanCash > targetStock.price * 20) {
          const shares = 15;
          const cost = Math.round(targetStock.price * shares);
          this.player.cleanCash -= cost;
          targetStock.ownedShares += shares;
          acc.tradesExecuted++;
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Acquired ${shares} ${targetStock.symbol} dividend shares at $${targetStock.price.toFixed(2)}`,
            deltaClean: -cost,
            deltaDirty: 0,
          });
        }
      } else if (acc.strategy === 'momentum') {
        if (targetStock.price < avg * 0.99 && this.player.cleanCash > targetStock.price * 25) {
          const shares = 20;
          const cost = Math.round(targetStock.price * shares);
          this.player.cleanCash -= cost;
          targetStock.ownedShares += shares;
          acc.tradesExecuted++;
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Bought dip: ${shares} ${targetStock.symbol} @ $${targetStock.price.toFixed(2)}`,
            deltaClean: -cost,
            deltaDirty: 0,
          });
        } else if (targetStock.price > avg * 1.015 && targetStock.ownedShares >= 15) {
          const shares = Math.min(targetStock.ownedShares, 20);
          const gross = Math.round(targetStock.price * shares * taxHavenMult);
          const net = Math.round(gross * (1 - acc.brokerFeePct / 100));
          targetStock.ownedShares -= shares;
          this.player.cleanCash += net;
          acc.tradesExecuted++;
          acc.netProfit += net;
          this.pushStaffLog({
            staffType: 'accountant',
            staffName: acc.name,
            summary: `Sold rally: ${shares} ${targetStock.symbol} @ $${targetStock.price.toFixed(2)} (+$${net.toLocaleString()})`,
            deltaClean: net,
            deltaDirty: 0,
          });
        }
      } else if (targetStock.ownedShares >= 25 && targetStock.change > 1.5) {
        const shares = 25;
        const gross = Math.round(targetStock.price * shares * 1.06 * taxHavenMult);
        const net = Math.round(gross * (1 - acc.brokerFeePct / 100));
        targetStock.ownedShares -= shares;
        this.player.cleanCash += net;
        acc.tradesExecuted++;
        acc.netProfit += net;
        this.pushStaffLog({
          staffType: 'accountant',
          staffName: acc.name,
          summary: `Insider block exit: ${shares} ${targetStock.symbol} (+$${net.toLocaleString()})`,
          deltaClean: net,
          deltaDirty: 0,
        });
      } else if (this.player.cleanCash > targetStock.price * 35) {
        const shares = 25;
        const cost = Math.round(targetStock.price * shares);
        this.player.cleanCash -= cost;
        targetStock.ownedShares += shares;
        acc.tradesExecuted++;
        this.pushStaffLog({
          staffType: 'accountant',
          staffName: acc.name,
          summary: `Brokered ${shares} ${targetStock.symbol} position @ $${targetStock.price.toFixed(2)}`,
          deltaClean: -cost,
          deltaDirty: 0,
        });
      }
    });

    this.enforcers.forEach((enf) => {
      if (!enf.hired) return;
      const turf = this.turfTerritories.find((t) => t.id === enf.assignedTurfId) || this.turfTerritories[0];
      if (enf.role === 'wholesale') {
        const lowestItem = this.contraband.reduce((a, b) => (a.currentStock <= b.currentStock ? a : b));
        const discountCost = Math.round(lowestItem.buyPrice * 0.88);
        if (lowestItem.currentStock < 18 && (this.player.dirtyCash >= discountCost || this.player.cleanCash >= discountCost)) {
          if (this.player.dirtyCash >= discountCost) this.player.dirtyCash -= discountCost;
          else this.player.cleanCash -= discountCost;
          lowestItem.currentStock += 1;
          enf.runsCompleted++;
          this.pushStaffLog({
            staffType: 'enforcer',
            staffName: enf.name,
            summary: `Secured wholesale ${lowestItem.unit} of ${lowestItem.name} (-$${discountCost.toLocaleString()})`,
            deltaClean: 0,
            deltaDirty: -discountCost,
          });
        }
      } else if (enf.role === 'distribute') {
        const stocked = this.contraband.find((c) => c.currentStock > 0);
        if (stocked) {
          stocked.currentStock -= 1;
          const earnings = Math.round(stocked.sellPrice * (turf.faction === 'player' ? 1.08 : 0.96));
          this.player.dirtyCash += earnings;
          this.player.respect += Math.floor(earnings / 4500);
          turf.controlPercent = Math.min(100, turf.controlPercent + 2);
          if (turf.controlPercent >= 50) turf.faction = 'player';
          enf.runsCompleted++;
          enf.revenueGenerated += earnings;
          this.pushStaffLog({
            staffType: 'enforcer',
            staffName: enf.name,
            summary: `Moved ${stocked.unit} in ${turf.name} (+$${earnings.toLocaleString()} Dirty)`,
            deltaClean: 0,
            deltaDirty: earnings,
          });
        }
      } else {
        turf.controlPercent = Math.min(100, turf.controlPercent + 3);
        if (turf.controlPercent >= 50) turf.faction = 'player';
        const protectionKickback = 350 + Math.floor(turf.revenueBonus * 0.22);
        this.player.dirtyCash += protectionKickback;
        enf.runsCompleted++;
        enf.revenueGenerated += protectionKickback;
        this.pushStaffLog({
          staffType: 'enforcer',
          staffName: enf.name,
          summary: `Secured ${turf.name} (+$${protectionKickback.toLocaleString()} turf kickback)`,
          deltaClean: 0,
          deltaDirty: protectionKickback,
        });
      }
    });

    if (this.player.wantedLevel > 0 && !this.militaryBase.trespassing && Math.random() < 0.15) {
      this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 1);
      soundEngine.updateSiren(this.player.wantedLevel);
    }

    this.lieutenants.forEach((lt) => {
      if (lt.cutPercentage < 8) {
        lt.loyalty = Math.max(0, lt.loyalty - 2);
        if (lt.loyalty < 30) lt.status = 'mutinous';
        else if (lt.loyalty < 60) lt.status = 'discontent';
      }
    });

    if (this.bankHeistCooldown > 0) this.bankHeistCooldown = Math.max(0, this.bankHeistCooldown - 5);
    if (this.militaryBase.raidCooldown > 0) this.militaryBase.raidCooldown = Math.max(0, this.militaryBase.raidCooldown - 5);
    this.notify();
  }

  public hireAccountant(id: string): boolean {
    const acc = this.accountants.find((a) => a.id === id);
    if (!acc || acc.hired || this.player.cleanCash < acc.hireCost) return false;
    this.player.cleanCash -= acc.hireCost;
    acc.hired = true;
    soundEngine.playCashRegister();
    this.pushStaffLog({
      staffType: 'accountant',
      staffName: acc.name,
      summary: `Retained on syndicate payroll (${acc.strategy.toUpperCase()} desk)`,
      deltaClean: -acc.hireCost,
      deltaDirty: 0,
    });
    this.notify();
    return true;
  }

  public updateAccountantConfig(
    id: string,
    strategy: AccountantStrategy,
    assignedSymbol: string | 'auto',
    policePayoffMode?: AccountantPoliceMode
  ): void {
    const acc = this.accountants.find((a) => a.id === id);
    if (!acc) return;
    acc.strategy = strategy;
    acc.assignedSymbol = assignedSymbol;
    if (policePayoffMode) acc.policePayoffMode = policePayoffMode;
    soundEngine.playCasinoCard();
    this.notify();
  }

  public setAccountantPoliceMode(id: string, mode: AccountantPoliceMode): void {
    const acc = this.accountants.find((a) => a.id === id);
    if (!acc || !acc.hired) return;
    acc.policePayoffMode = mode;
    soundEngine.playCasinoCard();
    this.notify();
  }

  public executeAccountantPolicePayoff(id: string, type: 'clear' | 'retainer'): { success: boolean; message: string } {
    const acc = this.accountants.find((a) => a.id === id);
    if (!acc || !acc.hired) return { success: false, message: 'Hire an accountant first.' };
    const discount = this.hasPolicyBill('pardon_charter') ? 0.5 : 0.72;
    if (type === 'clear') {
      if (this.player.wantedLevel === 0) return { success: false, message: 'No active Wanted Stars to clear.' };
      const cost = Math.round(Math.max(1200, this.player.wantedLevel * 3200) * discount);
      if (this.player.cleanCash < cost) return { success: false, message: `Need $${cost.toLocaleString()} clean cash.` };
      this.player.cleanCash -= cost;
      this.player.wantedLevel = 0;
      this.bustedProgress = 0;
      acc.policePaidTotal += cost;
      soundEngine.updateSiren(0);
      soundEngine.playCashRegister();
      this.pushStaffLog({
        staffType: 'accountant',
        staffName: acc.name,
        summary: `Negotiated precinct payoff (-$${cost.toLocaleString()}) · Wanted Stars cleared`,
        deltaClean: -cost,
        deltaDirty: 0,
      });
      this.notify();
      return { success: true, message: `${acc.name} settled precinct charges for $${cost.toLocaleString()}.` };
    }
    const cost = Math.round(4200 * (this.hasPolicyBill('pardon_charter') ? 0.65 : 1));
    if (this.player.cleanCash < cost) return { success: false, message: `Need $${cost.toLocaleString()} clean cash.` };
    this.player.cleanCash -= cost;
    this.player.wantedLevel = 0;
    this.bustedProgress = 0;
    this.precinctImmunityUntil = Date.now() + 60000;
    acc.policePaidTotal += cost;
    soundEngine.updateSiren(0);
    soundEngine.playCashRegister();
    this.pushStaffLog({
      staffType: 'accountant',
      staffName: acc.name,
      summary: `Funded 60s Precinct Retainer (-$${cost.toLocaleString()})`,
      deltaClean: -cost,
      deltaDirty: 0,
    });
    this.notify();
    return { success: true, message: `${acc.name} wired $${cost.toLocaleString()} for 60s Precinct Immunity.` };
  }

  public hireBodyguard(id: string): { success: boolean; message: string } {
    const bg = this.bodyguards.find((b) => b.id === id);
    if (!bg) return { success: false, message: 'Bodyguard not found.' };
    if (bg.hired) {
      bg.active = !bg.active;
      soundEngine.playCasinoCard();
      this.notify();
      return {
        success: true,
        message: `${bg.name} is now ${bg.active ? 'deployed on your detail' : 'standing down'}.`,
      };
    }
    if (this.player.cleanCash < bg.hireCost) {
      return { success: false, message: `Need $${bg.hireCost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= bg.hireCost;
    bg.hired = true;
    bg.active = true;
    soundEngine.playCashRegister();
    soundEngine.playGunshot(bg.weaponType);
    this.statusBanner = `Bodyguard Hired: ${bg.name} deployed with ${bg.weaponType.toUpperCase()}!`;
    this.notify();
    return { success: true, message: `${bg.name} hired and joining your live detail!` };
  }

  public getOfficeTitle(office: PoliticalOffice = this.politics.office): string {
    switch (office) {
      case 'citizen':
        return 'Private Tycoon';
      case 'councilor':
        return 'City Councilor';
      case 'vice_mayor':
        return 'Vice Mayor';
      case 'mayor':
        return 'Mayor of Miami';
    }
  }

  public bribeOfficial(id: string): { success: boolean; message: string } {
    const off = this.politics.officials.find((o) => o.id === id);
    if (!off) return { success: false, message: 'Official not found.' };
    if (this.player.cleanCash < off.bribeCost) {
      return { success: false, message: `Need $${off.bribeCost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= off.bribeCost;
    off.bribed = true;
    off.loyalty = Math.min(100, off.loyalty + 35);
    const scandalGain = this.hasPolicyBill('pac_shield') ? 3 : 6;
    this.politics.scandalRisk = Math.min(100, this.politics.scandalRisk + scandalGain);
    if (id === 'off_commish') {
      this.precinctImmunityUntil = Math.max(this.precinctImmunityUntil, Date.now() + 90000);
      this.player.wantedLevel = 0;
    } else if (id === 'off_judge') {
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 25);
    } else if (id === 'off_general') {
      this.updateMilitaryClearanceFlag();
    }
    soundEngine.playCashRegister();
    this.notify();
    return { success: true, message: `${off.name} accepted the discreet contribution. ${off.perkSummary}` };
  }

  public solicitEndorsement(id: string): { success: boolean; message: string } {
    const end = this.politics.endorsements.find((e) => e.id === id);
    if (!end) return { success: false, message: 'Group not found.' };
    if (end.endorsed) return { success: true, message: 'Already endorsed by this coalition.' };
    if (this.player.respect < end.minRespect) {
      return { success: false, message: `Requires ${end.minRespect} Respect first.` };
    }
    if (this.player.cleanCash < end.supportCost) {
      return { success: false, message: `Need $${end.supportCost.toLocaleString()} clean campaign funds.` };
    }
    this.player.cleanCash -= end.supportCost;
    end.endorsed = true;
    this.politics.approvalRating = Math.min(100, this.politics.approvalRating + end.bonusApproval);
    this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + 25);
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: `${end.group} endorsed Tony Montana! (+${end.bonusApproval}% Approval)` };
  }

  public runCampaignAction(kind: 'rally' | 'media' | 'charity' | 'smear'): { success: boolean; message: string } {
    const cost = { rally: 5000, media: 9500, charity: 12000, smear: 7500 }[kind];
    if (this.player.cleanCash < cost) return { success: false, message: `Need $${cost.toLocaleString()} clean cash.` };
    this.player.cleanCash -= cost;
    if (kind === 'rally') {
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 8);
      this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + 22);
      soundEngine.playCasinoWin();
      this.notify();
      return {
        success: true,
        message: 'Calle Ocho & Ocean Drive rally energized voters! (+8% Approval, +22% Momentum)',
      };
    }
    if (kind === 'media') {
      const gain = this.loveInterests.some((l) => l.id === 'love_camila' && l.relationshipScore >= 55) ? 14 : 10;
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + gain);
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 10);
      this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + 25);
      soundEngine.playPhoneRing();
      this.notify();
      return { success: true, message: `TV & radio blitz boosted standing (+${gain}% Approval, -10% Scandal)` };
    }
    if (kind === 'charity') {
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 11);
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 18);
      this.player.respect += 35;
      soundEngine.playCashRegister();
      this.notify();
      return { success: true, message: 'Hosted Civic Charity Gala! (+11% Approval, -18% Scandal, +35 Respect)' };
    }
    const scandalBump = this.hasPolicyBill('pac_shield') ? 6 : 12;
    this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + 30);
    this.politics.scandalRisk = Math.min(100, this.politics.scandalRisk + scandalBump);
    soundEngine.playKeypadBeep(6);
    this.notify();
    return { success: true, message: `Leaked opponent slush-fund photos! (+30% Momentum, +${scandalBump}% Scandal)` };
  }

  public donateToPac(amount: number): { success: boolean; message: string } {
    if (amount <= 0) return { success: false, message: 'Invalid amount.' };
    if (this.player.cleanCash < amount) return { success: false, message: `Need $${amount.toLocaleString()} clean cash.` };
    this.player.cleanCash -= amount;
    this.politics.pacFunds += amount;
    const momGain = Math.min(25, Math.max(6, Math.round(amount / 1500)));
    const appGain = Math.min(10, Math.max(2, Math.round(amount / 4000)));
    this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + momGain);
    this.politics.approvalRating = Math.min(100, this.politics.approvalRating + appGain);
    this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 5);
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Funneled $${amount.toLocaleString()} into Vice Super PAC (+${appGain}% Approval, +${momGain}% Momentum).`,
    };
  }

  public deliverPressSpin(stance: 'tough_on_crime' | 'pro_business' | 'populist'): { success: boolean; message: string } {
    const fee = 6500;
    if (this.player.cleanCash < fee) return { success: false, message: `Press conference requires $${fee.toLocaleString()} clean cash.` };
    this.player.cleanCash -= fee;
    if (stance === 'tough_on_crime') {
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 18);
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 6);
      this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 1);
      soundEngine.playPhoneRing();
      this.notify();
      return { success: true, message: 'Law & Order Press Spin aired cleanly (-18% Scandal, +6% Approval, -1 Star).' };
    }
    if (stance === 'pro_business') {
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 8);
      this.stocks.forEach((s) => {
        s.price = parseFloat((s.price * 1.035).toFixed(2));
        s.change = parseFloat((s.change + 3.5).toFixed(1));
      });
      soundEngine.playCasinoWin();
      this.notify();
      return { success: true, message: 'Free-Enterprise Address lifted Miami markets (+8% Approval, +3.5% Equities).' };
    }
    this.politics.campaignMomentum = Math.min(100, this.politics.campaignMomentum + 18);
    this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 9);
    this.player.respect += 30;
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: 'Calle Ocho Populist Speech went viral (+9% Approval, +18% Momentum, +30 Respect).' };
  }

  public contestNextElection(): { success: boolean; won: boolean; message: string } {
    const order: PoliticalOffice[] = ['citizen', 'councilor', 'vice_mayor', 'mayor'];
    const idx = order.indexOf(this.politics.office);
    if (idx >= order.length - 1) {
      return { success: false, won: false, message: 'You already hold the office of Mayor of Miami.' };
    }
    const nextOffice = order[idx + 1];
    const filingFee = nextOffice === 'councilor' ? 10000 : nextOffice === 'vice_mayor' ? 25000 : 50000;
    const minApproval = nextOffice === 'councilor' ? 45 : nextOffice === 'vice_mayor' ? 62 : 76;
    if (this.player.cleanCash < filingFee) {
      return { success: false, won: false, message: `Ballot filing fee requires $${filingFee.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= filingFee;
    const effectiveScore =
      this.politics.approvalRating + this.politics.campaignMomentum * 0.25 - this.politics.scandalRisk * 0.35;
    if (effectiveScore >= minApproval) {
      this.politics.office = nextOffice;
      this.politics.campaignMomentum = 20;
      this.player.respect += 120;
      soundEngine.playCasinoWin();
      this.statusBanner = `ELECTION VICTORY! Sworn in as ${this.getOfficeTitle(nextOffice)}!`;
      this.notify();
      return {
        success: true,
        won: true,
        message: `Landslide Victory! You are now ${this.getOfficeTitle(nextOffice)}! New City Bills unlocked.`,
      };
    }
    this.politics.campaignMomentum = Math.max(0, this.politics.campaignMomentum - 15);
    soundEngine.playKeypadBeep(2);
    this.notify();
    return {
      success: true,
      won: false,
      message: `Election Lost (Projected ${Math.round(effectiveScore)}% vs ${minApproval}% needed). Build Approval & Endorsements!`,
    };
  }

  public enactPolicyBill(billId: string): { success: boolean; message: string } {
    const bill = this.politics.bills.find((b) => b.id === billId);
    if (!bill) return { success: false, message: 'Bill not found.' };
    if (bill.enacted) return { success: true, message: 'Ordinance already active.' };
    const rank: Record<PoliticalOffice, number> = { citizen: 0, councilor: 1, vice_mayor: 2, mayor: 3 };
    if (rank[this.politics.office] < rank[bill.requiredOffice]) {
      return { success: false, message: `Requires holding ${this.getOfficeTitle(bill.requiredOffice)} office.` };
    }
    if (this.player.cleanCash < bill.enactCost) {
      return { success: false, message: `Need $${bill.enactCost.toLocaleString()} clean funds.` };
    }
    this.player.cleanCash -= bill.enactCost;
    bill.enacted = true;
    this.updateMilitaryClearanceFlag();
    soundEngine.playCashRegister();
    soundEngine.playCasinoWin();
    this.statusBanner = `ORDINANCE ENACTED: ${bill.title}`;
    this.notify();
    return { success: true, message: `${bill.title} passed into law! ${bill.summary}` };
  }

  // --- PRESIDENT OF CUBA & MACROECONOMIC CABINET ---
  public adjustCubaBudget(
    field: 'healthcare' | 'policing' | 'infrastructure' | 'defense' | 'taxRatePct',
    value: number
  ): void {
    const gov = this.politics.cubaGovernance;
    if (!gov) return;
    if (field === 'taxRatePct') {
      gov.taxRatePct = Math.max(8, Math.min(45, Math.round(value)));
    } else {
      gov.budgets[field] = Math.max(10, Math.min(45, Math.round(value)));
    }
    this.notify();
  }

  public advanceCubaFiscalQuarter(): { success: boolean; message: string } {
    const gov = this.politics.cubaGovernance;
    if (!gov) return { success: false, message: 'Havana cabinet unavailable.' };
    gov.quartersServed += 1;
    const totalSpendPct =
      gov.budgets.healthcare + gov.budgets.policing + gov.budgets.infrastructure + gov.budgets.defense;
    const spendRatio = totalSpendPct / 100;
    const taxRevenueM = Math.round(gov.taxRatePct * 19.5 * (1 + gov.gdpGrowthPct / 100) + (this.hasCubaDecree('free_trade_straits') ? 120 : 0));
    const expenditureM = Math.round(spendRatio * 430 + gov.nationalDebtM * 0.015);
    const surplusM = taxRevenueM - expenditureM;
    gov.treasuryM = Math.max(0, gov.treasuryM + surplusM);
    if (surplusM < 0) {
      gov.nationalDebtM = Math.round(gov.nationalDebtM + Math.abs(surplusM));
    } else {
      gov.nationalDebtM = Math.max(0, Math.round(gov.nationalDebtM - surplusM * 0.65));
    }

    const infraLift = (gov.budgets.infrastructure - 22) * 0.14;
    const taxDrag = (gov.taxRatePct - 24) * 0.16;
    const amnestyBoost = this.hasCubaDecree('fiscal_amnesty') ? 1.8 : 0;
    gov.gdpGrowthPct = parseFloat(Math.max(-4.5, Math.min(9.8, gov.gdpGrowthPct * 0.65 + (2.2 + infraLift - taxDrag + amnestyBoost * 0.35))).toFixed(1));

    const crimeDelta = (22 - gov.budgets.policing) * 0.35 - (gov.budgets.healthcare - 20) * 0.12 - (gov.gdpGrowthPct > 2.5 ? 1.4 : -1.1);
    gov.crimeRatePct = Math.max(6, Math.min(68, Math.round(gov.crimeRatePct + crimeDelta)));

    const approvalDelta =
      (gov.budgets.healthcare - 22) * 0.25 +
      (gov.gdpGrowthPct - 1.5) * 1.6 -
      (gov.taxRatePct - 24) * 0.35 -
      (gov.crimeRatePct - 25) * 0.22;
    gov.approvalPct = Math.max(8, Math.min(99, Math.round(gov.approvalPct + approvalDelta)));

    let stipendMsg = '';
    if (gov.cubaOffice === 'president_of_cuba') {
      const stipend = 14000 + Math.round(Math.max(0, surplusM) * 18);
      this.player.cleanCash += stipend;
      this.player.respect += 30;
      stipendMsg = ` Presidential Treasury Dividend: +$${stipend.toLocaleString()} Clean Cash.`;
    }
    this.stepCalendarMinutes(180);
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Q${gov.quartersServed} Budget Settled: ${surplusM >= 0 ? `+$${surplusM}M Surplus` : `-$${Math.abs(surplusM)}M Deficit`} · GDP ${gov.gdpGrowthPct}% · Crime ${gov.crimeRatePct}% · Approval ${gov.approvalPct}%.${stipendMsg}`,
    };
  }

  public contestCubaOffice(): { success: boolean; won: boolean; message: string } {
    const gov = this.politics.cubaGovernance;
    if (!gov) return { success: false, won: false, message: 'Havana cabinet unavailable.' };
    const order: CubaOffice[] = ['outsider', 'havana_councilor', 'minister_interior', 'president_of_cuba'];
    const idx = order.indexOf(gov.cubaOffice);
    if (idx >= order.length - 1) {
      return { success: false, won: false, message: 'You already rule El Palacio as President of Cuba!' };
    }
    const nextOffice = order[idx + 1];
    const cost = nextOffice === 'havana_councilor' ? 22000 : nextOffice === 'minister_interior' ? 65000 : 140000;
    const reqApproval = nextOffice === 'havana_councilor' ? 46 : nextOffice === 'minister_interior' ? 58 : 70;
    if (this.player.cleanCash < cost) {
      return { success: false, won: false, message: `Campaign chest requires $${cost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= cost;
    const diplomatBonus = (this.careers.find((c) => c.id === 'havana_diplomat')?.rankIndex || 0) * 4;
    const score = gov.approvalPct + (this.player.respect >= 350 ? 6 : 0) + diplomatBonus - (gov.crimeRatePct > 38 ? 8 : 0);
    if (score >= reqApproval) {
      gov.cubaOffice = nextOffice;
      this.player.respect += 160;
      this.updateMilitaryClearanceFlag();
      soundEngine.playCasinoWin();
      this.statusBanner = `HAVANA VICTORY: Sworn in as ${this.getCubaOfficeTitle(nextOffice)}!`;
      this.notify();
      return {
        success: true,
        won: true,
        message: `Historic Victory! Sworn in at El Palacio as ${this.getCubaOfficeTitle(nextOffice)}!`,
      };
    }
    soundEngine.playKeypadBeep(2);
    this.notify();
    return {
      success: true,
      won: false,
      message: `Havana Ballot Fell Short (${Math.round(score)}% vs ${reqApproval}% needed). Cut crime & raise approval via Quarterly Budgets!`,
    };
  }

  public enactCubaDecree(decreeId: string): { success: boolean; message: string } {
    const gov = this.politics.cubaGovernance;
    if (!gov) return { success: false, message: 'Havana cabinet unavailable.' };
    if (gov.cubaOffice !== 'president_of_cuba') {
      return { success: false, message: 'Requires holding the office of President of Cuba!' };
    }
    const dec = gov.decrees.find((d) => d.id === decreeId);
    if (!dec) return { success: false, message: 'Decree not found.' };
    if (dec.enacted) return { success: true, message: 'Presidential decree already signed.' };
    if (this.player.cleanCash < dec.costClean) {
      return { success: false, message: `Need $${dec.costClean.toLocaleString()} clean treasury funds.` };
    }
    this.player.cleanCash -= dec.costClean;
    dec.enacted = true;
    if (dec.effectTag === 'martial_law_flex') {
      gov.crimeRatePct = Math.max(5, gov.crimeRatePct - 8);
    }
    if (dec.effectTag === 'fiscal_amnesty') {
      gov.gdpGrowthPct = parseFloat((gov.gdpGrowthPct + 1.8).toFixed(1));
    }
    this.updateMilitaryClearanceFlag();
    soundEngine.playCasinoWin();
    this.statusBanner = `PRESIDENTIAL DECREE: ${dec.title}`;
    this.notify();
    return { success: true, message: `${dec.title} signed into Cuban law! ${dec.summary}` };
  }

  public enactCubaAction(actionId: string): { success: boolean; message: string } {
    const act = this.politics.cubaActions?.find((c) => c.id === actionId);
    if (!act) return { success: false, message: 'Havana diplomatic cable not found.' };
    if (act.enacted) return { success: true, message: 'Treaty or channel already active.' };
    if (this.player.cleanCash < act.cost) {
      return { success: false, message: `Need $${act.cost.toLocaleString()} clean funds.` };
    }
    this.player.cleanCash -= act.cost;
    act.enacted = true;
    this.player.respect += 45;
    if (act.effectTag === 'sugar_rum_accord') {
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 15);
    }
    if (act.effectTag === 'port_bribe' || act.effectTag === 'embargo_loophole') {
      this.politics.scandalRisk = Math.min(100, this.politics.scandalRisk + 4);
    }
    soundEngine.playCashRegister();
    soundEngine.playCasinoWin();
    this.statusBanner = `HAVANA DIPLOMACY: ${act.title} Active!`;
    this.notify();
    return { success: true, message: `${act.title} enacted! ${act.summary}` };
  }

  public hireEnforcer(id: string): boolean {
    const enf = this.enforcers.find((e) => e.id === id);
    if (!enf || enf.hired || this.player.cleanCash < enf.hireCost) return false;
    this.player.cleanCash -= enf.hireCost;
    enf.hired = true;
    soundEngine.playCashRegister();
    this.pushStaffLog({
      staffType: 'enforcer',
      staffName: enf.name,
      summary: `Assigned to ${enf.role.toUpperCase()} operations`,
      deltaClean: -enf.hireCost,
      deltaDirty: 0,
    });
    this.notify();
    return true;
  }

  public updateEnforcerConfig(id: string, role: EnforcerRole, assignedTurfId: string): void {
    const enf = this.enforcers.find((e) => e.id === id);
    if (!enf) return;
    enf.role = role;
    enf.assignedTurfId = assignedTurfId;
    soundEngine.playCasinoCard();
    this.notify();
  }

  public collectPropertyStash(propId: string): number {
    const prop = this.properties.find((p) => p.id === propId);
    if (!prop || !prop.owned || prop.stashCleanCash <= 0) return 0;
    const collected = prop.stashCleanCash;
    prop.stashCleanCash = 0;
    this.player.cleanCash += collected;
    soundEngine.playCashRegister();
    this.notify();
    return collected;
  }

  public depositPropertyDirty(propId: string, amt: number): boolean {
    const prop = this.properties.find((p) => p.id === propId);
    if (!prop || !prop.owned || amt <= 0 || this.player.dirtyCash < amt) return false;
    this.player.dirtyCash -= amt;
    prop.stashDirtyCash += amt;
    soundEngine.playCasinoCard();
    this.notify();
    return true;
  }

  public upgradeStripClub(key: StripClubUpgradeKey, cost: number): boolean {
    if (this.stripClubUpgrades[key] || this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    this.stripClubUpgrades[key] = true;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public tipNightlifePerformer(cost = 250): boolean {
    if (this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    this.player.respect += 15;
    this.player.health = Math.min(this.player.maxHealth, this.player.health + 18);
    this.statusBanner = `Tipped stage performer ($${cost}) — +15 Respect & +18 Health`;
    soundEngine.playCasinoWin();
    this.notify();
    return true;
  }

  public bookVipLounge(cost = 1200): boolean {
    if (this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    this.player.health = this.player.maxHealth;
    this.player.armor = Math.min(this.player.maxArmor, this.player.armor + 35);
    this.player.respect += 35;
    this.statusBanner = 'Booked Babylon / Colony VIP Champagne Suite — Full Recovery +35 Respect';
    soundEngine.playCasinoWin();
    this.notify();
    return true;
  }

  public stripClubInteraction(
    kind: 'tip_dancer' | 'private_dance' | 'champagne_toast' | 'stage_dj' | 'backstage_vip'
  ): { success: boolean; message: string } {
    const cost = {
      tip_dancer: 250,
      private_dance: 900,
      champagne_toast: 1500,
      stage_dj: 400,
      backstage_vip: 2400,
    }[kind];
    if (this.player.cleanCash < cost) {
      return { success: false, message: `Need $${cost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= cost;
    this.stepCalendarMinutes(kind === 'backstage_vip' ? 60 : 25);
    if (kind === 'tip_dancer') {
      this.player.respect += 15;
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 20);
      soundEngine.playCasinoWin();
      this.notify();
      return { success: true, message: 'Tipped the headline performer (+15 Respect, +20 HP).' };
    }
    if (kind === 'private_dance') {
      this.player.respect += 28;
      this.player.health = this.player.maxHealth;
      soundEngine.playCasinoWin();
      this.notify();
      return { success: true, message: 'Reserved Velvet Booth private show (+28 Respect, Full HP).' };
    }
    if (kind === 'champagne_toast') {
      this.player.respect += 45;
      this.player.armor = Math.min(this.player.maxArmor, this.player.armor + 40);
      this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 2);
      soundEngine.playCashRegister();
      this.notify();
      return { success: true, message: 'Popped Dom Pérignon for VIP guests (+45 Respect, +40 Armor, +2% Approval).' };
    }
    if (kind === 'stage_dj') {
      this.player.respect += 18;
      soundEngine.playPhoneRing();
      this.notify();
      return { success: true, message: 'Dropped Flash FM 1986 synth remix for the floor (+18 Respect).' };
    }
    this.player.health = this.player.maxHealth;
    this.player.armor = this.player.maxArmor;
    this.player.respect += 65;
    this.loveInterests.forEach((l) => {
      if (l.id === 'love_valeria') l.relationshipScore = Math.min(100, l.relationshipScore + 8);
    });
    soundEngine.playCasinoWin();
    this.notify();
    return {
      success: true,
      message: 'Backstage Penthouse Lounge night (+65 Respect, Full HP & Armor, +8% Valeria Bond).',
    };
  }

  public bedroomRest(hours: number, partnerId?: string): { success: boolean; message: string } {
    this.stepCalendarMinutes(hours * 60);
    this.player.health = this.player.maxHealth;
    this.player.armor = this.player.maxArmor;
    this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 3);
    soundEngine.updateSiren(this.player.wantedLevel);
    if (partnerId) {
      const love = this.loveInterests.find((l) => l.id === partnerId);
      if (love) {
        love.relationshipScore = Math.min(100, love.relationshipScore + 14);
        love.datesCompleted++;
        love.mood = 'thrilled';
        if (love.relationshipScore >= 80) love.status = 'partner';
        else if (love.relationshipScore >= 50) love.status = 'dating';
        soundEngine.playCasinoWin();
        this.notify();
        return {
          success: true,
          message: `Spent a romantic evening with ${love.name}. Rested ${hours}h, cleared heat, & bond rose to ${love.relationshipScore}%!`,
        };
      }
    }
    soundEngine.playCasinoCard();
    this.notify();
    return {
      success: true,
      message: `Slept ${hours}h in private suite. Full Health & Armor restored, Wanted Stars cooled down.`,
    };
  }

  public resolveBedroomChoice(
    partnerId: string,
    mood: BedroomMood,
    choiceIdx: number
  ): { success: boolean; message: string } {
    const love = this.loveInterests.find((l) => l.id === partnerId);
    const bonusBond = choiceIdx === 2 ? 10 : choiceIdx === 0 ? 7 : 5;
    if (love) {
      love.relationshipScore = Math.min(100, love.relationshipScore + bonusBond);
      love.mood = 'thrilled';
      if (love.relationshipScore >= 80) love.status = 'partner';
    }
    if (choiceIdx === 0) {
      this.player.health = this.player.maxHealth;
      this.player.armor = this.player.maxArmor;
    } else if (choiceIdx === 1) {
      this.player.respect += 30;
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 6);
    } else {
      this.player.cleanCash += 2500;
      this.player.respect += 45;
    }
    const moodNote =
      mood === 'havana_balcony'
        ? 'Havana sea breeze'
        : mood === 'candlelight'
        ? 'amber candlelight'
        : 'neon penthouse glow';
    soundEngine.playCasinoWin();
    this.notify();
    return {
      success: true,
      message: `Intimate ${moodNote} choice deepened bond (+${bonusBond}%) and granted suite perks!`,
    };
  }

  public resolveNpcFavor(favorKind: NpcFavorKind): { success: boolean; message: string } {
    if (favorKind === 'intel') {
      const topStock = this.stocks[Math.floor(Math.random() * this.stocks.length)];
      topStock.price = parseFloat((topStock.price * 1.12).toFixed(2));
      topStock.change = 12;
      this.player.respect += 12;
      soundEngine.playKeypadBeep(7);
      this.notify();
      return { success: true, message: `Insider tip: ${topStock.symbol} just surged +12%! (+12 Respect)` };
    }
    if (favorKind === 'bribe_tip') {
      this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 1);
      soundEngine.updateSiren(this.player.wantedLevel);
      soundEngine.playCasinoCard();
      this.notify();
      return { success: true, message: 'Local contact misdirected police cruisers (-1 Wanted Star).' };
    }
    if (favorKind === 'smuggle_lead') {
      this.player.dirtyCash += 1200;
      this.player.respect += 15;
      soundEngine.playCashRegister();
      this.notify();
      return { success: true, message: 'Secured hidden Havana dock stash (+$1,200 Dirty, +15 Respect).' };
    }
    if (favorKind === 'salvage_tip') {
      this.player.cleanCash += 950;
      this.player.respect += 18;
      soundEngine.playSalvageFound();
      this.notify();
      return {
        success: true,
        message: 'Reef diver tipped sunken contraband GPS coordinates (+$950 Clean, +18 Respect).',
      };
    }
    this.player.respect += 20;
    this.politics.approvalRating = Math.min(100, this.politics.approvalRating + 2);
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: 'Neighborhood word spread (+20 Respect, +2% Political Approval).' };
  }

  // --- SCUBA DIVING & UNDERWATER SALVAGE ---
  public upgradeDiveGear(): { success: boolean; message: string } {
    if (this.scuba.diveGearLevel >= 3) {
      return { success: false, message: 'Deep-Sea Syndicate Rebreather is already maxed out (240s O2).' };
    }
    const cost = this.scuba.diveGearLevel === 1 ? 6500 : 14500;
    if (this.player.cleanCash < cost) {
      return { success: false, message: `Need $${cost.toLocaleString()} clean cash for dive gear upgrade.` };
    }
    this.player.cleanCash -= cost;
    this.scuba.diveGearLevel += 1;
    this.scuba.maxOxygen = this.scuba.diveGearLevel === 2 ? 160 : 240;
    this.scuba.oxygen = this.scuba.maxOxygen;
    soundEngine.playCashRegister();
    soundEngine.playScubaBubble();
    this.statusBanner = `DIVE RIG UPGRADED (Lv.${this.scuba.diveGearLevel}): Max Oxygen ${this.scuba.maxOxygen}s!`;
    this.notify();
    return {
      success: true,
      message: `Equipped Level ${this.scuba.diveGearLevel} Scuba Rig (${this.scuba.maxOxygen}s O2 tank).`,
    };
  }

  public collectUnderwaterSalvage(crateLabel: string): void {
    const cleanBonus = 1800 + Math.floor(Math.random() * 2200) + this.scuba.diveGearLevel * 600;
    const dirtyBonus = 2400 + Math.floor(Math.random() * 2600);
    this.player.cleanCash += cleanBonus;
    this.player.dirtyCash += dirtyBonus;
    this.player.respect += 22;
    this.scuba.salvageCollected += 1;
    soundEngine.playSalvageFound();
    this.statusBanner = `SALVAGE RECOVERED (${crateLabel}): +$${cleanBonus.toLocaleString()} Clean & +$${dirtyBonus.toLocaleString()} Dirty!`;
    this.notify();
  }

  public catchReefFish(species: string, isShipwreck = false): void {
    const bonusClean = isShipwreck
      ? 4200 + Math.floor(Math.random() * 3500)
      : 650 + Math.floor(Math.random() * 950) + this.scuba.diveGearLevel * 250;
    this.player.cleanCash += bonusClean;
    this.player.respect += isShipwreck ? 35 : 14;
    if (isShipwreck) {
      this.scuba.sunkenShipsExplored += 1;
      this.player.dirtyCash += 3200;
      soundEngine.playSalvageFound();
      this.statusBanner = `SUNKEN GALLEON PLUNDERED (${species}): +$${bonusClean.toLocaleString()} Clean & +$3,200 Gold!`;
    } else {
      this.scuba.spearFishCaught += 1;
      soundEngine.playSalvageFound();
      this.statusBanner = `SPEARFISHED ${species}: Sold to Marina Fish House (+$${bonusClean.toLocaleString()} Clean)!`;
    }
    this.notify();
  }

  // --- MILITARY BASE RAID ---
  public triggerMilitaryRaid(crateLabel: string): { success: boolean; message: string } {
    if (this.militaryBase.raidCooldown > 0) {
      return {
        success: false,
        message: `Fort Biscayne munitions bunker locked down (${this.militaryBase.raidCooldown}s remaining).`,
      };
    }
    const payoutClean = 22000 + Math.floor(Math.random() * 14000);
    const payoutDirty = 32000 + Math.floor(Math.random() * 18000);
    this.player.cleanCash += payoutClean;
    this.player.dirtyCash += payoutDirty;
    this.player.respect += 85;
    this.player.notoriety = Math.min(100, this.player.notoriety + 22);
    this.militaryBase.raidsCompleted += 1;
    this.militaryBase.raidCooldown = 75;
    // Top off weapons ammo
    Object.values(this.player.weapons).forEach((w) => {
      if (!w.isMelee) w.ammo = w.maxAmmo;
    });
    if (!this.militaryBase.clearanceActive) {
      this.militaryBase.alarmActive = true;
      this.addWantedStars(4);
      soundEngine.playMilitaryAlarm();
    }
    soundEngine.playExplosion();
    soundEngine.playCashRegister();
    this.statusBanner = `FORT BISCAYNE RAIDED (${crateLabel}): +$${payoutClean.toLocaleString()} Clean, +$${payoutDirty.toLocaleString()} Dirty & Full Ammo!`;
    this.notify();
    return { success: true, message: this.statusBanner };
  }

  public addDirtyCash(amt: number): void {
    this.player.dirtyCash += amt;
    this.player.respect += Math.floor(amt / 1000);
    this.notify();
  }

  public launderCash(amount: number, feePercent = 18): boolean {
    if (this.player.dirtyCash < amount) return false;
    const effectiveFee = this.hasPolicyBill('tax_haven') ? Math.max(6, Math.round(feePercent * 0.5)) : feePercent;
    this.player.dirtyCash -= amount;
    const cleanReceived = Math.floor(amount * (1 - effectiveFee / 100));
    this.player.cleanCash += cleanReceived;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public depositBank(amt: number): boolean {
    if (this.player.cleanCash < amt) return false;
    this.player.cleanCash -= amt;
    this.player.bankDeposit += amt;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public withdrawBank(amt: number): boolean {
    if (this.player.bankDeposit < amt) return false;
    this.player.bankDeposit -= amt;
    this.player.cleanCash += amt;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public buyProperty(propId: string): boolean {
    const prop = this.properties.find((p) => p.id === propId);
    if (!prop || prop.owned) return false;
    const councilDiscount = this.isOfficialBribed('off_council') ? 0.9 : 1;
    const finalPrice = Math.round(prop.price * councilDiscount);
    if (this.player.cleanCash < finalPrice) return false;
    this.player.cleanCash -= finalPrice;
    prop.owned = true;
    this.player.respect += 120;
    this.player.turfControlled++;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public buyWeaponAmmo(weaponId: string): boolean {
    const w = this.player.weapons[weaponId];
    if (!w) return false;
    if (w.isMelee) {
      // Unlock / equip knife
      if (w.ammo === 0 && this.player.cleanCash < w.price) return false;
      if (w.ammo === 0) {
        this.player.cleanCash -= w.price;
        w.ammo = 1;
      }
      this.player.activeWeapon = weaponId;
      soundEngine.playKnifeSlash();
      this.notify();
      return true;
    }
    const cost = Math.floor(w.price * 0.25);
    if (this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    w.ammo = Math.min(w.maxAmmo, w.ammo + Math.floor(w.maxAmmo * 0.5));
    soundEngine.playGunshot('pistol');
    this.notify();
    return true;
  }

  public buyKevlarArmor(): boolean {
    const cost = 950;
    if (this.player.cleanCash < cost || this.player.armor >= this.player.maxArmor) return false;
    this.player.cleanCash -= cost;
    this.player.armor = this.player.maxArmor;
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public buyFastFoodMeal(cost: number, hpRestore: number, armRestore: number): boolean {
    if (this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    this.player.health = Math.min(this.player.maxHealth, this.player.health + hpRestore);
    this.player.armor = Math.min(this.player.maxArmor, this.player.armor + armRestore);
    soundEngine.playCasinoWin();
    this.notify();
    return true;
  }

  public buyVehicle(vehId: string): boolean {
    const veh = this.vehicles.find((v) => v.id === vehId);
    if (!veh) return false;
    if (!veh.owned) {
      if (this.player.cleanCash < veh.price) return false;
      this.player.cleanCash -= veh.price;
      veh.owned = true;
      this.player.respect += 40;
      soundEngine.playCashRegister();
    }
    this.activeVehicleId = veh.id;
    this.currentVehicleName = veh.name;
    this.vehicleHealth = veh.maxHealth;
    soundEngine.playCasinoWin();
    this.notify();
    return true;
  }

  public getActiveVehicleSpec(): VehicleData {
    return this.vehicles.find((v) => v.id === this.activeVehicleId) || this.vehicles[0];
  }

  public buyOutfit(outfit: OutfitId, cost: number): boolean {
    if (!this.player.ownedOutfits.includes(outfit)) {
      if (this.player.cleanCash < cost) return false;
      this.player.cleanCash -= cost;
      this.player.ownedOutfits.push(outfit);
      soundEngine.playCashRegister();
    }
    this.setOutfit(outfit);
    return true;
  }

  public setOutfit(outfit: OutfitId): void {
    this.player.outfit = outfit;
    if (!this.player.ownedOutfits.includes(outfit)) {
      this.player.ownedOutfits.push(outfit);
    }
    this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 2);
    this.updateMilitaryClearanceFlag();
    soundEngine.updateSiren(this.player.wantedLevel);
    this.notify();
  }

  public payOffCops(): boolean {
    const discount = this.hasPolicyBill('pardon_charter') ? 0.5 : 1;
    const bribeCost = Math.round(Math.max(2500, this.player.wantedLevel * 4500) * discount);
    if (this.player.cleanCash < bribeCost || this.player.wantedLevel === 0) return false;
    this.player.cleanCash -= bribeCost;
    this.player.wantedLevel = 0;
    this.bustedProgress = 0;
    this.militaryBase.alarmActive = false;
    soundEngine.updateSiren(0);
    soundEngine.playCashRegister();
    this.statusBanner = 'Metro-Dade Precinct paid off — Wanted Stars cleared';
    this.notify();
    return true;
  }

  public buyPrecinctImmunity(cost = 6000): boolean {
    const finalCost = Math.round(cost * (this.hasPolicyBill('pardon_charter') ? 0.5 : 1));
    if (this.player.cleanCash < finalCost) return false;
    this.player.cleanCash -= finalCost;
    this.player.wantedLevel = 0;
    this.bustedProgress = 0;
    this.precinctImmunityUntil = Date.now() + 60000;
    soundEngine.updateSiren(0);
    soundEngine.playCashRegister();
    this.statusBanner = 'Local Enforcement Paid — 60s Police Blind-Eye Immunity Active';
    this.notify();
    return true;
  }

  public chargePatrolSquadFee(cost = 3500): boolean {
    if (this.player.cleanCash < cost) return false;
    this.player.cleanCash -= cost;
    this.notify();
    return true;
  }

  public startHavanaSmuggle(
    mode: 'sea_boat' | 'air_plane',
    direction: 'to_havana' | 'from_havana',
    cargoName: string,
    buyInCost: number,
    payoutClean: number,
    payoutDirty: number,
    vehicleName?: string
  ): boolean {
    if (this.smuggleRun.active) return false;
    if (this.player.cleanCash < buyInCost && this.player.dirtyCash < buyInCost) return false;
    if (this.player.dirtyCash >= buyInCost) this.player.dirtyCash -= buyInCost;
    else this.player.cleanCash -= buyInCost;

    const routePoints =
      mode === 'sea_boat'
        ? direction === 'to_havana'
          ? [
              { x: 195, z: 42 },
              { x: 274, z: 68 },
            ]
          : [
              { x: 195, z: 54 },
              { x: 132, z: 86 },
            ]
        : direction === 'to_havana'
        ? [
            { x: 165, z: 120 },
            { x: 345, z: 105 },
          ]
        : [
            { x: 145, z: 135 },
            { x: -45, z: 152 },
          ];

    const customsBribed = this.isOfficialBribed('off_customs') || this.hasCubaAction('port_bribe');
    const freeportMult =
      (this.hasPolicyBill('customs_waiver') ? 1.25 : 1) *
      (this.hasCubaAction('port_bribe') ? 1.2 : 1) *
      this.getSeasonModifiers().smuggleMult;

    this.smuggleRun = {
      active: true,
      mode,
      direction,
      cargoName,
      vehicleName: vehicleName || (mode === 'sea_boat' ? "Scarab '86 Speedboat" : 'Cessna 310 Smuggler'),
      payoutClean: Math.round(payoutClean * freeportMult),
      payoutDirty: Math.round(payoutDirty * freeportMult),
      purityBonus: customsBribed ? 115 : 100,
      targetCoords: routePoints[0],
      routePoints,
      waypointsCleared: 0,
      totalWaypoints: routePoints.length,
      customsAlert: customsBribed
        ? 'Havana Harbor Master & Morales cleared maritime radar'
        : 'Coast Guard & Customs radar scanning Florida Straits',
      timeRemaining: 105,
    };

    if (
      !this.isPrecinctImmune() &&
      !customsBribed &&
      !this.hasPolicyBill('customs_waiver') &&
      !this.hasCubaAction('embargo_loophole')
    ) {
      this.addWantedStars(2);
    }

    this.statusBanner =
      mode === 'sea_boat'
        ? `SEA SMUGGLE (${cargoName}): Clear Straits Buoy then dock at Havana Harbor!`
        : `AIR SMUGGLE (${cargoName}): Fly east from MIA 09/27 to Havana Airfield!`;
    soundEngine.playPhoneRing();
    this.notify();
    return true;
  }

  public advanceSmuggleWaypoint(): boolean {
    if (!this.smuggleRun.active) return false;
    this.smuggleRun.waypointsCleared++;
    if (this.smuggleRun.waypointsCleared < this.smuggleRun.routePoints.length) {
      const nextPt = this.smuggleRun.routePoints[this.smuggleRun.waypointsCleared];
      this.smuggleRun.targetCoords = nextPt;
      this.smuggleRun.timeRemaining += 25;
      this.smuggleRun.customsAlert = 'Customs patrol converging — reach final drop zone!';
      this.statusBanner = 'DROP WAYPOINT 1 CLEARED! Head to final destination (+25s)';
      soundEngine.playKeypadBeep(8);
      this.notify();
      return false;
    }
    this.completeHavanaSmuggle();
    return true;
  }

  public completeHavanaSmuggle(): void {
    if (!this.smuggleRun.active) return;
    const { cargoName, payoutClean, payoutDirty, purityBonus } = this.smuggleRun;
    const mult = purityBonus / 100;
    const finalClean = Math.round(payoutClean * mult);
    const finalDirty = Math.round(payoutDirty * mult);
    this.player.cleanCash += finalClean;
    this.player.dirtyCash += finalDirty;
    this.player.respect += 85;
    this.smuggleRun = {
      active: false,
      mode: 'none',
      direction: 'to_havana',
      cargoName: '',
      vehicleName: '',
      payoutClean: 0,
      payoutDirty: 0,
      purityBonus: 100,
      targetCoords: { x: 274, z: 68 },
      routePoints: [],
      waypointsCleared: 0,
      totalWaypoints: 0,
      customsAlert: '',
      timeRemaining: 0,
    };
    soundEngine.playCasinoWin();
    soundEngine.playCashRegister();
    this.statusBanner = `HAVANA SMUGGLE DELIVERED (${cargoName} · ${purityBonus}% Purity): +$${finalClean.toLocaleString()} Clean / +$${finalDirty.toLocaleString()} Dirty!`;
    this.notify();
  }

  public failHavanaSmuggle(reason: string): void {
    if (!this.smuggleRun.active) return;
    this.smuggleRun.active = false;
    this.smuggleRun.mode = 'none';
    this.smuggleRun.timeRemaining = 0;
    this.smuggleRun.routePoints = [];
    this.statusBanner = `SMUGGLE FAILED: ${reason}`;
    this.notify();
  }

  public takeDamage(amount: number): void {
    if (this.smuggleRun.active) {
      this.smuggleRun.purityBonus = Math.max(60, this.smuggleRun.purityBonus - 4);
    }
    let rem = amount;
    if (this.player.armor > 0) {
      const absorbed = Math.min(this.player.armor, rem);
      this.player.armor -= absorbed;
      rem -= absorbed;
    }
    this.player.health = Math.max(0, this.player.health - rem);
    if (this.player.health <= 0) {
      this.player.health = 100;
      this.player.armor = 50;
      this.player.cleanCash = Math.floor(this.player.cleanCash * 0.9);
      this.player.wantedLevel = 0;
      this.bustedProgress = 0;
      this.scuba.isDiving = false;
      this.scuba.oxygen = this.scuba.maxOxygen;
      soundEngine.setUnderwaterMode(false);
      if (this.smuggleRun.active) this.failHavanaSmuggle('Wasted during smuggling run');
      this.statusBanner = 'WASTED — Treated at Mercy Hospital (-10% clean cash)';
      soundEngine.updateSiren(0);
    }
    this.notify();
  }

  public handleBusted(reason?: string): void {
    const isDui = this.player.bac >= 0.08;
    const bail = Math.min(Math.max(1200, 1500 + this.player.wantedLevel * 1000), Math.max(1200, this.player.cleanCash));
    this.player.dirtyCash = Math.floor(this.player.dirtyCash * (isDui ? 0.85 : 0.6));
    this.player.wantedLevel = 0;
    this.bustedProgress = 0;
    this.inVehicle = false;
    this.inBoat = false;
    this.inPlane = false;
    this.aircraftAltitude = 0;
    this.scuba.isDiving = false;
    soundEngine.setUnderwaterMode(false);
    if (this.smuggleRun.active) this.failHavanaSmuggle('Cargo seized by Customs');

    this.jail = {
      inCustody: true,
      mode: isDui ? 'drunk_tank' : 'holding_cell',
      reason: reason || (isDui ? `DUI Arrest (${this.player.bac.toFixed(2)}% BAC)` : 'Metro-Dade Felony Booking'),
      bailAmount: bail,
      bribeAmount: Math.max(850, Math.round(bail * 0.65)),
      releaseTimestamp: Date.now() + (isDui ? 45000 : 60000),
    };
    this.currentInterior = 'police_station';
    this.interiorFloor = 1;
    this.statusBanner = isDui
      ? `DUI BOOKED: Placed in Metro-Dade Drunk Tank (${this.player.bac.toFixed(2)}% BAC)`
      : `BOOKED AT PRECINCT: Locked in Holding Cell — Pay Bail ($${bail.toLocaleString()}) or Break Out!`;
    soundEngine.updateSiren(0);
    soundEngine.playPhoneRing();
    this.notify();
  }

  public payJailBail(): { success: boolean; message: string } {
    if (!this.jail.inCustody) return { success: true, message: 'You are not in custody.' };
    if (this.player.cleanCash < this.jail.bailAmount) {
      return { success: false, message: `Need $${this.jail.bailAmount.toLocaleString()} clean cash for bail.` };
    }
    this.player.cleanCash -= this.jail.bailAmount;
    this.jail.inCustody = false;
    this.player.bac = 0;
    soundEngine.playCashRegister();
    this.statusBanner = `BAIL POSTED ($${this.jail.bailAmount.toLocaleString()}) — Walk out the Precinct lobby.`;
    this.notify();
    return { success: true, message: 'Bail posted! Cell bars unlocked — walk toward the front desk exit.' };
  }

  public bribeJailSergeant(): { success: boolean; message: string } {
    if (!this.jail.inCustody) return { success: true, message: 'Already free.' };
    const cashPool = this.player.dirtyCash >= this.jail.bribeAmount ? 'dirty' : this.player.cleanCash >= this.jail.bribeAmount ? 'clean' : null;
    if (!cashPool) {
      return { success: false, message: `Need $${this.jail.bribeAmount.toLocaleString()} cash to bribe the desk sergeant.` };
    }
    if (cashPool === 'dirty') this.player.dirtyCash -= this.jail.bribeAmount;
    else this.player.cleanCash -= this.jail.bribeAmount;
    this.jail.inCustody = false;
    this.player.bac = Math.max(0, this.player.bac - 0.08);
    this.precinctImmunityUntil = Date.now() + 25000;
    soundEngine.playCashRegister();
    this.statusBanner = 'DESK SERGEANT BOUGHT OFF: Records shredded & cell unlocked!';
    this.notify();
    return { success: true, message: 'Sergeant pocketed the envelope and unlocked your cell!' };
  }

  public attemptJailBreakout(): { success: boolean; message: string } {
    if (!this.jail.inCustody) return { success: true, message: 'Not locked up.' };
    const success = Math.random() < 0.72;
    this.jail.inCustody = false;
    if (success) {
      this.addWantedStars(2);
      this.player.respect += 30;
      soundEngine.playPunch();
      this.statusBanner = 'JAILBREAK! Popped the holding lock — flee the Precinct (+2 Stars)!';
      this.notify();
      return { success: true, message: 'Broke the cell latch! Sprint to the front door — 2 Wanted Stars active!' };
    }
    this.player.health = Math.max(20, this.player.health - 20);
    this.addWantedStars(3);
    soundEngine.playMilitaryAlarm();
    this.notify();
    return { success: false, message: 'Guards spotted the breakout! Took a baton hit (-20 HP), but door opened in the scuffle!' };
  }

  public drinkAlcohol(drinkName: string, cost: number, bacGain: number): { success: boolean; message: string } {
    if (this.player.cleanCash < cost) {
      return { success: false, message: `Need $${cost.toLocaleString()} clean cash for ${drinkName}.` };
    }
    this.player.cleanCash -= cost;
    this.player.bac = Math.min(0.28, parseFloat((this.player.bac + bacGain).toFixed(3)));
    this.player.health = Math.min(this.player.maxHealth, this.player.health + 12);
    this.player.respect += 8;
    this.stepCalendarMinutes(15);
    soundEngine.playCasinoWin();
    const isDui = this.player.bac >= 0.08;
    this.statusBanner = isDui
      ? `INTOXICATED (${this.player.bac.toFixed(2)}% BAC): Caution — driving risks DUI arrest!`
      : `Poured ${drinkName} (${this.player.bac.toFixed(2)}% BAC) · +12 HP & +8 Respect`;
    this.notify();
    return {
      success: true,
      message: `${drinkName} served! Blood Alcohol: ${this.player.bac.toFixed(2)}%${isDui ? ' (OVER 0.08 DUI LIMIT!)' : ''}`,
    };
  }

  public recordMiniGameResult(
    kind: 'bowling' | 'darts' | 'gun_range' | 'roller',
    score: number,
    payoutClean: number
  ): void {
    this.player.cleanCash += payoutClean;
    this.player.respect += Math.max(8, Math.round(score / 15));
    if (kind === 'bowling') {
      this.records.bowlingHighScore = Math.max(this.records.bowlingHighScore, score);
      if (score >= 10) this.records.bowlingStrikes += 1;
    } else if (kind === 'darts') {
      this.records.dartsHighScore = Math.max(this.records.dartsHighScore, score);
    } else if (kind === 'gun_range') {
      this.records.gunRangeHighScore = Math.max(this.records.gunRangeHighScore, score);
    } else if (kind === 'roller') {
      this.records.rollerTricks += 1;
    }
    soundEngine.playCasinoWin();
    this.notify();
  }

  public resolveRaceBet(
    trackType: 'horse' | 'dog',
    runnerName: string,
    odds: number,
    betType: 'win' | 'place',
    wager: number
  ): { success: boolean; won: boolean; winnerName: string; payout: number; message: string } {
    if (wager <= 0 || this.player.cleanCash < wager) {
      return { success: false, won: false, winnerName: '', payout: 0, message: 'Insufficient clean cash for track ticket.' };
    }
    this.player.cleanCash -= wager;
    this.sports.raceNumber += 1;
    const poolNames =
      trackType === 'horse'
        ? ['Neon Thunderbolt', 'Star Island Prince', 'Calle Ocho Comet', 'Biscayne Gold', 'Havana Clipper']
        : ['Viper Streak', 'Ocean Flash', 'Miami Bullet', 'El Toro Grey', 'Tropicana Dash'];
    const winProb = Math.min(0.6, (1 / Math.max(1.8, odds)) * 1.15);
    const placeProb = Math.min(0.82, winProb * 1.65);
    const roll = Math.random();
    const won = betType === 'win' ? roll < winProb : roll < placeProb;
    const otherNames = poolNames.filter((n) => n !== runnerName);
    const winnerName = won && betType === 'win' ? runnerName : otherNames[Math.floor(Math.random() * otherNames.length)];
    const mult = betType === 'win' ? odds : Math.max(1.4, parseFloat((odds * 0.45).toFixed(1)));
    const payout = won ? Math.round(wager * mult) : 0;
    if (won) {
      this.player.cleanCash += payout;
      this.player.respect += 20;
      soundEngine.playCasinoWin();
      soundEngine.playStadiumCheer();
    } else {
      soundEngine.playKeypadBeep(2);
    }
    this.sports.lastWinner = winnerName;
    this.sports.raceHistory.unshift(`Race #${this.sports.raceNumber} (${trackType.toUpperCase()}): ${winnerName}`);
    if (this.sports.raceHistory.length > 6) this.sports.raceHistory.length = 6;
    this.stepCalendarMinutes(20);
    this.notify();
    return {
      success: true,
      won,
      winnerName,
      payout,
      message: won
        ? `PHOTO FINISH! ${runnerName} cashed ${betType.toUpperCase()} ticket for $${payout.toLocaleString()}!`
        : `${winnerName} took the wire ahead of ${runnerName}. Better luck next post!`,
    };
  }

  public simulateFootballPlay(wagerTeam?: 'sharks' | 'tropics', wager = 0): { summary: string; payout: number } {
    if (wager > 0 && this.player.cleanCash < wager) {
      return { summary: 'Need clean cash to place stadium sportsbook bet.', payout: 0 };
    }
    if (wager > 0) this.player.cleanCash -= wager;
    const sharksDrive = Math.random();
    let deltaHome = 0;
    let deltaAway = 0;
    let playText = '';
    if (sharksDrive < 0.42) {
      deltaHome = 7;
      playText = 'TOUCHDOWN MIAMI SHARKS! 48-yd neon bomb down the sideline!';
      soundEngine.playStadiumCheer();
    } else if (sharksDrive < 0.62) {
      deltaHome = 3;
      playText = 'Sharks drill a 44-yard field goal through the uprights!';
    } else if (sharksDrive < 0.85) {
      deltaAway = 7;
      playText = 'Tropics break containment for a goal-line rushing TD!';
    } else {
      deltaAway = 3;
      playText = 'Tropics convert a 39-yard field goal before the two-minute warning.';
    }
    this.sports.footballHomeScore += deltaHome;
    this.sports.footballAwayScore += deltaAway;
    this.sports.footballQuarter = (this.sports.footballQuarter % 4) + 1;
    this.sports.footballClock = this.sports.footballQuarter === 4 ? '01:54' : '07:15';
    this.sports.footballStatus = playText;
    let payout = 0;
    if (wager > 0 && wagerTeam) {
      const sharksWonDrive = deltaHome > deltaAway;
      const won = (wagerTeam === 'sharks' && sharksWonDrive) || (wagerTeam === 'tropics' && !sharksWonDrive);
      if (won) {
        payout = Math.round(wager * 1.95);
        this.player.cleanCash += payout;
        this.player.respect += 16;
        soundEngine.playCashRegister();
      }
    }
    this.stepCalendarMinutes(25);
    this.notify();
    return {
      summary: `${playText}${payout > 0 ? ` Won $${payout.toLocaleString()}!` : ''}`,
      payout,
    };
  }

  public setStripClubVhs(tapeId: string, playing: boolean, laserLevel?: number): void {
    this.stripClubUpgrades.selectedVhsTape = tapeId;
    this.stripClubUpgrades.vhsPlaying = playing;
    if (typeof laserLevel === 'number') this.stripClubUpgrades.laserStageLevel = laserLevel;
    this.notify();
  }

  public addWantedStars(stars: number): void {
    if (this.isExitGraceActive()) return;
    if (this.isPrecinctImmune() && stars <= 2) return;
    this.player.wantedLevel = Math.min(5, this.player.wantedLevel + stars);
    soundEngine.updateSiren(this.player.wantedLevel);
    this.notify();
  }

  public completeMission(missionId: string): void {
    const mis = this.missions.find((m) => m.id === missionId);
    if (!mis || mis.completed) return;
    mis.completed = true;
    this.player.cleanCash += mis.rewardClean;
    this.player.dirtyCash += mis.rewardDirty;
    this.player.respect += mis.respectGain;
    soundEngine.playCasinoWin();
    const nextMis = this.missions.find((m) => !m.completed);
    this.activeMission = nextMis || null;
    if (this.missions.every((m) => m.completed)) {
      if (this.player.respect >= 600 && this.player.cleanCash >= 200000) {
        this.currentEndingUnlocked = 'kingpin';
      } else if (this.lieutenants.some((lt) => lt.status === 'mutinous')) {
        this.currentEndingUnlocked = 'betrayal';
      } else {
        this.currentEndingUnlocked = 'tycoon';
      }
    }
    this.notify();
  }

  public dateLoveInterest(loveId: string, giftPrice?: number): { success: boolean; message: string } {
    return this.performRomanceActivity(loveId, 'gift', giftPrice);
  }

  public performRomanceActivity(
    loveId: string,
    activity: 'coffee' | 'dinner' | 'yacht' | 'gift' | 'exclusive_evening',
    customCost?: number
  ): { success: boolean; message: string } {
    const love = this.loveInterests.find((l) => l.id === loveId);
    if (!love) return { success: false, message: 'Contact not found.' };

    const costMap = {
      coffee: 350,
      dinner: 1800,
      yacht: 4500,
      gift: customCost ?? 2500,
      exclusive_evening: 6000,
    };
    const gainMap = {
      coffee: 8,
      dinner: 14,
      yacht: 20,
      gift: 16,
      exclusive_evening: 25,
    };
    const cost = costMap[activity];
    const gain = gainMap[activity];
    if (this.player.cleanCash < cost) {
      return { success: false, message: `Need $${cost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= cost;
    this.stepCalendarMinutes(activity === 'coffee' ? 35 : 90);
    love.relationshipScore = Math.min(100, love.relationshipScore + gain);
    love.datesCompleted++;
    love.mood = love.relationshipScore >= 75 ? 'thrilled' : 'warm';
    if (love.relationshipScore > 80) love.status = 'partner';
    else if (love.relationshipScore > 50) love.status = 'dating';

    const rivals = this.loveInterests.filter((l) => l.id !== loveId && l.relationshipScore >= 70);
    let jealousyNote = '';
    if (rivals.length > 0 && activity !== 'coffee') {
      rivals.forEach((r) => {
        r.relationshipScore = Math.max(25, r.relationshipScore - 5);
        r.mood = 'jealous';
      });
      jealousyNote = ` (${rivals[0].name} caught wind of the night out: -5%)`;
    }

    love.dialogueHistory = [
      {
        coffee: `"Cortadito on Calle Ocho hits different with you, Tony. Let's move quiet this week."`,
        dinner: `"Ocean Drive candlelight and nobody dares look at our table. Here—I brought intel on City Hall."`,
        yacht: `"Cruising Biscayne toward Havana under the neon horizon—nobody touches us out here."`,
        gift: `"You know exactly how to spoil me, Tony. Keep climbing."`,
        exclusive_evening: `"Just us tonight behind the penthouse doors. Tomorrow the whole city bows."`,
      }[activity],
      ...love.dialogueHistory,
    ].slice(0, 5);

    if (love.id === 'love_valeria' && love.relationshipScore >= 70) {
      this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 1);
    }
    if (love.id === 'love_camila' && love.relationshipScore >= 60) {
      this.politics.scandalRisk = Math.max(0, this.politics.scandalRisk - 8);
    }

    soundEngine.playCasinoWin();
    this.notify();
    return {
      success: true,
      message: `${love.name} loved the ${activity.replace('_', ' ')}! Bond: ${love.relationshipScore}%${jealousyNote}`,
    };
  }

  // --- LIVE USD / CUBAN PESO (CUP) / OFFSHORE CHF CURRENCY EXCHANGE ---
  public tickFxMarkets(): void {
    const gov = this.politics.cubaGovernance;
    const gdpBias = gov ? (gov.gdpGrowthPct - 3.0) * -0.18 : 0;
    const crimePressure = gov ? (gov.crimeRatePct - 45) * 0.04 : 0;
    const freeTradeBonus = this.hasCubaDecree('free_trade_straits') ? -0.45 : 0;

    const cupDrift = (Math.random() - 0.48) * 1.15 + gdpBias + crimePressure + freeTradeBonus;
    const nextCup = parseFloat(Math.max(18.0, Math.min(48.0, this.currencyExchange.usdPerCup + cupDrift)).toFixed(2));
    const chfDrift = (Math.random() - 0.5) * 0.025 + (this.player.wantedLevel > 2 ? 0.008 : -0.003);
    const nextChf = parseFloat(Math.max(0.72, Math.min(1.12, this.currencyExchange.usdPerChf + chfDrift)).toFixed(3));

    const carmenBoost = this.loveInterests.some((l) => l.id === 'love_carmen' && l.relationshipScore >= 60);
    const spreadBase = this.hasPolicyBill('tax_haven') ? 1.1 : 2.2;
    this.currencyExchange.spreadPct = carmenBoost ? parseFloat((spreadBase * 0.6).toFixed(2)) : spreadBase;
    this.currencyExchange.usdPerCup = nextCup;
    this.currencyExchange.usdPerChf = nextChf;
    this.currencyExchange.historyUsdCup.push(nextCup);
    if (this.currencyExchange.historyUsdCup.length > 10) this.currencyExchange.historyUsdCup.shift();
    this.currencyExchange.historyUsdChf.push(nextChf);
    if (this.currencyExchange.historyUsdChf.length > 10) this.currencyExchange.historyUsdChf.shift();

    if (nextCup >= 35) {
      this.currencyExchange.lastHeadline = `Havana FX Surge: Peso weakened to ${nextCup.toFixed(2)} CUP/$1 — Ideal USD-to-CUP buy window`;
    } else if (nextCup <= 22.5) {
      this.currencyExchange.lastHeadline = `Strong Cuban Peso (${nextCup.toFixed(2)} CUP/$1) — Convert CUP back into USD for arbitrage profit!`;
    } else {
      this.currencyExchange.lastHeadline = `Zurich-Miami Cable Steady: 1 USD = ${nextCup.toFixed(2)} CUP · ${nextChf.toFixed(3)} CHF Offshore`;
    }
  }

  public exchangeCurrency(from: CurrencyCode, to: CurrencyCode, amount: number): { success: boolean; message: string } {
    if (from === to) return { success: false, message: 'Select two different currencies to swap.' };
    if (!Number.isFinite(amount) || amount <= 0) return { success: false, message: 'Enter a valid positive amount.' };

    const spreadMult = 1 - this.currencyExchange.spreadPct / 100;
    const toUsdValue = (code: CurrencyCode, amt: number): number => {
      if (code === 'USD') return amt;
      if (code === 'CUP') return amt / this.currencyExchange.usdPerCup;
      return amt / this.currencyExchange.usdPerChf;
    };
    const fromUsdValue = (code: CurrencyCode, usd: number): number => {
      if (code === 'USD') return usd;
      if (code === 'CUP') return usd * this.currencyExchange.usdPerCup;
      return usd * this.currencyExchange.usdPerChf;
    };

    if (from === 'USD' && this.player.cleanCash < amount) {
      return { success: false, message: 'Insufficient Clean USD balance.' };
    }
    if (from === 'CUP' && this.currencyExchange.cubanPesos < amount) {
      return { success: false, message: 'Insufficient Cuban Peso (CUP) balance.' };
    }
    if (from === 'CHF' && this.currencyExchange.offshoreChf < amount) {
      return { success: false, message: 'Insufficient Offshore CHF reserve.' };
    }

    // Zone arbitrage bonus when swapping CUP in Havana or Offshore CHF in Miami
    const zoneBonus =
      (this.worldZone === 'cuba' && (from === 'USD' || to === 'CUP')) ||
      (this.worldZone === 'mainland' && to === 'CHF')
        ? 1.035
        : 1.0;

    const usdGross = toUsdValue(from, amount);
    const outAmount = Math.max(1, Math.round(fromUsdValue(to, usdGross * spreadMult * zoneBonus)));

    if (from === 'USD') this.player.cleanCash -= Math.round(amount);
    else if (from === 'CUP') this.currencyExchange.cubanPesos -= Math.round(amount);
    else this.currencyExchange.offshoreChf -= Math.round(amount);

    if (to === 'USD') this.player.cleanCash += outAmount;
    else if (to === 'CUP') this.currencyExchange.cubanPesos += outAmount;
    else this.currencyExchange.offshoreChf += outAmount;

    this.player.respect += Math.min(20, Math.floor(usdGross / 2000));
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Exchanged ${Math.round(amount).toLocaleString()} ${from} → ${outAmount.toLocaleString()} ${to} (${this.currencyExchange.spreadPct}% desk spread).`,
    };
  }

  public wireDirtyToOffshore(dirtyUsdAmount: number): { success: boolean; message: string } {
    const amt = Math.round(dirtyUsdAmount);
    if (amt <= 0 || this.player.dirtyCash < amt) {
      return { success: false, message: 'Insufficient Dirty Cash for offshore cable wire.' };
    }
    const fee = this.hasPolicyBill('tax_haven') ? 0.1 : 0.16;
    this.player.dirtyCash -= amt;
    const chfCredited = Math.max(1, Math.round(amt * (1 - fee) * this.currencyExchange.usdPerChf));
    this.currencyExchange.offshoreChf += chfCredited;
    this.player.respect += Math.min(35, Math.floor(amt / 2500));
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Cable cleared! $${amt.toLocaleString()} Dirty wired into ${chfCredited.toLocaleString()} CHF Zurich Offshore.`,
    };
  }

  // --- COLLECTIBLE VHS TAPES & MULTI-CHAPTER CRT THEATER ---
  public unlockVhsTape(tapeId: string): { unlockedNow: boolean; tape?: VhsTapeItem } {
    const tape = this.vhsTapes.find((t) => t.id === tapeId);
    if (!tape || tape.unlocked) return { unlockedNow: false, tape };
    tape.unlocked = true;
    this.player.respect += 45;
    this.player.cleanCash += 1500;
    soundEngine.playSalvageFound();
    this.statusBanner = `COLLECTIBLE VHS FOUND: "${tape.title}" unlocked for Theater playback (+$1,500 & +45 Respect)!`;
    this.notify();
    return { unlockedNow: true, tape };
  }

  public watchVhsChapter(tapeId: string, chapterIndex: number): void {
    const tape = this.vhsTapes.find((t) => t.id === tapeId);
    if (!tape || !tape.unlocked) return;
    if (!tape.watchedChapters.includes(chapterIndex)) {
      tape.watchedChapters.push(chapterIndex);
      this.player.respect += 15;
      this.stepCalendarMinutes(25);
      this.notify();
    }
  }

  public resolveVhsChapterChoice(
    tapeId: string,
    chapterIndex: number,
    optionIndex: number
  ): { success: boolean; message: string } {
    const tape = this.vhsTapes.find((t) => t.id === tapeId);
    const ch = tape?.chapters[chapterIndex];
    const opt = ch?.choicePrompt?.options[optionIndex];
    if (!tape || !ch || !opt) return { success: false, message: 'Scene branch unavailable.' };
    if (opt.rewardClean) this.player.cleanCash += opt.rewardClean;
    if (opt.rewardRespect) this.player.respect += opt.rewardRespect;
    if (!tape.watchedChapters.includes(chapterIndex)) tape.watchedChapters.push(chapterIndex);
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: opt.outcome };
  }

  // --- REAL-TIME 3D GIRLFRIEND COMPANION SIMULATOR ---
  public getActiveCompanion(): LoveInterest | null {
    if (!this.companion.activePartnerId) return null;
    return this.loveInterests.find((l) => l.id === this.companion.activePartnerId) || null;
  }

  public setActiveCompanion(partnerId: string, followMode: CompanionState['followMode'] = 'follow'): { success: boolean; message: string } {
    const partner = this.loveInterests.find((l) => l.id === partnerId);
    if (!partner) return { success: false, message: 'Partner not found.' };
    this.companion.activePartnerId = partner.id;
    this.companion.followMode = followMode;
    this.companion.lastBanter =
      partner.id === 'love_carmen'
        ? 'Carmen steps into the sun beside you: "Show me how you own Biscayne Bay today, Tony."'
        : partner.id === 'love_valeria'
          ? 'Valeria adjusts her sunglasses: "Stay close—nobody touches us when we ride together."'
          : 'Camila slips her reporter notebook into her clutch: "Lead the way, Señor Montana."';
    soundEngine.playCasinoCard();
    this.statusBanner = `${partner.name} is now accompanying you in the 3D world!`;
    this.notify();
    return { success: true, message: `${partner.name} joined you (${followMode.replace('_', ' ')}).` };
  }

  public setCompanionFollowMode(mode: CompanionState['followMode']): void {
    this.companion.followMode = mode;
    soundEngine.playKeypadBeep(2);
    this.notify();
  }

  public dismissCompanion(): void {
    const active = this.getActiveCompanion();
    this.companion.activePartnerId = null;
    this.companion.activeDateSpot = null;
    if (active) {
      this.statusBanner = `${active.name} headed back to the suite—call anytime on the Brick Phone.`;
    }
    soundEngine.playCasinoCard();
    this.notify();
  }

  public completeCompanionDateSpot(spotTitle: string, bondGain: number, costClean: number): { success: boolean; message: string } {
    const partner = this.getActiveCompanion();
    if (!partner) return { success: false, message: 'Invite a girlfriend to accompany you first!' };
    if (this.player.cleanCash < costClean) {
      return { success: false, message: `Need $${costClean.toLocaleString()} clean cash for ${spotTitle}.` };
    }
    this.player.cleanCash -= costClean;
    partner.relationshipScore = Math.min(100, partner.relationshipScore + bondGain);
    partner.datesCompleted += 1;
    partner.mood = 'thrilled';
    if (partner.relationshipScore >= 80) partner.status = 'partner';
    else if (partner.relationshipScore >= 50) partner.status = 'dating';
    const memory = `${spotTitle} (${this.clock.month}/${this.clock.day}/86 · +${bondGain}% Bond)`;
    this.companion.sharedMemories = [memory, ...this.companion.sharedMemories].slice(0, 8);
    this.companion.lastBanter = `"I'll remember ${spotTitle} for a long time, Tony."`;
    this.player.health = this.player.maxHealth;
    this.player.respect += 30;
    this.stepCalendarMinutes(65);
    soundEngine.playCasinoWin();
    this.notify();
    return {
      success: true,
      message: `Shared ${spotTitle} with ${partner.name}! Bond rose to ${partner.relationshipScore}% (+30 Respect).`,
    };
  }

  public adjustLieutenantCut(ltId: string, newCut: number): void {
    const lt = this.lieutenants.find((l) => l.id === ltId);
    if (!lt) return;
    lt.cutPercentage = newCut;
    if (newCut >= 15) {
      lt.loyalty = Math.min(100, lt.loyalty + 12);
      lt.status = 'active';
    } else if (newCut < 8) {
      lt.loyalty = Math.max(0, lt.loyalty - 15);
      if (lt.loyalty < 30) lt.status = 'mutinous';
    }
    this.notify();
  }

  public tradeStock(symbol: string, shares: number, isBuy: boolean): boolean {
    const stock = this.stocks.find((s) => s.symbol === symbol);
    if (!stock) return false;
    const totalCost = Math.round(stock.price * shares);
    if (isBuy) {
      if (this.player.cleanCash < totalCost) return false;
      this.player.cleanCash -= totalCost;
      stock.ownedShares += shares;
    } else {
      if (stock.ownedShares < shares) return false;
      stock.ownedShares -= shares;
      this.player.cleanCash += totalCost;
    }
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public tradeContraband(itemId: string, qty: number, isBuy: boolean): boolean {
    const item = this.contraband.find((c) => c.id === itemId);
    if (!item) return false;
    if (isBuy) {
      const cost = item.buyPrice * qty;
      if (this.player.dirtyCash < cost && this.player.cleanCash < cost) return false;
      if (this.player.dirtyCash >= cost) this.player.dirtyCash -= cost;
      else this.player.cleanCash -= cost;
      item.currentStock += qty;
    } else {
      if (item.currentStock < qty) return false;
      item.currentStock -= qty;
      const freeTradeMult = this.hasCubaDecree('free_trade_straits') ? 1.35 : 1;
      const earnings = Math.round(item.sellPrice * qty * freeTradeMult);
      this.player.dirtyCash += earnings;
      this.player.respect += Math.floor(earnings / 3000);
      if (!this.isPrecinctImmune() && Math.random() < item.riskFactor * 0.4) {
        this.addWantedStars(1);
      }
    }
    soundEngine.playCashRegister();
    this.notify();
    return true;
  }

  public blendDrugBatch(sourceId: string): { success: boolean; message: string } {
    const pure = this.contraband.find((c) => c.id === sourceId);
    const streetCut = this.contraband.find((c) => c.id === 'coke_cut');
    if (!pure || pure.currentStock < 1) {
      return { success: false, message: 'Need at least 1 unit of stock to step on & process.' };
    }
    const fee = 950;
    if (this.player.cleanCash < fee && this.player.dirtyCash < fee) {
      return { success: false, message: `Lab reagents require $${fee} cash.` };
    }
    if (this.player.dirtyCash >= fee) this.player.dirtyCash -= fee;
    else this.player.cleanCash -= fee;

    pure.currentStock -= 1;
    const yieldQty = sourceId === 'coke_uncut' ? 4 : 3;
    if (streetCut) {
      streetCut.currentStock += yieldQty;
    }
    this.player.respect += 18;
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Stepped on 1x ${pure.name} -> Synthesized +${yieldQty} high-demand Street Bundles!`,
    };
  }

  // --- 6-TRACK CAREER PROGRESSION ---
  public certifyCareer(trackId: CareerTrackId): { success: boolean; message: string } {
    const track = this.careers.find((c) => c.id === trackId);
    if (!track) return { success: false, message: 'Career track not found.' };
    if (track.certified) return { success: true, message: 'Already licensed for this career.' };
    if (this.player.cleanCash < track.certCost) {
      return { success: false, message: `Certification fee requires $${track.certCost.toLocaleString()} clean cash.` };
    }
    this.player.cleanCash -= track.certCost;
    track.certified = true;
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: `Credential issued for ${track.title}! First shifts unlocked.` };
  }

  public workCareerShift(trackId: CareerTrackId, performanceScore = 1): { success: boolean; message: string } {
    const track = this.careers.find((c) => c.id === trackId);
    if (!track) return { success: false, message: 'Career track not found.' };
    if (!track.certified) return { success: false, message: 'Obtain your professional license first.' };

    const rankMult = 1 + track.rankIndex * 0.45;
    const clampedPerf = Math.max(0.7, Math.min(1.6, performanceScore));
    const pay = Math.round(track.basePayClean * rankMult * clampedPerf);
    this.player.cleanCash += pay;
    this.player.respect += 14 + track.rankIndex * 5;
    track.shiftsCompleted += 1;
    track.xp += Math.round(45 * clampedPerf);

    let promoNote = '';
    const nextThreshold = (track.rankIndex + 1) * 100;
    if (track.rankIndex < 3 && track.xp >= nextThreshold) {
      track.rankIndex += 1;
      promoNote = ` PROMOTED to ${track.rankTitles[track.rankIndex]}!`;
      soundEngine.playCasinoWin();
    } else {
      soundEngine.playCashRegister();
    }

    if (track.id === 'trauma_surgeon') {
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 40);
    } else if (track.id === 'havana_diplomat' && this.politics.cubaGovernance) {
      this.politics.cubaGovernance.approvalPct = Math.min(99, this.politics.cubaGovernance.approvalPct + 3);
    } else if (track.id === 'precinct_consultant' && this.player.wantedLevel > 0) {
      this.player.wantedLevel = Math.max(0, this.player.wantedLevel - 1);
      soundEngine.updateSiren(this.player.wantedLevel);
    }

    this.stepCalendarMinutes(65);
    this.statusBanner = `${track.rankTitles[track.rankIndex]} Shift: +$${pay.toLocaleString()} Clean${promoNote}`;
    this.notify();
    return {
      success: true,
      message: `Completed shift at ${track.employer} as ${track.rankTitles[track.rankIndex]} for +$${pay.toLocaleString()} Clean Cash.${promoNote}`,
    };
  }

  // --- PERSONAL AIRCRAFT HANGAR ---
  public selectHangarAircraft(aircraftId: string): { success: boolean; message: string } {
    const veh = this.vehicles.find((v) => v.id === aircraftId && (v.type === 'plane' || v.type === 'heli'));
    if (!veh) return { success: false, message: 'Aircraft not found in MIA Hangar catalog.' };
    if (!veh.owned) {
      return { success: false, message: `Purchase ${veh.name} first before prepping it in your hangar bay.` };
    }
    this.hangar.selectedAircraftId = veh.id;
    this.hangar.aircraftColorHex = veh.color;
    this.activeVehicleId = veh.id;
    this.currentVehicleName = veh.name;
    this.vehicleHealth = veh.health;
    this.vehicleMaxHealth = veh.maxHealth;
    soundEngine.playCasinoWin();
    this.notify();
    return { success: true, message: `${veh.name} prepped and towed onto ${this.hangar.deploySpot.replace('_', ' ').toUpperCase()}!` };
  }

  public resprayHangarAircraft(colorHex: string): { success: boolean; message: string } {
    const cost = 2400;
    const veh = this.vehicles.find((v) => v.id === this.hangar.selectedAircraftId);
    if (!veh) return { success: false, message: 'No aircraft selected.' };
    if (this.player.cleanCash < cost) return { success: false, message: `Need $${cost.toLocaleString()} clean cash for aviation paint.` };
    this.player.cleanCash -= cost;
    veh.color = colorHex;
    this.hangar.aircraftColorHex = colorHex;
    soundEngine.playCashRegister();
    this.notify();
    return { success: true, message: `${veh.name} repainted in custom 1986 Hangar livery!` };
  }

  public repairActiveHangarAircraft(): { success: boolean; message: string } {
    const veh = this.vehicles.find((v) => v.id === this.hangar.selectedAircraftId);
    if (!veh) return { success: false, message: 'Select an aircraft first.' };
    const pilotRank = this.careers.find((c) => c.id === 'commercial_pilot')?.rankIndex || 0;
    const cost = Math.max(400, 1600 - pilotRank * 300);
    if (this.player.cleanCash < cost) return { success: false, message: `Overhaul requires $${cost.toLocaleString()} clean cash.` };
    this.player.cleanCash -= cost;
    veh.health = veh.maxHealth;
    this.vehicleHealth = veh.maxHealth;
    this.vehicleMaxHealth = veh.maxHealth;
    this.vehicleFireLevel = 0;
    this.vehicleDamageZone = null;
    soundEngine.playCashRegister();
    this.notify();
    return { success: true, message: `${veh.name} airframe & turbines overhauled to 100% integrity (-$${cost.toLocaleString()})!` };
  }

  public setHangarDeploySpot(spot: HangarState['deploySpot']): void {
    this.hangar.deploySpot = spot;
    soundEngine.playKeypadBeep(4);
    this.notify();
  }

  public cycleWeapon(dir = 1): void {
    const keys = Object.keys(this.player.weapons);
    const nextIdx = (keys.indexOf(this.player.activeWeapon) + dir + keys.length) % keys.length;
    this.player.activeWeapon = keys[nextIdx];
    soundEngine.playCasinoCard();
    this.notify();
  }

  public setQualityMode(mode: GraphicsQuality): void {
    this.qualityMode = mode;
    this.notify();
  }

  public setWeather(weather: WeatherType): void {
    this.weather = weather;
    this.notify();
  }

  public setTouchControlsMode(mode: TouchControlsMode): void {
    this.touchControlsMode = mode;
    this.notify();
  }

  public cycleCameraMode(): void {
    const modes: CameraMode[] = ['overhead', 'chase', 'first_person', 'free'];
    const idx = modes.indexOf(this.cameraMode);
    this.cameraMode = modes[(idx + 1) % modes.length];
    soundEngine.playKeypadBeep(4);
    this.notify();
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    soundEngine.playKeypadBeep(4);
    this.notify();
  }

  public setWorldZone(zone: WorldZone): void {
    if (this.worldZone === zone) return;
    this.worldZone = zone;
    this.statusBanner = zone === 'cuba' ? 'Arrived in Greater Havana, Cuba' : 'Returned to Mainland Miami & Biscayne';
    this.notify();
  }

  public hasSavedProgress(): boolean {
    try {
      return Boolean(localStorage.getItem('vice_syndicate_save_v1'));
    } catch {
      return false;
    }
  }

  public resetEmpireProgress(): void {
    try {
      localStorage.removeItem('vice_syndicate_save_v1');
    } catch {
      // Ignore storage error
    }
    this.player = {
      health: 100,
      maxHealth: 100,
      armor: 100,
      maxArmor: 100,
      cleanCash: 12500,
      dirtyCash: 35000,
      respect: 180,
      notoriety: 25,
      wantedLevel: 0,
      bac: 0,
      outfit: 'white_suit',
      ownedOutfits: ['white_suit', 'tuxedo', 'hawaiian', 'vest'],
      activeWeapon: 'pistol',
      weapons: JSON.parse(JSON.stringify(INITIAL_WEAPONS)) as Record<string, Weapon>,
      bankDeposit: 25000,
      totalKills: 0,
      turfControlled: 2,
      totalShotsFired: 0,
      totalShotsHit: 0,
    };
    this.vehicles = JSON.parse(JSON.stringify(INITIAL_VEHICLES)) as VehicleData[];
    this.activeVehicleId = 'veh_cheetah';
    this.currentVehicleName = "Cheetah '86 V12";
    this.properties = JSON.parse(JSON.stringify(INITIAL_PROPERTIES)) as Property[];
    this.accountants = JSON.parse(JSON.stringify(INITIAL_ACCOUNTANTS)) as StaffAccountant[];
    this.enforcers = JSON.parse(JSON.stringify(INITIAL_ENFORCERS)) as StaffEnforcer[];
    this.bodyguards = JSON.parse(JSON.stringify(INITIAL_BODYGUARDS)) as BodyguardUnit[];
    this.politics = JSON.parse(JSON.stringify(INITIAL_POLITICS)) as PoliticalState;
    this.turfTerritories = JSON.parse(JSON.stringify(INITIAL_TURF)) as TurfTerritory[];
    this.lieutenants = JSON.parse(JSON.stringify(INITIAL_LIEUTENANTS)) as Lieutenant[];
    this.loveInterests = JSON.parse(JSON.stringify(INITIAL_LOVE_INTERESTS)) as LoveInterest[];
    this.missions = JSON.parse(JSON.stringify(INITIAL_MISSIONS)) as Mission[];
    this.activeMission = this.missions[0];
    this.contraband = JSON.parse(JSON.stringify(INITIAL_CONTRABAND)) as ContrabandItem[];
    this.stocks = JSON.parse(JSON.stringify(INITIAL_STOCKS)) as StockAsset[];
    this.careers = JSON.parse(JSON.stringify(INITIAL_CAREERS)) as CareerRecord[];
    this.hangar = {
      selectedAircraftId: 'plane_cessna',
      aircraftColorHex: '#f8fafc',
      deploySpot: 'mia_apron',
    };
    this.vehicleHealth = 100;
    this.vehicleMaxHealth = 100;
    this.vehicleFireLevel = 0;
    this.vehicleDamageZone = null;
    this.zoneTransitPrompt = null;
    this.currencyExchange = {
      cubanPesos: 120000,
      offshoreChf: 8500,
      usdPerCup: 28.5,
      usdPerChf: 0.89,
      spreadPct: 2.2,
      historyUsdCup: [27.2, 27.9, 28.1, 28.8, 28.5],
      historyUsdChf: [0.91, 0.9, 0.88, 0.89, 0.89],
      lastHeadline: 'Biscayne & Havana FX Desk Open: Peso floats near 28.50 CUP/$1',
    };
    this.vhsTapes = JSON.parse(JSON.stringify(INITIAL_VHS_TAPES)) as VhsTapeItem[];
    this.companion = {
      activePartnerId: null,
      followMode: 'follow',
      activeDateSpot: null,
      lastBanter: '',
      sharedMemories: [],
    };
    this.staffLogs = [];
    this.currentEndingUnlocked = null;
    this.saveToStorage();
    this.notify();
  }

  public cycleTvChannel(): TvBroadcastInfo {
    const channels: TvChannel[] = ['action', 'romance', 'sports', 'weather'];
    const idx = channels.indexOf(this.activeTvChannel);
    this.activeTvChannel = channels[(idx + 1) % channels.length];
    soundEngine.playKeypadBeep(3);
    this.notify();
    return this.getTvBroadcastInfo();
  }

  public getTvBroadcastInfo(): TvBroadcastInfo {
    return TV_CHANNELS.find((c) => c.channel === this.activeTvChannel) || TV_CHANNELS[0];
  }

  public recordRomanceInteraction(partnerId: string, intimacyDelta: number, respectDelta: number, statusNote: string): void {
    const partner = this.loveInterests.find((l) => l.id === partnerId);
    if (partner) {
      partner.relationshipScore = Math.min(100, partner.relationshipScore + intimacyDelta);
      partner.datesCompleted = (partner.datesCompleted || 0) + 1;
      partner.mood = 'warm';
    }
    this.player.respect += respectDelta;
    this.player.health = this.player.maxHealth;
    this.player.armor = this.player.maxArmor;
    this.statusBanner = statusNote;
    soundEngine.playCasinoWin();
    this.notify();
  }

  public setControlPreset(preset: ControlPreset): void {
    this.controlPreset = preset;
    if (preset === 'touch_split') this.touchControlsMode = 'always';
    soundEngine.playCasinoCard();
    this.notify();
  }

  public setCameraSensitivity(sens: number): void {
    this.cameraSensitivity = Math.max(0.4, Math.min(2, sens));
    this.notify();
  }

  public setInvertY(invert: boolean): void {
    this.invertY = invert;
    this.notify();
  }

  public triggerBankHeist(): { success: boolean; payout: number; message: string } {
    if (this.bankHeistCooldown > 0) {
      return {
        success: false,
        payout: 0,
        message: `SunBank Vault lockdown active (${this.bankHeistCooldown}s remaining)`,
      };
    }
    const payout = 35000 + Math.floor(Math.random() * 25000);
    this.player.dirtyCash += payout;
    this.player.respect += 45;
    this.player.notoriety = Math.min(100, this.player.notoriety + 18);
    this.bankHeistCooldown = 90;
    this.addWantedStars(3);
    soundEngine.playExplosion();
    soundEngine.playCashRegister();
    this.statusBanner = `VAULT BREACHED! Seized $${payout.toLocaleString()} dirty cash — Escape the Vice Police!`;
    this.notify();
    return { success: true, payout, message: this.statusBanner };
  }

  public playLeisure(
    kind: 'fishing' | 'job_bank' | 'job_dock' | 'bowling' | 'skating' | 'bar' | 'dance'
  ): { success: boolean; message: string } {
    this.stepCalendarMinutes(35);
    if (kind === 'fishing') {
      const catchVal = Math.floor(Math.random() * 850) + 350;
      this.player.cleanCash += catchVal;
      this.player.respect += 10;
      soundEngine.playCasinoWin();
      this.notify();
      return {
        success: true,
        message: `Reeled in prized Biscayne Bay marlin! Auctioned for $${catchVal.toLocaleString()} clean cash (+10 Respect)!`,
      };
    }
    if (kind === 'job_bank' || kind === 'job_dock') {
      const wage = kind === 'job_bank' ? 1400 : 1100;
      this.player.cleanCash += wage;
      this.player.respect += 14;
      soundEngine.playCashRegister();
      this.notify();
      return {
        success: true,
        message: `Completed honest shift as ${
          kind === 'job_bank' ? 'Commercial Bank Auditor' : 'Dock Freight Master'
        } for $${wage.toLocaleString()}!`,
      };
    }
    const cost = 150;
    if (this.player.cleanCash < cost) return { success: false, message: 'Need $150 clean cash for admission.' };
    this.player.cleanCash -= cost;
    this.player.health = Math.min(this.player.maxHealth, this.player.health + 35);
    this.player.respect += 25;
    soundEngine.playCasinoWin();
    this.notify();
    const labelMap: Record<string, string> = {
      bowling: 'Rolled strikes at Biscayne Lanes with your syndicate crew',
      skating: 'Grooved at Neon Palms Roller Skating Rink to 1986 synth wave',
      bar: 'Enjoyed aged Havana Club rum & live Latin jazz at the waterfront bar',
      dance: 'Took over the center dance floor under Babylon laser spotlights',
    };
    return {
      success: true,
      message: `${labelMap[kind] || 'Enjoyed luxury leisure'} — +35 Health & +25 Respect!`,
    };
  }

  public upgradeTurfDefense(turfId: string): { success: boolean; message: string } {
    const turf = this.turfTerritories.find((t) => t.id === turfId);
    if (!turf) return { success: false, message: 'Sector territory not found.' };
    if (turf.controlPercent < 100) {
      return {
        success: false,
        message: 'Attain 100% syndicate control before establishing permanent defense fortification.',
      };
    }
    const cost = 25000;
    if (this.player.cleanCash < cost) {
      return {
        success: false,
        message: 'Need $25,000 clean cash for automated syndicate defense patrols.',
      };
    }
    this.player.cleanCash -= cost;
    turf.defended = true;
    this.player.respect += 40;
    soundEngine.playCashRegister();
    this.notify();
    return {
      success: true,
      message: `Fortified ${turf.name}! Automated syndicate armed patrols deployed. Territory is permanently locked from rival cartel takeovers.`,
    };
  }

  public saveToStorage(): void {
    try {
      const data = {
        player: this.player,
        vehicles: this.vehicles,
        activeVehicleId: this.activeVehicleId,
        properties: this.properties,
        stripClubUpgrades: this.stripClubUpgrades,
        accountants: this.accountants,
        enforcers: this.enforcers,
        bodyguards: this.bodyguards,
        politics: this.politics,
        clock: this.clock,
        turfTerritories: this.turfTerritories,
        contraband: this.contraband,
        lieutenants: this.lieutenants,
        loveInterests: this.loveInterests,
        missions: this.missions,
        stocks: this.stocks,
        scuba: this.scuba,
        sports: this.sports,
        records: this.records,
        careers: this.careers,
        hangar: this.hangar,
        currencyExchange: this.currencyExchange,
        vhsTapes: this.vhsTapes,
        companion: this.companion,
        militaryBase: this.militaryBase,
        qualityMode: this.qualityMode,
        weather: this.weather,
        touchControlsMode: this.touchControlsMode,
        cameraMode: this.cameraMode,
        controlPreset: this.controlPreset,
        cameraSensitivity: this.cameraSensitivity,
        invertY: this.invertY,
        precinctImmunityUntil: this.precinctImmunityUntil,
        timestamp: Date.now(),
      };
      localStorage.setItem('vice_syndicate_save_v1', JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  public loadFromStorage(): void {
    try {
      const saved = localStorage.getItem('vice_syndicate_save_v1');
      if (!saved) return;
      const data = JSON.parse(saved);
      if (data && data.player) {
        const mergedWeapons: Record<string, Weapon> = {};
        const savedWeapons = data.player.weapons || {};
        Object.keys(INITIAL_WEAPONS).forEach((k) => {
          const base = INITIAL_WEAPONS[k];
          const savedW = savedWeapons[k] || {};
          mergedWeapons[k] = {
            ...base,
            ...savedW,
            ammo: typeof savedW.ammo === 'number' && Number.isFinite(savedW.ammo) ? savedW.ammo : base.ammo,
            range: typeof savedW.range === 'number' && Number.isFinite(savedW.range) ? savedW.range : base.range,
            spread: typeof savedW.spread === 'number' && Number.isFinite(savedW.spread) ? savedW.spread : base.spread,
            pellets: typeof savedW.pellets === 'number' && Number.isFinite(savedW.pellets) ? savedW.pellets : base.pellets,
            recoil: typeof savedW.recoil === 'number' && Number.isFinite(savedW.recoil) ? savedW.recoil : base.recoil,
          };
        });
        this.player = {
          ...this.player,
          ...data.player,
          wantedLevel: 0,
          bac: typeof data.player.bac === 'number' ? data.player.bac : 0,
          totalShotsFired: typeof data.player.totalShotsFired === 'number' ? data.player.totalShotsFired : 0,
          totalShotsHit: typeof data.player.totalShotsHit === 'number' ? data.player.totalShotsHit : 0,
          ownedOutfits: Array.isArray(data.player.ownedOutfits)
            ? data.player.ownedOutfits
            : this.player.ownedOutfits,
          weapons: mergedWeapons,
        };
        if (Array.isArray(data.vehicles)) {
          this.vehicles = INITIAL_VEHICLES.map((baseVeh) => {
            const savedVeh = data.vehicles.find((v: VehicleData) => v.id === baseVeh.id);
            return savedVeh ? { ...baseVeh, ...savedVeh } : baseVeh;
          });
        }
        if (data.activeVehicleId) {
          this.activeVehicleId = data.activeVehicleId;
          this.currentVehicleName = this.getActiveVehicleSpec().name;
        }
        if (Array.isArray(data.properties)) {
          this.properties = INITIAL_PROPERTIES.map((baseProp) => {
            const savedProp = data.properties.find((p: Property) => p.id === baseProp.id);
            if (!savedProp) return baseProp;
            return {
              ...baseProp,
              ...savedProp,
              stashCleanCash:
                typeof savedProp.stashCleanCash === 'number' && Number.isFinite(savedProp.stashCleanCash)
                  ? savedProp.stashCleanCash
                  : baseProp.stashCleanCash,
              stashDirtyCash:
                typeof savedProp.stashDirtyCash === 'number' && Number.isFinite(savedProp.stashDirtyCash)
                  ? savedProp.stashDirtyCash
                  : baseProp.stashDirtyCash,
            };
          });
        }
        if (data.stripClubUpgrades) {
          this.stripClubUpgrades = { ...this.stripClubUpgrades, ...data.stripClubUpgrades };
        }
        if (Array.isArray(data.accountants)) {
          this.accountants = INITIAL_ACCOUNTANTS.map((baseAcc) => {
            const savedAcc = data.accountants.find((a: StaffAccountant) => a.id === baseAcc.id);
            return savedAcc ? { ...baseAcc, ...savedAcc } : baseAcc;
          });
        }
        if (Array.isArray(data.enforcers)) {
          this.enforcers = INITIAL_ENFORCERS.map((baseEnf) => {
            const savedEnf = data.enforcers.find((e: StaffEnforcer) => e.id === baseEnf.id);
            return savedEnf ? { ...baseEnf, ...savedEnf } : baseEnf;
          });
        }
        if (Array.isArray(data.bodyguards)) {
          this.bodyguards = INITIAL_BODYGUARDS.map((baseBg) => {
            const savedBg = data.bodyguards.find((b: BodyguardUnit) => b.id === baseBg.id);
            return savedBg ? { ...baseBg, ...savedBg } : baseBg;
          });
        }
        if (data.politics) {
          this.politics = {
            ...INITIAL_POLITICS,
            ...data.politics,
            pacFunds: typeof data.politics.pacFunds === 'number' ? data.politics.pacFunds : 0,
            officials: INITIAL_POLITICS.officials.map((baseOff) => {
              const savedOff = data.politics.officials?.find((o: { id: string }) => o.id === baseOff.id);
              return savedOff ? { ...baseOff, ...savedOff } : baseOff;
            }),
            endorsements: INITIAL_POLITICS.endorsements.map((baseEnd) => {
              const savedEnd = data.politics.endorsements?.find((e: { id: string }) => e.id === baseEnd.id);
              return savedEnd ? { ...baseEnd, ...savedEnd } : baseEnd;
            }),
            bills: INITIAL_POLITICS.bills.map((baseBill) => {
              const savedBill = data.politics.bills?.find((b: { id: string }) => b.id === baseBill.id);
              return savedBill ? { ...baseBill, ...savedBill } : baseBill;
            }),
            cubaActions: INITIAL_POLITICS.cubaActions.map((baseAct) => {
              const savedAct = data.politics.cubaActions?.find((c: { id: string }) => c.id === baseAct.id);
              return savedAct ? { ...baseAct, ...savedAct } : baseAct;
            }),
            cubaGovernance: data.politics.cubaGovernance
              ? {
                  ...INITIAL_POLITICS.cubaGovernance!,
                  ...data.politics.cubaGovernance,
                  budgets: {
                    ...INITIAL_POLITICS.cubaGovernance!.budgets,
                    ...(data.politics.cubaGovernance.budgets || {}),
                  },
                  decrees: INITIAL_POLITICS.cubaGovernance!.decrees.map((baseDec) => {
                    const savedDec = data.politics.cubaGovernance?.decrees?.find((d: { id: string }) => d.id === baseDec.id);
                    return savedDec ? { ...baseDec, ...savedDec } : baseDec;
                  }),
                }
              : JSON.parse(JSON.stringify(INITIAL_POLITICS.cubaGovernance)) as CubaGovernanceState,
          };
        }
        if (data.clock && typeof data.clock.totalMinutes === 'number') {
          this.clock = { ...this.clock, ...data.clock };
        }
        if (Array.isArray(data.turfTerritories)) {
          this.turfTerritories = INITIAL_TURF.map((baseT) => {
            const savedT = data.turfTerritories.find((t: TurfTerritory) => t.id === baseT.id);
            return savedT ? { ...baseT, ...savedT } : baseT;
          });
        }
        if (Array.isArray(data.contraband)) {
          this.contraband = INITIAL_CONTRABAND.map((baseC) => {
            const savedC = data.contraband.find((c: ContrabandItem) => c.id === baseC.id);
            return savedC ? { ...baseC, ...savedC } : baseC;
          });
        }
        if (Array.isArray(data.careers)) {
          this.careers = INITIAL_CAREERS.map((baseCar) => {
            const savedCar = data.careers.find((c: CareerRecord) => c.id === baseCar.id);
            return savedCar ? { ...baseCar, ...savedCar } : baseCar;
          });
        }
        if (data.hangar) {
          this.hangar = { ...this.hangar, ...data.hangar };
        }
        if (data.currencyExchange) {
          this.currencyExchange = { ...this.currencyExchange, ...data.currencyExchange };
        }
        if (Array.isArray(data.vhsTapes)) {
          this.vhsTapes = INITIAL_VHS_TAPES.map((baseT) => {
            const savedT = data.vhsTapes.find((t: VhsTapeItem) => t.id === baseT.id);
            return savedT
              ? {
                  ...baseT,
                  unlocked: Boolean(savedT.unlocked),
                  watchedChapters: Array.isArray(savedT.watchedChapters) ? savedT.watchedChapters : [],
                }
              : baseT;
          });
        }
        if (data.companion) {
          this.companion = { ...this.companion, ...data.companion };
        }
        if (data.lieutenants) this.lieutenants = data.lieutenants;
        if (Array.isArray(data.loveInterests)) {
          this.loveInterests = INITIAL_LOVE_INTERESTS.map((baseL) => {
            const savedL = data.loveInterests.find((l: LoveInterest) => l.id === baseL.id);
            return savedL ? { ...baseL, ...savedL } : baseL;
          });
        }
        if (data.missions) this.missions = data.missions;
        if (data.stocks) this.stocks = data.stocks;
        if (data.scuba) this.scuba = { ...this.scuba, ...data.scuba, isDiving: false };
        if (data.sports) this.sports = { ...this.sports, ...data.sports };
        if (data.records) this.records = { ...this.records, ...data.records };
        if (data.militaryBase) {
          this.militaryBase = { ...this.militaryBase, ...data.militaryBase, trespassing: false, alarmActive: false };
        }
        if (data.qualityMode) this.qualityMode = data.qualityMode;
        if (data.weather) this.weather = data.weather;
        if (data.touchControlsMode) this.touchControlsMode = data.touchControlsMode;
        if (data.cameraMode) this.cameraMode = data.cameraMode;
        if (data.controlPreset) this.controlPreset = data.controlPreset;
        if (typeof data.cameraSensitivity === 'number') this.cameraSensitivity = data.cameraSensitivity;
        if (typeof data.invertY === 'boolean') this.invertY = data.invertY;
        if (typeof data.precinctImmunityUntil === 'number') this.precinctImmunityUntil = data.precinctImmunityUntil;
        if (data.timestamp) {
          const offlineSeconds = Math.min(86400, (Date.now() - data.timestamp) / 1000);
          if (offlineSeconds > 60) {
            let offlineIncome = 0;
            this.properties.forEach((p) => {
              if (p.owned) offlineIncome += Math.floor((p.incomeRate / 60) * (offlineSeconds / 60));
            });
            if (offlineIncome > 0) this.player.cleanCash += offlineIncome;
          }
        }
      }
    } catch {
      // Ignore corrupt save
    }
  }
}

export const gameState = new GameStateStore();
