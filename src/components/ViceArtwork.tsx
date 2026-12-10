/**
 * Bespoke 1980s Vice-Noir Painted Artwork Registry, Multi-Layer Character Portraits & Weapon Hardware
 * Zero external URLs; crisp painted GTA-cover visuals paired with multi-tone SVG artwork for mobile & desktop.
 */

import React, { useState } from 'react';

export const VICE_ARTWORK = {
  tonyPortrait: '/src/assets/images/portrait_tony_montana_1796643896746.jpg',
  titleSkyline: '/src/assets/images/title_vice_skyline_1796566805069.jpg',
  starMansion: '/src/assets/images/mansion_star_island_1796566807172.jpg',
  babylonClub: '/src/assets/images/babylon_club_casino_1796566809507.jpg',
  bedroomRomance: '/src/assets/images/cutscene_bedroom_romance_1796643895393.jpg',
  havanaMalecon: '/src/assets/images/havana_malecon_vista_1796643895814.jpg',
  havanaCastillo: '/src/assets/images/havana_castillo_harbor_1796736105818.jpg',
  havanaCapitolio: '/src/assets/images/havana_capitolio_plaza_1796736108873.jpg',
  gunshipHelicopter: '/src/assets/images/vice_gunship_helicopter_1796736108987.jpg',
  stealthSubmarine: '/src/assets/images/biscayne_stealth_submarine_1796736108239.jpg',
  empireHub: '/src/assets/images/empire_hub_showcase_1796736108543.jpg',
  fortBiscayne: '/src/assets/images/fort_biscayne_raid_1796643896599.jpg',
  biscayneMarina: '/src/assets/images/biscayne_marina_reef_1796643897008.jpg',
  commerceStrip: '/src/assets/images/vice_commerce_strip_1796643897037.jpg',
  battleTank: '/src/assets/images/battle_tank_depot_1796738105389.jpg',
  havanaPalacio: '/src/assets/images/havana_palacio_presidente_1796738104836.jpg',
  personalHangar: '/src/assets/images/personal_jet_hangar_1796738104282.jpg',
} as const;

interface SafeViceImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeViceImage: React.FC<SafeViceImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'VICE SYNDICATE · 1986',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-fuchsia-950 via-slate-900 to-cyan-950 flex items-center justify-center p-3 text-center"
        role="img"
        aria-label={alt}
      >
        <span className="text-[11px] font-display font-bold uppercase tracking-widest text-pink-300/90">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface PortraitProps {
  characterId: string;
  size?: number;
  className?: string;
}

const PORTRAIT_THEMES: Record<
  string,
  {
    bgFrom: string;
    bgMid: string;
    bgTo: string;
    rim: string;
    skinLight: string;
    skinShadow: string;
    hair: string;
    hairHighlight: string;
    suitLight: string;
    suitShadow: string;
    shirt: string;
    glasses?: boolean;
    earring?: boolean;
    lipstick?: boolean;
    mustache?: boolean;
    glamHair?: boolean;
    monogram: string;
    label: string;
  }
