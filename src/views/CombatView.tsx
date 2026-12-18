import { AttackList } from '../components/AttackList';
import { BuffGrid } from '../components/BuffGrid';
import { RollLog } from '../components/RollLog';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

export function CombatView() {
  const { vm, controls } = useSheetViewModel();
  const adjustSurge = useCharacterStore((store) => store.adjustSurge);
  return (
    <>
      <div className="grid">
        <section className="card attack-card span-2" aria-labelledby="attackTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Полная атака</span>
              <h2 id="attackTitle">{vm.attackTitle}</h2>
            </div>
            <small>Крит фальшиона: 18–20 / ×2. Крит укуса: 20 / ×2.</small>
          </div>
          <p className="attack-summary">{vm.attackSummary}</p>
          <AttackList />
          <div className="attack-foot">
            <div className="average">
              <span>Средний урон, если все атаки попали</span>
              <strong>{vm.attackAverage}</strong>
              <span className="small muted">Без учёта попаданий, критических ударов и сопротивления урону.</span>
            </div>
            <RollLog />
          </div>
        </section>
        <section className="card buff-card span-2" aria-labelledby="buffsTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Раунд</span>
              <h2 id="buffsTitle">Боевые эффекты</h2>
            </div>
            <small>{vm.buffHint}</small>
          </div>
          <BuffGrid />
          <div className="surge-row">
            <div className="surge-copy">
              <strong>Временные эволюции: дополнительные пары рук</strong>
              <small>Каждое применение «Эволюционного всплеска» даёт одну эволюцию. В листе каждая пара рук добавляет ещё один фальшион; максимум учтено две пары. В экипировке один запасной фальшион — его хватит на одну дополнительную пару; для второй понадобится ещё один. Не забудьте потратить ячейку на вкладке магии.</small>
            </div>
            <div className="stepper" aria-label="Временные пары рук">
              <button
                type="button"
                className="icon-btn"
                data-action="surge-minus"
                aria-label="Убрать временную пару рук"
                disabled={controls.surgeMinusDisabled}
                onClick={() => notify(adjustSurge(-1))}
              >
                −
              </button>
              <strong className="stepper-value">{vm.surgeCount}</strong>
              <button
                type="button"
                className="icon-btn"
                data-action="surge-plus"
                aria-label="Добавить временную пару рук"
                disabled={controls.surgePlusDisabled}
                onClick={() => notify(adjustSurge(1))}
              >
                +
              </button>
            </div>
          </div>
          <p className="note">«Сокрушительный удар» доступен только в слиянии. «Ускорение» включается заклинанием. Включённые эффекты не следят за длительностью: снимайте их вручную.</p>
        </section>
        <section className="card notes-card span-2" aria-labelledby="combatNotesTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Памятка</span>
              <h2 id="combatNotesTitle">Что важно помнить</h2>
            </div>
          </div>
          <ul className="rule-list">
            <li><strong>Наскок.</strong> Атака с разбега и полная атака в один ход. «Атака с разбега» даёт +2 к атакам и −2 к КБ до начала вашего следующего хода.</li>
            <li><strong>Внеочередные фальшионы.</strong> Каждый внеочередной фальшион считается двуручным оружием и получает 1,5× модификатора Силы к урону. Все бонусы и штрафы уже учтены в строках атак.</li>
            <li><strong>Укус.</strong> Вторичная естественная атака: −5 к попаданию, половина Силы к урону, +2 от «Сокрушительного удара» и +2 от «Волшебного удара».</li>
            <li><strong>Ускорение.</strong> Дополнительная атака появляется только при полной атаке; наскок её разрешает. При обычной атаке стандартным действием её нет.</li>
            <li><strong>Магический доспех.</strong> В слиянии не даёт КБ: бонус брони эйдолона +6 уже выше +4. В обычной форме работает.</li>
            <li><strong>Щит.</strong> Бонус щита от заклинания (+4) не складывается с «Защитой слияния» (+2); берётся больший.</li>
            <li><strong>Каменная кожа.</strong> Требует алмазной пыли на 250 зм за каждое применение.</li>
            <li><strong>Форма.</strong> Призыв эйдолона — 1 минута; отпустить его — стандартное действие. Переключатель в шапке отражает состояние, а не действие в раунде.</li>
          </ul>
        </section>
      </div>
      
    </>
  );
}
