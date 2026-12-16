import { useEffect, useRef } from 'react';
import { INITIAL_SKILL_RESULT } from '../domain/constants';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useUiStore } from '../state/uiStore';

export function Modal() {
  const modalKind = useUiStore((store) => store.modalKind);
  const closeModal = useUiStore((store) => store.closeModal);
  const clearRollLog = useUiStore((store) => store.clearRollLog);
  const setSkillResult = useUiStore((store) => store.setSkillResult);
  const performRest = useCharacterStore((store) => store.performRest);
  const performReset = useCharacterStore((store) => store.performReset);
  const eidolonDead = useCharacterStore((store) => store.state.eidolonDead);
  const lastFocused = useRef<HTMLElement | null>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modalKind) return undefined;

    lastFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.classList.add('modal-open');
    const frame = window.requestAnimationFrame(() => confirmButton.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('modal-open');
      const previous = lastFocused.current;
      if (previous && previous.isConnected) {
        previous.focus();
      }
    };
  }, [closeModal, modalKind]);

  if (!modalKind) return null;

  const isRest = modalKind === 'rest';
  const title = isRest ? 'Завершить день?' : 'Сбросить лист?';
  const text = isRest
    ? eidolonDead
      ? 'Ячейки заклинаний, «Творец прыжков» и «Призыв чудовища IV» будут восстановлены, активные эффекты и временные пары рук сняты. Эйдолон вернётся с половиной ПЗ — 19 — и не будет надет. ПЗ призывателя не изменятся.'
      : 'Ячейки заклинаний, «Творец прыжков» и «Призыв чудовища IV» будут восстановлены, активные эффекты и временные пары рук сняты. ПЗ призывателя и эйдолона останутся как есть.'
    : 'Все ПЗ, ячейки, счётчики и эффекты вернутся к исходному состоянию: слияние включено, ПЗ 42 + 39, ячейки полные. Это действие нельзя отменить.';
  const confirmLabel = isRest ? 'Начать новый день' : 'Сбросить';
  const confirmClass = isRest ? 'btn primary' : 'btn danger';

  const handleConfirm = () => {
    if (isRest) {
      notify(performRest());
      clearRollLog();
    } else {
      notify(performReset());
      clearRollLog();
      setSkillResult(INITIAL_SKILL_RESULT);
    }
    closeModal();
  };

  return (
    <div
      className="modal-backdrop"
      id="modalBackdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        aria-describedby="modalText"
      >
        <h2 id="modalTitle">{title}</h2>
        <p id="modalText">{text}</p>
        <div className="modal-actions">
          <button type="button" className="btn ghost" data-action="modal-cancel" onClick={closeModal}>
            Отмена
          </button>
          <button
            type="button"
            className={confirmClass}
            id="modalConfirm"
            data-action="modal-confirm"
            ref={confirmButton}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
