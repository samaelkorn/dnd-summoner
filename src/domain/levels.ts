import { SKILLS } from './constants';
import type { AbilityKey, BuffKey, CharacterLevel, Skill, SlotLevel } from './types';

export const CHARACTER_LEVELS: CharacterLevel[] = [1, 2, 3, 4, 5, 6, 7, 8];

export interface LevelProfile {
  level: CharacterLevel;
  ownAbilities: Record<AbilityKey, number>;
  eidolonAbilities: Record<'str' | 'dex' | 'con', number>;
  ownHpMax: number;
  eidolonHpMax: number;
  eidolonReturnHp: number;
  babOwn: number;
  babFused: number;
  eidolonHd: number;
  eidolonArmor: number;
  eidolonNatural: number;
  shieldMeld: number;
  devotion: boolean;
  evasion: boolean;
  armsPairs: number;
  isLarge: boolean;
  sizeAcPenalty: number;
  sizeAttackPenalty: number;
  sizeCmbBonus: number;
  sizeSkillModifiers: Partial<Record<string, number>>;
  barkskinBonus: number;
  biteDice: '1d6' | '1d8';
  baseSaves: { fort: number; ref: number; will: number };
  slotMax: Record<SlotLevel, number>;
  spellBasePerDay: Record<SlotLevel, number>;
  spellBonus: Record<SlotLevel, number>;
  summonMax: number;
  summonTier: 1 | 2 | 3 | 4;
  jumpMax: number;
  jumpRangeFeet: number;
  techMax: number;
  evolutionPool: number;
  evolutionSpent: number;
  skillPoints: number;
  availableBuffs: BuffKey[];
}

export function normalizeLevel(value: unknown): CharacterLevel {
  const number = Number(value);
  if (Number.isInteger(number) && number >= 1 && number <= 8) return number as CharacterLevel;
  return 7;
}

const RANK_ROWS: Record<number, Record<string, number>> = {
  1: { perception: 1, useMagicDevice: 1 },
  2: { perception: 2, useMagicDevice: 2 },
  3: { perception: 3, useMagicDevice: 2, spellcraft: 1 },
  4: { perception: 3, useMagicDevice: 3, spellcraft: 2 },
  5: { perception: 4, useMagicDevice: 3, spellcraft: 2, knowledgePlanes: 1 },
  6: { perception: 4, useMagicDevice: 4, spellcraft: 3, knowledgePlanes: 1 },
  7: { perception: 5, useMagicDevice: 4, spellcraft: 3, knowledgePlanes: 2 },
  8: { perception: 6, useMagicDevice: 5, spellcraft: 3, knowledgePlanes: 2 }
};

export function skillsForLevel(level: CharacterLevel): Skill[] {
  const ranks = RANK_ROWS[level] ?? RANK_ROWS[7];
  return SKILLS.map((skill) => ({ ...skill, ranks: ranks[skill.alias] ?? 0 }));
}

const SPELL_KNOWN_LEVEL: Record<string, number> = {
  'Обнаружение магии': 1,
  'Чтение магических текстов': 1,
  'Свет': 1,
  'Магическая рука': 1,
  'Божественное наставление': 2,
  'Сообщение': 3,
  'Магический доспех': 1,
  'Омолодить эйдолон, низшее': 1,
  'Щит': 2,
  'Защита от зла': 3,
  'Масло': 7,
  'Дубовая кожа': 4,
  'Ускорение': 4,
  'Эволюционный всплеск, меньший': 5,
  'Восстановление эйдолона, низшее': 6,
  'Эволюционный всплеск': 7,
  'Марево': 7,
  'Каменная кожа': 8
};

export function isSpellKnownAtLevel(name: string, level: CharacterLevel): boolean {
  return (SPELL_KNOWN_LEVEL[name] ?? 1) <= level;
}

export function knownSpellCount(spells: readonly string[], level: CharacterLevel): number {
  return spells.filter((name) => isSpellKnownAtLevel(name, level)).length;
}

