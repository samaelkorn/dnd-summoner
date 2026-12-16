import type { SlotLevel } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

export function CastButton({ level, spell }: { level: SlotLevel; spell: string }) {
  const { controls } = useSheetViewModel();
  const spendSlot = useCharacterStore((store) => store.spendSlot);
  const control = controls.cast[level];

  return (
    <button
      type="button"
      className="btn ghost small cast-btn"
      data-action="cast"
      data-level={level}
      data-spell={spell}
      disabled={control.disabled}
      title={control.title}
      onClick={() => notify(spendSlot(level, spell))}
    >
      Потратить ячейку
    </button>
  );
}
