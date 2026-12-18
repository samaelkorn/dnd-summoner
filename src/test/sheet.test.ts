import { beforeEach, describe, expect, it } from 'vitest';
import {
  BUFF_KEYS,
  EIDOLON_HP_MAX,
  OWN_HP_MAX,
  SKILLS
} from '../domain/constants';
import {
  calcAC,
  calcAttacks,
  calcDetails,
  calcSaves,
  calcSkill,
  freshCharacterState,
  sanitizeCharacterState,
  buildSheetViewModel
} from '../domain/rules';
import type { CharacterState, SlotLevel } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';

function withState(patch: Partial<CharacterState>): CharacterState {
  return sanitizeCharacterState({ ...freshCharacterState(), ...patch });
}

beforeEach(() => {
  useCharacterStore.setState({ state: freshCharacterState() });
});

describe('Расчёты листа', () => {
  it('даёт исходные боевые значения в слиянии', () => {
    const state = freshCharacterState();
    const ac = calcAC(state);
    const saves = calcSaves(state);
    const profile = calcAttacks(state);

    expect(ac.total).toBe(27);
    expect(ac.touch).toBe(13);
    expect(ac.flat).toBe(24);
    expect(saves.fort).toBe(5);
    expect(saves.ref).toBe(7);
    expect(saves.will).toBe(11);
    expect(saves.enchant).toBe(17);
    expect(calcDetails(state, ac).init).toBe(3);
    expect(profile.rows).toHaveLength(6);
    expect(profile.rows[0].bonus).toBe(6);
    expect(profile.rows[0].damageDisplay).toBe('2д4+6');
    expect(profile.rows[5].bonus).toBe(5);
    expect(profile.rows[5].damageDisplay).toBe('1д6+2');
    expect(profile.average).toBe(60.5);
    expect(profile.highestAttack).toBe(6);
  });

  it('даёт значения обычной формы', () => {
    const state = withState({ fused: false });
    const ac = calcAC(state);
    const saves = calcSaves(state);
    const details = calcDetails(state, ac);
    const profile = calcAttacks(state);

    expect(ac.total).toBe(8);
    expect(ac.touch).toBe(8);
    expect(ac.flat).toBe(10);
    expect(saves.fort).toBe(3);
    expect(saves.ref).toBe(0);
    expect(saves.will).toBe(9);
    expect(details.init).toBe(-2);
    expect(details.bab).toBe(5);
    expect(profile.rows).toHaveLength(1);
    expect(profile.rows[0].bonus).toBe(3);
    expect(profile.rows[0].damageDisplay).toBe('2д4−2');
  });

  it('учитывает Ускорение', () => {
    const state = withState({ buffs: { ...freshCharacterState().buffs, haste: true } });
    const ac = calcAC(state);
    const profile = calcAttacks(state);

    expect(ac.total).toBe(28);
    expect(profile.rows).toHaveLength(7);
    expect(profile.rows[0].bonus).toBe(7);
    expect(profile.rows[1].bonus).toBe(2);
    expect(profile.rows[6].bonus).toBe(6);
    expect(profile.average).toBe(71.5);
  });

  it('учитывает боевой набор: Ускорение, Сокрушительный удар, Волшебный удар и разбег', () => {
    const state = withState({
      buffs: {
        ...freshCharacterState().buffs,
        haste: true,
        powerAttack: true,
        arcaneStrike: true,
        charge: true
      }
    });
    const ac = calcAC(state);
    const profile = calcAttacks(state);

    expect(ac.total).toBe(26);
    expect(profile.rows).toHaveLength(7);
    expect(profile.rows[0].bonus).toBe(7);
    expect(profile.rows[1].bonus).toBe(2);
    expect(profile.rows[6].bonus).toBe(6);
    expect(profile.rows[0].damageDisplay).toBe('2д4+14');
    expect(profile.rows[6].damageDisplay).toBe('1д6+6');
    expect(profile.average).toBe(123.5);
  });

  it('складывает Щит и Дубовую кожу поверх Защиты слияния', () => {
    const state = withState({
      buffs: { ...freshCharacterState().buffs, shield: true, barkskin: true }
    });
    expect(calcAC(state).total).toBe(32);
  });

  it('считает навыки и их ограничения', () => {
    const state = freshCharacterState();
    const perception = SKILLS.find((skill) => skill.alias === 'perception');
    const umd = SKILLS.find((skill) => skill.alias === 'useMagicDevice');
    const spellcraft = SKILLS.find((skill) => skill.alias === 'spellcraft');
    const planes = SKILLS.find((skill) => skill.alias === 'knowledgePlanes');
    if (!perception || !umd || !spellcraft || !planes) throw new Error('Нет тестовых навыков');

    expect(calcSkill(state, perception).total).toBe(12);
    expect(calcSkill(state, umd).total).toBe(11);
    expect(calcSkill(state, spellcraft).available).toBe(true);
    expect(calcSkill(state, spellcraft).total).toBe(6);
    expect(calcSkill(state, planes).total).toBe(5);
    expect(SKILLS).toHaveLength(35);
    expect(SKILLS.filter((skill) => skill.classSkill)).toHaveLength(18);
    expect(SKILLS.reduce((sum, skill) => sum + skill.ranks, 0)).toBe(11);
    expect(perception.ranks * (perception.classSkill ? 1 : 2)).toBe(6);
    expect(SKILLS.reduce((sum, skill) => sum + skill.ranks * (skill.classSkill ? 1 : 2), 0)).toBe(14);
  });

  it('пересчитывает физические навыки при смене формы', () => {
    const acrobatics = SKILLS.find((skill) => skill.alias === 'acrobatics');
    if (!acrobatics) throw new Error('Нет Акробатики');
    expect(calcSkill(freshCharacterState(), acrobatics).total).toBe(3);
    expect(calcSkill(withState({ fused: false }), acrobatics).total).toBe(-2);
  });

  it('строит полную view-model', () => {
    const vm = buildSheetViewModel(freshCharacterState());
    expect(vm.vm.chipAc).toBe('27');
    expect(vm.vm.heroDmg).toBe('2д4+6');
    expect(vm.vm.ownHp).toBe('42');
    expect(vm.vm.int).toBe('10');
    expect(vm.vm.intMod).toBe('+0');
    expect(vm.vm.will).toBe('+11');
    expect(vm.hp.warning).toBeNull();
    expect(vm.controls.buffs.powerAttack.disabled).toBe(false);
  });
});

