import { useUiStore } from '../state/uiStore';

export function Toast() {
  const toast = useUiStore((store) => store.toast);
  const className = [
    'toast',
    toast.visible ? 'is-visible' : '',
    toast.tone === 'danger' ? 'is-danger' : '',
    toast.tone === 'success' ? 'is-success' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} id="toast" role="status" aria-live="polite">
      {toast.message}
    </div>
  );
}
