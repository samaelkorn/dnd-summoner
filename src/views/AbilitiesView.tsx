import { useState } from 'react';
import type { ReactNode } from 'react';
import { ExternalLink } from '../components/ExternalLink';
import { FEAT_PATHS, SOURCE_PATHS, familyUrl } from '../domain/sources';

type Category = 'all' | 'class' | 'eidolon' | 'race' | 'feats';

const CATEGORIES: { id: Category; label: string; count: number }[] = [
  { id: 'all', label: 'Все', count: 16 },
  { id: 'class', label: 'Класс', count: 6 },
  { id: 'eidolon', label: 'Эйдолон', count: 3 },
  { id: 'race', label: 'Народ', count: 2 },
  { id: 'feats', label: 'Черты', count: 5 }
];

const ARCHETYPE_URL = familyUrl(SOURCE_PATHS.synthesist);
const SUMMONER_URL = familyUrl(SOURCE_PATHS.summoner);
const EIDOLON_URL = familyUrl(SOURCE_PATHS.eidolon);
const HALF_ELF_URL = familyUrl(SOURCE_PATHS.halfElf);

function AbilityCard({
  tag,
  title,
  source,
  tone,
  children
}: {
  tag: string;
  title: string;
  source?: string;
  tone?: 'race' | 'feat';
  children: ReactNode;
}) {
  return (
    <article className={`info-card${tone ? ` is-${tone}` : ''}`}>
      <span className="mini-tag">{tag}</span>
      <h3>{source ? <ExternalLink href={source}>{title}</ExternalLink> : title}</h3>
      {children}
    </article>
  );
}

function AbilitySection({
  id,
  eyebrow,
  title,
  note,
  hidden,
  children
}: {
  id: string;
  eyebrow: string;
  title: string;
  note: string;
  hidden: boolean;
  children: ReactNode;
}) {
  return (
    <section className="card ability-section" hidden={hidden} aria-labelledby={`${id}-title`}>
      <div className="card-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <small>{note}</small>
      </div>
      {children}
    </section>
  );
}

