/**
 * Pathfinder medium experience track.
 *
 * Level 7 starts at 35,000 XP and the level 8 threshold is 51,000 XP.
 * Current XP is a placeholder for now: the game master fills it in a
 * Google Sheet, and a future source adapter will replace these values.
 */
export const LEVEL_START_XP: readonly number[] = [
  0,
  2000,
  5000,
  9000,
  15000,
  23000,
  35000,
  51000,
  75000,
  105000,
  155000,
  220000,
  315000,
  445000,
  635000,
  890000,
  1300000,
  1800000,
  2550000,
  3600000
];

export interface ExperienceProgress {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  isPlaceholder: boolean;
}

export const CHARACTER_EXPERIENCE: ExperienceProgress = {
  level: 7,
  currentXp: 35000,
  nextLevelXp: 51000,
  isPlaceholder: true
};

export function nextLevelXp(level: number): number {
  const index = Math.max(1, Math.min(LEVEL_START_XP.length - 1, Math.trunc(level)));
  return LEVEL_START_XP[index];
}

export function experienceForLevel(level: number): ExperienceProgress {
  const safeLevel = Math.max(1, Math.min(20, Math.trunc(level)));
  return {
    level: safeLevel,
    currentXp: LEVEL_START_XP[safeLevel - 1],
    nextLevelXp: nextLevelXp(safeLevel),
    isPlaceholder: true
  };
}

export function experiencePercent(currentXp: number, nextLevelXpValue: number): number {
  if (!Number.isFinite(nextLevelXpValue) || nextLevelXpValue <= 0) return 0;
  return Math.min(100, Math.max(0, (currentXp / nextLevelXpValue) * 100));
}
