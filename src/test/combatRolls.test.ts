import { describe, expect, it } from 'vitest';
import {
  isConfirmationPending,
  isCriticalConfirmed,
  resolveAttackRoll,
  resolveConfirmationRoll,
  rollDamageResult,
  totalDamage
} from '../domain/combatRolls';
import type { DieRoller } from '../domain/combatRolls';
import type { AttackRollResult, CombatRollGroup, ConfirmationRollResult } from '../domain/types';

const sequence = (values: number[]): DieRoller => {
  let index = 0;
  return () => values[index++] ?? 1;
};

const group = (patch: Partial<CombatRollGroup> = {}): CombatRollGroup => ({
  id: 'main-1',
  label: 'Основной фальшион — 1-я атака',
  order: 0,
  kind: 'falchion',
  bonus: 6,
  crit: 18,
  attack: null,
  confirmation: null,
  damage: null,
  ...patch
});

describe('Боевые броски', () => {
  it('распознаёт критическую угрозу только в диапазоне оружия', () => {
    expect(resolveAttackRoll(18, 6, 18)).toEqual({
      natural: 18,
      total: 24,
      threat: true,
      autoMiss: false,
      autoHit: false
    });
    expect(resolveAttackRoll(17, 6, 18).threat).toBe(false);
    expect(resolveAttackRoll(19, 6, 20).threat).toBe(false);
    expect(resolveAttackRoll(20, 6, 20)).toMatchObject({ threat: true, autoHit: true });
    expect(resolveAttackRoll(1, 6, 18)).toMatchObject({ autoMiss: true, threat: false });
  });

  it('подтверждение крита: 20 — успех, 1 — провал, остальное сверяется с КБ цели', () => {
    expect(resolveConfirmationRoll(20, 6)).toEqual({ natural: 20, total: 26, status: 'confirmed' });
    expect(resolveConfirmationRoll(1, 6)).toEqual({ natural: 1, total: 7, status: 'failed' });
    expect(resolveConfirmationRoll(12, 6)).toEqual({ natural: 12, total: 18, status: 'pending' });
  });

  it('критический урон бросается дважды и складывается', () => {
    const normal = rollDamageResult('2d4+6', false, sequence([3, 4]));
    expect(normal).toMatchObject({
      rolls: [[3, 4]],
      instances: [13],
      total: 13,
      critical: false
    });

    const critical = rollDamageResult('2d4+6', true, sequence([3, 4, 1, 2]));
    expect(critical).toMatchObject({
      rolls: [
        [3, 4],
        [1, 2]
      ],
      instances: [13, 9],
      total: 22,
      critical: true
    });
  });

  it('минимум 1 урона применяется к каждому броску и к итоговой сумме', () => {
    const normal = rollDamageResult('1d4-5', false, sequence([1]));
    const critical = rollDamageResult('1d4-5', true, sequence([1, 1]));
    expect(normal).toMatchObject({ instances: [1], total: 1 });
    expect(critical).toMatchObject({ instances: [1, 1], total: 2 });
  });

  it('подтверждение и итоговый урон следуют состоянию группы', () => {
    const attack: AttackRollResult = resolveAttackRoll(18, 6, 18);
    const pending: ConfirmationRollResult = resolveConfirmationRoll(12, 6);
    const confirmed: ConfirmationRollResult = resolveConfirmationRoll(20, 6);

    expect(isConfirmationPending(group({ attack }))).toBe(true);
    expect(isConfirmationPending(group({ attack, confirmation: pending }))).toBe(true);
    expect(isCriticalConfirmed(group({ attack, confirmation: pending }))).toBe(false);
    expect(isCriticalConfirmed(group({ attack, confirmation: confirmed }))).toBe(true);

    const damage = rollDamageResult('2d4+6', true, sequence([3, 4, 1, 2]));
    if (!damage) throw new Error('Урон не рассчитан');
    expect(totalDamage([group({ attack, confirmation: confirmed, damage }), group({ id: 'bite', damage: rollDamageResult('1d6+2', false, sequence([6])) })])).toBe(30);
  });
});
