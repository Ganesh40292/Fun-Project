export type GadgetCategory = 'space-time' | 'everyday' | 'flight';
export type GadgetIconId =
  | 'door'
  | 'copter'
  | 'timemachine'
  | 'smalllight'
  | 'memorybread'
  | 'compass'
  | 'hoop'
  | 'phonebooth';

export type GadgetSoundKind = 'portal' | 'bell' | 'warp' | 'gadget';

export interface GadgetItem {
  id: string;
  name: string;
  japanese: string;
  category: GadgetCategory;
  tag: string;
  iconId: GadgetIconId;
  power: string;
  summary: string;
  blueprintNote: string;
  specs: Record<string, string>;
  sound: GadgetSoundKind;
}

export interface EraStop {
  id: string;
  year: number;
  label: string;
  title: string;
  location: string;
  coords: string;
  skyTone: string;
  description: string;
  memory: string;
}

export interface CapsuleNote {
  id: string;
  author: string;
  era: string;
  gadget: string;
  message: string;
  isUser?: boolean;
}

export type ThemeId = 'midnight' | 'twilight' | 'cerulean';

export const PROJECT_NAME = 'HOSHIZORA 22';
export const PROJECT_SUBTITLE = '22nd Century Starry Workshop';
export const DORAEMON_WELCOME_QUOTE =
  '“Every door opens to a wider sky — welcome to Hoshizora 22!”';

export const GADGETS: GadgetItem[] = [
  {
    id: 'anywhere-door',
    name: 'Anywhere Door',
    japanese: 'Dokodemo Door',
    category: 'space-time',
    tag: 'Portal',
    iconId: 'door',
    power: '100,000 ly',
    summary:
      'Opens a warm coral-pink threshold directly to any remembered place or starlit destination across space.',
    blueprintNote: 'Auto-calibrates air pressure and gravity on threshold crossing.',
    specs: {
      Origin: '22nd-C Spatial Lab',
      Range: '100,000 Light-Years',
      Lock: 'Voice + Mental Map',
      Frame: 'Coral Alloy Trim',
    },
    sound: 'portal',
  },
  {
    id: 'take-copter',
    name: 'Take-Copter',
    japanese: 'Bamboo Copter',
    category: 'flight',
    tag: 'Aviation',
    iconId: 'copter',
    power: '80 km/h',
    summary:
      'A pocket-sized rotor dome that wraps the flyer in a gentle lift field for quiet sunset flights above town.',
    blueprintNote: 'Micro-battery recharges when stowed inside the 4D Pocket.',
    specs: {
      Weight: '42 Grams',
      Cruise: '80 km/h Max',
      Endurance: '8 Hours Flight',
      Mount: 'Soft Suction Cap',
    },
    sound: 'bell',
  },
  {
    id: 'time-machine',
    name: 'Time Machine',
    japanese: 'Chrono Craft',
    category: 'space-time',
    tag: 'Temporal',
    iconId: 'timemachine',
    power: 'All Eras',
    summary:
      'Glides through swirling space-time ribbons lined with floating pocket clocks to visit past afternoons or tomorrow.',
    blueprintNote: 'Traditionally docked inside a wooden study desk drawer.',
    specs: {
      Dock: 'Desk Drawer Hatch',
      Course: '4D Vortex Spline',
      Seats: '5 Travelers',
      Shield: 'Paradox Dampener',
    },
    sound: 'warp',
  },
  {
    id: 'small-light',
    name: 'Small Light',
    japanese: 'Micro Beam',
    category: 'everyday',
    tag: 'Optics',
    iconId: 'smalllight',
    power: '1/100 Scale',
    summary:
      'Projects a soft azure cone that shrinks oversized models and luggage neatly down to pocket proportions.',
    blueprintNote: 'Effect fades safely on timer or reverses via Big Light.',
    specs: {
      Ratio: '1 : 100 Shrink',
      Duration: '12 Hours',
      Optics: 'Focused Prism',
      Grip: 'Brass Flashlight',
    },
    sound: 'gadget',
  },
  {
    id: 'memory-bread',
    name: 'Memory Bread',
    japanese: 'Anki-Pan',
    category: 'everyday',
    tag: 'Study Aid',
    iconId: 'memorybread',
    power: 'Instant Recall',
    summary:
      'Lightly pressed against open pages to capture diagrams and notes, lightly toasted for effortless recall.',
    blueprintNote: 'Best paired with warm tea; avoid cramming an entire textbook.',
    specs: {
      Capacity: '1 Page / Slice',
      Finish: 'Golden Butter Crust',
      Retention: 'Until Digestion',
      Kit: 'Pocket Bakery',
    },
    sound: 'bell',
  },
  {
    id: 'starlight-compass',
    name: 'Starlight Compass',
    japanese: 'Astro Guide',
    category: 'flight',
    tag: 'Cosmos',
    iconId: 'compass',
    power: 'Deep Space',
    summary:
      'Locks onto distant nebula beacons and homeward constellations so twilight voyages never drift off course.',
    blueprintNote: 'Needle glows warm gold when aligned with Earth.',
    specs: {
      Sensor: 'Pulsar Beacon',
      Precision: '0.001 Parsec',
      Housing: 'Brushed Brass',
      Dial: 'Luminescent Glass',
    },
    sound: 'portal',
  },
  {
    id: 'passing-hoop',
    name: 'Passing Hoop',
    japanese: 'Toorinuke Hoop',
    category: 'space-time',
    tag: 'Access',
    iconId: 'hoop',
    power: 'Solid Pass',
    summary:
      'Placed flat against any closed wall to form a quiet temporary tunnel you can step straight through.',
    blueprintNote: 'Seals seamlessly behind the last traveler without leaving a trace.',
    specs: {
      Diameter: '90 cm Collapsible',
      Depth: 'Up to 3 Meters',
      Material: 'Phase Polymer',
      Cooldown: 'Instant Reset',
    },
    sound: 'portal',
  },
  {
    id: 'what-if-booth',
    name: 'What-If Booth',
    japanese: 'Moshimo Box',
    category: 'everyday',
    tag: 'Sandbox',
    iconId: 'phonebooth',
    power: 'World Rewrite',
    summary:
      'A classic retro telephone booth where speaking a curious “What if…” lets you preview an alternate world.',
    blueprintNote: 'Always keep a coin handy to ring back to the original timeline.',
    specs: {
      Interface: 'Rotary Handset',
      Scope: 'Parallel Branch',
      Revert: 'Single Call Reset',
      Frame: 'Mint Retro Steel',
    },
    sound: 'gadget',
  },
];

