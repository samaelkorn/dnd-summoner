import { SkillsTable } from '../components/SkillsTable';
import { useUiStore } from '../state/uiStore';

export function SkillsView() {
  const skillResult = useUiStore((store) => store.skillResult);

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
              <strong>7 из 7</strong>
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
              <strong>+9</strong>
            </div>
          </div>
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
                  <th scope="col">Пункты</th>
                  <th scope="col">Прочее</th>
                </tr>
              </thead>
              <tbody id="skillsBody">
                <SkillsTable />
              </tbody>
            </table>
          </div>
          <p className="skills-languages"><strong>Языки:</strong> Общий, эльфийский.</p>
          <p id="skillsDesc" className="note">В колонке «Пункты» — вложенные пункты навыка. «Внимание» — неклассовый навык: его 3 пункта стоят 6 пунктов навыков; «Использование магических устройств» — 1 пункт. Всего израсходовано 7 из 7 пунктов навыков. В графе «Прочее» для Внимания: черта «Эксперт» +3 и народный бонус «Острые чувства» +2.</p>
          <p className="note">Галочка даёт +3, только если в навык вложен хотя бы один пункт. Звёздочка означает, что без пунктов проверка невозможна. В слиянии физические навыки пересчитываются по Силе и Ловкости эйдолона.</p>
        </section>
      </div>
      
    </>
  );
}
