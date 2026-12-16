import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHARACTER_ID,
  CHARACTER_STORAGE_KEY,
  LEGACY_STORAGE_KEY
} from '../domain/constants';
import { freshCharacterState } from '../domain/rules';
import { LocalStorageCharacterRepository } from '../state/persistence/localStorageCharacterRepository';

class MemoryStorage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value));
  }
}

let storage: MemoryStorage;

beforeEach(() => {
  storage = new MemoryStorage();
  vi.stubGlobal('window', { localStorage: storage });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Репозиторий персонажа', () => {
  it('сохраняет и загружает версионированный документ', async () => {
    const repository = new LocalStorageCharacterRepository();
    const state = freshCharacterState();
    state.slots[1] = 2;

    const saved = await repository.save(CHARACTER_ID, state, 0);
    expect(saved.revision).toBe(1);
    expect(saved.schemaVersion).toBe(1);
    expect(saved.data.slots[1]).toBe(2);

    const loaded = await repository.load(CHARACTER_ID);
    expect(loaded?.revision).toBe(1);
    expect(loaded?.data.slots[1]).toBe(2);
  });

  it('увеличивает ревизию при каждой записи', async () => {
    const repository = new LocalStorageCharacterRepository();
    const first = await repository.save(CHARACTER_ID, freshCharacterState(), 0);
    const second = await repository.save(CHARACTER_ID, freshCharacterState(), first.revision);
    expect(second.revision).toBe(2);
  });

  it('мигрирует состояние старого автономного листа', async () => {
    storage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        fused: false,
        ownHp: 10,
        eidolonHp: 20,
        eidolonDead: false,
        slots: { 1: 2, 2: 1, 3: 1 },
        makerJumpUsed: 1,
        summonUsed: 2,
        buffs: { powerAttack: false, arcaneStrike: true, charge: false, haste: true },
        surgeArms: 0,
        autoLink: true,
        activeTab: 'combat'
      })
    );

    const repository = new LocalStorageCharacterRepository();
    const migrated = await repository.load(CHARACTER_ID);
    expect(migrated?.revision).toBe(0);
    expect(migrated?.data.fused).toBe(false);
    expect(migrated?.data.ownHp).toBe(10);
    expect(migrated?.data.slots).toEqual({ 1: 2, 2: 1, 3: 1 });
    expect(migrated?.data.buffs.arcaneStrike).toBe(true);
    expect(migrated?.data.buffs.powerAttack).toBe(false);
    expect(migrated?.data.autoLink).toBe(true);

    const persisted = storage.getItem(`${CHARACTER_STORAGE_KEY}:${CHARACTER_ID}`);
    expect(persisted).toBeTruthy();
    expect(JSON.parse(persisted ?? '{}').data.slots[2]).toBe(1);
  });

  it('возвращает null для отсутствующих или испорченных данных', async () => {
    const repository = new LocalStorageCharacterRepository();
    expect(await repository.load(CHARACTER_ID)).toBeNull();
    storage.setItem(`${CHARACTER_STORAGE_KEY}:${CHARACTER_ID}`, '{not-json');
    expect(await repository.load(CHARACTER_ID)).toBeNull();
  });
});
