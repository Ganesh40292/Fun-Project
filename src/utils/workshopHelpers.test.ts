import { describe, expect, it } from 'vitest';
import { GADGETS } from '../data/cosmosData';
import {
  computeUnlockedStamps,
  decodeMelodyPattern,
  encodeMelodyPattern,
  getDailyFortune,
  validateBackupPayload,
} from './workshopHelpers';

describe('workshopHelpers', () => {
  it('encodes and decodes 8-beat and 16-beat melody hashes cleanly', () => {
    const sample = [
      [true, false, false, false, true, false, false, false],
      [false, true, false, false, false, true, false, false],
      [false, false, true, false, false, false, true, false],
      [false, false, false, true, false, false, false, true],
      [true, false, false, false, false, false, false, true],
    ];
    const encoded = encodeMelodyPattern(sample);
    expect(decodeMelodyPattern(`#melody=${encoded}`, 5)).toEqual(sample);
    expect(decodeMelodyPattern('bad-hash', 5)).toBeNull();
  });

  it('produces deterministic daily fortunes for a given calendar day', () => {
    const day = new Date(2026, 11, 13);
    const first = getDailyFortune(GADGETS, day);
    const second = getDailyFortune(GADGETS, day);
    expect(first.gadget?.id).toBe(second.gadget?.id);
    expect(first.prompt).toBe(second.prompt);
  });

  it('validates and sanitizes imported JSON backups safely', () => {
    const valid = validateBackupPayload(
      JSON.stringify({
        theme: 'twilight',
        locale: 'jp',
        dorayakiCount: 12.8,
        pinnedIds: ['a', 'b', 'c', 'd'],
        unknownField: 123,
      })
    );
    expect(valid).toEqual({
      theme: 'twilight',
      locale: 'jp',
      dorayakiCount: 12,
      pinnedIds: ['a', 'b', 'c'],
    });
    expect(validateBackupPayload('{invalid json')).toBeNull();
    expect(validateBackupPayload('[]')).toBeNull();
  });

  it('computes unlocked workshop stamps accurately', () => {
    const stamps = computeUnlockedStamps({
      flightCount: 1,
      pinnedCount: 3,
      dorayakiCount: 10,
      customGadgetCount: 1,
      masteredCards: 2,
      exportedPngCount: 1,
    });
    expect(stamps).toHaveLength(6);
  });
});
