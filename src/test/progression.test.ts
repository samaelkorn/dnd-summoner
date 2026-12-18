import { describe, expect, it } from 'vitest';
import {
  CHARACTER_EXPERIENCE,
  LEVEL_START_XP,
  experiencePercent,
  nextLevelXp
} from '../domain/progression';

describe('Опыт', () => {
  it('использует пороги Pathfinder: 6 → 7 — 35 000, 7 → 8 — 51 000', () => {
    expect(LEVEL_START_XP[6]).toBe(35000);
    expect(nextLevelXp(6)).toBe(35000);
    expect(nextLevelXp(7)).toBe(51000);
  });

  it('хранит стартовое значение 7 уровня до подключения Google Таблицы', () => {
    expect(CHARACTER_EXPERIENCE).toEqual({
      level: 7,
      currentXp: 35000,
      nextLevelXp: 51000,
      isPlaceholder: true
    });
  });

  it('считает заполнение полоски от текущего опыта до порога следующего уровня', () => {
    expect(experiencePercent(30500, 35000)).toBeCloseTo(87.142857, 4);
    expect(experiencePercent(35000, 51000)).toBeCloseTo(68.627451, 4);
    expect(experiencePercent(-10, 35000)).toBe(0);
    expect(experiencePercent(40000, 35000)).toBe(100);
    expect(experiencePercent(0, 0)).toBe(0);
  });
});
