import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHARACTER_LEVELS,
  LEVEL_PROFILES,
  SPELL_NAMES,
  getLevelProfile,
  isSpellKnownAtLevel,
  knownSpellsAtLevel,
  normalizeLevel,
  skillsForLevel
} from '../domain/levels';
import {
  calcAC,
  calcAttacks,
  calcSaves,
  freshCharacterState
} from '../domain/rules';
import { useCharacterStore } from '../state/characterStore';

function resetStore(level: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 = 7) {
  useCharacterStore.setState({
    state: freshCharacterState(level),
    levelSnapshots: {}
  });
}

beforeEach(() => {
  resetStore();
});

describe('Профили уровней 1–8', () => {
  it('содержит все восемь уровней и нормализует неизвестное значение к 7', () => {
    expect(CHARACTER_LEVELS).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(Object.keys(LEVEL_PROFILES)).toHaveLength(8);
    expect(normalizeLevel(undefined)).toBe(7);
    expect(normalizeLevel(0)).toBe(7);
    expect(normalizeLevel(9)).toBe(7);
    expect(normalizeLevel('6')).toBe(6);
  });

  it('сохраняет эталонные значения 7 уровня', () => {
    const profile = getLevelProfile(7);
    const state = freshCharacterState(7);
    const attacks = calcAttacks(state);

    expect(profile.ownAbilities).toEqual({
      str: 7,
      dex: 7,
      con: 12,
      int: 10,
      wis: 18,
      cha: 21
    });
    expect(profile.eidolonAbilities).toEqual({ str: 18, dex: 17, con: 13 });
    expect([profile.ownHpMax, profile.eidolonHpMax, profile.eidolonReturnHp]).toEqual([42, 39, 19]);
    expect([profile.babOwn, profile.babFused]).toEqual([5, 6]);
    expect(profile.slotMax).toEqual({ 1: 6, 2: 4, 3: 2 });
    expect([profile.summonTier, profile.summonMax]).toEqual([4, 8]);
    expect([profile.jumpMax, profile.jumpRangeFeet, profile.techMax]).toEqual([1, 680, 2]);
    expect([profile.evolutionPool, profile.evolutionSpent, profile.skillPoints]).toEqual([11, 11, 14]);
    expect(profile.availableBuffs).toEqual([
      'charge',
      'mageArmor',
      'shield',
      'haste',
      'barkskin',
      'powerAttack',
      'arcaneStrike'
    ]);
    expect(skillsForLevel(7).reduce((sum, skill) => sum + skill.ranks, 0)).toBe(14);
    expect(calcAC(state).total).toBe(27);
    expect(calcSaves(state)).toMatchObject({ fort: 5, ref: 7, will: 11, enchant: 17 });
    expect(attacks.rows).toHaveLength(6);
    expect(attacks.rows[0].bonus).toBe(6);
    expect(attacks.rows[5].damageDisplay).toBe('1д6+2');
  });

  it('на каждом уровне тратит ровно 2 × уровень рангов навыков', () => {
    for (const level of CHARACTER_LEVELS) {
      const profile = getLevelProfile(level);
      const spent = skillsForLevel(level).reduce((sum, skill) => sum + skill.ranks, 0);
      expect(profile.skillPoints).toBe(level * 2);
      expect(spent).toBe(profile.skillPoints);
    }
  });

  it('даёт согласованные боевые числа на каждом уровне', () => {
    expect(calcAC(freshCharacterState(1)).total).toBe(16);
    expect(calcAC(freshCharacterState(4)).total).toBe(20);
    expect(calcAC(freshCharacterState(7)).total).toBe(27);
    expect(calcAC(freshCharacterState(8)).total).toBe(23);

    expect(calcSaves(freshCharacterState(1))).toMatchObject({ fort: 1, ref: 2, will: 6, enchant: 8 });
    expect(calcSaves(freshCharacterState(6)).enchant).toBe(17);

    expect(calcAttacks(freshCharacterState(1)).rows).toHaveLength(2);
    expect(calcAttacks(freshCharacterState(4)).rows).toHaveLength(4);
    expect(calcAttacks(freshCharacterState(6)).rows).toHaveLength(4);
    expect(calcAttacks(freshCharacterState(8)).rows[5].damageDisplay).toBe('1д8+4');
  });

  it('отражает ключевые уровневые пороги', () => {
    const level1 = getLevelProfile(1);
    expect([level1.ownHpMax, level1.eidolonHpMax]).toEqual([9, 6]);
    expect(level1.slotMax).toEqual({ 1: 3, 2: 0, 3: 0 });
    expect([level1.summonTier, level1.summonMax]).toEqual([1, 8]);
    expect([level1.babOwn, level1.babFused]).toEqual([0, 1]);
    expect([level1.armsPairs, level1.shieldMeld, level1.devotion, level1.evasion]).toEqual([1, 0, false, false]);
    expect([level1.jumpMax, level1.techMax]).toEqual([0, 0]);
    expect([level1.evolutionPool, level1.evolutionSpent]).toEqual([3, 3]);
    expect(level1.availableBuffs).not.toContain('haste');
    expect(getLevelProfile(7).availableBuffs).not.toContain('stoneskin');
    expect(getLevelProfile(8).availableBuffs).toContain('stoneskin');
    expect(level1.eidolonArmor).toBe(0);

    const level4 = getLevelProfile(4);
    expect(level4.shieldMeld).toBe(2);
    expect(level4.slotMax).toEqual({ 1: 5, 2: 2, 3: 0 });
    expect(level4.armsPairs).toBe(3);

    const level6 = getLevelProfile(6);
    expect(level6.devotion).toBe(true);
    expect([level6.jumpMax, level6.jumpRangeFeet]).toEqual([1, 640]);
    expect(level6.slotMax).toEqual({ 1: 6, 2: 4, 3: 0 });

    const level8 = getLevelProfile(8);
    expect([level8.ownHpMax, level8.eidolonHpMax]).toEqual([47, 51]);
    expect(level8.slotMax).toEqual({ 1: 6, 2: 6, 3: 3 });
    expect([level8.summonMax, level8.summonTier]).toEqual([9, 4]);
    expect([level8.isLarge, level8.sizeAcPenalty, level8.sizeAttackPenalty, level8.sizeCmbBonus]).toEqual([true, -1, -1, 1]);
    expect([level8.evolutionPool, level8.evolutionSpent]).toEqual([13, 13]);
    expect(level8.biteDice).toBe('1d8');
    expect(level8.ownAbilities.cha).toBe(22);
  });

  it('знает заклинания и фокусы по уровню', () => {
    expect(knownSpellsAtLevel(1)).toEqual({ cantrips: 4, 1: 2, 2: 0, 3: 0 });
    expect(knownSpellsAtLevel(4)).toEqual({ cantrips: 6, 1: 4, 2: 2, 3: 0 });
    expect(knownSpellsAtLevel(7)).toEqual({ cantrips: 6, 1: 5, 2: 4, 3: 2 });
    expect(knownSpellsAtLevel(8)).toEqual({ cantrips: 6, 1: 5, 2: 4, 3: 3 });

    expect(isSpellKnownAtLevel('Магический доспех', 1)).toBe(true);
    expect(isSpellKnownAtLevel('Омолодить эйдолон, низшее', 1)).toBe(true);
    expect(isSpellKnownAtLevel('Щит', 1)).toBe(false);
    expect(isSpellKnownAtLevel('Защита от зла', 1)).toBe(false);
    expect(isSpellKnownAtLevel('Щит', 2)).toBe(true);
    expect(isSpellKnownAtLevel('Защита от зла', 2)).toBe(false);
    expect(isSpellKnownAtLevel('Защита от зла', 3)).toBe(true);
    expect(isSpellKnownAtLevel('Масло', 6)).toBe(false);
    expect(isSpellKnownAtLevel('Масло', 7)).toBe(true);
    expect(isSpellKnownAtLevel('Восстановление эйдолона, низшее', 5)).toBe(false);
    expect(isSpellKnownAtLevel('Восстановление эйдолона, низшее', 6)).toBe(true);
    expect(isSpellKnownAtLevel('Марево', 6)).toBe(false);
    expect(isSpellKnownAtLevel('Марево', 7)).toBe(true);
    expect(isSpellKnownAtLevel('Каменная кожа', 7)).toBe(false);
    expect(isSpellKnownAtLevel('Каменная кожа', 8)).toBe(true);

    expect(SPELL_NAMES[2]).toEqual([
      'Дубовая кожа',
      'Ускорение',
      'Эволюционный всплеск, меньший',
      'Восстановление эйдолона, низшее'
    ]);
    expect(SPELL_NAMES[2]).not.toContain('Блестки');
    expect(SPELL_NAMES[3]).toEqual(['Эволюционный всплеск', 'Марево', 'Каменная кожа']);
    expect(SPELL_NAMES[1]).toContain('Защита от зла');
    expect(SPELL_NAMES[1]).not.toContain('Принудить к враждебности');
  });

  it('совпадает с таблицами призывателя по известным заклинаниям и ячейкам', () => {
    const knownTable = {
      1: { cantrips: 4, 1: 2, 2: 0, 3: 0 },
      2: { cantrips: 5, 1: 3, 2: 0, 3: 0 },
      3: { cantrips: 6, 1: 4, 2: 0, 3: 0 },
      4: { cantrips: 6, 1: 4, 2: 2, 3: 0 },
      5: { cantrips: 6, 1: 4, 2: 3, 3: 0 },
      6: { cantrips: 6, 1: 4, 2: 4, 3: 0 },
      7: { cantrips: 6, 1: 5, 2: 4, 3: 2 },
      8: { cantrips: 6, 1: 5, 2: 4, 3: 3 }
    };
    const slotsTable = {
      1: { 1: 3, 2: 0, 3: 0 },
      2: { 1: 4, 2: 0, 3: 0 },
      3: { 1: 5, 2: 0, 3: 0 },
      4: { 1: 5, 2: 2, 3: 0 },
      5: { 1: 6, 2: 3, 3: 0 },
      6: { 1: 6, 2: 4, 3: 0 },
      7: { 1: 6, 2: 4, 3: 2 },
      8: { 1: 6, 2: 6, 3: 3 }
    };

    for (const level of CHARACTER_LEVELS) {
      expect(knownSpellsAtLevel(level)).toEqual(knownTable[level]);
      expect(getLevelProfile(level).slotMax).toEqual(slotsTable[level]);
    }

    expect(getLevelProfile(4).spellBonus).toEqual({ 1: 2, 2: 1, 3: 0 });
    expect(getLevelProfile(7).spellBonus).toEqual({ 1: 2, 2: 1, 3: 1 });
    expect(getLevelProfile(8).spellBonus).toEqual({ 1: 2, 2: 2, 3: 1 });
  });
});

