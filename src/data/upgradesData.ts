import type { GadgetCategory, GadgetItem } from './cosmosData';

export type GadgetCategoryFilter = GadgetCategory;
export type { GadgetCategory, GadgetItem };

export type DestinationId = 'starlight' | 'sunset' | 'neotokyo' | 'sakura';
export type IntroQualityId = 'eco' | 'balanced' | 'cinema';
export type SynthVoiceId = 'musicbox' | 'bell' | 'marimba' | 'pad';

export interface DoorDestination {
  id: DestinationId;
  label: string;
  jpLabel: string;
  skyTop: number;
  skyMid: number;
  skyHorizon: number;
  portalColor: number;
  nebulaTint: number;
}

export const DOOR_DESTINATIONS: DoorDestination[] = [
  {
    id: 'starlight',
    label: 'Starlit Nebula',
    jpLabel: '星雲の夜空',
    skyTop: 0x050921,
    skyMid: 0x102759,
    skyHorizon: 0x26468c,
    portalColor: 0x38bdf8,
    nebulaTint: 0x8be0ff,
  },
  {
    id: 'sunset',
    label: 'Nerima Sunset',
    jpLabel: '練馬の夕暮れ',
    skyTop: 0x1e1035,
    skyMid: 0x6b285e,
    skyHorizon: 0xe27456,
    portalColor: 0xfbbf24,
    nebulaTint: 0xfdba74,
  },
  {
    id: 'neotokyo',
    label: '2112 Neo-Tokyo',
    jpLabel: '2112年未来都市',
    skyTop: 0x04122b,
    skyMid: 0x0b3969,
    skyHorizon: 0x14b8a6,
    portalColor: 0x2dd4bf,
    nebulaTint: 0x67e8f9,
  },
  {
    id: 'sakura',
    label: 'Sakura Dawn',
    jpLabel: '桜色のあけぼの',
    skyTop: 0x1c1238,
    skyMid: 0x4c2459,
    skyHorizon: 0xd97398,
    portalColor: 0xf472b6,
    nebulaTint: 0xfbcfe8,
  },
];

export interface LoadoutPreset {
  id: string;
  name: string;
  description: string;
  gadgetIds: string[];
}

export const LOADOUT_PRESETS: LoadoutPreset[] = [
  {
    id: 'explorer',
    name: 'Sky Explorer',
    description: 'High-altitude flights & star navigation',
    gadgetIds: ['anywhere-door', 'take-copter', 'starlight-compass'],
  },
  {
    id: 'chrono',
    name: 'Time Traveler',
    description: 'Cross-century transit & portal toolkit',
    gadgetIds: ['time-machine', 'anywhere-door', 'passing-hoop'],
  },
  {
    id: 'study',
    name: 'Quiet Study',
    description: 'Notes, miniature storage & focus tools',
    gadgetIds: ['memory-bread', 'small-light', 'what-if-booth'],
  },
];

export interface MemoryFlashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
  mastered?: boolean;
}

export const STARTER_FLASHCARDS: MemoryFlashcard[] = [
  {
    id: 'fc-1',
    front: 'When was Doraemon manufactured at Matsushiba Factory?',
    back: 'September 3, 2112 (Model MS-903).',
    tag: 'Lore',
  },
  {
    id: 'fc-2',
    front: 'What is the maximum cruise range of the Anywhere Door?',
    back: 'Up to 100,000 light-years across mapped space.',
    tag: 'Gadgets',
  },
  {
    id: 'fc-3',
    front: 'How much does a standard Take-Copter weigh?',
    back: 'About 42 grams, powered by a pocket recharge battery.',
    tag: 'Specs',
  },
  {
    id: 'fc-4',
    front: 'Where does the Time Machine traditionally stay docked?',
    back: 'Inside the top wooden desk drawer hatch.',
    tag: 'Chrono',
  },
];

export interface FlightLogEntry {
  id: string;
  eraId: string;
  year: number;
  title: string;
  deltaYears: number;
  timestamp: string;
}

export const DAILY_PROMPTS = [
  'Open an Anywhere Door to a quiet rooftop you have never visited.',
  'Sketch one small everyday invention that removes a Monday chore.',
  'Play a 4-note twilight chord before starting deep focus work.',
  'Write a postcard to yourself five years from today.',
  'Organize your Pocket Belt for an imaginary evening voyage.',
  'Learn two flashcards with Memory Bread before dinner.',
];
