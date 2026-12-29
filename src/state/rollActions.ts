import { skillsForLevel } from '../domain/levels';
import {
  isConfirmationPending,
  isCriticalConfirmed,
  resolveAttackRoll,
  resolveConfirmationRoll,
  rollDamageResult
} from '../domain/combatRolls';
import { rollDie } from '../domain/dice';
import { calcSkill, skillLabel } from '../domain/rules';
import type { AttackRow, CombatRollGroup } from '../domain/types';
import { useCharacterStore } from './characterStore';
import { useUiStore } from './uiStore';

function signedBonus(bonus: number): string {
  return bonus >= 0 ? ` + ${bonus}` : ` − ${Math.abs(bonus)}`;
}

export function rollAttack(row: AttackRow, order = 0): void {
  const natural = rollDie(20);
  const attack = resolveAttackRoll(natural, row.bonus, row.crit);
  const group: CombatRollGroup = {
    id: row.label,
    label: row.label,
    order,
    kind: row.kind,
    bonus: row.bonus,
    crit: row.crit,
    attack,
    confirmation: null,
    damage: null
  };

  const ui = useUiStore.getState();
  ui.putRollGroup(group);

  let text = `${row.label}: д20 = ${natural}${signedBonus(row.bonus)} = ${attack.total}`;
  let tone: '' | 'miss' | 'crit' = '';
  if (attack.autoMiss) {
    text += ' — автоматический промах';
    tone = 'miss';
  } else if (attack.threat) {
    text += ` — угроза крита (${row.crit === 20 ? '20' : `${row.crit}–20`})`;
    tone = 'crit';
  }
  ui.showToast(text, tone === 'miss' ? 'danger' : tone === 'crit' ? 'success' : '', 3400);
}

export function rollCritConfirmation(groupId: string): void {
  const ui = useUiStore.getState();
  const group = ui.rollLog.find((entry) => entry.id === groupId);
  if (!group?.attack?.threat || group.confirmation) return;

  const natural = rollDie(20);
  const confirmation = resolveConfirmationRoll(natural, group.bonus);
  ui.updateRollGroup(groupId, (current) =>
    current.attack?.threat && !current.confirmation
      ? { ...current, confirmation, damage: null }
      : current
  );

  let text = `Подтверждение крита (${group.label}): д20 = ${natural}${signedBonus(group.bonus)} = ${confirmation.total}`;
  if (confirmation.status === 'confirmed') {
    text += ' — крит подтверждён';
  } else if (confirmation.status === 'failed') {
    text += ' — крит не подтверждён';
  } else {
    text += ' — сверьте с КБ цели';
  }
  ui.showToast(
    text,
    confirmation.status === 'failed' ? 'danger' : confirmation.status === 'confirmed' ? 'success' : '',
    3800
  );
}

export function setCritConfirmation(groupId: string, confirmed: boolean): void {
  const ui = useUiStore.getState();
  const group = ui.rollLog.find((entry) => entry.id === groupId);
  if (!group?.confirmation || group.confirmation.status !== 'pending') return;

  ui.updateRollGroup(groupId, (current) =>
    current.confirmation?.status === 'pending'
      ? {
          ...current,
          confirmation: { ...current.confirmation, status: confirmed ? 'confirmed' : 'failed' }
        }
      : current
  );
  ui.showToast(
    confirmed
      ? `${group.label}: крит подтверждён — бросок критического урона ×2 доступен.`
      : `${group.label}: крит не подтверждён — бросайте обычный урон.`,
    confirmed ? 'success' : '',
    3200
  );
}

export function rollDamage(row: AttackRow, order = 0): void {
  const ui = useUiStore.getState();
  const group = ui.rollLog.find((entry) => entry.id === row.label);
  if (group?.attack?.autoMiss) {
    ui.showToast(`${row.label}: автоматический промах — урон не бросается.`, 'danger', 3000);
    return;
  }
  if (isConfirmationPending(group)) {
    ui.showToast(`${row.label}: сначала подтвердите или отмените критическую угрозу.`, 'danger', 3200);
    return;
  }

  const critical = isCriticalConfirmed(group);
  const damage = rollDamageResult(row.diceExpr, critical);
  if (!damage) {
    ui.showToast('Не удалось разобрать формулу урона.', 'danger');
    return;
  }

  if (group) {
    ui.updateRollGroup(row.label, (current) => ({ ...current, damage }));
  } else {
    ui.putRollGroup({
      id: row.label,
      label: row.label,
      order,
      kind: row.kind,
      bonus: row.bonus,
      crit: row.crit,
      attack: null,
      confirmation: null,
      damage
    });
  }

  ui.showToast(
    critical ? `${row.label}: крит ×2 — урон ${damage.total}` : `${row.label}: урон ${damage.total}`,
    critical ? 'success' : '',
    3000
  );
}

export function rollSkill(alias: string): void {
  const state = useCharacterStore.getState().state;
  const skill = skillsForLevel(state.level).find((entry) => entry.alias === alias);
  if (!skill) return;

  const calc = calcSkill(state, skill);
  const label = skillLabel(skill);
  const ui = useUiStore.getState();

  if (!calc.available) {
    ui.showToast(`Навык «${label}» доступен только с вложенными пунктами.`, 'danger');
    return;
  }

  const natural = rollDie(20);
  const total = natural + calc.total;
  const modifier = calc.total >= 0 ? ` + ${calc.total}` : ` − ${Math.abs(calc.total)}`;
  const text = `${label}: д20 = ${natural}${modifier} = ${total}`;
  ui.setSkillResult(text);
  ui.showToast(text, '', 2800);
}
