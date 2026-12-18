import { CastButton } from '../components/CastButton';
import { ExternalLink } from '../components/ExternalLink';
import { SlotTracker } from '../components/SlotTracker';
import { SpellResources } from '../components/SpellResources';
import { SPELL_PATHS, familyUrl } from '../domain/sources';
import { useUiStore } from '../state/uiStore';

export function SpellsView() {
  const openModal = useUiStore((store) => store.openModal);
  return (
    <>
        <div className="grid">
          <section className="card spell-summary span-2" aria-labelledby="spellsTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Магия</span>
                <h2 id="spellsTitle">Заклинания призывателя</h2>
              </div>
              <button type="button" className="btn ghost small" data-action="open-rest" onClick={() => openModal('rest')}>Завершить день</button>
            </div>
            <div className="magic-stats">
              <div className="magic-stat">
                <span title="Уровень заклинателя">УЗ</span>
                <strong>7</strong>
              </div>
              <div className="magic-stat">
                <span>Харизма</span>
                <strong>21 (+5)</strong>
              </div>
              <div className="magic-stat">
                <span>СЛ испытаний, круги 0–3</span>
                <strong>15 · 16 · 17 · 18</strong>
              </div>
              <div className="magic-stat">
                <span>Концентрация</span>
                <strong>+12</strong>
              </div>
            </div>
            <p className="lead">Заклинания применяются спонтанно: все заклинания ниже известны, а ячейки расходуются в момент применения. Ячеек в день с учётом бонуса Харизмы: <strong>6 / 5 / 2</strong> для 1 / 2 / 3 круга.</p>
            <SlotTracker />
            <p className="note">Известно: 6 фокусов, 5 заклинаний 1 круга, 4 заклинания 2 круга и 2 заклинания 3 круга. Фокусы можно применять без ограничений. «Завершить день» сбрасывает ячейки и ежедневные способности, но не излечивает ПЗ. Названия заклинаний ведут на pathfinder.family. Правила призыва чудовища — на вкладке «Призыв».</p>
          </section>
        </div>
        <section className="spell-section" aria-labelledby="cantripsTitle">
          <div className="spell-section-head">
            <h2 id="cantripsTitle">Фокусы</h2>
            <span>0 круг · без ограничений</span>
          </div>
          <div className="spell-grid">
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Обнаружение магии'])}>Обнаружение магии</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>конус 60 фт.</span><span>концентрация, до 7 мин.</span></p>
              <p className="spell-desc">Вы ощущаете магические ауры в конусе. При концентрации можно определить школу магии и примерную силу источника.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Чтение магических текстов'])}>Чтение магических текстов</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>70 мин.</span></p>
              <p className="spell-desc">Вы читаете магические надписи, свитки и книги, даже если не знаете язык. Позволяет расшифровать магический текст.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Свет'])}>Свет</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>70 мин.</span></p>
              <p className="spell-desc">Предмет начинает светиться как факел: 20 футов обычного света и ещё 20 футов тусклого.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Магическая рука'])}>Магическая рука</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>близкая (40 фт.)</span><span>7 мин.</span></p>
              <p className="spell-desc">Вы телекинетически перемещаете предмет весом до 5 фунтов со скоростью до 15 футов в раунд. Рука не может атаковать и не поднимает больше 5 фунтов.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Божественное наставление'])}>Божественное наставление</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>1 мин. или до использования</span></p>
              <p className="spell-desc">Цель получает +1 компетентностный бонус к одному броску атаки, испытанию или проверке навыка. После первого применения заклинание заканчивается.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Сообщение'])}>Сообщение</ExternalLink></h3><span className="spell-tag">0 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>близкая (40 фт.)</span><span>70 мин.</span></p>
              <p className="spell-desc">Вы шепотком передаёте сообщение существам в пределах дистанции; они могут так же тихо ответить. Для связи нужна линия эффекта.</p>
              <div className="spell-foot"><span className="spell-note">Фокус · применяется без ограничений</span></div>
            </article>
          </div>
        </section>
        <section className="spell-section" aria-labelledby="firstTitle">
          <div className="spell-section-head">
            <h2 id="firstTitle">1 круг</h2>
            <span>5 известных · 6 ячеек в день · СЛ 16</span>
          </div>
          <div className="spell-grid">
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Магический доспех'])}>Магический доспех</ExternalLink></h3><span className="spell-tag">1 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>7 часов</span></p>
              <p className="spell-desc">Цель получает +4 бонус брони к КБ. <strong>В слиянии не складывается</strong> с бронёй эйдолона +6, поэтому КБ не растёт; в обычной форме полностью полезен.</p>
              <div className="spell-foot">
                <span className="spell-note">Длительный эффект; включается в разделе «Бой».</span>
                <CastButton level={1} spell="Магический доспех" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Щит'])}>Щит</ExternalLink></h3><span className="spell-tag">1 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>на себя</span><span>7 мин.</span></p>
              <p className="spell-desc">+4 бонус щита к КБ и полная защита от «Волшебной стрелы». В слиянии заменяет +2 от «Защиты слияния», давая +2 сверх обычного.</p>
              <div className="spell-foot">
                <span className="spell-note">Эффект включается в разделе «Бой».</span>
                <CastButton level={1} spell="Щит" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Принудить к враждебности'])}>Принудить к враждебности</ExternalLink></h3><span className="spell-tag">1 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>на себя</span><span>7 раундов</span><span>СЛ 16</span></p>
              <p className="spell-desc">Когда существо, которое вы видите и которое вам угрожает, атакует союзника, вы можете <strong>немедленным действием</strong> заставить его атаковать вас вместо этого. Нужно преодолеть сопротивление магии; цель проходит испытание Воли, чтобы игнорировать принуждение.</p>
              <div className="spell-foot">
                <span className="spell-note">Занимает немедленное действие.</span>
                <CastButton level={1} spell="Принудить к враждебности" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Омолодить эйдолон, низшее'])}>Омолодить эйдолон, низшее</ExternalLink></h3><span className="spell-tag">1 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>мгновенно</span></p>
              <p className="spell-desc">Эйдолон восстанавливает <strong>1д10 + 5</strong> временных ПЗ (на 7 уровне). Не выше максимума. Не излечивает призывателя и не возвращает погибшего эйдолона.</p>
              <div className="spell-foot">
                <span className="spell-note">Материал: капля вашей крови. Излечение отметьте в блоке ПЗ.</span>
                <CastButton level={1} spell="Омолодить эйдолон, низшее" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Масло'])}>Масло</ExternalLink></h3><span className="spell-tag">1 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>близкая (40 фт.)</span><span>7 мин.</span><span>СЛ 16</span></p>
              <p className="spell-desc">10-футовый квадрат или предмет покрывается жиром. Существа в области при сотворении проходят испытание Реакции, иначе падают. Движение по области — половина скорости с проверкой Акробатики (СЛ 10); провал на 5+ — падение. Предмет требует испытания Реакции, иначе выпадает из рук.</p>
              <div className="spell-foot">
                <span className="spell-note">Задевает всех в области, включая союзников.</span>
                <CastButton level={1} spell="Масло" />
              </div>
            </article>
          </div>
        </section>
        <section className="spell-section" aria-labelledby="secondTitle">
          <div className="spell-section-head">
            <h2 id="secondTitle">2 круг</h2>
            <span>4 известных · 5 ячеек в день · СЛ 17</span>
          </div>
          <div className="spell-grid">
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Дубовая кожа'])}>Дубовая кожа</ExternalLink></h3><span className="spell-tag">2 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>70 мин.</span></p>
              <p className="spell-desc">+3 <strong>усиления</strong> к естественной броне цели (на 7 уровне). Складывается с естественной бронёй эйдолона, но не с другими усилениями к естественной броне.</p>
              <div className="spell-foot">
                <span className="spell-note">Эффект включается в разделе «Бой».</span>
                <CastButton level={2} spell="Дубовая кожа" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Ускорение'])}>Ускорение</ExternalLink></h3><span className="spell-tag">2 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>близкая (40 фт.)</span><span>7 раундов</span></p>
              <p className="spell-desc">До 7 существ получают +1 к броскам атаки, +1 уклонением к КБ, +1 к испытаниям Реакции и +30 футов скорости (не выше двойной базовой). При полной атаке — одна дополнительная атака.</p>
              <div className="spell-foot">
                <span className="spell-note">Сильно ускоряет всю группу; эффект включается в «Бою».</span>
                <CastButton level={2} spell="Ускорение" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Эволюционный всплеск, меньший'])}>Эволюционный всплеск, меньший</ExternalLink></h3><span className="spell-tag">2 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>7 мин.</span></p>
              <p className="spell-desc">Эйдолон получает одну временную эволюцию стоимостью до 2 пунктов. Нельзя выдать улучшение уже имеющейся эволюции. Чаще всего используется для одной дополнительной пары рук; эффект учитывается счётчиком в «Бою».</p>
              <div className="spell-foot">
                <span className="spell-note">Не забудьте изменить число временных пар рук в «Бою».</span>
                <CastButton level={2} spell="Эволюционный всплеск, меньший" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Блестки'])}>Блестки</ExternalLink></h3><span className="spell-tag">2 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>средняя (170 фт.)</span><span>7 раундов</span><span>СЛ 17</span></p>
              <p className="spell-desc">Область радиусом 10 футов: существа ослеплены (испытание Воли только против ослепления; повтор в конце каждого своего хода). Невидимые существа становятся видимыми контурами. Все в пыли получают −40 к Скрытности. Сопротивление магии не помогает.</p>
              <div className="spell-foot">
                <span className="spell-note">Ослепляет и союзников в области.</span>
                <CastButton level={2} spell="Блестки" />
              </div>
            </article>
          </div>
        </section>
        <section className="spell-section" aria-labelledby="thirdTitle">
          <div className="spell-section-head">
            <h2 id="thirdTitle">3 круг</h2>
            <span>2 известных · 2 ячейки в день · СЛ 18</span>
          </div>
          <div className="spell-grid">
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Эволюционный всплеск'])}>Эволюционный всплеск</ExternalLink></h3><span className="spell-tag">3 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>7 мин.</span></p>
              <p className="spell-desc">Эйдолон получает одну временную эволюцию стоимостью до 4 пунктов. На 7 уровне доступны эволюции с требованиями не выше 7 уровня: например, одна дополнительная пара рук (2 пункта) или полёт (2 пункта). Эволюция «Большой» пока недоступна: она требует 8 уровня призывателя.</p>
              <div className="spell-foot">
                <span className="spell-note">Учитывается счётчиком временных пар рук в «Бою».</span>
                <CastButton level={3} spell="Эволюционный всплеск" />
              </div>
            </article>
            <article className="spell-card">
              <div className="spell-head"><h3><ExternalLink href={familyUrl(SPELL_PATHS['Каменная кожа'])}>Каменная кожа</ExternalLink></h3><span className="spell-tag">3 круг</span></div>
              <p className="spell-meta"><span>1 стандартное</span><span>касание</span><span>70 мин.</span></p>
              <p className="spell-desc">Цель получает <strong>сопротивление урону 10/адамантин</strong>. Материальный компонент — алмазная пыль на 250 зм; расходуется при каждом применении.</p>
              <div className="spell-foot">
                <span className="spell-note">Эффект включается в разделе «Бой».</span>
                <CastButton level={3} spell="Каменная кожа" />
              </div>
            </article>
          </div>
        </section>
        <SpellResources />
      
    </>
  );
}