describe('Переключение уровня', () => {
  it('сохраняет состояние каждого уровня и восстанавливает его при возврате', () => {
    const initial = useCharacterStore.getState();
    initial.applyDamage(5);
    initial.spendSlot(1, 'Щит');

    expect(useCharacterStore.getState().state.eidolonHp).toBe(34);
    expect(useCharacterStore.getState().state.slots[1]).toBe(1);

    useCharacterStore.getState().setLevel(1);
    const level1 = useCharacterStore.getState().state;
    expect(level1.level).toBe(1);
    expect([level1.ownHp, level1.eidolonHp]).toEqual([9, 6]);
    expect(level1.slots[1]).toBe(0);

    useCharacterStore.getState().setLevel(7);
    const restored = useCharacterStore.getState().state;
    expect(restored.level).toBe(7);
    expect(restored.eidolonHp).toBe(34);
    expect(restored.slots[1]).toBe(1);

    useCharacterStore.getState().setLevel(4);
    const level4 = useCharacterStore.getState().state;
    expect(level4.level).toBe(4);
    expect([level4.ownHp, level4.eidolonHp]).toEqual([25, 19]);
    expect(level4.slots).toEqual({ 1: 0, 2: 0, 3: 0 });
  });

  it('сбрасывает лист к текущему уровню и очищает снимки', () => {
    useCharacterStore.getState().setLevel(4);
    useCharacterStore.getState().applyDamage(5);
    expect(useCharacterStore.getState().state.eidolonHp).toBe(14);

    useCharacterStore.getState().performReset();
    const reset = useCharacterStore.getState().state;
    expect(reset.level).toBe(4);
    expect([reset.ownHp, reset.eidolonHp]).toEqual([25, 19]);
    expect(useCharacterStore.getState().levelSnapshots).toEqual({});

    useCharacterStore.getState().setLevel(7);
    expect(useCharacterStore.getState().state.eidolonHp).toBe(39);
  });

  it('не переключает уровень повторно и возвращает null', () => {
    expect(useCharacterStore.getState().setLevel(7)).toBeNull();
  });
});
