import { describe, expect, it } from 'vitest';
import { TABS } from '../domain/constants';
import { FEAT_PATHS, SOURCE_PATHS, SPELL_PATHS } from '../domain/sources';
import { SUMMON_MONSTER_IV_LISTS } from '../domain/summonData';

describe('Справочник и навигация', () => {
  it('содержит восемь вкладок, включая призыв и снаряжение', () => {
    expect(TABS).toHaveLength(8);
    expect(new Set(TABS.map((tab) => tab.id)).size).toBe(8);
    expect(TABS.map((tab) => tab.id)).toContain('summon');
    expect(TABS.map((tab) => tab.id)).toContain('equipment');
  });

  it('хранит полные списки Summon Monster IV', () => {
    expect(SUMMON_MONSTER_IV_LISTS.map((list) => list.level)).toEqual([1, 2, 3, 4]);
    expect(SUMMON_MONSTER_IV_LISTS.map((list) => list.creatures.length)).toEqual([8, 12, 15, 16]);
    expect(SUMMON_MONSTER_IV_LISTS.flatMap((list) => list.creatures)).toHaveLength(51);
    expect(SUMMON_MONSTER_IV_LISTS.flatMap((list) => list.creatures).every((creature) => creature.name.length > 0)).toBe(true);
  });

  it('содержит пути к источникам для всех заклинаний и черт', () => {
    expect(Object.keys(SPELL_PATHS)).toHaveLength(23);
    expect(Object.values(SPELL_PATHS).every((path) => path.startsWith('/spell/'))).toBe(true);
    expect(SPELL_PATHS['Призыв чудовища I']).toBe('/spell/summonMonsterI');
    expect(SPELL_PATHS['Призыв чудовища II']).toBe('/spell/summonMonsterII');
    expect(SPELL_PATHS['Призыв чудовища III']).toBe('/spell/summonMonsterIII');
    expect(SPELL_PATHS['Призыв чудовища IV']).toBe('/spell/summonMonsterIV');
    expect(SPELL_PATHS['Марево']).toBe('/spell/displacement');
    expect(SPELL_PATHS['Восстановление эйдолона, низшее']).toBe('/spell/restoreEidolonLesser');
    expect(SPELL_PATHS['Защита от зла']).toBe('/spell/protectionFromEvil');
    expect(Object.keys(FEAT_PATHS)).toHaveLength(5);
    expect(FEAT_PATHS['Многорукий боец']).toBe('/feat/multiweaponFighting');
    expect(SOURCE_PATHS.synthesist).toBe('/class/archetype/summoner/synthesist');
  });
});
