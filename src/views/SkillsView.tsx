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
              <strong>14 из 14</strong>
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
                  <th scope="col" title="Вложенные ранги навыка">Ранги</th>
                  <th scope="col" title="Стоимость в пунктах навыков">Цена</th>
                  <th scope="col">Прочее</th>
                </tr>
              </thead>
              <tbody id="skillsBody">
                <SkillsTable />
              </tbody>
            </table>
          </div>
          <p className="skills-languages"><strong>Языки:</strong> Общий, эльфийский.</p>
          <p id="skillsDesc" className="note">В колонке «Ранги» — вложенные ранги навыка. «Цена» показывает, сколько пунктов навыков они стоят: 1 пункт за ранг классового навыка и 2 за ранг неклассового. «Внимание» — неклассовый навык: его 3 ранга стоят 6 пунктов. Вложено также 3 ранга в «Использование магических устройств», 3 — в «Колдовство» и 2 — в «Знание (планы)». Итого 11 рангов стоимостью 14 из 14 пунктов. С Интеллектом 10 призыватель получает 2 пункта за уровень: 2 × 7 = 14. В графе «Прочее» для Внимания: черта «Эксперт» +3 и народный бонус «Острые чувства» +2.</p>
          <p className="note">Галочка даёт +3, только если в навык вложен хотя бы один пункт. Звёздочка означает, что без пунктов проверка невозможна. В слиянии физические навыки пересчитываются по Силе и Ловкости эйдолона.</p>
        </section>
      </div>
      
    </>
  );
}
