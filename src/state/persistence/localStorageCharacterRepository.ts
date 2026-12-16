import {
  CHARACTER_SCHEMA_VERSION,
  CHARACTER_STORAGE_KEY,
  LEGACY_STORAGE_KEY
} from '../../domain/constants';
import { sanitizeCharacterState } from '../../domain/rules';
import type { CharacterDocument, CharacterState } from '../../domain/types';
import type { CharacterRepository } from './characterRepository';

function storageKey(id: string): string {
  return `${CHARACTER_STORAGE_KEY}:${id}`;
}

function isValidDocument(value: unknown): value is Partial<CharacterDocument> {
  return Boolean(value) && typeof value === 'object' && 'data' in (value as object);
}

export class LocalStorageCharacterRepository implements CharacterRepository {
  async load(id: string): Promise<CharacterDocument | null> {
    if (typeof window === 'undefined') return null;

    let stored: CharacterDocument | null = null;
    try {
      const raw = window.localStorage.getItem(storageKey(id));
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidDocument(parsed)) {
          stored = {
            id,
            schemaVersion: CHARACTER_SCHEMA_VERSION,
            revision: Number(parsed.revision) || 0,
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
            data: sanitizeCharacterState(parsed.data)
          };
        }
      }
    } catch {
      // Fall through to the legacy key or a fresh state.
    }

    if (stored) return stored;

    // One-time migration from the original standalone HTML sheet.
    try {
      const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!rawLegacy) return null;
      const legacy = JSON.parse(rawLegacy) as { version?: number } | null;
      if (!legacy || legacy.version !== 1) return null;
      const data = sanitizeCharacterState(legacy);
      const migrated: CharacterDocument = {
        id,
        schemaVersion: CHARACTER_SCHEMA_VERSION,
        revision: 0,
        updatedAt: new Date().toISOString(),
        data
      };
      window.localStorage.setItem(storageKey(id), JSON.stringify(migrated));
      return migrated;
    } catch {
      return null;
    }
  }

  async save(
    id: string,
    data: CharacterState,
    currentRevision: number
  ): Promise<CharacterDocument> {
    if (typeof window === 'undefined') {
      throw new Error('localStorage is unavailable outside the browser');
    }
    const document: CharacterDocument = {
      id,
      schemaVersion: CHARACTER_SCHEMA_VERSION,
      revision: Math.max(0, currentRevision) + 1,
      updatedAt: new Date().toISOString(),
      data: sanitizeCharacterState(data)
    };
    window.localStorage.setItem(storageKey(id), JSON.stringify(document));
    return document;
  }
}
