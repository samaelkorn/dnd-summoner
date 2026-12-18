import { SKILL_ABILITY_ABBR, SKILLS } from '../domain/constants';
import { plural, signed } from '../domain/dice';
import { calcSkill, skillLabel } from '../domain/rules';
import { useCharacterStore } from '../state/characterStore';
import { rollSkill } from '../state/rollActions';

export function SkillsTable() {
  const state = useCharacterStore((store) => store.state);
  const totalRanks = SKILLS.reduce((sum, skill) => sum + skill.ranks, 0);
  const totalCost = SKILLS.reduce(
    (sum, skill) => sum + skill.ranks * (skill.classSkill ? 1 : 2),
    0
  );

  return (
    <>
      {SKILLS.map((skill) => {
        const calc = calcSkill(state, skill);
        const label = skillLabel(skill);
        const pointsCost = skill.ranks * (skill.classSkill ? 1 : 2);
        const ranksTitle =
          skill.ranks > 0
            ? `${skill.ranks} ${plural(skill.ranks, 'ранг', 'ранга', 'рангов')} вложено`
            : 'Ранги не вложены';
        const costTitle =
          pointsCost > 0
            ? `Стоимость: ${pointsCost} ${plural(pointsCost, 'пункт', 'пункта', 'пунктов')} навыков`
            : 'Пункты не потрачены';
        const miscTitle =
          skill.misc !== 0
            ? skill.alias === 'perception'
              ? 'Эксперт +3, Острые чувства +2'
              : `Прочие бонусы: ${signed(skill.misc)}`
            : 'Прочих бонусов нет';

        return (
          <tr key={skill.alias} data-skill={skill.alias}>
            <td className="skill-mark-cell">
              {skill.classSkill ? (
                <span
                  className="skill-mark is-class"
                  role="img"
                  aria-label="Классовый навык"
                  title="Классовый навык"
                />
              ) : (
                <span className="skill-mark" aria-hidden="true" />
              )}
            </td>
            <td className="skill-name-cell">
              {skill.name} <span className="skill-ability">({SKILL_ABILITY_ABBR[skill.ability]})</span>
              {skill.trainedOnly ? (
                <span className="skill-trained" title="Только с пунктами" aria-hidden="true">
                  *
                </span>
              ) : null}
              {skill.classSkill ? <span className="visually-hidden">, классовый навык</span> : null}
              {skill.trainedOnly ? <span className="visually-hidden">, только с пунктами</span> : null}
            </td>
            <td className="skill-total-cell">
              {calc.available ? (
                <button
                  type="button"
                  className="skill-roll"
                  data-action="roll-skill"
                  data-skill={skill.alias}
                  title={`Бросить проверку: д20 ${signed(calc.total)}`}
                  aria-label={`Бросить проверку навыка ${label}, бонус ${signed(calc.total)}`}
                  onClick={() => rollSkill(skill.alias)}
                >
                  <span className="skill-total">{signed(calc.total)}</span>
                  <span className="skill-roll-label">д20</span>
                </button>
              ) : (
                <span className="skill-total-unavailable" title="Навык требует вложенных рангов">
                  —
                </span>
              )}
            </td>
            <td className="skill-ranks-cell" title={ranksTitle}>
              {skill.ranks > 0 ? skill.ranks : '—'}
            </td>
            <td className="skill-cost-cell" title={costTitle}>
              {pointsCost > 0 ? pointsCost : '—'}
            </td>
            <td className="skill-misc-cell" title={miscTitle}>
              {skill.misc !== 0 ? signed(skill.misc) : '—'}
            </td>
          </tr>
        );
      })}
      <tr className="is-total">
        <td />
        <td>Итого</td>
        <td />
        <td className="skill-ranks-total">{totalRanks}</td>
        <td className="skill-cost-total">{totalCost}</td>
        <td>—</td>
      </tr>
    </>
  );
}
