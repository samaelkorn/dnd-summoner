import { SKILLS } from '../domain/constants';
import { parseDice, prettyExpr, rollDie } from '../domain/dice';
import { calcSkill, skillLabel } from '../domain/rules';
import type { AttackRow } from '../domain/types';
import { useCharacterStore } from './characterStore';
import { useUiStore } from './uiStore';

export function rollAttack(row: AttackRow): void {
  const natural = rollDie(20);
  const total = natural + row.bonus;
  let text = `${row.label}: д20 = ${natural}${row.bonus >= 0 ? ` + ${row.bonus}` : ` − ${Math.abs(row.bonus)}`} = ${total}`;
  let tone: '' | 'miss' | 'crit' = '';

  if (natural === 1) {
    text += ' — автоматический промах';
    tone = 'miss';
  } else if (natural >= row.crit) {
    text += ` — угроза крита (${row.crit === 20 ? '20' : `${row.crit}–20`})`;
    tone = 'crit';
  }

  const ui = useUiStore.getState();
  ui.addRoll(text, tone);
  ui.showToast(text, tone === 'miss' ? 'danger' : tone === 'crit' ? 'success' : '', 3400);
}

export function rollDamage(label: string, diceExpr: string): void {
  const parsed = parseDice(diceExpr);
  if (!parsed) {
    useUiStore.getState().showToast('Не удалось разобрать формулу урона.', 'danger');
    return;
  }

  const rolls: number[] = [];
  let sum = 0;
  for (let index = 0; index < parsed.count; index += 1) {
    const value = rollDie(parsed.sides);
    rolls.push(value);
    sum += value;
  }

  let total = sum + parsed.modifier;
  let detail = rolls.join(' + ');
  if (parsed.modifier > 0) detail += ` + ${parsed.modifier}`;
  if (parsed.modifier < 0) detail += ` − ${Math.abs(parsed.modifier)}`;
  if (total < 1) {
    total = 1;
    detail += ' → минимум 1';
  }

  const text = `${label}: ${prettyExpr(diceExpr)} = ${detail} = ${total}`;
  const ui = useUiStore.getState();
  ui.addRoll(text, '');
  ui.showToast(text, '', 3000);
}

export function rollSkill(alias: string): void {
  const skill = SKILLS.find((entry) => entry.alias === alias);
  if (!skill) return;

  const state = useCharacterStore.getState().state;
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
