import type { Feedback } from '../domain/types';
import { useUiStore } from './uiStore';

export function notify(feedback?: Feedback | null): void {
  if (!feedback) return;
  useUiStore.getState().showToast(feedback.message, feedback.tone, feedback.duration);
}