> = {
  tony: {
    bgFrom: '#ff2a85',
    bgMid: '#7e22ce',
    bgTo: '#0f172a',
    rim: '#00f0ff',
    skinLight: '#e3a67f',
    skinShadow: '#9a5b3c',
    hair: '#141418',
    hairHighlight: '#334155',
    suitLight: '#f8fafc',
    suitShadow: '#94a3b8',
    shirt: '#be123c',
    glasses: true,
    mustache: true,
    monogram: 'TM',
    label: 'Tony Montana',
  },
  lt_manny: {
    bgFrom: '#f59e0b',
    bgMid: '#9d174d',
    bgTo: '#141126',
    rim: '#fbbf24',
    skinLight: '#d8966e',
    skinShadow: '#8d5134',
    hair: '#1f1815',
    hairHighlight: '#57433a',
    suitLight: '#334155',
    suitShadow: '#0f172a',
    shirt: '#ec4899',
    glasses: true,
    mustache: true,
    monogram: 'MR',
    label: 'Manny "The Hammer" Ray',
  },
  vicente_gato: {
    bgFrom: '#f59e0b',
    bgMid: '#9d174d',
    bgTo: '#141126',
    rim: '#fbbf24',
    skinLight: '#d8966e',
    skinShadow: '#8d5134',
    hair: '#1f1815',
    hairHighlight: '#57433a',
    suitLight: '#334155',
    suitShadow: '#0f172a',
    shirt: '#ec4899',
    glasses: true,
    mustache: true,
    monogram: 'VG',
    label: 'Vicente "El Gato"',
  },
  victoria_sterling: {
    bgFrom: '#059669',
    bgMid: '#1e293b',
    bgTo: '#090d16',
    rim: '#34d399',
    skinLight: '#f1c2a3',
    skinShadow: '#b07858',
    hair: '#e2e8f0',
    hairHighlight: '#ffffff',
    suitLight: '#047857',
    suitShadow: '#064e3b',
    shirt: '#fef3c7',
    earring: true,
    lipstick: true,
    glamHair: true,
    monogram: 'VS',
    label: 'Victoria Sterling',
  },
  lt_gina: {
    bgFrom: '#10b981',
    bgMid: '#1e3a5f',
    bgTo: '#0b1120',
    rim: '#34d399',
    skinLight: '#eab694',
    skinShadow: '#a66d4d',
    hair: '#2a1610',
    hairHighlight: '#7c4532',
    suitLight: '#db2777',
    suitShadow: '#831843',
    shirt: '#fdf2f8',
    earring: true,
    lipstick: true,
    glamHair: true,
    monogram: 'GM',
    label: 'Gina Montana-Ross',
  },
  lt_carlos: {
    bgFrom: '#06b6d4',
    bgMid: '#1e293b',
    bgTo: '#090d16',
    rim: '#22d3ee',
    skinLight: '#cf8e67',
    skinShadow: '#854b2c',
    hair: '#111827',
    hairHighlight: '#475569',
    suitLight: '#475569',
    suitShadow: '#1e293b',
    shirt: '#facc15',
    glasses: true,
    monogram: 'CO',
    label: 'Carlos Ortiz',
  },
  lt_alberto: {
    bgFrom: '#ef4444',
    bgMid: '#581c38',
    bgTo: '#12080d',
    rim: '#fb7185',
    skinLight: '#c48662',
    skinShadow: '#7b482e',
    hair: '#64748b',
    hairHighlight: '#cbd5e1',
    suitLight: '#27272a',
    suitShadow: '#09090b',
    shirt: '#991b1b',
    glasses: true,
    mustache: true,
    monogram: 'AG',
    label: 'Alberto "The Shark" Gomez',
  },
  love_carmen: {
    bgFrom: '#ec4899',
    bgMid: '#6b21a8',
    bgTo: '#160922',
    rim: '#f472b6',
    skinLight: '#f1c2a3',
    skinShadow: '#b07858',
    hair: '#facc15',
    hairHighlight: '#fef9c3',
    suitLight: '#9333ea',
    suitShadow: '#4c1d95',
    shirt: '#fef3c7',
    earring: true,
    lipstick: true,
    glamHair: true,
    monogram: 'CH',
    label: 'Carmen Hastings',
  },
  love_valeria: {
    bgFrom: '#a855f7',
    bgMid: '#be185d',
    bgTo: '#120921',
    rim: '#e879f9',
    skinLight: '#dfa47e',
    skinShadow: '#935839',
    hair: '#1f1210',
    hairHighlight: '#6b3e33',
    suitLight: '#f43f5e',
    suitShadow: '#881337',
    shirt: '#ffe4e6',
    earring: true,
    lipstick: true,
    glamHair: true,
    monogram: 'VC',
    label: 'Valeria Cruz',
  },
  love_camila: {
    bgFrom: '#06b6d4',
    bgMid: '#7c3aed',
    bgTo: '#0f172a',
    rim: '#22d3ee',
    skinLight: '#e5b592',
    skinShadow: '#9b6446',
    hair: '#3b1d14',
    hairHighlight: '#9a5841',
    suitLight: '#e11d48',
    suitShadow: '#881337',
    shirt: '#fef08a',
    earring: true,
    lipstick: true,
    glamHair: true,
    monogram: 'CN',
    label: 'Camila Navarro',
  },
};

