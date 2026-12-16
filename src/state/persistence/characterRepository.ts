import type { CharacterDocument, CharacterState } from '../../domain/types';

/**
 * Boundary between the character store and persistence.
 *
 * Today the app uses localStorage. The future Go/HTTP backend should provide
 * another implementation of this interface; the UI and character rules do not
 * need to know where the document is stored.
 */
export interface CharacterRepository {
  load(id: string): Promise<CharacterDocument | null>;
  save(id: string, state: CharacterState, currentRevision: number): Promise<CharacterDocument>;
}
