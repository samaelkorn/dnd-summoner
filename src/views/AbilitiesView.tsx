import { useState } from 'react';
import type { ReactNode } from 'react';
import { ExternalLink } from '../components/ExternalLink';
import { getLevelProfile, knownSpellsAtLevel, skillsForLevel } from '../domain/levels';
import { calcSkill } from '../domain/rules';
import { FEAT_PATHS, SOURCE_PATHS, familyUrl } from '../domain/sources';
import { useCharacterStore } from '../state/characterStore';

type Category = 'all' | 'class' | 'eidolon' | 'race' | 'feats';

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'class', label: 'Класс' },
  { id: 'eidolon', label: 'Эйдолон' },
  { id: 'race', label: 'Народ' },
  { id: 'feats', label: 'Черты' }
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
  const state = useCharacterStore((store) => store.state);
  const level = state.level;
  const profile = getLevelProfile(level);
  const spells = knownSpellsAtLevel(level);
  const own = profile.ownAbilities;
  const chaMod = Math.floor((own.cha - 10) / 2);
  const summonName = `Призыв чудовища ${['I', 'II', 'III', 'IV'][profile.summonTier - 1]}`;
  const summonUses = 3 + chaMod;
  const availableCircles = ([1, 2, 3] as const).filter((circle) => profile.slotMax[circle] > 0);
  const highestCircle = availableCircles.at(-1) ?? 0;
  const dcText = Array.from({ length: highestCircle + 1 }, (_, circle) => 10 + circle + chaMod).join(' / ');
  const dcCircleText = Array.from({ length: highestCircle + 1 }, (_, circle) => circle).join(' / ');
  const slotText = availableCircles.map((circle) => profile.slotMax[circle]).join(' / ');
  const knownText = availableCircles.map((circle) => spells[circle]).join(' / ');
  const skills = skillsForLevel(level);
  const perception = skills.find((skill) => skill.alias === 'perception');
  const perceptionTotal = perception ? calcSkill(state, perception).total : 0;
  const featLevels = [3, 5, 7].filter((featLevel) => featLevel <= level);
  const evolutionRemainder = level % 4;
  const counts: Record<Category, number> = {
    all: 0,
    class: 4 + (level >= 4 ? 1 : 0) + (level >= 6 ? 1 : 0),
    eidolon: 1 + (level >= 2 ? 1 : 0) + (level >= 6 ? 1 : 0),
    race: 2,
    feats: 2 + featLevels.length
  };
  counts.all =
    counts.class + counts.eidolon + counts.race + counts.feats;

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
              <span>{counts[category.id]}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="ability-sections">
        <AbilitySection
          id="abilitiesClass"
          eyebrow="Класс"
          title="Классовые особенности"
          note={`Призыватель ${level} уровня, архетип «Синтезист».`}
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
            {level >= 4 ? (
              <AbilityCard tag="архетип · 4 уровень" title="Защита слияния" source={ARCHETYPE_URL}>
                <p>В слиянии вы получаете <strong>+2 бонус щита к КБ</strong> и <strong>+2 ситуативный бонус ко всем испытаниям</strong>. Эти бонусы уже включены в расчёты.</p>
                <p>С бонусом от заклинания «Щит» бонус щита не складывается: берётся больший (+4). Бонус к испытаниям остаётся.</p>
              </AbilityCard>
            ) : null}
            {level >= 6 ? (
              <AbilityCard tag="архетип · 6 уровень" title="Творец прыжков" source={ARCHETYPE_URL}>
                <p>В слиянии вы можете раз в день применить <strong>«Дверь в пространстве»</strong> как заклинательную способность. Она перемещает только вас и эйдолона. На {level} уровне дистанция — {profile.jumpRangeFeet} футов. Счётчик находится на вкладке «Заклинания».</p>
              </AbilityCard>
            ) : null}
            <AbilityCard tag="класс · 1 уровень" title={summonName} source={SUMMONER_URL}>
              <p>Вы можете применять «Призыв чудовища» как заклинательную способность <strong>3 + модификатор Харизмы</strong> раз в день. На {level} уровне это «{summonName}» и {summonUses} применений в день; длительность — {level} минут.</p>
              <p>Способность расходует ту же силу, что и призыв эйдолона, поэтому доступна только когда эйдолон не призван. Полный список существ, количество и счётчик — на вкладке «Призыв».</p>
            </AbilityCard>
            <AbilityCard tag="класс · основа" title="Заклинания" source={SUMMONER_URL}>
              <p>Призыватель {level} уровня, заклинания применяются спонтанно и зависят от Харизмы. Известно {spells.cantrips} фокусов и {knownText} заклинаний {availableCircles.join(' / ')} круга. С учётом Харизмы {own.cha} у вас {slotText} ячейки в день.</p>
              <p>СЛ испытаний: {dcText} для {dcCircleText} круга. Концентрация: {level + chaMod >= 0 ? '+' : ''}{level + chaMod}. Фокусы применяются без ограничений.</p>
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
            {level >= 2 ? (
              <AbilityCard tag="эйдолон · 2 уровень" title="Уклонение" source={EIDOLON_URL}>
                <p>Если эффект позволяет испытанию Реакции уменьшить урон вдвое, при успешном испытании вы не получаете урона вовсе.</p>
              </AbilityCard>
            ) : null}
            {level >= 6 ? (
              <AbilityCard tag="эйдолон · 6 уровень" title="Верность" source={EIDOLON_URL}>
                <p>+4 моральный бонус к испытанию Воли против заклинаний и эффектов очарования. Вместе с народным бонусом +2 полуэльфа это даёт +6 к Воле против таких эффектов; в блоке испытаний уже показан итог с «Защитой слияния».</p>
              </AbilityCard>
            ) : null}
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
              <p>Каждый уровень призывателя, вложенный в предпочитаемый класс, добавляет <strong>+1/4 к пулу эволюции эйдолона</strong>. На {level} уровне это {level}/4, то есть +{Math.floor(level / 4)} пункта{evolutionRemainder > 0 ? ` (остаток ${evolutionRemainder}/4 переносится дальше)` : ''}. Именно поэтому в сборке к {level} уровню доступно {profile.evolutionPool} пунктов эволюции{level < 8 ? `, а к 8 — 13` : ''}.</p>
              <p>Бонус не вложен в ПЗ: ваши собственные ПЗ — {profile.ownHpMax}, временные ПЗ эйдолона — {profile.eidolonHpMax}.</p>
            </AbilityCard>
          </div>
        </AbilitySection>

        <AbilitySection
          id="abilitiesFeats"
          eyebrow="Черты"
          title="Взятые черты"
          note={`Бонусная черта народа и черты за уровни 1${featLevels.length > 0 ? `, ${featLevels.join(', ')}` : ''}.`}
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
              <p>+3 к проверкам Внимания. Если вложить 10 и более рангов, бонус вырастет до +6. Сейчас у вас {perception?.ranks ?? 0} рангов, поэтому итог: <strong>+{perceptionTotal}</strong> (Мудрость +4, ранги +{perception?.ranks ?? 0}, Эксперт +3, народ +2).</p>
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
              <p>Вы владеете фальшионом и не получаете штраф за невладение. Рабочих фальшионов — {profile.armsPairs}, каждый двуручный; урон 2д4, критический диапазон 18–20.{profile.techMax > 0 ? ` В экипировке ещё ${profile.techMax} запасных — по одному на каждую временную пару рук от «Эволюционного всплеска».` : ''}</p>
            </AbilityCard>
            {level >= 3 ? (
              <AbilityCard
                tag="3 уровень"
                title="Многорукий боец"
                source={familyUrl(FEAT_PATHS['Многорукий боец'])}
                tone="feat"
              >
                <p>Требования: Ловкость 13, три или более руки. Штрафы за бой многими оружиями уменьшаются: основной руке на 2, внеочередным на 6. С нелёгкими фальшионами итоговый штраф — <strong>−4 ко всем атакам оружием</strong>.</p>
                <p>Основная рука получает обычную серию атак по БМА, каждая внеочередная — одну атаку. В слиянии у вас {profile.armsPairs} фальшиона и ещё один укус.</p>
              </AbilityCard>
            ) : null}
            {level >= 5 ? (
              <AbilityCard
                tag="5 уровень"
                title="Сокрушительный удар"
                source={familyUrl(FEAT_PATHS['Сокрушительный удар'])}
                tone="feat"
              >
                <p>Требования: Сила 13, БМА +1. При БМА +{profile.babFused}: −2 к атакам, +4 к урону одноручным оружием, <strong>+6 к урону двуручным</strong>, +2 к урону вторичным естественным оружием.</p>
                <p>В листе включается переключателем «Сокрушительный удар» в разделе «Бой». В обычной форме недоступен: Сила {own.str} не позволяет использовать эту черту.</p>
              </AbilityCard>
            ) : null}
            {level >= 7 ? (
              <AbilityCard
                tag="7 уровень"
                title="Волшебный удар"
                source={familyUrl(FEAT_PATHS['Волшебный удар'])}
                tone="feat"
              >
                <p>Требование: способность творить мистические заклинания. Быстрым действием на 1 раунд вы даёте всему оружию, включая естественное, <strong>+2 к урону</strong> (1 + 1 за каждые 5 уровней заклинателя) и считаете его магическим для преодоления сопротивления урону.</p>
                <p>Каждый раунд нужно тратить новое быстрое действие. В листе включается переключателем.</p>
              </AbilityCard>
            ) : null}
          </div>
        </AbilitySection>
      </div>
    </>
  );
}
