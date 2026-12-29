import { CHARACTER_LEVELS } from '../domain/levels';
import { INITIAL_SKILL_RESULT } from '../domain/constants';
import type { CharacterLevel } from '../domain/types';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';
import { useUiStore } from '../state/uiStore';

function Sigil() {
  return (
    <svg className="sigil" viewBox="0 0 64 64" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="rgba(17, 36, 26, 0.92)"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <path
        d="M13 31c4-8 11-13 19-13s15 5 19 13c-4 8-11 13-19 13s-15-5-19-13Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="31" r="4.2" fill="currentColor" />
      <path
        d="M20 21l8 6M44 21l-8 6M32 44v8M22 41l-4 8M42 41l4 8M11 33h7M53 33h-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header() {
  const { vm, controls } = useSheetViewModel();
  const fused = useCharacterStore((store) => store.state.fused);
  const level = useCharacterStore((store) => store.state.level);
  const setMode = useCharacterStore((store) => store.setMode);
  const setLevel = useCharacterStore((store) => store.setLevel);
  const clearRollLog = useUiStore((store) => store.clearRollLog);
  const setSkillResult = useUiStore((store) => store.setSkillResult);

  const changeMode = (mode: 'fused' | 'unfused') => {
    notify(setMode(mode));
  };

  const changeLevel = (entry: CharacterLevel) => {
    const feedback = setLevel(entry);
    if (feedback) {
      clearRollLog();
      setSkillResult(INITIAL_SKILL_RESULT);
    }
    notify(feedback);
  };

  return (
    <header className="app-header">
      <div className="header-main">
        <div className="brand">
          <Sigil />
          <div className="brand-text">
            <h1>Злая Гусеница</h1>
            <p className="subtitle">Полуэльф · призыватель-синтезист · уровень {level}</p>
          </div>
        </div>

        <div className="mode-switch" role="group" aria-label="Форма персонажа">
          <button
            type="button"
            className={`mode-btn${fused ? ' is-active' : ''}`}
            id="modeFusedBtn"
            data-action="set-mode"
            data-mode="fused"
            aria-pressed={fused}
            disabled={controls.modeFusedDisabled}
            title={controls.modeFusedTitle}
            onClick={() => changeMode('fused')}
          >
            <span className="mode-dot" aria-hidden="true" />
            <span>Слияние</span>
          </button>
          <button
            type="button"
            className={`mode-btn${!fused ? ' is-active' : ''}`}
            id="modeUnfusedBtn"
            data-action="set-mode"
            data-mode="unfused"
            aria-pressed={!fused}
            title={controls.modeUnfusedTitle}
            onClick={() => changeMode('unfused')}
          >
            <span className="mode-dot" aria-hidden="true" />
            <span>Обычная форма</span>
          </button>
        </div>
      </div>

      <div className="header-meta">
        <div className="status-strip" aria-label="Текущее состояние">
          <div className={`status-pill${controls.chipAlert ? ' is-alert' : ''}`} id="formPill">
            <span className="status-dot" aria-hidden="true" />
            <span id="chipForm">{vm.chipForm}</span>
          </div>
          <div className={`status-pill${controls.chipAlert ? ' is-alert' : ''}`} id="hpPill">
            <span className="status-label">ПЗ</span>
            <strong id="chipHp" title={controls.chipHpTitle}>
              {vm.chipHp}
            </strong>
          </div>
          <div className="status-pill">
            <span className="status-label">КБ</span>
            <strong id="chipAc">{vm.chipAc}</strong>
          </div>
          <div className="status-pill">
            <span className="status-label">Эффекты</span>
            <strong id="chipEffects" title={controls.chipEffectsTitle}>
              {vm.chipEffects}
            </strong>
          </div>
        </div>
        <div className="level-switch" role="group" aria-label="Уровень персонажа">
          <span className="level-switch-label">Уровень</span>
          {CHARACTER_LEVELS.map((entry) => (
            <button
              key={entry}
              type="button"
              className={`level-btn${entry === level ? ' is-active' : ''}`}
              data-action="set-level"
              data-level={entry}
              aria-pressed={entry === level}
              title={`Показать лист ${entry} уровня`}
              onClick={() => changeLevel(entry)}
            >
              {entry}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
