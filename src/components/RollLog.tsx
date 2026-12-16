import { useUiStore } from '../state/uiStore';

export function RollLog() {
  const rollLog = useUiStore((store) => store.rollLog);
  const clearRollLog = useUiStore((store) => store.clearRollLog);

  return (
    <div className="roll-log-wrap">
      <div className="roll-log-head">
        <span>Результаты бросков</span>
        <button type="button" className="link-btn" data-action="clear-roll-log" onClick={clearRollLog}>
          Очистить
        </button>
      </div>
      <div className="roll-log" id="rollLog" aria-live="polite">
        {rollLog.length === 0 ? (
          <div className="roll-empty">Нажмите «Атака» или «Урон» в строке — результат появится здесь.</div>
        ) : (
          rollLog.map((entry) => (
            <div
              key={entry.id}
              className={`roll-entry${entry.tone === 'crit' ? ' is-crit' : entry.tone === 'miss' ? ' is-miss' : ''}`}
            >
              {entry.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
