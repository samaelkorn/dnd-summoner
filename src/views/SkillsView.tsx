import { ExternalLink } from '../components/ExternalLink';
import { SkillsTable } from '../components/SkillsTable';
import { SKILLS } from '../domain/constants';
import { plural } from '../domain/dice';
import { useUiStore } from '../state/uiStore';

export function SkillsView() {
  const skillResult = useUiStore((store) => store.skillResult);
  const availablePoints = 14;
  const spentPoints = SKILLS.reduce((sum, skill) => sum + skill.ranks, 0);
  const freePoints = availablePoints - spentPoints;

  return (
    <>
      <div className="grid">
        <section className="card span-2" aria-labelledby="skillsTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Навыки</span>
              <h2 id="skillsTitle">Проверки навыков</h2>
            </div>
            <small>Бросок: д20 + общий бонус.</small>
          </div>
          <div className="magic-stats skills-stats">
            <div className="magic-stat">
              <span>Пункты навыков</span>
              <strong>{spentPoints} из {availablePoints}</strong>
            </div>
            <div className="magic-stat">
              <span>Классовые навыки</span>
              <strong>18</strong>
            </div>
            <div className="magic-stat">
              <span>Внимание</span>
              <strong>+12</strong>
            </div>
            <div className="magic-stat">
              <span>Использование магических устройств</span>
              <strong>+11</strong>
            </div>
            <div className="magic-stat">
              <span>Колдовство</span>
              <strong>+6</strong>
            </div>
            <div className="magic-stat">
              <span>Знание (планы)</span>
              <strong>+5</strong>
            </div>
          </div>
          <p className="skills-free-note">
            Распределено <strong>{spentPoints}</strong> из {availablePoints} пунктов навыков. Свободно{' '}
            <strong>{freePoints}</strong> {plural(freePoints, 'пункт', 'пункта', 'пунктов')}.
          </p>
          <p className="skills-legend">
            <span className="skill-mark is-class" aria-hidden="true" /> — классовый навык
            <span className="skills-legend-sep">·</span>
            <span className="skill-trained">*</span> — только с пунктами
          </p>
          <p className="skill-result" id="skillResult" role="status" aria-live="polite">
            {skillResult}
          </p>
          <div className="table-wrap skills-table-wrap">
            <table className="skills-table" aria-describedby="skillsDesc">
              <caption className="visually-hidden">Навыки персонажа</caption>
              <thead>
                <tr>
                  <th className="skill-mark-head" scope="col"><span className="visually-hidden">Классовый навык</span></th>
                  <th scope="col">Навыки</th>
                  <th scope="col">Общий бонус</th>
                  <th scope="col" title="Вложенные ранги: 1 ранг стоит 1 пункт навыков">Ранги</th>
                  <th scope="col">Прочее</th>
                </tr>
              </thead>
              <tbody id="skillsBody">
                <SkillsTable />
              </tbody>
            </table>
          </div>
          <p className="skills-languages"><strong>Языки:</strong> Общий, эльфийский.</p>
          <p id="skillsDesc" className="note">Каждый вложенный пункт даёт 1 ранг навыка и +1 к проверке. Классовый навык при наличии хотя бы одного ранга получает ещё +3; неклассовый навык стоит столько же — один пункт за ранг. С Интеллектом 10 призыватель получает 2 пункта за уровень: 2 × 7 = 14. Сейчас вложено 11 пунктов (11 рангов): Внимание 3, Использование магических устройств 3, Колдовство 3, Знание (планы) 2. Свободно 3 пункта. В графе «Прочее» для Внимания: черта «Эксперт» +3 и народный бонус «Острые чувства» +2. <ExternalLink href="https://pathfinder.family/rules/skill">Правила навыков на pathfinder.family</ExternalLink></p>
          <p className="note">Галочка даёт +3, только если в навык вложен хотя бы один пункт. Звёздочка означает, что без пунктов проверка невозможна. В слиянии физические навыки пересчитываются по Силе и Ловкости эйдолона.</p>
        </section>
      </div>
      
    </>
  );
}
