import { useUiStore } from '../state/uiStore';

export function BuildView() {
  const openModal = useUiStore((store) => store.openModal);

  return (
    <>
        <section className="card span-2" aria-labelledby="buildTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Сборка</span>
              <h2 id="buildTitle">Злая Гусеница, 7 уровень</h2>
            </div>
            <small>Стоимость набора характеристик по point-buy — 28 очков.</small>
          </div>
          <p className="lead">Полуэльф-призыватель (архетип «Синтезист»). В слиянии — многорукая боевая форма с четырьмя фальшионами и укусом; вне слияния — хрупкий полуэльф-заклинатель. Бонус предпочитаемого класса вложен в пункты эволюции, а не в ПЗ.</p>
          <div className="facts-grid" style={{marginTop: 15}}>
            <div className="fact">
              <span>Уровень</span>
              <strong>7</strong>
              <small>призыватель-синтезист</small>
            </div>
            <div className="fact">
              <span>Характеристики</span>
              <strong>28 очков</strong>
              <small>до бонусов народа и уровня</small>
            </div>
            <div className="fact">
              <span>Пул эволюции</span>
              <strong>11</strong>
              <small>10 базовых + 1 от предпочитаемого класса</small>
            </div>
            <div className="fact">
              <span>ПЗ в слиянии</span>
              <strong>81</strong>
              <small>42 своих + 39 временных</small>
            </div>
          </div>
        </section>
        <div className="grid" style={{marginTop: 16}}>
          <section className="card" aria-labelledby="statsBuildTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">28 очков</span>
                <h2 id="statsBuildTitle">Характеристики</h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Характеристика</th>
                    <th>Покупка</th>
                    <th>Народ</th>
                    <th>4 уровень</th>
                    <th>Итог</th>
                    <th>В слиянии</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Сила</strong></td>
                    <td>7</td>
                    <td>—</td>
                    <td>—</td>
                    <td>7</td>
                    <td><strong>18</strong> (эйдолон)</td>
                  </tr>
                  <tr>
                    <td><strong>Ловкость</strong></td>
                    <td>7</td>
                    <td>—</td>
                    <td>—</td>
                    <td>7</td>
                    <td><strong>17</strong> (эйдолон)</td>
                  </tr>
                  <tr>
                    <td><strong>Выносливость</strong></td>
                    <td>12</td>
                    <td>—</td>
                    <td>—</td>
                    <td>12</td>
                    <td><strong>13</strong> (эйдолон)</td>
                  </tr>
                  <tr>
                    <td><strong>Интеллект</strong></td>
                    <td>10</td>
                    <td>—</td>
                    <td>—</td>
                    <td>10</td>
                    <td>10</td>
                  </tr>
                  <tr>
                    <td><strong>Мудрость</strong></td>
                    <td>18</td>
                    <td>—</td>
                    <td>—</td>
                    <td>18</td>
                    <td>18</td>
                  </tr>
                  <tr>
                    <td><strong>Харизма</strong></td>
                    <td>18</td>
                    <td>+2</td>
                    <td>+1</td>
                    <td><strong>21</strong></td>
                    <td>21</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="note">Полуэльф даёт +2 к Харизме; увеличение на 4 уровне также вложено в Харизму. Итоговый набор: Сила 7, Ловкость 7, Выносливость 12, Интеллект 10, Мудрость 18, Харизма 21. До бонусов народа и уровня: 7 / 7 / 12 / 10 / 18 / 18 — 28 очков point-buy.</p>
            <p className="note">Навыки: с Интеллектом 10 призыватель получает 2 пункта за уровень — 14 пунктов на 7 уровнях. Внимание (неклассовый навык) — 3 пункта, стоимость 6; Использование магических устройств — 3 пункта; Колдовство — 3 пункта; Знание (планы) — 2 пункта. Все 14 пунктов израсходованы.</p>
          </section>
          <section className="card" aria-labelledby="eidolonBuildTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Эйдолон</span>
                <h2 id="eidolonBuildTitle">Форма и эволюции</h2>
              </div>
              <small>Четвероногий, Средний размер.</small>
            </div>
            <div className="facts-grid" style={{gridTemplateColumns: 'repeat(2, minmax(0, 1fr))'}}>
              <div className="fact">
                <span>Физические характеристики</span>
                <strong>18 / 17 / 13</strong>
                <small>Сила / Ловкость / Выносливость</small>
              </div>
              <div className="fact">
                <span>Защита</span>
                <strong>+6 / +6</strong>
                <small>бонус брони / естественная броня</small>
              </div>
              <div className="fact">
                <span>Атаки</span>
                <strong>4 фальшиона</strong>
                <small>плюс укус 1д6; критический диапазон фальшиона 18–20</small>
              </div>
              <div className="fact">
                <span>КЗ и ПЗ</span>
                <strong>6д10 · 39</strong>
                <small>33 средних + 6 от Выносливости</small>
              </div>
            </div>
            <div className="table-wrap" style={{marginTop: 13}}>
              <table>
                <thead>
                  <tr>
                    <th>Эволюция</th>
                    <th>Пункты</th>
                    <th>Что даёт</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Конечности (руки) ×4</strong></td>
                    <td>8</td>
                    <td>Четыре пары рук; по два фальшиона в каждых двух руках — всего четыре фальшиона.</td>
                  </tr>
                  <tr>
                    <td><strong>Наскок</strong></td>
                    <td>1</td>
                    <td>После атаки с разбега можно сделать полную атаку.</td>
                  </tr>
                  <tr>
                    <td><strong>Естественная броня+ ×2</strong></td>
                    <td>2</td>
                    <td>+4 к естественной броне; по одной эволюции на уровни 1–4 и 5–9.</td>
                  </tr>
                  <tr>
                    <td><strong>Бесплатные: укус, ноги ×2</strong></td>
                    <td>0</td>
                    <td>Укус 1д6 и четыре ноги; скорость 40 футов.</td>
                  </tr>
                  <tr className="is-total">
                    <td><strong>Итого</strong></td>
                    <td><strong>11</strong></td>
                    <td>Из 11 доступных пунктов.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="note">Базовые характеристики четвероногого: Сила 14, Ловкость 14, Выносливость 13. На 7 уровне эйдолон получает +3 к Силе и Ловкости; на 5 уровне — бесплатное увеличение значения характеристик, вложенное в Силу. Итого 18 / 17 / 13.</p>
            <p className="note">Пул эволюции: 10 на 7 уровне плюс 1 от полуэльфийского бонуса предпочитаемого класса. На 8 уровне он вырастет до 13: сборка меняет обе эволюции «Естественная броня+» на «Большой» (4 пункта), сохраняя четыре пары рук и «Наскок».</p>
          </section>
        </div>
        <div className="grid" style={{marginTop: 16}}>
          <section className="card" aria-labelledby="mathTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Проверка чисел</span>
                <h2 id="mathTitle">Как получаются значения</h2>
              </div>
            </div>
            <ul className="plain-list">
              <li><strong>КБ 27</strong> = 10 + Ловкость 3 + броня эйдолона 6 + естественная броня 6 (2 базовая + 4 от двух эволюций «Естественная броня+») + щит слияния 2.</li>
              <li><strong>Атака фальшионом +6</strong> = БМА 6 + Сила 4 − 4 за бой многими оружиями (фальшион не лёгкое оружие).</li>
              <li><strong>Урон фальшиона 2д4 + 6</strong> = 1,5 × Сила 4. Внеочередные фальшионы также двуручные и получают полный бонус Силы.</li>
              <li><strong>Укус +5, урон 1д6 + 2</strong> = БМА 6 + Сила 4 − 5 (вторичная атака); к урону идёт половина Силы. Атака оружием в той же полной атаке делает укус вторичным.</li>
              <li><strong>Испытания</strong>: Стойкость +5 = база +2 + Выносливость +3 + «Защита слияния» +2; Реакция +7 = база +2 + Ловкость +3 + «Защита слияния» +2; Воля +11 = база +5 + Мудрость +4 + «Защита слияния» +2. В слиянии также работают «Уклонение» и «Верность».</li>
              <li><strong>ПЗ</strong> = 42 своих (8 + 6 × 4,5 + 7 × 1) и 39 временных (6 × 5,5 + 6 × 1).</li>
              <li><strong>Заклинания</strong>: СЛ = 10 + круг + 5; ячейки 1-го круга 4 + 2, 2-го 3 + 2, 3-го 1 + 1 от Харизмы 21.</li>
            </ul>
          </section>
          <section className="card" aria-labelledby="gearTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">По сборке</span>
                <h2 id="gearTitle">Снаряжение</h2>
              </div>
            </div>
            <ul className="plain-list">
              <li><strong>Четыре фальшиона.</strong> Урон 2д4, критический диапазон 18–20 / ×2, двуручные, по 8 фунтов. Оружие не магическое, пока не включён «Волшебный удар».</li>
              <li><strong>Сапоги скорости.</strong> 12 000 зм; 10 раундов ускорения в день, включение — свободное действие. В листе учтена одна пара.</li>
              <li><strong>Компонентный мешочек.</strong> 5 зм; нужен для материальных компонентов заклинаний.</li>
              <li><strong>Прочее.</strong> Дорожная одежда, плащ, заплечный мешок. Доспехи не включены: в слиянии они не работают, а вне слияния сборка полагается на заклинания и дистанцию.</li>
            </ul>
            <p className="note">Базовые числа листа не учитывают магические предметы. Сапоги скорости учитываются только при включённом эффекте «Ускорение».</p>
          </section>
        </div>
        <div className="grid" style={{marginTop: 16}}>
          <section className="card span-2" aria-labelledby="auditTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Проверка сборки</span>
                <h2 id="auditTitle">Расчётные пояснения</h2>
              </div>
              <small>Как получаются ключевые числа листа.</small>
            </div>
            <details className="fold" open>
              <summary>Пул эволюции: 11 пунктов на 7 уровне</summary>
              <div className="fold-body">
                <p>Базовый пул эйдолона на 7 уровне — 10 пунктов. Полуэльфийский вариант предпочитаемого класса для призывателя даёт +1/4 пункта эволюции за каждый уровень. На 7 уровне это 7/4, то есть <strong>+1 пункт</strong> (остаток 3/4 переносится).</p>
                <p>Распределение по уровням:</p>
                <ul>
                  <li>4 уровень: 7 базовых + 1 = 8 пунктов — 3 пары рук (6), «Наскок» (1), «Естественная броня+» (1).</li>
                  <li>7 уровень: 10 базовых + 1 = 11 пунктов — 4 пары рук (8), «Наскок» (1), две эволюции «Естественная броня+» (2).</li>
                  <li>8 уровень: 11 базовых + 2 = 13 пунктов — 4 пары рук (8), «Наскок» (1), «Большой» (4). Обе эволюции «Естественная броня+» при этом снимаются.</li>
                </ul>
                <p>Бонус предпочитаемого класса вложен в пул эволюции, а не в ПЗ.</p>
              </div>
            </details>
            <details className="fold">
              <summary>ПЗ и предпочитаемый класс</summary>
              <div className="fold-body">
                <p>ПЗ призывателя: 8 на первом уровне + 6 × 4,5 за остальные уровни + 7 × 1 за Выносливость 12 = <strong>42</strong>. ПЗ эйдолона: 6 × 5,5 = 33 + 6 × 1 за Выносливость 13 = <strong>39</strong>. Это средние значения, а не максимум на первом кубике.</p>
                <p>Бонус предпочитаемого класса целиком отдан в эволюции, поэтому ПЗ меньше, чем могли бы быть.</p>
              </div>
            </details>
            <details className="fold">
              <summary>Заклинания: ячейки и эффекты</summary>
              <div className="fold-body">
                <p>На 7 уровне призыватель знает 5 заклинаний 1 круга, 4 — 2 круга и 2 — 3 круга. На 3 круге выбраны <strong>«Эволюционный всплеск»</strong> и <strong>«Каменная кожа»</strong>.</p>
                <p>«Омолодить эйдолон, низшее» относится к заклинаниям <strong>1 круга</strong> и входит в список 1 круга.</p>
                <p>«Магический доспех» и «Щит» не дают суммарно +8 КБ в слиянии: «Магический доспех» не складывается с бронёй эйдолона +6, а «Щит» заменяет +2 от «Защиты слияния» на +4.</p>
              </div>
            </details>
          </section>
          <section className="card service-card span-2" aria-labelledby="serviceTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Служебное</span>
                <h2 id="serviceTitle">Отдых и сброс</h2>
              </div>
            </div>
            <p className="lead">Состояние листа хранится в этом браузере. «Завершить день» сбрасывает ячейки, ежедневные способности и эффекты; «Сбросить лист» возвращает исходные значения. Оба действия нельзя отменить.</p>
            <div className="btn-row" style={{marginTop: 14}}>
              <button type="button" className="btn primary" data-action="open-rest" onClick={() => openModal('rest')}>Завершить день</button>
              <button type="button" className="btn danger" data-action="open-reset" onClick={() => openModal('reset')}>Сбросить лист</button>
            </div>
          </section>
        </div>
      
    </>
  );
}
