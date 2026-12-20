import { totalDamage } from '../domain/combatRolls';
import { prettyExpr, signed } from '../domain/dice';
import type { CombatRollGroup, ConfirmationRollResult, DamageRollResult } from '../domain/types';
import { rollCritConfirmation, setCritConfirmation } from '../state/rollActions';
import { useUiStore } from '../state/uiStore';

function prettyDamageExpr(expr: string): string {
  return prettyExpr(expr).replace(/\+/g, ' + ').replace(/\s+/g, ' ').trim();
}

function damageInstanceText(damage: DamageRollResult, index: number, showInstanceTotal: boolean): string {
  const dice = damage.rolls[index] ?? [];
  const rawTotal = dice.reduce((sum, value) => sum + value, 0) + damage.modifier;
  let detail = dice.join(' + ');
  if (damage.modifier > 0) detail += ` + ${damage.modifier}`;
  if (damage.modifier < 0) detail += ` − ${Math.abs(damage.modifier)}`;
  if (rawTotal < 1) detail += ' → минимум 1';
  return `${prettyDamageExpr(damage.expr)} = ${detail}${showInstanceTotal ? ` = ${damage.instances[index]}` : ''}`;
}

function confirmationLabel(confirmation: ConfirmationRollResult): string {
  if (confirmation.status === 'confirmed') return 'крит подтверждён';
  if (confirmation.status === 'failed') return 'крит не подтверждён';
  return 'сверьте с КБ цели';
}

function ConfirmationBlock({ group }: { group: CombatRollGroup }) {
  const confirmation = group.confirmation;
  if (!group.attack?.threat) return null;

  if (confirmation) {
    return (
      <div
        className={`roll-confirm-row is-${confirmation.status}`}
        data-confirm-state={confirmation.status}
      >
        <span className="roll-result-kind">Крит</span>
        <div className="roll-result-body">
          <span className="roll-formula">
            Подтверждение: д20 = {confirmation.natural} {signed(group.bonus)} ={' '}
            <strong>{confirmation.total}</strong>
          </span>
          <span
            className={`roll-flag ${
              confirmation.status === 'confirmed'
                ? 'is-crit'
                : confirmation.status === 'failed'
                  ? 'is-miss'
                  : 'is-pending'
            }`}
          >
            {confirmationLabel(confirmation)}
          </span>
        </div>
        {confirmation.status === 'pending' ? (
          <div className="roll-crit-actions">
            <button
              type="button"
              className="roll-mini-btn is-confirm"
              data-action="crit-confirmed"
              onClick={() => setCritConfirmation(group.id, true)}
            >
              Крит подтверждён
            </button>
            <button
              type="button"
              className="roll-mini-btn"
              data-action="crit-failed"
              onClick={() => setCritConfirmation(group.id, false)}
            >
              Не подтверждён
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="roll-crit-box">
      <p>
        <strong>Угроза крита.</strong>{' '}
        {group.attack.autoHit ? '' : 'Если атака попала по цели, '}
        бросьте подтверждение: ещё один д20 с тем же бонусом {signed(group.bonus)}. При подтверждении урон бросается
        дважды.
      </p>
      <button
        type="button"
        className="roll-mini-btn is-crit"
        data-action="roll-crit-confirmation"
        aria-label={`Бросок подтверждения крита: ${group.label}, бонус ${signed(group.bonus)}`}
        onClick={() => rollCritConfirmation(group.id)}
      >
        Подтвердить крит · д20 {signed(group.bonus)}
      </button>
    </div>
  );
}

function RollGroup({ group }: { group: CombatRollGroup }) {
  const attack = group.attack;
  const damage = group.damage;
  const critConfirmed = Boolean(attack?.threat && group.confirmation?.status === 'confirmed');

  return (
    <article
      className={`roll-group${critConfirmed ? ' is-critical' : ''}`}
      data-roll-group={group.label}
      aria-label={`Результат атаки: ${group.label}`}
    >
      <h4 className="roll-group-title">{group.label}</h4>

      <div className={`roll-result-row is-attack${attack?.autoMiss ? ' is-miss' : ''}`}>
        <span className="roll-result-kind">Попадание</span>
        <div className="roll-result-body">
          {attack ? (
            <>
              <span className="roll-formula">
                д20 = {attack.natural} {signed(group.bonus)} = <strong>{attack.total}</strong>
              </span>
              {attack.autoMiss ? <span className="roll-flag is-miss">автоматический промах</span> : null}
              {attack.threat ? <span className="roll-flag is-crit">угроза крита</span> : null}
            </>
          ) : (
            <span className="roll-not-yet">ещё не бросали</span>
          )}
        </div>
      </div>

      <ConfirmationBlock group={group} />

      <div className={`roll-result-row is-damage${damage ? ' is-rolled' : ''}`}>
        <span className="roll-result-kind">Урон</span>
        <div className="roll-result-body">
          {damage ? (
            <>
              <span className="roll-damage-total">{damage.total}</span>
              {damage.critical ? <span className="roll-flag is-crit">крит ×2</span> : null}
              <span className="roll-damage-details">
                {damage.rolls.map((_, index) => (
                  <span className="roll-formula" key={index}>
                    {damage.critical ? `Бросок ${index + 1}: ` : ''}
                    {damageInstanceText(damage, index, damage.critical)}
                  </span>
                ))}
                {damage.critical ? (
                  <span className="roll-damage-sum">
                    {damage.instances.join(' + ')} = <strong>{damage.total}</strong>
                  </span>
                ) : null}
              </span>
            </>
          ) : (
            <span className="roll-not-yet">ещё не бросали</span>
          )}
        </div>
      </div>

    </article>
  );
}

export function RollLog({ average }: { average?: string }) {
  const rollLog = useUiStore((store) => store.rollLog);
  const clearRollLog = useUiStore((store) => store.clearRollLog);
  const groups = [...rollLog].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  const total = totalDamage(rollLog);

  return (
    <section className="roll-panel" aria-labelledby="rollLogTitle">
      <div className="roll-panel-head">
        <div className="roll-panel-heading">
          <span className="eyebrow">Итоги хода</span>
          <h3 id="rollLogTitle">Результаты бросков</h3>
          <p>
            Крит требует подтверждения.
            {average ? ` Средний урон, если всё попадёт: ${average}.` : ''}
          </p>
        </div>
        <div className="roll-total" aria-live="polite">
          <span>Итоговый урон</span>
          <strong data-testid="total-damage">{total}</strong>
        </div>
        <button
          type="button"
          className="link-btn roll-clear"
          data-action="clear-roll-log"
          onClick={clearRollLog}
        >
          Очистить
        </button>
      </div>

      <div className="roll-log" id="rollLog" aria-live="polite">
        {groups.length === 0 ? (
          <div className="roll-empty">
            Нажмите «Атака» или «Урон» в карточке атаки — результаты появятся здесь отдельно для каждой атаки и
            будут суммироваться в итоговом уроне.
          </div>
        ) : (
          <div className="roll-groups">
            {groups.map((group) => (
              <RollGroup key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
