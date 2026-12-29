import { ExternalLink } from '../components/ExternalLink';
import { getLevelProfile } from '../domain/levels';
import { SOURCE_PATHS, SPELL_PATHS, familyUrl } from '../domain/sources';
import { SUMMON_MONSTER_IV_LISTS } from '../domain/summonData';
import type { SummonList } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

const LIST_META: Record<
  SummonList['level'],
  { title: string; quantity: string; note: string }
> = {
  4: {
    title: 'Список 4 круга',
    quantity: '1 существо',
    note: 'Одно существо из списка 4 круга.'
  },
  3: {
    title: 'Список 3 круга',
    quantity: '1д3 существ',
    note: '1д3 существ одного вида из списка 3 круга.'
  },
  2: {
    title: 'Список 2 круга',
    quantity: '1д4+1 существ',
    note: '1д4+1 существ одного вида из списка 1 или 2 круга.'
  },
  1: {
    title: 'Список 1 круга',
    quantity: '1д4+1 существ',
    note: '1д4+1 существ одного вида из списка 1 или 2 круга.'
  }
};

const COUNT_CARDS = [
  {
    level: 4,
    tag: 'Список IV',
    value: '1',
    unit: 'существо',
    detail: 'Выберите одно существо из списка 4 круга.'
  },
  {
    level: 3,
    tag: 'Список III',
    value: '1д3',
    unit: 'существа одного вида',
    detail: 'Существа из списка 3 круга. Все — одного вида.'
  },
  {
    level: 2,
    tag: 'Списки I–II',
    value: '1д4+1',
    unit: 'существ одного вида',
    detail: 'Из списка 1 или 2 круга. Все существа — одного вида.'
  }
];

function SummonPips({ used, total }: { used: number; total: number }) {
  return (
    <>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={`pip${index < used ? ' is-used' : ''}`} />
      ))}
    </>
  );
}

