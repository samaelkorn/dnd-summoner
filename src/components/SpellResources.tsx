import { ExternalLink } from './ExternalLink';
import { getLevelProfile } from '../domain/levels';
import { SOURCE_PATHS, SPELL_PATHS, familyUrl } from '../domain/sources';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';
import { useUiStore } from '../state/uiStore';

function Pips({ total, used }: { total: number; used: number }) {
  return (
    <>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={`pip${index < used ? ' is-used' : ''}`} />
      ))}
    </>
  );
}

export function SpellResources() {
  const { controls } = useSheetViewModel();
  const state = useCharacterStore((store) => store.state);
  const profile = getLevelProfile(state.level);
  const summonName = `Призыв чудовища ${['I', 'II', 'III', 'IV'][profile.summonTier - 1]}`;
  const useJump = useCharacterStore((store) => store.useJump);
  const undoJump = useCharacterStore((store) => store.undoJump);
  const setTab = useUiStore((store) => store.setTab);

  return (
    <div className="grid" style={{ marginTop: 16 }}>
      <section className="card span-2" aria-labelledby="slaTitle">
        <div className="card-head">
          <div>
            <span className="eyebrow">Ресурсы дня</span>
            <h2 id="slaTitle">Заклинательные способности</h2>
          </div>
          <small>Не расходуют ячейки заклинаний.</small>
        </div>
        <div className="resource-grid">
          {profile.jumpMax > 0 ? (
          <article className="resource-card">
            <div className="resource-head">
              <h3>
                <ExternalLink href={familyUrl(SOURCE_PATHS.synthesist)}>Творец прыжков</ExternalLink>
              </h3>
              <span className="spell-tag">1 в день</span>
            </div>
            <p className="spell-desc">
              Пока вы в слиянии, вы можете применить{' '}
              <strong>
                <ExternalLink href={familyUrl(SPELL_PATHS['Дверь в пространстве'])}>
                  «Дверь в пространстве»
                </ExternalLink>
              </strong>{' '}
              как
              заклинательную способность на себя и эйдолона. Дистанция на {profile.level} уровне — {profile.jumpRangeFeet} футов. Это
              стандартное действие.
            </p>
            <div className="resource-pips" id="jumpPips" aria-hidden="true">
              <Pips total={profile.jumpMax} used={state.makerJumpUsed} />
            </div>
            <div className="resource-actions">
              <button
                type="button"
                className="btn ghost small"
                data-action="use-jump"
                disabled={controls.jumpUseDisabled}
                title={controls.jumpUseTitle}
                onClick={() => notify(useJump())}
              >
                Использовать
              </button>
              <button
                type="button"
                className="btn ghost small"
                data-action="undo-jump"
                disabled={controls.jumpUndoDisabled}
                onClick={undoJump}
              >
                Вернуть
              </button>
              <span className="resource-remaining">
                Осталось: {profile.jumpMax - state.makerJumpUsed} из {profile.jumpMax}
              </span>
            </div>
            <p className="note">
              Только в слиянии. Как и большинство заклинательных способностей, применение провоцирует
              атаку по возможности.
            </p>
          </article>
          ) : null}
          <article className="resource-card resource-card-cta">
            <div className="resource-head">
              <h3>{summonName}</h3>
              <span className="spell-tag">{profile.summonMax} в день</span>
            </div>
            <p className="spell-desc">
              <strong>Основная боевая механика.</strong> Полные правила, счётчик и списки существ
              1–{profile.summonTier} кругов — на отдельной вкладке.
            </p>
            <div className="resource-actions">
              <button
                type="button"
                className="btn primary small"
                data-action="open-summon-tab"
                onClick={() => setTab('summon')}
              >
                Открыть вкладку «Призыв»
              </button>
              <span className="resource-remaining">
                Осталось: {profile.summonMax - state.summonUsed} из {profile.summonMax}
              </span>
            </div>
            <p className="note">
              Пока эйдолон призван, способность недоступна. Сначала переключитесь в обычную форму.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
