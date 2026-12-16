import { BUFF_KEYS, BUFF_LABELS } from '../domain/constants';
import type { BuffKey } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

const BUFF_COPY: Record<BuffKey, string> = {
  powerAttack: '−2 к атакам. +6 к урону двуручных фальшионов, +2 к укусу.',
  arcaneStrike: 'Быстрым действием: +2 к урону всем оружием, оружие считается магическим.',
  charge: '+2 к атакам, −2 к КБ до начала следующего хода. Вместе с «Наскоком» — полная атака.',
  haste: '+1 к атакам, КБ и испытаниям Реакции; +30 фт. скорости; дополнительная атака в полной атаке.',
  mageArmor: '+4 брони к КБ на 7 часов. В слиянии не складывается с бронёй эйдолона +6.',
  shield: '+4 бонуса щита на 7 минут; заменяет +2 от «Защиты слияния», давая +2 сверх обычного.',
  barkskin: '+3 усиления к естественной броне на 70 минут. Складывается с естественной бронёй эйдолона.',
  stoneskin: 'Сопротивление урону 10/адамантин на 70 минут. Расход: алмазная пыль на 250 зм.'
};

export function BuffGrid() {
  const { controls } = useSheetViewModel();
  const toggleBuff = useCharacterStore((store) => store.toggleBuff);

  return (
    <div className="buff-grid">
      {BUFF_KEYS.map((key) => {
        const control = controls.buffs[key];
        return (
          <button
            key={key}
            type="button"
            className="buff"
            data-action="toggle-buff"
            data-buff={key}
            aria-pressed={control.pressed}
            disabled={control.disabled}
            onClick={() => notify(toggleBuff(key))}
          >
            <strong>{BUFF_LABELS[key]}</strong>
            <small>{BUFF_COPY[key]}</small>
            <span className="buff-mark">{control.mark}</span>
          </button>
        );
      })}
    </div>
  );
}
