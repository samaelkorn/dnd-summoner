import { SLOT_MAX, SLOT_META } from '../domain/constants';
import type { SlotLevel } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';

export function SlotTracker() {
  const slots = useCharacterStore((store) => store.state.slots);
  const adjustSlot = useCharacterStore((store) => store.adjustSlot);

  return (
    <div className="slot-tracker" id="slotTracker" aria-label="Ячейки заклинаний">
      {([1, 2, 3] as SlotLevel[]).map((level) => {
        const max = SLOT_MAX[level];
        const used = slots[level];
        const left = max - used;
        return (
          <div className="slot-row" key={level}>
            <div className="slot-meta">
              <strong>{level}-й круг</strong>
              <small>{SLOT_META[level]}</small>
            </div>
            <div className="pips" aria-hidden="true">
              {Array.from({ length: max }, (_, index) => (
                <span key={index} className={`pip${index < used ? ' is-used' : ''}`} />
              ))}
            </div>
            <div className="slot-controls">
              <button
                type="button"
                className="icon-btn"
                data-action="slot-minus"
                data-level={level}
                aria-label={`Вернуть ячейку ${level}-го круга`}
                title="Вернуть ячейку"
                disabled={used === 0}
                onClick={() => adjustSlot(level, -1)}
              >
                −
              </button>
              <span className="slot-remaining" aria-label={`Осталось ${left} из ${max}`}>
                {left} / {max}
              </span>
              <button
                type="button"
                className="icon-btn"
                data-action="slot-plus"
                data-level={level}
                aria-label={`Потратить ячейку ${level}-го круга`}
                title="Потратить ячейку"
                disabled={left === 0}
                onClick={() => adjustSlot(level, 1)}
              >
                +
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