function SummonListCard({ list, tier }: { list: SummonList; tier: 1 | 2 | 3 | 4 }) {
  const quantity = list.level === tier ? '1 существо' : list.level === tier - 1 ? '1д3 существ' : '1д4+1 существ';
  const note = list.level === tier
    ? `Одно существо из списка ${list.level} круга.`
    : list.level === tier - 1
      ? `1д3 существ одного вида из списка ${list.level} круга.`
      : `1д4+1 существ одного вида из списка 1–${tier - 2} круга.`;
  return (
    <article className="info-card summon-list-card" aria-labelledby={`summonList${list.level}`}>
      <div className="summon-list-head">
        <span className="eyebrow">Список {list.level} круга</span>
        <span className="spell-tag">{quantity}</span>
      </div>
      <h3 id={`summonList${list.level}`}>{LIST_META[list.level].title}</h3>
      <p className="summon-list-note">{note}</p>
      <ul className="summon-creatures">
        {list.creatures.map((creature) => (
          <li className="summon-creature" key={`${list.level}-${creature.name}`}>
            <span className="summon-creature-name">
              {creature.href ? (
                <a
                  className="summon-creature-link"
                  href={familyUrl(creature.href)}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {creature.name}
                </a>
              ) : (
                creature.name
              )}
              {creature.starred ? (
                <sup className="summon-star" title="Получает шаблон «небожитель» или «бестия»">
                  *
                </sup>
              ) : null}
            </span>
            {creature.subtype ? (
              <span className="summon-creature-subtype">
                {creature.subtype}
                {creature.elemental ? <sup>**</sup> : null}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function SummonView() {
  const { controls } = useSheetViewModel();
  const state = useCharacterStore((store) => store.state);
  const profile = getLevelProfile(state.level);
  const summonRoman = ['I', 'II', 'III', 'IV'][profile.summonTier - 1];
  const summonName = `Призыв чудовища ${summonRoman}`;
  const summonSpellKey = summonName;
  const summonSpellUrl = familyUrl(
    SPELL_PATHS[summonSpellKey] ?? SPELL_PATHS['Призыв чудовища IV']
  );
  const countRule =
    profile.summonTier === 4
      ? 'Для списка 4 круга призывается 1 существо, для списка 3 круга бросается 1д3, для списков 1 и 2 круга — 1д4+1.'
      : profile.summonTier === 3
        ? 'Для списка 3 круга призывается 1 существо, для списка 2 круга бросается 1д3, для списка 1 круга — 1д4+1.'
        : profile.summonTier === 2
          ? 'Для списка 2 круга призывается 1 существо, для списка 1 круга бросается 1д3.'
          : 'Призывается 1 существо из списка 1 круга.';
  const summonCountCards =
    profile.summonTier === 4
      ? COUNT_CARDS
      : profile.summonTier === 3
        ? [
            { level: 3, tag: 'Список III', value: '1', unit: 'существо', detail: 'Выберите одно существо из списка 3 круга.' },
            { level: 2, tag: 'Список II', value: '1д3', unit: 'существа одного вида', detail: 'Существа из списка 2 круга. Все — одного вида.' },
            { level: 1, tag: 'Список I', value: '1д4+1', unit: 'существ одного вида', detail: 'Из списка 1 круга. Все существа — одного вида.' }
          ]
        : profile.summonTier === 2
          ? [
              { level: 2, tag: 'Список II', value: '1', unit: 'существо', detail: 'Выберите одно существо из списка 2 круга.' },
              { level: 1, tag: 'Список I', value: '1д3', unit: 'существа одного вида', detail: 'Существа из списка 1 круга. Все — одного вида.' }
            ]
          : [
              { level: 1, tag: 'Список I', value: '1', unit: 'существо', detail: 'Выберите одно существо из списка 1 круга.' }
            ];
  const useSummon = useCharacterStore((store) => store.useSummon);
  const undoSummon = useCharacterStore((store) => store.undoSummon);
  const remaining = profile.summonMax - state.summonUsed;
  const lists = [...SUMMON_MONSTER_IV_LISTS].filter((list) => list.level <= profile.summonTier).sort((a, b) => b.level - a.level);

  return (
    <>
      <div className="grid">
        <section className="card span-2 summon-hero" aria-labelledby="summonTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Основная механика</span>
              <h2 id="summonTitle">
                <ExternalLink href={summonSpellUrl}>{summonName}</ExternalLink>
              </h2>
            </div>
            <small>Классовая заклинательная способность · {profile.summonMax} применений в день</small>
          </div>
          <p className="lead">
            «{summonName}» — классовая способность призывателя. В отличие от одноимённого заклинания,
            эта версия применяется <strong>стандартным действием</strong> и длится <strong>1 минуту за уровень</strong> — {profile.level} минут.
            Ячейки заклинаний не расходуются. Призванные существа появляются там, где вы укажете, и действуют в ваш ход.
          </p>
          <div className="magic-stats summon-stats">
            <div className="magic-stat">
              <span>Действие</span>
              <strong>Стандартное</strong>
            </div>
            <div className="magic-stat">
              <span>Длительность</span>
              <strong>{profile.level} минут</strong>
            </div>
            <div className="magic-stat">
              <span>Дистанция</span>
              <strong>40 футов</strong>
            </div>
            <div className="magic-stat">
              <span>Применений в день</span>
              <strong>{profile.summonMax}</strong>
            </div>
          </div>
          <div className="summon-usage">
            <div className="summon-usage-copy">
              <span className="eyebrow">Заклинательные способности</span>
              <strong>
                Осталось {remaining} из {profile.summonMax}
              </strong>
              <div className="resource-pips" id="summonPips" aria-label={`Использовано ${state.summonUsed} из ${profile.summonMax}`}>
                <SummonPips used={state.summonUsed} total={profile.summonMax} />
              </div>
            </div>
            <div className="resource-actions">
              <button
                type="button"
                className="btn primary"
                data-action="use-summon"
                disabled={controls.summonUseDisabled}
                title={controls.summonUseTitle}
                onClick={() => notify(useSummon())}
              >
                Использовать призыв
              </button>
              <button
                type="button"
                className="btn ghost"
                data-action="undo-summon"
                disabled={controls.summonUndoDisabled}
                onClick={undoSummon}
              >
                Вернуть
              </button>
            </div>
          </div>
          <p className="note">
            Пока эйдолон призван — в том числе в слиянии — способность недоступна. Сначала переключитесь в обычную форму.
            Испытание: нет · Устойчивость к магии: нет.
          </p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2" aria-labelledby="summonCountTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Количество</span>
              <h2 id="summonCountTitle">Сколько существ появится</h2>
            </div>
            <small>Один вид существ на один призыв.</small>
          </div>
          <div className="summon-count-grid">
            {summonCountCards.map((card) => (
              <article className="info-card summon-count-card" key={card.tag}>
                <span className="mini-tag">{card.tag}</span>
                <strong className="summon-count-value">{card.value}</strong>
                <span className="summon-count-unit">{card.unit}</span>
                <p>{card.detail}</p>
              </article>
            ))}
          </div>
          <p className="note">
            При сотворении выбирается один список и один вид существ. Нельзя смешивать, например, волка и гигантского паука
            в одном призыве. {countRule}
          </p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2" aria-labelledby="summonListsTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Кого можно призвать</span>
              <h2 id="summonListsTitle">Списки существ</h2>
            </div>
            <small>Названия существ ведут на статьи pathfinder.family с блоками характеристик.</small>
          </div>
          <div className="summon-list-grid">
            {lists.map((list) => (
              <SummonListCard list={list} tier={profile.summonTier} key={list.level} />
            ))}
          </div>
          <div className="summon-footnotes">
            <p className="note">
              <strong>*</strong> Существо получает шаблон{' '}
              <ExternalLink href={familyUrl(SOURCE_PATHS.celestialTemplate)}>«небожитель»</ExternalLink> (если вы добрый) или{' '}
              <ExternalLink href={familyUrl(SOURCE_PATHS.fiendishTemplate)}>«бестия»</ExternalLink> (если вы злой). Нейтральный призыватель выбирает один из двух шаблонов.
            </p>
            <p className="note">
              <strong>**</strong> Стихийный подтип зависит от вида существа: воздушный, земляной, огненный, водяной или холодный.
            </p>
          </div>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2" aria-labelledby="summonRulesTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Правила</span>
              <h2 id="summonRulesTitle">Как работает призыв</h2>
            </div>
            <small>
              Текст способности:{' '}
              <ExternalLink href={summonSpellUrl}>Summon Monster {summonRoman}</ExternalLink>{' '}
              · <ExternalLink href={familyUrl(SOURCE_PATHS.summoner)}>Призыватель</ExternalLink>
            </small>
          </div>
          <ul className="rule-list">
            <li><strong>Появление.</strong> Существа появляются в указанном месте и немедленно действуют в ваш ход: атакуют врагов так, как умеют. Если вы можете с ними общаться, вы задаёте им действия: не драться, драться с выбранным противником или делать иное.</li>
            <li><strong>Один вид.</strong> В одном призыве все существа — одного вида. {countRule}</li>
            <li><strong>Один активный призыв.</strong> У призывателя одновременно может быть только один активный эффект призыва чудовища. Повторное применение способности заканчивает предыдущий призыв.</li>
            <li><strong>Эйдолон.</strong> Способность использует ту же силу, что и призыв эйдолона. Пока эйдолон призван (включая слияние), «Призыв чудовища» недоступен.</li>
            <li><strong>Ограничения существ.</strong> Призванное существо не может призывать других существ, пользоваться телепортацией или путешествием между планами. Его нельзя призвать в среду, где оно не может существовать. Заклинания и псевдозаклинания с дорогими материальными компонентами ему недоступны.</li>
            <li><strong>Ресурс.</strong> 3 + модификатор Харизмы применений в день. При Харизме {profile.ownAbilities.cha} это {profile.summonMax} применений; способность не расходует ячейки заклинаний. Длительность — {profile.level} минут (1 минута за уровень призывателя).</li>
          </ul>
        </section>
      </div>
    </>
  );
}