export const ERAS: EraStop[] = [
  {
    id: 'nerima-1970',
    year: 1970,
    label: '1970',
    title: 'Nerima Open Lot',
    location: 'Tokyo Neighborhood',
    coords: '35.735° N · 139.651° E',
    skyTone: 'Warm Amber Sunset',
    description:
      'Three stacked concrete pipes on a quiet neighborhood field, cicadas humming at dusk, and paper gliders catching evening light.',
    memory: 'Where every afternoon adventure begins right after school.',
  },
  {
    id: 'hill-1989',
    year: 1989,
    label: '1989',
    title: 'Urayama School Hill',
    location: 'Cedar Ridge Overlook',
    coords: '35.741° N · 139.642° E',
    skyTone: 'Clear Cerulean',
    description:
      'A breezy green hilltop overlooking tiled rooftops where friends pause with Take-Copters to watch trains cross the valley.',
    memory: 'The favorite landing spot for quiet stargazing.',
  },
  {
    id: 'obs-2026',
    year: 2026,
    label: '2026',
    title: 'Hoshizora Observatory',
    location: 'Digital Earth Present',
    coords: 'ORBITAL LINK · PRESENT',
    skyTone: 'Midnight Indigo',
    description:
      'The interactive React & WebGL studio bridge uniting classic Japanese anime warmth with tactile browser craftsmanship.',
    memory: 'Current anchor coordinates for your workshop.',
  },
  {
    id: 'matsushiba-2112',
    year: 2112,
    label: '2112',
    title: 'Matsushiba Factory',
    location: '22nd-C Neo-Tokyo',
    coords: '2112.09.03 · SECTOR 09',
    skyTone: 'Electric Horizon',
    description:
      'High above glowing skyways and curved glass towers where MS-903 Doraemon was crafted on September 3, 2112.',
    memory: 'Origin point of the golden collar bell and 4D pocket.',
  },
  {
    id: 'nebula-2198',
    year: 2198,
    label: '2198',
    title: 'Deep Starlight Nebula',
    location: 'Outer Spiral Arm',
    coords: 'SECTOR 22 · +172 LY',
    skyTone: 'Sapphire & Rose Aurora',
    description:
      'Drifting ringed worlds, crescent moons, and open Anywhere Doors suspended gently inside a luminous cosmic sea.',
    memory: 'Seen right outside the doorway in the 3D opening.',
  },
];

export const MELODY_NOTES = [
  { label: 'C6', freq: 1046.5 },
  { label: 'A5', freq: 880.0 },
  { label: 'G5', freq: 783.99 },
  { label: 'E5', freq: 659.25 },
  { label: 'C5', freq: 523.25 },
];

export const MELODY_PRESETS: Record<string, boolean[][]> = {
  'Aozora Chime': [
    [false, false, false, false, true, false, false, false], // C6
    [false, false, false, true, false, false, true, false],  // A5
    [false, false, true, false, false, true, false, false],  // G5
    [false, true, false, false, false, false, false, true],  // E5
    [true, false, false, false, false, false, false, false], // C5
  ],
  'Bell Echo': [
    [true, false, false, true, false, false, true, false],
    [false, true, false, false, true, false, false, false],
    [false, false, true, false, false, true, false, true],
    [false, false, false, false, false, false, false, false],
    [true, false, false, false, true, false, false, false],
  ],
  'Starlight': [
    [false, false, true, false, false, false, true, false],
    [false, true, false, true, false, false, false, true],
    [true, false, false, false, true, false, false, false],
    [false, false, false, false, false, true, false, false],
    [true, false, false, false, false, false, false, false],
  ],
};

export const STARTER_CAPSULES: CapsuleNote[] = [
  {
    id: 'seed-1',
    author: 'Nobita',
    era: '1970 Nerima',
    gadget: 'Take-Copter',
    message: 'Flew above the cedar hill just before dinner — the whole sky turned gold.',
  },
  {
    id: 'seed-2',
    author: 'Shizuka',
    era: '1989 Sunset Hill',
    gadget: 'Anywhere Door',
    message: 'Opened the door straight to a quiet starlit ridge. Warm tea tastes better up here.',
  },
  {
    id: 'seed-3',
    author: 'Dorami',
    era: '2112 Neo-Tokyo',
    gadget: 'Memory Bread',
    message: 'Left fresh melon bread and a tuned music box chime in the workshop!',
  },
];