describe('Состояние персонажа', () => {
  it('сначала списывает урон с временных ПЗ эйдолона', () => {
    const feedback = useCharacterStore.getState().applyDamage(10);
    const state = useCharacterStore.getState().state;
    expect(state.eidolonHp).toBe(29);
    expect(state.ownHp).toBe(42);
    expect(feedback.message).toContain('осталось 29');
  });

  it('переносит избыток урона на призывателя и убивает эйдолона', () => {
    useCharacterStore.getState().applyDamage(50);
    const state = useCharacterStore.getState().state;
    expect(state.eidolonDead).toBe(true);
    expect(state.eidolonHp).toBe(0);
    expect(state.fused).toBe(false);
    expect(state.ownHp).toBe(31);
  });

  it('использует Сплавленную связь для спасения эйдолона', () => {
    useCharacterStore.getState().setAutoLink(true);
    useCharacterStore.getState().applyDamage(50);
    const state = useCharacterStore.getState().state;
    expect(state.fused).toBe(true);
    expect(state.eidolonDead).toBe(false);
    expect(state.eidolonHp).toBe(1);
    expect(state.ownHp).toBe(30);
  });

  it('удаляет временные ПЗ при разъединении', () => {
    const feedback = useCharacterStore.getState().setMode('unfused');
    const state = useCharacterStore.getState().state;
    expect(feedback?.tone).toBe('success');
    expect(state.fused).toBe(false);
    expect(state.buffs.powerAttack).toBe(false);
    expect(state.surgeArms).toBe(0);
  });

  it('возвращает эйдолона после нового дня с половиной ПЗ', () => {
    useCharacterStore.getState().applyDamage(50);
    const feedback = useCharacterStore.getState().performRest();
    const state = useCharacterStore.getState().state;
    expect(feedback.message).toContain('эйдолон вернулся с 19 ПЗ');
    expect(state.eidolonDead).toBe(false);
    expect(state.eidolonHp).toBe(19);
    expect(state.fused).toBe(false);
    for (const key of BUFF_KEYS) expect(state.buffs[key]).toBe(false);
    expect(state.slots).toEqual({ 1: 0, 2: 0, 3: 0 });
  });

  it('сбрасывает лист к исходному состоянию', () => {
    useCharacterStore.getState().toggleBuff('haste');
    useCharacterStore.getState().spendSlot(1, 'Щит');
    useCharacterStore.getState().performReset();
    const state = useCharacterStore.getState().state;
    expect(state.ownHp).toBe(OWN_HP_MAX);
    expect(state.eidolonHp).toBe(EIDOLON_HP_MAX);
    expect(state.fused).toBe(true);
    expect(state.buffs.haste).toBe(false);
  });

  it('не позволяет тратить ячейки сверх лимита', () => {
    for (let index = 0; index < 2; index += 1) {
      useCharacterStore.getState().spendSlot(3 as SlotLevel, 'Каменная кожа');
    }
    const blocked = useCharacterStore.getState().spendSlot(3 as SlotLevel, 'Каменная кожа');
    expect(blocked?.tone).toBe('danger');
    expect(useCharacterStore.getState().state.slots[3]).toBe(2);
  });
});
