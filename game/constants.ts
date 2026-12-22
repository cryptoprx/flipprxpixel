import { BiomeId, CharacterId } from './types';

export const GAME_WIDTH_BASE = 160;
export const GAME_HEIGHT = 144;

export const GRAVITY = 850;
export const PLAYER_SPEED = 145;
export const PLAYER_ACCEL = 1550;
export const PLAYER_FRICTION = 1750;
export const AIR_FRICTION = 320;
export const JUMP_VELOCITY = -325;
export const DOUBLE_JUMP_VELOCITY = -285;
export const BOUNCE_PAD_VELOCITY = -435;
export const DASH_SPEED = 290;
export const DASH_DURATION = 0.18;
export const DASH_COOLDOWN = 0.75;
export const COYOTE_TIME = 0.18;
export const JUMP_BUFFER = 0.22;
export const MAX_FALL_SPEED = 480;
export const MAX_PARTICLES = 180;
export const FIXED_DT = 1 / 60;

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  roleTitle: string;
  shortLabel: string;
  color: string;
  abilityName: string;
  abilityHint: string;
  passiveHint: string;
  quips: [string, string, string];
  stats: { speed: number; jump: number; power: number };
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  guy1: {
    id: 'guy1',
    name: 'FLIP',
    roleTitle: 'CLASSIC',
    shortLabel: 'FLP',
    color: '#60A5FA',
    abilityName: 'SHADOW DASH + DBL JUMP',
    abilityHint: 'A×2: Double Jump  |  B / SHIFT: Invincible Dash',
    passiveHint: '+25% Longer Overdrive Helmet',
    quips: ['we flip', 'we flip', 'we Flipping'],
    stats: { speed: 3, jump: 5, power: 3 },
  },
  guy2: {
    id: 'guy2',
    name: 'TURBO',
    roleTitle: 'SPEEDSTER',
    shortLabel: 'TRB',
    color: '#4ADE80',
    abilityName: 'TURBO AIR-SLIDE',
    abilityHint: 'B in Air (or Hold Jump): 2× Turbo Boost + Speed Land',
    passiveHint: '+35% Run Speed & FLIP Token Magnet',
    quips: ['pump it', 'too fast', 'we Flipping'],
    stats: { speed: 5, jump: 4, power: 2 },
  },
  guy3: {
    id: 'guy3',
    name: 'TANK',
    roleTitle: 'SLAMMER',
    shortLabel: 'TNK',
    color: '#FB923C',
    abilityName: 'METEOR SLAM',
    abilityHint: 'B in Air (or Hold Jump): Quake Slam (2× Boss DMG!)',
    passiveHint: 'Smashes Crates & Shockwaves Bear-Bots',
    quips: ['bear crush', 'green wall', 'we Flipping'],
    stats: { speed: 2, jump: 3, power: 5 },
  },
};

export interface StageLore {
  title: string;
  subtitle: string;
}

export const STAGE_LORE: Record<number, StageLore> = {
  1: { title: 'GREEN DISTRICT', subtitle: 'FLIP THE GRID BACK!' },
  2: { title: 'SKYLINE RUN', subtitle: 'RIDE THE BULL RAILS!' },
  3: { title: 'CANDLE TOWERS', subtitle: 'CLIMB THE GREEN WALL!' },
  4: { title: 'DUMP CANYON', subtitle: 'SURVIVE THE BEAR DIP!' },
  5: { title: "VIPER'S VAULT", subtitle: 'BREAK THE BEAR WALL!' },
  6: { title: 'DARKNET ENTRY', subtitle: 'OUTRUN RUG PHANTOMS!' },
  7: { title: 'NEON ALLEY', subtitle: 'HACK THE DATA GRID!' },
  8: { title: 'MIDNIGHT SPIRES', subtitle: 'BREACH THE HIGH WALL!' },
  9: { title: 'MAGMA BRIDGE', subtitle: 'CROSS THE RED SEA!' },
  10: { title: 'CITADEL OF REKTUS', subtitle: 'END THE RED CANDLE!' },
};

export interface BiomePalette {
  id: BiomeId;
  label: string;
  skyStops: [string, string, string, string];
  hasStars: boolean;
  hasEmbers: boolean;
  cloudMain: string;
  cloudHighlight: string;
  cloudShadow: string;
  mountainMain: string;
  mountainCap: string;
  chartLineColor: string;
  hillMain: string;
  windowLit: string;
  windowAlt: string;
  bushMain: string;
  bushHighlight: string;
  bushDark: string;
  groundTop: string;
  groundMid: string;
  groundBase: string;
  groundHighlight: string;
  brickBase: string;
  brickFace: string;
  brickHighlight: string;
  brickMortar: string;
  pipeLight: string;
  pipeMid: string;
  pipeDark: string;
  wickGlow: string;
}

