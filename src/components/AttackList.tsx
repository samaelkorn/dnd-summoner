import { isConfirmationPending, isCriticalConfirmed } from '../domain/combatRolls';
import { rollAttack, rollDamage } from '../state/rollActions';
import { useUiStore } from '../state/uiStore';
import { useSheetViewModel } from '../state/useSheetViewModel';

export function AttackList() {
  const { profile } = useSheetViewModel();
  const rollLog = useUiStore((store) => store.rollLog);

  return (
    <div className="attack-list" id="attackList" aria-live="polite">
      {profile.rows.length === 0 ? (
        <div className="roll-empty">Атак нет. Проверьте состояние персонажа.</div>
      ) : (
        profile.rows.map((row, index) => {
          const group = rollLog.find((entry) => entry.id === row.label);
          const critConfirmed = isCriticalConfirmed(group);
          const critPending = isConfirmationPending(group);
          const autoMiss = group?.attack?.autoMiss === true;
          const damageDisabled = critPending || autoMiss;
          const damageHint = critConfirmed
            ? '×2'
            : autoMiss
              ? 'промах'
              : critPending
                ? 'сначала крит'
                : 'бросок';

          return (
            <div className="attack-row" key={`${row.kind}-${row.label}`} data-attack-row={row.label}>
              <div className="attack-name">
                <strong>{row.label}</strong>
                <small>{row.sub}</small>
              </div>
              <div className="attack-actions">
                <button
                  type="button"
                  className="roll-btn attack-roll"
                  data-action="roll-attack"
                  data-bonus={row.bonus}
                  data-crit={row.crit}
                  data-label={row.label}
                  aria-label={`Бросок атаки: ${row.label}, бонус ${row.bonus >= 0 ? '+' : '−'}${Math.abs(row.bonus)}`}
                  onClick={() => rollAttack(row, index)}
                >
                  <span className="roll-label">Атака</span>
                  <strong className="roll-value">
                    {row.bonus >= 0 ? `+${row.bonus}` : `−${Math.abs(row.bonus)}`}
                  </strong>
                  <small className="roll-hint">д20</small>
                </button>
                <button
                  type="button"
                  className={`roll-btn damage${critConfirmed ? ' is-critical' : ''}`}
                  data-action="roll-damage"
                  data-dice={row.diceExpr}
                  data-label={row.label}
                  data-critical={critConfirmed ? 'true' : undefined}
                  disabled={damageDisabled}
                  aria-label={
                    critConfirmed
                      ? `Бросок критического урона ×2: ${row.label}, ${row.damageDisplay}`
                      : `Бросок урона: ${row.label}, ${row.damageDisplay}`
                  }
                  onClick={() => rollDamage(row, index)}
                >
                  <span className="roll-label">{critConfirmed ? 'Крит. урон' : 'Урон'}</span>
                  <strong className="roll-value">{row.damageDisplay}</strong>
                  <small className="roll-hint">{damageHint}</small>
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
