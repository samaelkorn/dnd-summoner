import { LocalStorageCharacterRepository } from './localStorageCharacterRepository';
import type { CharacterRepository } from './characterRepository';

/**
 * Single composition point for storage.
 *
 * To move to a backend later, replace this instance with an HTTP repository
 * (GET /api/characters/:id and PUT /api/characters/:id) and keep the rest of
 * the app unchanged.
 */
export const characterRepository: CharacterRepository = new LocalStorageCharacterRepository();
