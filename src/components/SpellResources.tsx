import { JUMP_MAX, SUMMON_MAX } from '../domain/constants';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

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
  const useJump = useCharacterStore((store) => store.useJump);
  const undoJump = useCharacterStore((store) => store.undoJump);
  const useSummon = useCharacterStore((store) => store.useSummon);
  const undoSummon = useCharacterStore((store) => store.undoSummon);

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
          <article className="resource-card">
            <div className="resource-head">
              <h3>Творец прыжков</h3>
              <span className="spell-tag">1 в день</span>
            </div>
            <p className="spell-desc">
              Пока вы в слиянии, вы можете применить <strong>«Дверь в пространстве»</strong> как
              заклинательную способность на себя и эйдолона. Дистанция на 7 уровне — 680 футов. Это
              стандартное действие.
            </p>
            <div className="resource-pips" id="jumpPips" aria-hidden="true">
              <Pips total={JUMP_MAX} used={state.makerJumpUsed} />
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
                Осталось: {JUMP_MAX - state.makerJumpUsed} из {JUMP_MAX}
              </span>
            </div>
            <p className="note">
              Только в слиянии. Как и большинство заклинательных способностей, применение провоцирует
              атаку по возможности.
            </p>
          </article>
          <article className="resource-card">
            <div className="resource-head">
              <h3>Призыв чудовища IV</h3>
              <span className="spell-tag">8 в день</span>
            </div>
            <p className="spell-desc">
              Вы применяете «Призыв чудовища IV» как заклинательную способность (стандартное действие).
              Длительность — 7 минут. Способность использует ту же силу, что и призыв эйдолона; пока
              эйдолон призван, она недоступна.
            </p>
            <div className="resource-pips" id="summonPips" aria-hidden="true">
              <Pips total={SUMMON_MAX} used={state.summonUsed} />
            </div>
            <div className="resource-actions">
              <button
                type="button"
                className="btn ghost small"
                data-action="use-summon"
                disabled={controls.summonUseDisabled}
                title={controls.summonUseTitle}
                onClick={() => notify(useSummon())}
              >
                Использовать
              </button>
              <button
                type="button"
                className="btn ghost small"
                data-action="undo-summon"
                disabled={controls.summonUndoDisabled}
                onClick={undoSummon}
              >
                Вернуть
              </button>
              <span className="resource-remaining">
                Осталось: {SUMMON_MAX - state.summonUsed} из {SUMMON_MAX}
              </span>
            </div>
            <p className="note">
              Только когда эйдолон не призван. Сначала переключитесь в обычную форму.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