export const CharacterPortrait: React.FC<PortraitProps> = ({
  characterId,
  size = 56,
  className = '',
}) => {
  const [photoFailed, setPhotoFailed] = useState(false);
  const theme = PORTRAIT_THEMES[characterId] || PORTRAIT_THEMES.tony;

  // Bespoke GTA-cover painted raster portrait for Tony Montana
  if (characterId === 'tony' && !photoFailed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative rounded-xl shrink-0 overflow-hidden border border-pink-400/60 shadow-[0_0_16px_rgba(255,42,133,0.35)] bg-slate-950 ${className}`}
      >
        <img
          src={VICE_ARTWORK.tonyPortrait}
          alt={theme.label}
          referrerPolicy="no-referrer"
          onError={() => setPhotoFailed(true)}
          className="w-full h-full object-cover object-[50%_14%]"
        />
        <div className="absolute inset-0 ring-1 ring-inset ring-white/15 pointer-events-none rounded-xl" />
      </div>
    );
  }

  const uid = `${characterId}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      className={`rounded-xl shrink-0 border border-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.55)] ${className}`}
      role="img"
      aria-label={`1980s Vice-noir portrait of ${theme.label}`}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.bgFrom} />
          <stop offset="52%" stopColor={theme.bgMid} />
          <stop offset="100%" stopColor={theme.bgTo} />
        </linearGradient>
        <linearGradient id={`skin-${uid}`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor={theme.skinLight} />
          <stop offset="72%" stopColor={theme.skinLight} />
          <stop offset="100%" stopColor={theme.skinShadow} />
        </linearGradient>
        <linearGradient id={`suit-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.suitLight} />
          <stop offset="100%" stopColor={theme.suitShadow} />
        </linearGradient>
        <linearGradient id={`lens-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="48%" stopColor="#1e1b4b" />
          <stop offset="82%" stopColor="#ff2a85" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id={`sun-${uid}`} cx="50%" cy="40%" r="42%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
          <stop offset="55%" stopColor={theme.rim} stopOpacity="0.18" />
          <stop offset="100%" stopColor={theme.rim} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Painted Sunset & Skyline Noir Backdrop */}
      <rect width="96" height="96" fill={`url(#bg-${uid})`} />
      <circle cx="48" cy="40" r="36" fill={`url(#sun-${uid})`} />
      {/* Distant Neon City Skyline Bars */}
      <path
        d="M0 72 L8 72 L8 54 L16 54 L16 64 L22 64 L22 48 L30 48 L30 72 L66 72 L66 50 L74 50 L74 61 L82 61 L82 44 L90 44 L90 72 L96 72 L96 96 L0 96 Z"
        fill="#070a12"
        fillOpacity="0.42"
      />
      <rect x="0" y="65" width="96" height="1.5" fill={theme.rim} fillOpacity="0.5" />
      <rect x="0" y="70" width="96" height="1" fill="#fbbf24" fillOpacity="0.35" />

      {/* Back Hair Volume for Glam Silhouettes */}
      {theme.glamHair && (
        <path
          d="M25 38 C22 52 24 68 30 74 L66 74 C72 68 74 52 71 38 C68 18 28 18 25 38 Z"
          fill={theme.hair}
          stroke="#090d16"
          strokeWidth="1.2"
        />
      )}

      {/* Broad-Shouldered 80s Jacket + Painterly Chiaroscuro Lapels */}
      <path
        d="M10 96 L18 68 L48 61 L78 68 L86 96 Z"
        fill={`url(#suit-${uid})`}
        stroke="#090d16"
        strokeWidth="1.4"
      />
      {/* Open Silk Collar Shirt */}
      <path d="M35 65 L48 89 L61 65 Z" fill={theme.shirt} stroke="#090d16" strokeWidth="1" />
      {/* Gold Necklace Chain */}
      <path
        d="M40 65 Q48 76 56 65"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Crisp Painterly Lapel Shadows & Rim Highlights */}
      <path d="M30 66 L43 87 L37 64 Z" fill="#090d16" fillOpacity="0.34" />
      <path d="M66 66 L53 87 L59 64 Z" fill="#090d16" fillOpacity="0.34" />
      <path d="M18 68 L35 65" stroke={theme.rim} strokeWidth="1.2" strokeOpacity="0.65" />
      <path d="M78 68 L61 65" stroke="#fbbf24" strokeWidth="1.2" strokeOpacity="0.55" />

      {/* Sculpted Neck with Chin Cast Shadow */}
      <rect x="41" y="52" width="14" height="17" rx="4" fill={`url(#skin-${uid})`} />
      <path d="M41 54 Q48 60 55 54 L55 59 Q48 63 41 59 Z" fill={theme.skinShadow} fillOpacity="0.6" />

      {/* Hair Back Silhouette */}
      <ellipse cx="48" cy="34" rx="19" ry="19" fill={theme.hair} />

      {/* Sculpted Jawline & Cheekbones */}
      <path
        d="M33 34 C33 21 63 21 63 34 L62 46 C61 55 54 60 48 60 C42 60 35 55 34 46 Z"
        fill={`url(#skin-${uid})`}
        stroke="#090d16"
        strokeWidth="1.2"
      />
      {/* Painterly Side-Lit Cheek Shadow & Rim */}
      <path
        d="M54 32 C58 37 59 49 51 57 C56 54 61 50 61 44 L62 34 Z"
        fill={theme.skinShadow}
        fillOpacity="0.45"
      />
      <path d="M35 37 L35 46" stroke={theme.rim} strokeWidth="1.1" strokeOpacity="0.55" strokeLinecap="round" />

      {/* 80s Pompadour / Glam Hair Sweep with Specular Highlights */}
      {theme.glamHair ? (
        <>
          <path
            d="M29 36 C30 16 67 16 67 36 C60 27 49 24 38 28 C33 30 31 33 29 36 Z"
            fill={theme.hair}
            stroke="#090d16"
            strokeWidth="1.1"
          />
          <path
            d="M36 24 Q48 19 59 25"
            stroke={theme.hairHighlight}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
        </>
      ) : (
        <>
          <path
            d="M31 35 C31 17 65 16 66 34 C58 26 42 25 31 35 Z"
            fill={theme.hair}
            stroke="#090d16"
            strokeWidth="1.1"
          />
          <path
            d="M37 23 Q49 20 59 24"
            stroke={theme.hairHighlight}
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
        </>
      )}

      {/* Gold Hoop Earrings */}
      {theme.earring && (
        <>
          <circle cx="32" cy="46" r="2.8" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="64" cy="46" r="2.8" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        </>
      )}

      {/* Aviator Shades with Neon Horizon Reflections OR Detailed Eyes */}
      {theme.glasses ? (
        <g>
          <path
            d="M34 36 Q41 34 46 37 L45 43 Q40 45 35 42 Z"
            fill={`url(#lens-${uid})`}
            stroke="#fbbf24"
            strokeWidth="1.3"
          />
          <path
            d="M50 37 Q55 34 62 36 L61 42 Q56 45 51 43 Z"
            fill={`url(#lens-${uid})`}
            stroke="#fbbf24"
            strokeWidth="1.3"
          />
          <line x1="46" y1="37" x2="50" y2="37" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="36" y1="38" x2="43" y2="41" stroke="#00f0ff" strokeWidth="1.1" strokeOpacity="0.8" />
          <line x1="52" y1="38" x2="59" y2="41" stroke="#ff2a85" strokeWidth="1.1" strokeOpacity="0.8" />
        </g>
      ) : (
        <g>
          <ellipse cx="41" cy="39" rx="3" ry="1.9" fill="#f8fafc" />
          <ellipse cx="55" cy="39" rx="3" ry="1.9" fill="#f8fafc" />
          <circle cx="41.2" cy="39" r="1.5" fill="#1e293b" />
          <circle cx="55.2" cy="39" r="1.5" fill="#1e293b" />
          <circle cx="41.8" cy="38.4" r="0.5" fill="#ffffff" />
          <circle cx="55.8" cy="38.4" r="0.5" fill="#ffffff" />
          <path d="M36 35 Q41 32.5 45 35" stroke={theme.hair} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M51 35 Q55 32.5 60 35" stroke={theme.hair} strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* Nose Shadow */}
      <path d="M48 39 L47 46 L50 47" fill="none" stroke={theme.skinShadow} strokeWidth="1.2" strokeLinecap="round" />

      {/* Mustache Accent for Classic Mob Lieutenants */}
      {theme.mustache && (
        <path d="M42 49 Q48 47 54 49" stroke={theme.hair} strokeWidth="1.9" strokeLinecap="round" fill="none" />
      )}

      {/* Expressive Mouth / Glam Lipstick */}
      {theme.lipstick ? (
        <path d="M42.5 51 Q48 54.5 53.5 51 Q48 52.5 42.5 51 Z" fill="#e11d48" stroke="#881337" strokeWidth="0.6" />
      ) : (
        <path d="M43 52 Q48 54 53 51.5" stroke="#5c2817" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      )}

      {/* Subtle Noir Inner Frame */}
      <rect x="0.75" y="0.75" width="94.5" height="94.5" rx="11" fill="none" stroke={theme.rim} strokeOpacity="0.35" strokeWidth="1.5" />
    </svg>
  );
};

export const WeaponIllustration: React.FC<{
  type: 'pistol' | 'uzi' | 'shotgun' | 'm16' | 'knife' | 'fists' | 'speargun';
  className?: string;
}> = ({ type, className = '' }) => {
  return (
    <svg viewBox="0 0 88 38" className={`w-14 h-6 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="gunSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="45%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="gunGrip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="100%" stopColor="#291206" />
        </linearGradient>
        <linearGradient id="chromeBlade" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="55%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {type === 'pistol' && (
        <g>
          {/* Slide & Barrel */}
          <rect x="18" y="8" width="46" height="8.5" rx="1.5" fill="url(#gunSteel)" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="21" y1="10" x2="60" y2="10" stroke="#f8fafc" strokeOpacity="0.55" strokeWidth="1" />
          {/* Sight & Ejection Port */}
          <rect x="59" y="6.5" width="3" height="2" fill="#e2e8f0" />
          <rect x="36" y="8.5" width="9" height="2.5" fill="#0f172a" />
          {/* Wood/Grip & Trigger Guard */}
          <path d="M20 16.5 L33 16.5 L28 32 L15.5 32 Z" fill="url(#gunGrip)" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M33 16.5 L42 16.5 L41 22 L31.5 22" fill="none" stroke="#94a3b8" strokeWidth="1.3" />
          <path d="M35.5 16.5 Q37 19.5 35 20.5" fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
        </g>
      )}

      {type === 'uzi' && (
        <g>
          {/* Receiver & Barrel */}
          <rect x="14" y="8" width="42" height="10.5" rx="1.5" fill="url(#gunSteel)" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="56" y="10.5" width="14" height="4.5" rx="1" fill="#334155" />
          <line x1="17" y1="10.5" x2="52" y2="10.5" stroke="#cbd5e1" strokeOpacity="0.5" strokeWidth="1" />
          {/* Vertical Stick Magazine & Grip */}
          <rect x="27" y="18.5" width="9" height="15.5" rx="1" fill="#1e293b" stroke="#64748b" strokeWidth="0.7" />
          <rect x="16" y="18.5" width="7.5" height="9.5" rx="1" fill="#334155" />
          <rect x="6" y="10" width="8" height="4" rx="1" fill="#475569" />
        </g>
      )}

      {type === 'shotgun' && (
        <g>
          {/* Long Barrel & Tube */}
          <rect x="18" y="10" width="60" height="4.5" rx="1" fill="url(#gunSteel)" />
          <rect x="34" y="14.5" width="38" height="3.2" rx="1" fill="#334155" />
          {/* Pump Forend & Walnut Stock */}
          <rect x="36" y="14" width="21" height="5.5" rx="1.2" fill="url(#gunGrip)" stroke="#0f172a" strokeWidth="0.6" />
          <path d="M6 15.5 L24 12 L25 18 L17 28 L4 26 Z" fill="url(#gunGrip)" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="22" y="11" width="15" height="7" rx="1" fill="#1e293b" />
        </g>
      )}

      {type === 'm16' && (
        <g>
          {/* Receiver & Barrel + Flash Hider */}
          <rect x="20" y="11" width="44" height="6.5" rx="1" fill="url(#gunSteel)" />
          <rect x="64" y="12.5" width="15" height="3" rx="0.6" fill="#334155" />
          <path d="M79 12 L82 12 L82 16 L79 16 Z" fill="#0f172a" />
          {/* Carry Handle & Front Sight */}
          <path d="M27 7 L43 7 L45 11 L25 11 Z" fill="#1e293b" stroke="#64748b" strokeWidth="0.7" />
          <polygon points="64,12.5 67,8 69,12.5" fill="#475569" />
          {/* Buttstock, Curved Magazine & Grip */}
          <path d="M4 13 L20 12.5 L20 21.5 L4 24.5 Z" fill="#1e293b" />
          <path d="M38 17.5 L45 17.5 L50 31.5 L42.5 32.5 Z" fill="#334155" stroke="#94a3b8" strokeWidth="0.6" />
          <path d="M25 17.5 L31.5 17.5 L28 27 L22 27 Z" fill="#0f172a" />
        </g>
      )}

      {type === 'knife' && (
        <g>
          {/* Gleaming Clip-Point Blade & Fuller */}
          <path
            d="M32 14 L74 11 L82 16.5 L68 21.5 L32 21.5 Z"
            fill="url(#chromeBlade)"
            stroke="#0f172a"
            strokeWidth="0.8"
          />
          <line x1="36" y1="16.5" x2="68" y2="15.5" stroke="#1e293b" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="35" y1="14.5" x2="73" y2="12" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="0.9" />
          {/* Brass Crossguard & Knurled Grip */}
          <rect x="28" y="10" width="4.5" height="15.5" rx="1.2" fill="#fbbf24" stroke="#78350f" strokeWidth="0.6" />
          <rect x="8" y="14.5" width="20" height="6.8" rx="2" fill="url(#gunGrip)" stroke="#0f172a" strokeWidth="0.7" />
          <line x1="12" y1="15.5" x2="12" y2="20.5" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="17" y1="15.5" x2="17" y2="20.5" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="22" y1="15.5" x2="22" y2="20.5" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
        </g>
      )}

      {type === 'fists' && (
        <g>
          {/* Brawler Brass-Wrapped Fist */}
          <rect x="24" y="10" width="36" height="19" rx="7" fill="#e2a67d" stroke="#0f172a" strokeWidth="1" />
          <line x1="33" y1="11" x2="33" y2="22" stroke="#9a5b3c" strokeWidth="1.2" />
          <line x1="42" y1="11" x2="42" y2="22" stroke="#9a5b3c" strokeWidth="1.2" />
          <line x1="51" y1="11" x2="51" y2="22" stroke="#9a5b3c" strokeWidth="1.2" />
          <rect x="22" y="13" width="40" height="5" rx="2.5" fill="none" stroke="#fbbf24" strokeWidth="2.2" />
          <rect x="29" y="24" width="24" height="7" rx="3" fill="#be123c" stroke="#0f172a" strokeWidth="0.8" />
        </g>
      )}

      {type === 'speargun' && (
        <g>
          {/* Pneumatic Harpoon Barrel & Barbed Spear */}
          <rect x="18" y="13.5" width="40" height="5" rx="1.5" fill="#0ea5e9" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="58" y1="16" x2="80" y2="16" stroke="url(#chromeBlade)" strokeWidth="2.2" />
          <polygon points="78,12.5 86,16 78,19.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.7" />
          <path d="M22 18.5 L31 18.5 L27 31 L18 31 Z" fill="url(#gunGrip)" stroke="#0f172a" strokeWidth="0.8" />
          <circle cx="54" cy="12" r="2.2" fill="#facc15" />
        </g>
      )}
    </svg>
  );
};

export const BabylonCrest: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="babylonGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#ff2a85" />
        <stop offset="100%" stopColor="#00f0ff" />
      </linearGradient>
    </defs>
    <polygon points="32,4 58,20 50,56 14,56 6,20" fill="none" stroke="url(#babylonGold)" strokeWidth="3.5" />
    <circle cx="32" cy="30" r="10" fill="none" stroke="#fde047" strokeWidth="2.5" />
    <path d="M18 46 Q32 36 46 46" fill="none" stroke="#ff2a85" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
