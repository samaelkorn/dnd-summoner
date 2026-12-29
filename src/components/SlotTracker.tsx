import { plural } from '../domain/dice';
import { getLevelProfile } from '../domain/levels';
import type { SlotLevel } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';

export function SlotTracker() {
  const slots = useCharacterStore((store) => store.state.slots);
  const level = useCharacterStore((store) => store.state.level);
  const profile = getLevelProfile(level);
  const adjustSlot = useCharacterStore((store) => store.adjustSlot);

  return (
    <div className="slot-tracker" id="slotTracker" aria-label="Ячейки заклинаний">
      {([1, 2, 3] as SlotLevel[]).filter((spellLevel) => profile.slotMax[spellLevel] > 0).map((spellLevel) => {
        const max = profile.slotMax[spellLevel];
        const used = slots[spellLevel];
        const left = max - used;
        const base = profile.spellBasePerDay[spellLevel];
        const bonus = profile.spellBonus[spellLevel];
        const meta = `${base} ${plural(base, 'базовая', 'базовые', 'базовых')} + ${bonus} от Харизмы`;
        return (
          <div className="slot-row" key={spellLevel}>
            <div className="slot-meta">
              <strong>{spellLevel}-й круг</strong>
              <small>{meta}</small>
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
                data-level={spellLevel}
                aria-label={`Вернуть ячейку ${spellLevel}-го круга`}
                title="Вернуть ячейку"
                disabled={used === 0}
                onClick={() => adjustSlot(spellLevel, -1)}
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
                data-level={spellLevel}
                aria-label={`Потратить ячейку ${spellLevel}-го круга`}
                title="Потратить ячейку"
                disabled={left === 0}
                onClick={() => adjustSlot(spellLevel, 1)}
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
