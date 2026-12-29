import { create } from 'zustand';
import {
  BUFF_KEYS,
} from '../domain/constants';
import { getLevelProfile, normalizeLevel } from '../domain/levels';
import { freshCharacterState, sanitizeCharacterState } from '../domain/rules';
import { plural } from '../domain/dice';
import type { BuffKey, CharacterLevel, CharacterState, Feedback, Mode, SlotLevel } from '../domain/types';

function cloneState(state: CharacterState): CharacterState {
  return {
    ...state,
    slots: { ...state.slots },
    buffs: { ...state.buffs }
  };
}

function positiveInteger(value: number): boolean {
  return Number.isFinite(value) && value > 0 && Number.isInteger(value);
}

function summonRoman(tier: 1 | 2 | 3 | 4): string {
  return ['I', 'II', 'III', 'IV'][tier - 1];
}

interface CharacterStore {
  state: CharacterState;
  levelSnapshots: Partial<Record<CharacterLevel, CharacterState>>;
  hydrate: (state: unknown) => void;
  performReset: () => Feedback;
  setLevel: (level: CharacterLevel) => Feedback | null;
  setMode: (mode: Mode) => Feedback | null;
  applyDamage: (amount: number) => Feedback;
  healOwn: (amount: number) => Feedback;
  healEidolon: (amount: number) => Feedback;
  toggleBuff: (key: BuffKey) => Feedback | null;
  adjustSurge: (delta: number) => Feedback | null;
  spendSlot: (level: SlotLevel, spellName?: string) => Feedback | null;
  adjustSlot: (level: SlotLevel, delta: number) => void;
  useJump: () => Feedback | null;
  undoJump: () => void;
  useSummon: () => Feedback | null;
  undoSummon: () => void;
  setAutoLink: (autoLink: boolean) => Feedback;
  performRest: () => Feedback;
}

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  state: freshCharacterState(),
  levelSnapshots: {},

  hydrate: (state) => {
    set({ state: sanitizeCharacterState(state), levelSnapshots: {} });
  },

  performReset: () => {
    const level = get().state.level;
    set({ state: freshCharacterState(level), levelSnapshots: {} });
    return { message: `Лист сброшен к исходному состоянию ${level} уровня.`, tone: 'success' };
  },

  setLevel: (requested) => {
    const level = normalizeLevel(requested);
    const current = get().state;
    if (level === current.level) return null;
    const snapshots = { ...get().levelSnapshots, [current.level]: cloneState(current) };
    const target = snapshots[level];
    const next = target ? sanitizeCharacterState(target) : freshCharacterState(level);
    set({ state: next, levelSnapshots: snapshots });
    const profile = getLevelProfile(level);
    return {
      message: `Уровень ${level}: ${profile.evolutionPool} пунктов эволюции, ПЗ ${profile.ownHpMax} + ${profile.eidolonHpMax}.`,
      tone: 'success'
    };
  },

  setMode: (mode) => {
    const state = get().state;
    if (mode === 'fused') {
      if (state.fused) return null;
      if (state.eidolonDead) {
        const profile = getLevelProfile(state.level);
        return {
          message: `Эйдолон погиб. Он вернётся на следующий день с ${profile.eidolonReturnHp} ПЗ.`,
          tone: 'danger'
        };
      }
      if (state.ownHp <= 0) {
        return { message: 'Вы без сознания. Сначала восстановите ПЗ.', tone: 'danger' };
      }
      if (state.eidolonHp <= 0) {
        return { message: 'У эйдолона 0 ПЗ. Слияние невозможно.', tone: 'danger' };
      }
      set({ state: { ...state, fused: true } });
      return {
        message: 'Слияние включено: физические характеристики, броня и атаки эйдолона.',
        tone: 'success'
      };
    }

    if (!state.fused) return null;
    set({
      state: {
        ...state,
        fused: false,
        buffs: { ...state.buffs, powerAttack: false },
        surgeArms: 0
      }
    });
    return { message: 'Эйдолон отпущен. Вы вернулись в обычную форму.', tone: 'success' };
  },

  applyDamage: (amount) => {
    if (!positiveInteger(amount)) {
      return { message: 'Введите целое положительное число.', tone: 'danger' };
    }

    const state = get().state;
    const next = cloneState(state);
    let remaining = amount;
    const messages: string[] = [];

    if (next.fused && next.eidolonHp > 0) {
      if (remaining < next.eidolonHp) {
        next.eidolonHp -= remaining;
        messages.push(
          `Эйдолон получает ${remaining} урона; осталось ${next.eidolonHp} временных ПЗ.`
        );
        remaining = 0;
      } else {
        const neededToSave = remaining - next.eidolonHp + 1;
        if (next.autoLink && next.ownHp > neededToSave) {
          next.ownHp -= neededToSave;
          next.eidolonHp = 1;
          messages.push(
            `Сплавленная связь: пожертвовано ${neededToSave} своих ПЗ. Эйдолон остаётся с 1 ПЗ.`
          );
          remaining = 0;
        } else {
          const overflow = remaining - next.eidolonHp;
          next.eidolonHp = 0;
          next.eidolonDead = true;
          next.fused = false;
          next.buffs.powerAttack = false;
          next.surgeArms = 0;
          messages.push('Эйдолон погиб и изгнан. Слияние прервано.');
          remaining = overflow;
          if (remaining > 0) {
            const ownDamage = Math.min(next.ownHp, remaining);
            next.ownHp -= ownDamage;
            if (ownDamage < remaining) {
              messages.push(
                `Избыток урона (${remaining}) проходит по вашим ПЗ; запас не может опуститься ниже нуля.`
              );
            } else {
              messages.push(`Избыток урона (${remaining}) проходит по вашим ПЗ.`);
            }
          } else {
            messages.push('Избытка урона нет.');
          }
        }
      }
    } else {
      const ownDamage = Math.min(next.ownHp, remaining);
      next.ownHp -= ownDamage;
      if (ownDamage < remaining) {
        messages.push(
          `Урон (${remaining}) превышает ваши ПЗ; запас не может опуститься ниже нуля.`
        );
      } else {
        messages.push(`Вы получаете ${remaining} урона.`);
      }
    }

    if (next.ownHp <= 0) {
      next.fused = false;
      next.buffs.powerAttack = false;
      next.surgeArms = 0;
      messages.push('Вы на 0 ПЗ — при смерти.');
    }

    next.ownHp = Math.max(0, next.ownHp);
    next.eidolonHp = Math.max(0, next.eidolonHp);
    set({ state: next });

    return {
      message: messages.join(' '),
      tone: next.ownHp <= 0 || next.eidolonDead ? 'danger' : '',
      duration: 5200
    };
  },

  healOwn: (amount) => {
    if (!positiveInteger(amount)) {
      return { message: 'Введите целое положительное число.', tone: 'danger' };
    }

    const state = get().state;
    const profile = getLevelProfile(state.level);
    const before = state.ownHp;
    const ownHp = Math.min(profile.ownHpMax, state.ownHp + amount);
    set({ state: { ...state, ownHp } });
    return {
      message: `Вы восстановили ${ownHp - before} ПЗ. Сейчас: ${ownHp} из ${profile.ownHpMax}.`,
      tone: 'success'
    };
  },

  healEidolon: (amount) => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    if (state.eidolonDead) {
      return {
        message:
          'Эйдолон погиб. Обычное восстановление не поможет; он вернётся на следующий день.',
        tone: 'danger'
      };
    }
    if (!positiveInteger(amount)) {
      return { message: 'Введите целое положительное число.', tone: 'danger' };
    }

    const before = state.eidolonHp;
    const eidolonHp = Math.min(profile.eidolonHpMax, state.eidolonHp + amount);
    set({ state: { ...state, eidolonHp } });
    return {
      message: `Эйдолон восстановил ${eidolonHp - before} временных ПЗ. Сейчас: ${eidolonHp} из ${profile.eidolonHpMax}.`,
      tone: 'success'
    };
  },

  toggleBuff: (key) => {
    if (!BUFF_KEYS.includes(key)) return null;
    const state = get().state;
    const profile = getLevelProfile(state.level);
    if (!profile.availableBuffs.includes(key)) {
      return { message: 'Эта способность ещё недоступна на выбранном уровне.', tone: 'danger' };
    }
    if (key === 'powerAttack' && !state.fused) {
      return { message: '«Сокрушительный удар» доступен только в слиянии.', tone: 'danger' };
    }

    const active = !state.buffs[key];
    set({ state: { ...state, buffs: { ...state.buffs, [key]: active } } });
    if (key === 'charge' && active) {
      return {
        message:
          'Атака с разбега: +2 к атакам и −2 к КБ до начала вашего следующего хода.',
        duration: 3600
      };
    }
    return null;
  },

  adjustSurge: (delta) => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    if (!state.fused) {
      return { message: 'Временные эволюции доступны только в слиянии.', tone: 'danger' };
    }
    const next = Math.max(0, Math.min(profile.techMax, state.surgeArms + delta));
    if (next === state.surgeArms) return null;
    set({ state: { ...state, surgeArms: next } });
    if (delta > 0) {
      const totalFalchions = profile.armsPairs + next;
      return {
        message: `Добавлена временная пара рук: теперь ${totalFalchions} ${plural(totalFalchions, 'фальшион', 'фальшиона', 'фальшионов')}. Не забудьте потратить ячейку «Эволюционного всплеска».`,
        duration: 3600
      };
    }
    return null;
  },

  spendSlot: (level, spellName = '') => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    if (profile.slotMax[level] <= 0 || state.slots[level] >= profile.slotMax[level]) {
      return { message: `Ячейки ${level}-го круга закончились.`, tone: 'danger' };
    }
    const next = { ...state, slots: { ...state.slots, [level]: state.slots[level] + 1 } };
    set({ state: next });
    const left = profile.slotMax[level] - next.slots[level];
    const subject = spellName ? `«${spellName}»` : `${level}-й круг`;
    return {
      message: `Потрачена ячейка: ${subject}. Осталось ${left} из ${profile.slotMax[level]}.`,
      duration: 2600
    };
  },

  adjustSlot: (level, delta) => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    const current = state.slots[level];
    const next = Math.max(0, Math.min(profile.slotMax[level], current + delta));
    if (next === current) return;
    set({ state: { ...state, slots: { ...state.slots, [level]: next } } });
  },

  useJump: () => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    if (!state.fused) {
      return { message: '«Творец прыжков» доступен только в слиянии.', tone: 'danger' };
    }
    if (state.ownHp <= 0) {
      return { message: 'Вы без сознания.', tone: 'danger' };
    }
    if (state.makerJumpUsed >= profile.jumpMax) {
      return { message: 'Сегодня «Творец прыжков» уже использован.', tone: 'danger' };
    }
    set({ state: { ...state, makerJumpUsed: state.makerJumpUsed + 1 } });
    return {
      message: '«Творец прыжков» использован. «Дверь в пространстве» переносит вас и эйдолона.',
      duration: 3000
    };
  },

  undoJump: () => {
    const state = get().state;
    if (state.makerJumpUsed <= 0) return;
    set({ state: { ...state, makerJumpUsed: state.makerJumpUsed - 1 } });
  },

  useSummon: () => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    const summonName = `Призыв чудовища ${summonRoman(profile.summonTier)}`;
    if (state.fused) {
      return {
        message:
          'Пока эйдолон призван, «Призыв чудовища» недоступен. Сначала отпустите эйдолона.',
        tone: 'danger'
      };
    }
    if (state.ownHp <= 0) {
      return { message: 'Вы без сознания.', tone: 'danger' };
    }
    if (state.summonUsed >= profile.summonMax) {
      return {
        message: `Все применения «${summonName}» на сегодня израсходованы.`,
        tone: 'danger'
      };
    }
    set({ state: { ...state, summonUsed: state.summonUsed + 1 } });
    return {
      message: `«${summonName}» использован. Осталось ${profile.summonMax - (state.summonUsed + 1)} из ${profile.summonMax}.`,
      duration: 2600
    };
  },

  undoSummon: () => {
    const state = get().state;
    if (state.summonUsed <= 0) return;
    set({ state: { ...state, summonUsed: state.summonUsed - 1 } });
  },

  setAutoLink: (autoLink) => {
    const state = get().state;
    set({ state: { ...state, autoLink } });
    return {
      message: autoLink
        ? 'Автоматическая «Сплавленная связь» включена.'
        : 'Автоматическая «Сплавленная связь» выключена.'
    };
  },

  performRest: () => {
    const state = get().state;
    const profile = getLevelProfile(state.level);
    const returnedFromDeath = state.eidolonDead;
    const next = cloneState(state);
    next.slots = { 1: 0, 2: 0, 3: 0 };
    next.makerJumpUsed = 0;
    next.summonUsed = 0;
    next.buffs = {
      powerAttack: false,
      arcaneStrike: false,
      charge: false,
      haste: false,
      mageArmor: false,
      shield: false,
      barkskin: false,
      stoneskin: false
    };
    next.surgeArms = 0;

    if (state.eidolonDead) {
      next.eidolonDead = false;
      next.eidolonHp = profile.eidolonReturnHp;
      next.fused = false;
    }

    set({ state: next });
    return {
      message: returnedFromDeath
        ? `Новый день. Ячейки и способности восстановлены; эйдолон вернулся с ${profile.eidolonReturnHp} ПЗ и не надет.`
        : 'Новый день. Ячейки, способности и эффекты сброшены; ПЗ не изменились.',
      tone: 'success',
      duration: 3800
    };
  }
}));