export const BIOMES: Record<BiomeId, BiomePalette> = {
  day: {
    id: 'day',
    label: 'THE GREEN DISTRICT',
    skyStops: ['#0F2942', '#155E75', '#0D9488', '#6EE7B7'],
    hasStars: false,
    hasEmbers: false,
    cloudMain: '#CCFBF1',
    cloudHighlight: '#F0FDFA',
    cloudShadow: '#5EEAD4',
    mountainMain: '#1E293B',
    mountainCap: '#334155',
    chartLineColor: '#4ADE80',
    hillMain: '#0F172A',
    windowLit: '#FDE047',
    windowAlt: '#34D399',
    bushMain: '#1E293B',
    bushHighlight: '#4ADE80',
    bushDark: '#0F172A',
    groundTop: '#10B981',
    groundMid: '#334155',
    groundBase: '#1E293B',
    groundHighlight: '#6EE7B7',
    brickBase: '#1E293B',
    brickFace: '#334155',
    brickHighlight: '#38BDF8',
    brickMortar: '#0F172A',
    pipeLight: '#86EFAC',
    pipeMid: '#22C55E',
    pipeDark: '#15803D',
    wickGlow: '#FEF08A',
  },
  sunset: {
    id: 'sunset',
    label: 'DUMP CANYON',
    skyStops: ['#260C38', '#7E1D56', '#D9480F', '#FBBF24'],
    hasStars: false,
    hasEmbers: false,
    cloudMain: '#FED7AA',
    cloudHighlight: '#FEF3C7',
    cloudShadow: '#FB923C',
    mountainMain: '#3B0764',
    mountainCap: '#F97316',
    chartLineColor: '#FACC15',
    hillMain: '#2E1065',
    windowLit: '#FDE047',
    windowAlt: '#FB923C',
    bushMain: '#431407',
    bushHighlight: '#F59E0B',
    bushDark: '#1C0A00',
    groundTop: '#F59E0B',
    groundMid: '#451A03',
    groundBase: '#271005',
    groundHighlight: '#FDE047',
    brickBase: '#451A03',
    brickFace: '#78350F',
    brickHighlight: '#FBBF24',
    brickMortar: '#1C0A00',
    pipeLight: '#FDE047',
    pipeMid: '#EA580C',
    pipeDark: '#9A3412',
    wickGlow: '#FEF9C3',
  },
  night: {
    id: 'night',
    label: 'DARKNET ALLEY',
    skyStops: ['#040612', '#0B132B', '#172554', '#2E1065'],
    hasStars: true,
    hasEmbers: false,
    cloudMain: '#1E1B4B',
    cloudHighlight: '#3730A3',
    cloudShadow: '#0F172A',
    mountainMain: '#0F172A',
    mountainCap: '#38BDF8',
    chartLineColor: '#22D3EE',
    hillMain: '#0B1120',
    windowLit: '#22D3EE',
    windowAlt: '#E879F9',
    bushMain: '#1E1B4B',
    bushHighlight: '#22D3EE',
    bushDark: '#090D1F',
    groundTop: '#818CF8',
    groundMid: '#1E1B4B',
    groundBase: '#0F172A',
    groundHighlight: '#22D3EE',
    brickBase: '#1E1B4B',
    brickFace: '#312E81',
    brickHighlight: '#C084FC',
    brickMortar: '#09091A',
    pipeLight: '#67E8F9',
    pipeMid: '#0891B2',
    pipeDark: '#164E63',
    wickGlow: '#E879F9',
  },
  volcano: {
    id: 'volcano',
    label: 'CITADEL OF REKTUS',
    skyStops: ['#09040A', '#2A0813', '#68101D', '#B91C1C'],
    hasStars: false,
    hasEmbers: true,
    cloudMain: '#451A2B',
    cloudHighlight: '#7F1D1D',
    cloudShadow: '#1F0910',
    mountainMain: '#18181B',
    mountainCap: '#EF4444',
    chartLineColor: '#EF4444',
    hillMain: '#14080C',
    windowLit: '#EF4444',
    windowAlt: '#F97316',
    bushMain: '#27272A',
    bushHighlight: '#EF4444',
    bushDark: '#09090B',
    groundTop: '#EF4444',
    groundMid: '#27272A',
    groundBase: '#09090B',
    groundHighlight: '#FACC15',
    brickBase: '#18181B',
    brickFace: '#27272A',
    brickHighlight: '#EF4444',
    brickMortar: '#09090B',
    pipeLight: '#FCA5A5',
    pipeMid: '#DC2626',
    pipeDark: '#7F1D1D',
    wickGlow: '#FDE047',
  },
};

export function getBiomeForStage(stageNum: number): BiomeId {
  if (stageNum <= 3) return 'day';
  if (stageNum <= 5) return 'sunset';
  if (stageNum <= 8) return 'night';
  return 'volcano';
}
