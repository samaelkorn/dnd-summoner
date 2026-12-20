import { parseDice, rollDie } from './dice';
import type {
  AttackRollResult,
  CombatRollGroup,
  ConfirmationRollResult,
  DamageRollResult
} from './types';

export type DieRoller = (sides: number) => number;

export function resolveAttackRoll(natural: number, bonus: number, critRange: number): AttackRollResult {
  return {
    natural,
    total: natural + bonus,
    threat: natural > 1 && natural >= critRange,
    autoMiss: natural === 1,
    autoHit: natural === 20
  };
}

export function resolveConfirmationRoll(natural: number, bonus: number): ConfirmationRollResult {
  return {
    natural,
    total: natural + bonus,
    status: natural === 1 ? 'failed' : natural === 20 ? 'confirmed' : 'pending'
  };
}

export function rollDamageResult(
  expr: string,
  critical: boolean,
  roll: DieRoller = rollDie
): DamageRollResult | null {
  const parsed = parseDice(expr);
  if (!parsed) return null;

  const instances: number[] = [];
  const rolls: number[][] = [];
  for (let instance = 0; instance < (critical ? 2 : 1); instance += 1) {
    const dice: number[] = [];
    let diceTotal = 0;
    for (let index = 0; index < parsed.count; index += 1) {
      const value = roll(parsed.sides);
      dice.push(value);
      diceTotal += value;
    }
    rolls.push(dice);
    instances.push(Math.max(1, diceTotal + parsed.modifier));
  }

  return {
    expr,
    critical,
    rolls,
    modifier: parsed.modifier,
    instances,
    total: instances.reduce((sum, value) => sum + value, 0)
  };
}

export function isCriticalConfirmed(group: CombatRollGroup | undefined): boolean {
  return Boolean(group?.attack?.threat && group.confirmation?.status === 'confirmed');
}

export function isConfirmationPending(group: CombatRollGroup | undefined): boolean {
  return Boolean(
    group?.attack?.threat &&
      (!group.confirmation || group.confirmation.status === 'pending')
  );
}

export function totalDamage(groups: readonly CombatRollGroup[]): number {
  return groups.reduce((sum, group) => sum + (group.damage?.total ?? 0), 0);
}