export const CANTRIP_NAMES = [
  'Обнаружение магии',
  'Чтение магических текстов',
  'Свет',
  'Магическая рука',
  'Божественное наставление',
  'Сообщение'
];

export const SPELL_NAMES: Record<SlotLevel, string[]> = {
  1: [
    'Магический доспех',
    'Омолодить эйдолон, низшее',
    'Щит',
    'Защита от зла',
    'Масло'
  ],
  2: ['Дубовая кожа', 'Ускорение', 'Эволюционный всплеск, меньший', 'Восстановление эйдолона, низшее'],
  3: ['Эволюционный всплеск', 'Марево', 'Каменная кожа']
};

export function knownSpellsAtLevel(level: CharacterLevel): { cantrips: number; 1: number; 2: number; 3: number } {
  return {
    cantrips: knownSpellCount(CANTRIP_NAMES, level),
    1: knownSpellCount(SPELL_NAMES[1], level),
    2: knownSpellCount(SPELL_NAMES[2], level),
    3: knownSpellCount(SPELL_NAMES[3], level)
  };
}

const EIDOLON_ABILITIES: Record<CharacterLevel, { str: number; dex: number; con: number }> = {
  1: { str: 14, dex: 14, con: 13 },
  2: { str: 15, dex: 15, con: 13 },
  3: { str: 15, dex: 15, con: 13 },
  4: { str: 15, dex: 15, con: 13 },
  5: { str: 17, dex: 16, con: 13 },
  6: { str: 17, dex: 16, con: 13 },
  7: { str: 18, dex: 17, con: 13 },
  8: { str: 26, dex: 15, con: 17 }
};

const EIDOLON_ARMOR: Record<CharacterLevel, number> = { 1: 0, 2: 2, 3: 2, 4: 2, 5: 4, 6: 4, 7: 6, 8: 6 };
const EIDOLON_NATURAL: Record<CharacterLevel, number> = { 1: 4, 2: 4, 3: 4, 4: 4, 5: 6, 6: 6, 7: 6, 8: 4 };
const EIDOLON_HD: Record<CharacterLevel, number> = { 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 6, 8: 6 };
const ARMS_PAIRS: Record<CharacterLevel, number> = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 4 };
const EVOLUTION_BASE_POOL: Record<CharacterLevel, number> = { 1: 3, 2: 4, 3: 5, 4: 7, 5: 8, 6: 9, 7: 10, 8: 11 };
const EVOLUTION_SPENT: Record<CharacterLevel, number> = { 1: 3, 2: 3, 3: 5, 4: 8, 5: 9, 6: 9, 7: 11, 8: 13 };
const BASE_PER_DAY: Record<CharacterLevel, Record<SlotLevel, number>> = {
  1: { 1: 1, 2: 0, 3: 0 },
  2: { 1: 2, 2: 0, 3: 0 },
  3: { 1: 3, 2: 0, 3: 0 },
  4: { 1: 3, 2: 1, 3: 0 },
  5: { 1: 4, 2: 2, 3: 0 },
  6: { 1: 4, 2: 3, 3: 0 },
  7: { 1: 4, 2: 3, 3: 1 },
  8: { 1: 4, 2: 4, 3: 2 }
};

