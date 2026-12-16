import { useEffect, useRef, useState } from 'react';
import { CHARACTER_ID } from '../domain/constants';
import { useCharacterStore } from './characterStore';
import { characterRepository } from './persistence';
import type { CharacterRepository } from './persistence/characterRepository';

const SAVE_DEBOUNCE_MS = 300;

/**
 * Boots the character store from the repository and debounces writes back.
 *
 * The component tree only sees a hydrated flag. Replacing localStorage with an
 * HTTP repository does not require changes to any screen or rule module.
 */
export function useCharacterPersistence(
  repository: CharacterRepository = characterRepository
): { hydrated: boolean } {
  const hydrate = useCharacterStore((store) => store.hydrate);
  const [hydrated, setHydrated] = useState(false);
  const revision = useRef(0);

  useEffect(() => {
    let disposed = false;

    repository
      .load(CHARACTER_ID)
      .then((document) => {
        if (disposed) return;
        if (document) {
          hydrate(document.data);
          revision.current = document.revision;
        }
        setHydrated(true);
      })
      .catch((error: unknown) => {
        console.error('Не удалось загрузить состояние персонажа:', error);
        if (!disposed) setHydrated(true);
      });

    return () => {
      disposed = true;
    };
  }, [hydrate, repository]);

  useEffect(() => {
    if (!hydrated) return undefined;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;

    const saveNow = async () => {
      if (disposed) return;
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      const current = useCharacterStore.getState().state;
      try {
        const document = await repository.save(CHARACTER_ID, current, revision.current);
        revision.current = document.revision;
      } catch (error: unknown) {
        console.error('Не удалось сохранить состояние персонажа:', error);
      }
    };

    const scheduleSave = () => {
      if (disposed) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        void saveNow();
      }, SAVE_DEBOUNCE_MS);
    };

    const unsubscribe = useCharacterStore.subscribe((next, previous) => {
      if (next.state !== previous.state) scheduleSave();
    });

    const onPageHide = () => {
      void saveNow();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') void saveNow();
    };

    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      unsubscribe();
      if (timer) clearTimeout(timer);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [hydrated, repository]);

  return { hydrated };
}
