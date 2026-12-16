import { useMemo } from 'react';
import { buildSheetViewModel } from '../domain/rules';
import { useCharacterStore } from './characterStore';

export function useSheetViewModel() {
  const state = useCharacterStore((store) => store.state);
  return useMemo(() => buildSheetViewModel(state), [state]);
}
