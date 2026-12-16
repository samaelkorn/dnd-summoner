import { rollAttack, rollDamage } from '../state/rollActions';
import { useSheetViewModel } from '../state/useSheetViewModel';

export function AttackList() {
  const { profile } = useSheetViewModel();

  return (
    <div className="attack-list" id="attackList" aria-live="polite">
      {profile.rows.length === 0 ? (
        <div className="roll-empty">Атак нет. Проверьте состояние персонажа.</div>
      ) : (
        profile.rows.map((row) => (
          <div className="attack-row" key={`${row.kind}-${row.label}`}>
            <div className="attack-name">
              <strong>{row.label}</strong>
              <small>{row.sub}</small>
            </div>
            <div className="attack-stat">
              <span>Атака</span>
              <strong>{row.bonus >= 0 ? `+${row.bonus}` : `−${Math.abs(row.bonus)}`}</strong>
            </div>
            <div className="attack-stat">
              <span>Урон</span>
              <strong>{row.damageDisplay}</strong>
            </div>
            <div className="attack-actions">
              <button
                type="button"
                className="roll-btn"
                data-action="roll-attack"
                data-bonus={row.bonus}
                data-crit={row.crit}
                data-label={row.label}
                aria-label={`Бросок атаки: ${row.label}, бонус ${row.bonus >= 0 ? '+' : '−'}${Math.abs(row.bonus)}`}
                onClick={() => rollAttack(row)}
              >
                Атака <span>{row.bonus >= 0 ? `+${row.bonus}` : `−${Math.abs(row.bonus)}`}</span>
              </button>
              <button
                type="button"
                className="roll-btn damage"
                data-action="roll-damage"
                data-dice={row.diceExpr}
                data-label={row.label}
                aria-label={`Бросок урона: ${row.label}, ${row.damageDisplay}`}
                onClick={() => rollDamage(row.label, row.diceExpr)}
              >
                Урон <span>{row.damageDisplay}</span>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