function buildProfile(level: CharacterLevel): LevelProfile {
  const abilityBoost = level >= 8 ? 22 : level >= 4 ? 21 : 20;
  const ownAbilities: Record<AbilityKey, number> = {
    str: 7,
    dex: 7,
    con: 12,
    int: 10,
    wis: 18,
    cha: abilityBoost
  };
  const eidolonAbilities = EIDOLON_ABILITIES[level];
  const ownHpMax = Math.floor(8 + (level - 1) * 4.5 + level);
  const eidolonHd = EIDOLON_HD[level];
  const eidolonHpMax = Math.floor(eidolonHd * 5.5 + eidolonHd * Math.floor((eidolonAbilities.con - 10) / 2));
  const chaMod = Math.floor((abilityBoost - 10) / 2);
  const slotMax = { 1: 0, 2: 0, 3: 0 } as Record<SlotLevel, number>;
  const spellBonus = { 1: 0, 2: 0, 3: 0 } as Record<SlotLevel, number>;
  for (const spellLevel of [1, 2, 3] as SlotLevel[]) {
    const base = BASE_PER_DAY[level][spellLevel];
    if (base > 0) {
      // CRB, Table 1-3: one bonus spell per available spell level up to the
      // ability modifier, plus one more for every full 4 points above it.
      spellBonus[spellLevel] = chaMod >= spellLevel
        ? 1 + Math.floor((chaMod - spellLevel) / 4)
        : 0;
      slotMax[spellLevel] = base + spellBonus[spellLevel];
    }
  }
  const large = level >= 8;
  const summonTier = (level <= 2 ? 1 : level <= 4 ? 2 : level <= 6 ? 3 : 4) as 1 | 2 | 3 | 4;
  const availableBuffs: BuffKey[] = ['charge', 'mageArmor', 'shield'];
  if (level >= 4) availableBuffs.push('haste', 'barkskin');
  if (level >= 5) availableBuffs.push('powerAttack');
  if (level >= 7) availableBuffs.push('arcaneStrike');
  if (level >= 8) availableBuffs.push('stoneskin');

  return {
    level,
    ownAbilities,
    eidolonAbilities,
    ownHpMax,
    eidolonHpMax,
    eidolonReturnHp: Math.floor(eidolonHpMax / 2),
    babOwn: level <= 1 ? 0 : level <= 2 ? 1 : level <= 3 ? 2 : level <= 4 ? 3 : level <= 5 ? 3 : level <= 6 ? 4 : level <= 7 ? 5 : 6,
    babFused: eidolonHd,
    eidolonHd,
    eidolonArmor: EIDOLON_ARMOR[level],
    eidolonNatural: EIDOLON_NATURAL[level],
    shieldMeld: level >= 4 ? 2 : 0,
    devotion: level >= 6,
    evasion: level >= 2,
    armsPairs: ARMS_PAIRS[level],
    isLarge: large,
    sizeAcPenalty: large ? -1 : 0,
    sizeAttackPenalty: large ? -1 : 0,
    sizeCmbBonus: large ? 1 : 0,
    sizeSkillModifiers: large ? { fly: -2, stealth: -4 } : {},
    barkskinBonus: level >= 6 ? 3 : level >= 4 ? 2 : 0,
    biteDice: large ? '1d8' : '1d6',
    baseSaves: {
      fort: level <= 2 ? 0 : level <= 5 ? 1 : 2,
      ref: level <= 2 ? 0 : level <= 5 ? 1 : 2,
      will: level <= 1 ? 2 : level <= 3 ? 3 : level <= 5 ? 4 : level <= 7 ? 5 : 6
    },
    slotMax,
    spellBasePerDay: BASE_PER_DAY[level],
    spellBonus,
    summonMax: 3 + Math.floor((abilityBoost - 10) / 2),
    summonTier,
    jumpMax: level >= 6 ? 1 : 0,
    jumpRangeFeet: level >= 6 ? 400 + 40 * level : 0,
    techMax: level >= 5 ? 2 : 0,
    evolutionPool: EVOLUTION_BASE_POOL[level] + Math.floor(level / 4),
    evolutionSpent: EVOLUTION_SPENT[level],
    skillPoints: level * 2,
    availableBuffs
  };
}

export const LEVEL_PROFILES: Record<CharacterLevel, LevelProfile> = {
  1: buildProfile(1),
  2: buildProfile(2),
  3: buildProfile(3),
  4: buildProfile(4),
  5: buildProfile(5),
  6: buildProfile(6),
  7: buildProfile(7),
  8: buildProfile(8)
};

export function getLevelProfile(level: CharacterLevel): LevelProfile {
  return LEVEL_PROFILES[normalizeLevel(level)];
}
