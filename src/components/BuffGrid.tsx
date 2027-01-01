import { BUFF_KEYS, BUFF_LABELS } from '../domain/constants';
import { getLevelProfile } from '../domain/levels';
import type { BuffKey } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

const UNLOCK_LEVEL: Partial<Record<BuffKey, number>> = {
  haste: 4,
  barkskin: 4,
  powerAttack: 5,
  arcaneStrike: 7,
  stoneskin: 8
};

export function BuffGrid() {
  const { controls } = useSheetViewModel();
  const toggleBuff = useCharacterStore((store) => store.toggleBuff);
  const level = useCharacterStore((store) => store.state.level);
  const profile = getLevelProfile(level);
  const copy: Record<BuffKey, string> = {
    powerAttack: '−2 к атакам. +6 к урону двуручных фальшионов, +2 к укусу.',
    arcaneStrike: 'Быстрым действием: +2 к урону всем оружием, оружие считается магическим.',
    charge: '+2 к атакам, −2 к КБ до начала следующего хода. Вместе с «Наскоком» — полная атака.',
    haste: `+1 к атакам, КБ и испытаниям Реакции; +30 фт. скорости; дополнительная атака в полной атаке. ${level} раундов.`,
    mageArmor: `+4 брони к КБ на ${level} часов. В слиянии действует больший бонус: броня эйдолона +${profile.eidolonArmor} или +4.`,
    shield: profile.shieldMeld > 0
      ? `+4 бонуса щита на ${level} минут; заменяет +${profile.shieldMeld} от «Защиты слияния».`
      : `+4 бонуса щита к КБ на ${level} минут.`,
    barkskin: `+${profile.barkskinBonus} усиления к естественной броне на ${level * 10} минут. Складывается с естественной бронёй эйдолона.`,
    stoneskin: `Сопротивление урону 10/адамантин на ${level * 10} минут. Расход: алмазная пыль на 250 зм.`
  };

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
            <small>
              {profile.availableBuffs.includes(key)
                ? copy[key]
                : `Откроется на ${UNLOCK_LEVEL[key]} уровне.`}
            </small>
            <span className="buff-mark">{control.mark}</span>
          </button>
        );
      })}
    </div>
  );
}
