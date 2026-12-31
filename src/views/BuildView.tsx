import { plural, signed } from '../domain/dice';
import { getLevelProfile, knownSpellsAtLevel, skillsForLevel } from '../domain/levels';
import { useCharacterStore } from '../state/characterStore';
import { useUiStore } from '../state/uiStore';

const PURCHASE: Record<'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha', number> = {
  str: 7,
  dex: 7,
  con: 12,
  int: 10,
  wis: 18,
  cha: 18
};
const LABELS = { str: 'Сила', dex: 'Ловкость', con: 'Выносливость', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' } as const;
const KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;

function raceBonus(key: typeof KEYS[number]): string {
  return key === 'cha' ? '+2' : '—';
}

function levelBonus(key: typeof KEYS[number], level: number): string {
  if (key !== 'cha') return '—';
  if (level >= 8) return '+2';
  if (level >= 4) return '+1';
  return '—';
}

export function BuildView() {
  const openModal = useUiStore((store) => store.openModal);
  const level = useCharacterStore((store) => store.state.level);
  const profile = getLevelProfile(level);
  const own = profile.ownAbilities;
  const eidolon = profile.eidolonAbilities;
  const skills = skillsForLevel(level);
  const known = knownSpellsAtLevel(level);
  const ranks = (alias: string) => skills.find((skill) => skill.alias === alias)?.ranks ?? 0;
  const favoredEvo = Math.floor(level / 4);
  const baseEvo = profile.evolutionPool - favoredEvo;
  const armorRows = [
    { name: `Конечности (руки) ×${profile.armsPairs}`, cost: profile.armsPairs * 2, note: `${profile.armsPairs} ${plural(profile.armsPairs, 'пара рук', 'пары рук', 'пар рук')}; по фальшиону в каждой паре.` },
    ...(level >= 4 ? [{ name: 'Наскок', cost: 1, note: 'После атаки с разбега можно сделать полную атаку.' }] : []),
    ...(level >= 1 && level < 8 ? [{ name: 'Естественная броня+', cost: level >= 5 ? 2 : 1, note: level >= 5 ? 'Две эволюции: +4 к естественной броне.' : 'Одна эволюция: +2 к естественной броне.' }] : []),
    ...(level >= 8 ? [{ name: 'Большой', cost: 4, note: 'Размер Большой: +8 Сила, +4 Выносливость, −2 Ловкость, +2 естественная броня.' }] : []),
    { name: 'Бесплатные: укус, ноги ×2', cost: 0, note: `Укус ${profile.biteDice} и четыре ноги; скорость 40 футов.` }
  ];
  const ownHpNote = `8 + ${level > 1 ? `${level - 1} × 4,5` : '0'} + ${level} × 1`;
  const nextEvolution = level < 8 ? (level < 7 ? '7' : '8') : null;
  const featureList = [
    '1 уровень: Сплавленная связь, Призыв чудовища I',
    '2 уровень: Уклонение эйдолона',
    '3 уровень: Многорукий боец, Призыв чудовища II',
    '4 уровень: Защита слияния; Призыв чудовища II',
    '5 уровень: Сокрушительный удар; Призыв чудовища III',
    '6 уровень: Творец прыжков, Верность',
    '7 уровень: Волшебный удар, Призыв чудовища IV',
    '8 уровень: Большой эйдолон, +1 Харизме'
  ];

  return (
    <>
      <section className="card span-2" aria-labelledby="buildTitle">
        <div className="card-head">
          <div>
            <span className="eyebrow">Сборка</span>
            <h2 id="buildTitle">Злая Гусеница, {level} уровень</h2>
          </div>
          <small>Стоимость набора характеристик по point-buy — 28 очков.</small>
        </div>
        <p className="lead">Полуэльф-призыватель (архетип «Синтезист»). В слиянии — боевая форма с фальшионами и укусом; вне слияния — полуэльф-заклинатель. Бонус предпочитаемого класса вложен в пункты эволюции, а не в ПЗ.</p>
        <div className="facts-grid" style={{ marginTop: 15 }}>
          <div className="fact">
            <span>Уровень</span>
            <strong>{level}</strong>
            <small>призыватель-синтезист</small>
          </div>
          <div className="fact">
            <span>Характеристики</span>
            <strong>28 очков</strong>
            <small>до бонусов народа и уровня</small>
          </div>
          <div className="fact">
            <span>Пул эволюции</span>
            <strong>{profile.evolutionPool}</strong>
            <small>{baseEvo} базовых + {favoredEvo} от предпочитаемого класса</small>
          </div>
          <div className="fact">
            <span>ПЗ в слиянии</span>
            <strong>{profile.ownHpMax + profile.eidolonHpMax}</strong>
            <small>{profile.ownHpMax} своих + {profile.eidolonHpMax} временных</small>
          </div>
        </div>
      </section>

      <div className="grid" style={{ marginTop: 16 }}>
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
                  <th>{level >= 8 ? '4 и 8 ур.' : '4 уровень'}</th>
                  <th>Итог</th>
                  <th>В слиянии</th>
                </tr>
              </thead>
              <tbody>
                {KEYS.map((key) => {
                  const finalValue = own[key];
                  const merged = key === 'str' || key === 'dex' || key === 'con' ? eidolon[key] : own[key];
                  return (
                    <tr key={key}>
                      <td><strong>{LABELS[key]}</strong></td>
                      <td>{PURCHASE[key]}</td>
                      <td>{raceBonus(key)}</td>
                      <td>{levelBonus(key, level)}</td>
                      <td><strong>{finalValue}</strong></td>
                      <td>{merged === finalValue ? `${merged}` : <><strong>{merged}</strong> (эйдолон)</>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="note">Полуэльф даёт +2 к Харизме. На 4 уровне повышение вложено в Харизму{level >= 8 ? ', на 8 уровне — также в Харизму' : ''}. Итоговый набор: Сила {own.str}, Ловкость {own.dex}, Выносливость {own.con}, Интеллект {own.int}, Мудрость {own.wis}, Харизма {own.cha}. До бонусов народа и уровня: 7 / 7 / 12 / 10 / 18 / 18 — 28 очков point-buy.</p>
          <p className="note">Навыки: с Интеллектом 10 призыватель получает 2 пункта за уровень — {profile.skillPoints} пунктов на {level} уровнях. Один пункт даёт один ранг независимо от того, классовый ли навык. Внимание — {ranks('perception')} рангов; Использование магических устройств — {ranks('useMagicDevice')}; Колдовство — {ranks('spellcraft')}; Знание (планы) — {ranks('knowledgePlanes')}. Распределено {profile.skillPoints} из {profile.skillPoints} пунктов.</p>
        </section>

        <section className="card" aria-labelledby="eidolonBuildTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Эйдолон</span>
              <h2 id="eidolonBuildTitle">Форма и эволюции</h2>
            </div>
            <small>Четвероногий, {profile.isLarge ? 'Большой' : 'Средний'} размер.</small>
          </div>
          <div className="facts-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div className="fact">
              <span>Физические характеристики</span>
              <strong>{eidolon.str} / {eidolon.dex} / {eidolon.con}</strong>
              <small>Сила / Ловкость / Выносливость</small>
            </div>
            <div className="fact">
              <span>Защита</span>
              <strong>+{profile.eidolonArmor} / +{profile.eidolonNatural}</strong>
              <small>бонус брони / естественная броня</small>
            </div>
            <div className="fact">
              <span>Атаки</span>
              <strong>{profile.armsPairs} {plural(profile.armsPairs, 'фальшион', 'фальшиона', 'фальшионов')}</strong>
              <small>плюс укус {profile.biteDice}; критический диапазон фальшиона 18–20</small>
            </div>
            <div className="fact">
              <span>КЗ и ПЗ</span>
              <strong>{profile.eidolonHd}д10 · {profile.eidolonHpMax}</strong>
              <small>{profile.eidolonHd} × 5,5 + {profile.eidolonHd} × {Math.floor((eidolon.con - 10) / 2)} (среднее)</small>
            </div>
          </div>
          <div className="table-wrap" style={{ marginTop: 13 }}>
            <table>
              <thead>
                <tr>
                  <th>Эволюция</th>
                  <th>Пункты</th>
                  <th>Что даёт</th>
                </tr>
              </thead>
              <tbody>
                {armorRows.map((row) => (
                  <tr key={row.name}>
                    <td><strong>{row.name}</strong></td>
                    <td>{row.cost}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
                <tr className="is-total">
                  <td><strong>Итого</strong></td>
                  <td><strong>{profile.evolutionSpent}</strong></td>
                  <td>Из {profile.evolutionPool} доступных пунктов{profile.evolutionPool > profile.evolutionSpent ? `; свободно ${profile.evolutionPool - profile.evolutionSpent}` : ''}.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="note">Базовые характеристики четвероногого: Сила 14, Ловкость 14, Выносливость 13. На {level} уровне эйдолон имеет Силу {eidolon.str}, Ловкость {eidolon.dex}, Выносливость {eidolon.con}.{level >= 8 ? ' На 8 уровне он стал Большим: +8 Сила, +4 Выносливость, −2 Ловкость, +2 естественная броня.' : ''}</p>
          <p className="note">Пул эволюции: {baseEvo} базовых на {level} уровне плюс {favoredEvo} от полуэльфийского предпочитаемого класса. {nextEvolution ? `На ${nextEvolution} уровне сборка получит новые возможности; подробности — в таблице плана ниже.` : 'На 8 уровне сборка меняет обе эволюции «Естественная броня+» на «Большой» (4 пункта).'}</p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2" aria-labelledby="mathTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Проверка чисел</span>
              <h2 id="mathTitle">Как получаются значения</h2>
            </div>
          </div>
          <ul className="plain-list">
            <li><strong>КБ</strong> рассчитывается в «Обзоре» с учётом текущего уровня: 10 + Ловкость {signed(Math.floor((profile.eidolonAbilities.dex - 10) / 2))} + броня эйдолона {profile.eidolonArmor} + естественная броня {profile.eidolonNatural} + защита слияния {profile.shieldMeld}{profile.sizeAcPenalty ? ` + размер ${profile.sizeAcPenalty}` : ''}.</li>
            <li><strong>БМА в слиянии {signed(profile.babFused)}</strong>, в обычной форме {signed(profile.babOwn)}. Сила эйдолона {signed(Math.floor((profile.eidolonAbilities.str - 10) / 2))}, ловкость {signed(Math.floor((profile.eidolonAbilities.dex - 10) / 2))}.</li>
            <li><strong>ПЗ призывателя</strong> = {profile.ownHpMax} ({ownHpNote}); <strong>ПЗ эйдолона</strong> = {profile.eidolonHpMax} ({profile.eidolonHd} × 5,5 + {profile.eidolonHd} × {Math.floor((eidolon.con - 10) / 2)}).</li>
            <li><strong>Заклинания</strong>: СЛ = 10 + круг + {signed(Math.floor((own.cha - 10) / 2))}; ячеек в день: {[1, 2, 3].filter((n) => profile.slotMax[n as 1 | 2 | 3] > 0).map((n) => `${n}-й — ${profile.slotMax[n as 1 | 2 | 3]}`).join(', ')}.</li>
            <li><strong>Эволюции</strong>: {profile.evolutionSpent} из {profile.evolutionPool} пунктов; временные руки через «Эволюционный всплеск» — максимум {profile.techMax} {plural(profile.techMax, 'пара', 'пары', 'пар')}.</li>
          </ul>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2" aria-labelledby="auditTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Проверка сборки</span>
              <h2 id="auditTitle">Расчётные пояснения</h2>
            </div>
            <small>Как получаются ключевые числа листа.</small>
          </div>
          <details className="fold" open>
            <summary>План развития по уровням</summary>
            <div className="fold-body">
              <ul className="plain-list">
                {featureList.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </details>
          <details className="fold">
            <summary>Эволюции по уровням</summary>
            <div className="fold-body">
              <ul className="plain-list">
                <li>1–3 уровень: 1 пара рук, «Естественная броня+»; к 3 уровню — 2 пары рук. Пул 3 / 4 / 5 пунктов.</li>
                <li>4 уровень: 3 пары рук (6), «Наскок» (1), «Естественная броня+» (1) — 8 пунктов.</li>
                <li>5–6 уровень: добавляется вторая «Естественная броня+»; на 6 уровне пул 10, израсходовано 9.</li>
                <li>7 уровень: 4 пары рук (8), «Наскок» (1), две «Естественная броня+» (2) — 11 пунктов.</li>
                <li>8 уровень: 4 пары рук (8), «Наскок» (1), «Большой» (4) — 13 пунктов. Обе «Естественная броня+» снимаются.</li>
              </ul>
              <p>Бонус предпочитаемого класса вложен в пул эволюции: +1/4 за уровень, то есть +{favoredEvo} на {level} уровне.</p>
            </div>
          </details>
          <details className="fold">
            <summary>Заклинания: известные и ячейки</summary>
            <div className="fold-body">
              <p>На {level} уровне призыватель знает: фокусов — {known.cantrips}; заклинаний 1 круга — {known[1]}; 2 круга — {known[2]}; 3 круга — {known[3]}.</p>
              <p>Ячейки в день с учётом Харизмы: {[1,2,3].filter((n) => profile.slotMax[n as 1 | 2 | 3] > 0).map((n) => `${n}-й круг — ${profile.slotMax[n as 1 | 2 | 3]}`).join(', ') || '—'}.</p>
              <p>Заклинания 3 круга: «Эволюционный всплеск» и «Марево» доступны с 7 уровня, «Каменная кожа» — с 8 уровня. На 2 круге «Блестки» заменены на «Восстановление эйдолона, низшее».</p>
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
          <p className="lead">Состояние листа хранится в этом браузере. «Завершить день» сбрасывает ячейки, ежедневные способности и эффекты; «Сбросить лист» возвращает исходные значения {level} уровня. Оба действия нельзя отменить.</p>
          <div className="btn-row" style={{ marginTop: 14 }}>
            <button type="button" className="btn primary" data-action="open-rest" onClick={() => openModal('rest')}>Завершить день</button>
            <button type="button" className="btn danger" data-action="open-reset" onClick={() => openModal('reset')}>Сбросить лист</button>
          </div>
        </section>
      </div>
    </>
  );
}