export function AbilitiesView() {
  const [filter, setFilter] = useState<Category>('all');
  const show = (category: Exclude<Category, 'all'>) => filter === 'all' || filter === category;

  return (
    <>
      <nav className="ability-index" aria-label="Категории умений">
        <div className="ability-index-head">
          <span className="eyebrow">Навигация по умениям</span>
          <p>Названия с отметкой ↗ открываются на pathfinder.family.</p>
        </div>
        <div className="ability-filter" role="group" aria-label="Показать категорию умений">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`ability-filter-btn${filter === category.id ? ' is-active' : ''}`}
              aria-pressed={filter === category.id}
              onClick={() => setFilter(category.id)}
            >
              {category.label}
              <span>{category.count}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="ability-sections">
        <AbilitySection
          id="abilitiesClass"
          eyebrow="Класс"
          title="Классовые особенности"
          note="Призыватель 7 уровня, архетип «Синтезист»."
          hidden={!show('class')}
        >
          <div className="info-grid">
            <AbilityCard tag="архетип · основа" title="Сплавление с эйдолоном" source={ARCHETYPE_URL}>
              <p>Вы призываете эйдолона не рядом, а на себя. В слиянии вы используете его Силу, Ловкость и Выносливость, его БМА, бонусы брони и естественной брони, а также получаете его особые способности и эволюции. Интеллект, Мудрость и Харизма остаются вашими.</p>
              <p>ПЗ эйдолона становятся <strong>временными ПЗ</strong>. Бонусы надетых вами доспехов не действуют. Вы считаетесь одновременно своим типом и потусторонним существом, если для вас это хуже. Призыватель и эйдолон — одно существо и не могут действовать раздельно.</p>
              <p>Пока эйдолон призван, «Призыв чудовища» недоступен. Призыв занимает 1 минуту; отпустить эйдолона можно стандартным действием. Когда временные ПЗ опускаются до 0, эйдолон погибает. Если вы теряете сознание или умираете, он изгоняется.</p>
            </AbilityCard>
            <AbilityCard tag="класс · 1 уровень" title="Сплавленная связь" source={ARCHETYPE_URL}>
              <p>Когда временные ПЗ эйдолона должны опуститься до 0, вы можете <strong>свободным действием</strong> пожертвовать любое количество своих ПЗ. Каждое пожертвованное ПЗ предотвращает 1 урон по эйдолону и не даёт ему погибнуть.</p>
              <p>На листе это можно включить галочкой в блоке ПЗ: он списывает минимально необходимое количество ваших ПЗ, чтобы оставить эйдолону 1 ПЗ. Если своих ПЗ не хватает, эйдолон всё равно погибает.</p>
            </AbilityCard>
            <AbilityCard tag="архетип · 4 уровень" title="Защита слияния" source={ARCHETYPE_URL}>
              <p>В слиянии вы получаете <strong>+2 бонус щита к КБ</strong> и <strong>+2 ситуативный бонус ко всем испытаниям</strong>. Эти бонусы уже включены в расчёты.</p>
              <p>С бонусом от заклинания «Щит» бонус щита не складывается: берётся больший (+4). Бонус к испытаниям остаётся.</p>
            </AbilityCard>
            <AbilityCard tag="архетип · 6 уровень" title="Творец прыжков" source={ARCHETYPE_URL}>
              <p>В слиянии вы можете раз в день применить <strong>«Дверь в пространстве»</strong> как заклинательную способность. Она перемещает только вас и эйдолона. На 7 уровне дистанция — 680 футов. Счётчик находится на вкладке «Заклинания».</p>
            </AbilityCard>
            <AbilityCard tag="класс · 1 уровень" title="Призыв чудовища IV" source={SUMMONER_URL}>
              <p>Вы можете применять «Призыв чудовища» как заклинательную способность <strong>3 + модификатор Харизмы</strong> раз в день. На 7 уровне это «Призыв чудовища IV» и 8 применений в день; длительность — 7 минут.</p>
              <p>Способность расходует ту же силу, что и призыв эйдолона, поэтому доступна только когда эйдолон не призван. Полный список существ, количество и счётчик — на вкладке «Призыв».</p>
            </AbilityCard>
            <AbilityCard tag="класс · основа" title="Заклинания" source={SUMMONER_URL}>
              <p>Призыватель 7 уровня, заклинания применяются спонтанно и зависят от Харизмы. Известно 6 фокусов и 5 / 4 / 2 заклинаний 1 / 2 / 3 круга. С учётом Харизмы 21 у вас 6 / 5 / 2 ячейки в день.</p>
              <p>СЛ испытаний: 15 / 16 / 17 / 18 для 0 / 1 / 2 / 3 круга. Концентрация: +12. Фокусы применяются без ограничений.</p>
            </AbilityCard>
          </div>
        </AbilitySection>

        <AbilitySection
          id="abilitiesEidolon"
          eyebrow="Эйдолон"
          title="Способности эйдолона"
          note="Работают, пока эйдолон призван и находится в слиянии."
          hidden={!show('eidolon')}
        >
          <div className="info-grid info-grid-three">
            <AbilityCard tag="эйдолон" title="Ночное зрение" source={EIDOLON_URL}>
              <p>Вы видите в темноте на 60 футов. Сумеречное зрение полуэльфа при этом никуда не исчезает.</p>
            </AbilityCard>
            <AbilityCard tag="эйдолон · 2 уровень" title="Уклонение" source={EIDOLON_URL}>
              <p>Если эффект позволяет испытанию Реакции уменьшить урон вдвое, при успешном испытании вы не получаете урона вовсе.</p>
            </AbilityCard>
            <AbilityCard tag="эйдолон · 6 уровень" title="Верность" source={EIDOLON_URL}>
              <p>+4 моральный бонус к испытанию Воли против заклинаний и эффектов очарования. Вместе с народным бонусом +2 полуэльфа это даёт +6 к Воле против таких эффектов; в блоке испытаний уже показан итог с «Защитой слияния».</p>
            </AbilityCard>
          </div>
        </AbilitySection>

        <AbilitySection
          id="abilitiesRace"
          eyebrow="Народ"
          title="Расовые особенности"
          note="Полуэльф: стандартные расовые особенности."
          hidden={!show('race')}
        >
          <div className="info-grid info-grid-two">
            <AbilityCard tag="народ" title="Полуэльф" source={HALF_ELF_URL} tone="race">
              <p><strong>+2 к Харизме</strong> (уже включено). Средний размер, скорость 30 футов. <strong>Сумеречное зрение.</strong> <strong>Смешанная кровь:</strong> вы считаетесь и человеком, и эльфом. <strong>Эльфийский иммунитет:</strong> +2 (народ) к испытаниям против заклинаний и эффектов очарования; иммунитет к магическому сну. <strong>Острые чувства:</strong> +2 (народ) к проверкам Внимания. <strong>Разносторонний:</strong> два предпочитаемых класса вместо одного.</p>
              <p><strong>Приспособляемость:</strong> бонусная черта «Эксперт (Внимание)». Языки: общий и эльфийский.</p>
            </AbilityCard>
            <AbilityCard tag="предпочитаемый класс" title="Полуэльфийский вариант для призывателя" source={HALF_ELF_URL} tone="race">
              <p>Каждый уровень призывателя, вложенный в предпочитаемый класс, добавляет <strong>+1/4 к пулу эволюции эйдолона</strong>. На 7 уровне это 7/4, то есть +1 пункт (остаток 3/4 переносится на 8 уровень). Именно поэтому в сборке к 7 уровню доступно 11 пунктов эволюции, а к 8 — 13.</p>
              <p>Бонус не вложен в ПЗ: ваши собственные ПЗ — 42, временные ПЗ эйдолона — 39.</p>
            </AbilityCard>
          </div>
        </AbilitySection>

        <AbilitySection
          id="abilitiesFeats"
          eyebrow="Черты"
          title="Взятые черты"
          note="Бонусная черта народа и четыре черты за уровни 1, 3, 5 и 7."
          hidden={!show('feats')}
        >
          <h3 className="ability-subtitle">Расовый бонус</h3>
          <div className="info-grid info-grid-one">
            <AbilityCard
              tag="народ · 1 уровень"
              title="Эксперт: Внимание"
              source={familyUrl(FEAT_PATHS['Эксперт: Внимание'])}
              tone="feat"
            >
              <p>+3 к проверкам Внимания. Если вложить 10 и более рангов, бонус вырастет до +6. Сейчас у вас 5 рангов, поэтому итог: <strong>+14</strong> (Мудрость +4, ранги +5, Эксперт +3, народ +2).</p>
            </AbilityCard>
          </div>

          <h3 className="ability-subtitle">Боевые черты</h3>
          <div className="info-grid info-grid-two">
            <AbilityCard
              tag="1 уровень"
              title="Обращение с особым оружием: фальшион"
              source={familyUrl(FEAT_PATHS['Обращение с особым оружием: фальшион'])}
              tone="feat"
            >
              <p>Вы владеете фальшионом и не получаете штраф за невладение. Четыре рабочих фальшиона в руках эйдолона — двуручные; урон 2д4, критический диапазон 18–20. Пятый, запасной, лежит для дополнительной пары рук от «Эволюционного всплеска».</p>
            </AbilityCard>
            <AbilityCard
              tag="3 уровень"
              title="Многорукий боец"
              source={familyUrl(FEAT_PATHS['Многорукий боец'])}
              tone="feat"
            >
              <p>Требования: Ловкость 13, три или более руки. Штрафы за бой многими оружиями уменьшаются: основной руке на 2, внеочередным на 6. С нелёгкими фальшионами итоговый штраф — <strong>−4 ко всем атакам оружием</strong>.</p>
              <p>Основная рука получает обычную серию атак по БМА, каждая внеочередная — одну атаку. В слиянии у вас четыре фальшиона и ещё один укус.</p>
            </AbilityCard>
            <AbilityCard
              tag="5 уровень"
              title="Сокрушительный удар"
              source={familyUrl(FEAT_PATHS['Сокрушительный удар'])}
              tone="feat"
            >
              <p>Требования: Сила 13, БМА +1. При БМА +6: −2 к атакам, +4 к урону одноручным оружием, <strong>+6 к урону двуручным</strong>, +2 к урону вторичным естественным оружием.</p>
              <p>В листе включается переключателем «Сокрушительный удар» в разделе «Бой». В обычной форме недоступен: Сила 7 не позволяет использовать эту черту.</p>
            </AbilityCard>
            <AbilityCard
              tag="7 уровень"
              title="Волшебный удар"
              source={familyUrl(FEAT_PATHS['Волшебный удар'])}
              tone="feat"
            >
              <p>Требование: способность творить мистические заклинания. Быстрым действием на 1 раунд вы даёте всему оружию, включая естественное, <strong>+2 к урону</strong> (1 + 1 за каждые 5 уровней заклинателя) и считаете его магическим для преодоления сопротивления урону.</p>
              <p>Каждый раунд нужно тратить новое быстрое действие. В листе включается переключателем.</p>
            </AbilityCard>
          </div>
        </AbilitySection>
      </div>
    </>
  );
}
