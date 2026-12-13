import type { CapsuleNote, GadgetItem, ThemeId } from '../data/cosmosData';
import type { FlightLogEntry, MemoryFlashcard } from '../data/upgradesData';
import { DAILY_PROMPTS } from '../data/upgradesData';
import type { LocaleCode } from '../data/i18n';

export function encodeMelodyPattern(grid: boolean[][]): string {
  return grid.map((row) => row.map((v) => (v ? '1' : '0')).join('')).join('-');
}

export function decodeMelodyPattern(hashStr: string, noteCount = 5): boolean[][] | null {
  const clean = hashStr.replace(/^#melody=/, '');
  const rows = clean.split('-');
  if (rows.length !== noteCount) return null;
  const cols = rows[0]?.length ?? 0;
  if (cols !== 8 && cols !== 16) return null;
  if (!rows.every((r) => r.length === cols && /^[01]+$/.test(r))) return null;
  return rows.map((r) => Array.from(r, (ch) => ch === '1'));
}

export function getDailyFortune(
  allGadgets: GadgetItem[],
  date = new Date()
): { gadget: GadgetItem | undefined; prompt: string } {
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const gadget = allGadgets.length > 0 ? allGadgets[seed % allGadgets.length] : undefined;
  const prompt = DAILY_PROMPTS[seed % DAILY_PROMPTS.length];
  return { gadget, prompt };
}

export interface ValidatedBackup {
  theme?: ThemeId;
  locale?: LocaleCode;
  pinnedIds?: string[];
  dorayakiCount?: number;
  capsules?: CapsuleNote[];
  customGadgets?: GadgetItem[];
  flashcards?: MemoryFlashcard[];
  flightLog?: FlightLogEntry[];
}

export function validateBackupPayload(jsonText: string): ValidatedBackup | null {
  try {
    const raw = JSON.parse(jsonText) as unknown;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const obj = raw as Record<string, unknown>;
    const out: ValidatedBackup = {};

    if (obj.theme === 'midnight' || obj.theme === 'twilight' || obj.theme === 'cerulean') {
      out.theme = obj.theme;
    }
    if (obj.locale === 'en' || obj.locale === 'jp') {
      out.locale = obj.locale;
    }
    if (
      typeof obj.dorayakiCount === 'number' &&
      Number.isFinite(obj.dorayakiCount) &&
      obj.dorayakiCount >= 0
    ) {
      out.dorayakiCount = Math.floor(obj.dorayakiCount);
    }
    if (Array.isArray(obj.pinnedIds)) {
      out.pinnedIds = obj.pinnedIds.filter((x): x is string => typeof x === 'string').slice(0, 3);
    }
    if (Array.isArray(obj.capsules)) {
      out.capsules = obj.capsules.filter(
        (c): c is CapsuleNote =>
          Boolean(c) &&
          typeof c === 'object' &&
          typeof (c as CapsuleNote).author === 'string' &&
          typeof (c as CapsuleNote).message === 'string'
      );
    }
    if (Array.isArray(obj.customGadgets)) {
      out.customGadgets = obj.customGadgets.filter(
        (g): g is GadgetItem =>
          Boolean(g) &&
          typeof g === 'object' &&
          typeof (g as GadgetItem).id === 'string' &&
          typeof (g as GadgetItem).name === 'string'
      );
    }
    if (Array.isArray(obj.flashcards)) {
      out.flashcards = obj.flashcards.filter(
        (f): f is MemoryFlashcard =>
          Boolean(f) &&
          typeof f === 'object' &&
          typeof (f as MemoryFlashcard).front === 'string' &&
          typeof (f as MemoryFlashcard).back === 'string'
      );
    }
    if (Array.isArray(obj.flightLog)) {
      out.flightLog = obj.flightLog.filter(
        (l): l is FlightLogEntry =>
          Boolean(l) &&
          typeof l === 'object' &&
          typeof (l as FlightLogEntry).year === 'number'
      );
    }

    return out;
  } catch {
    return null;
  }
}

export interface WorkshopStampDef {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
}

export const WORKSHOP_STAMPS: WorkshopStampDef[] = [
  {
    id: 'first-warp',
    title: 'Chrono Voyager',
    subtitle: 'Complete your first Chrono Atlas warp jump',
    badgeText: 'WARP 01',
  },
  {
    id: 'belt-full',
    title: 'Pocket Ready',
    subtitle: 'Equip all 3 slots on your Pocket Belt',
    badgeText: 'BELT 3/3',
  },
  {
    id: 'dorayaki-baker',
    title: 'Dorayaki Baker',
    subtitle: 'Build a reserve of 10 or more Dorayaki',
    badgeText: '10+ SNACK',
  },
  {
    id: 'custom-inventor',
    title: '22nd-C Inventor',
    subtitle: 'Craft a custom prototype gadget',
    badgeText: 'LAB MAKER',
  },
  {
    id: 'memory-scholar',
    title: 'Anki-Pan Scholar',
    subtitle: 'Master at least 2 Memory Bread cards',
    badgeText: 'ANKI x2',
  },
  {
    id: 'postcard-artist',
    title: 'Starlight Courier',
    subtitle: 'Export a collectible Time Capsule PNG',
    badgeText: 'POST PNG',
  },
];

export function computeUnlockedStamps(state: {
  flightCount: number;
  pinnedCount: number;
  dorayakiCount: number;
  customGadgetCount: number;
  masteredCards: number;
  exportedPngCount: number;
}): string[] {
  const unlocked: string[] = [];
  if (state.flightCount >= 1) unlocked.push('first-warp');
  if (state.pinnedCount >= 3) unlocked.push('belt-full');
  if (state.dorayakiCount >= 10) unlocked.push('dorayaki-baker');
  if (state.customGadgetCount >= 1) unlocked.push('custom-inventor');
  if (state.masteredCards >= 2) unlocked.push('memory-scholar');
  if (state.exportedPngCount >= 1) unlocked.push('postcard-artist');
  return unlocked;
}
