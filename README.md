# Злая Гусеница — PWA-лист персонажа

Интерактивный лист персонажа Pathfinder 1e (полуэльф-призыватель-синтезист, 7 уровень), переписанный в современное PWA-приложение.

Опубликованное приложение: <https://samaelkorn.github.io/dnd-summoner/>.

## Стек

- **React 19** + **TypeScript**
- **Vite 8** и `vite-plugin-pwa` (Workbox)
- **Zustand 5** для состояния
- **Vitest** для проверок доменных расчётов и store
- **GitHub Actions + GitHub Pages** для сборки и раздачи

Дизайн, тексты, расчёты и поведение листа перенесены из исходного автономного HTML-файла.

![Обзор листа персонажа](docs/screenshots/overview.png)

Мобильный вид: [overview-phone.png](docs/screenshots/overview-phone.png).

Другие экраны: [бой](docs/screenshots/combat.png) · [призыв чудовища](docs/screenshots/summon.png).

## Текущая версия

- Штрихи удалены; инициатива и Воля пересчитаны без их бонусов.
- Интеллект — 10. Призыватель получает 2 пункта навыков за уровень: 14 пунктов на 7 уровнях. Вложено: Внимание 3, Использование магических устройств 3, Колдовство 3, Знание (планы) 2. Стоимость набора по point-buy — 28 очков.
- Умения сгруппированы по категориям: класс, эйдолон, народ и черты. Категории переключаются навигационной панелью.
- Бой: атака и урон собраны в крупные карточки с большими кнопками бросков. На планшете список занимает 2–3 колонки, поэтому все атаки и журнал помещаются на первом экране.
- «Призыв чудовища IV» вынесен на отдельную вкладку: правила, количество существ, счётчик применений и все списки существ I–IV кругов.
- Названия заклинаний, черт и существ открывают статьи на pathfinder.family; ссылки на источник также есть у архетипа, класса, народа и шаблонов существ.

## Быстрый старт

Требуется Node.js 22.13+ и pnpm 11.28.5 (версия закреплена в `packageManager`).

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm test
pnpm build        # статическая сборка в dist/
pnpm preview      # предпросмотр production-сборки
```

Для входа с другого устройства в локальной сети запусти `pnpm dev --host` и открой адрес, который покажет Vite.

## GitHub Pages

В репозитории уже лежит workflow `.github/workflows/deploy.yml`. Он:

1. ставит зависимости по `pnpm-lock.yaml`;
2. прогоняет `pnpm test`;
3. собирает `dist/`;
4. публикует статику в GitHub Pages.

Что нужно сделать в GitHub:

1. Загрузить проект в репозиторий (текущий репозиторий — `samaelkorn/dnd-summoner`).
2. В **Settings → Pages → Build and deployment** выбрать источник **GitHub Actions**.
3. Сделать push в ветку `main` или запустить workflow вручную.

Сборка использует относительный `base` (`./`), поэтому сайт одинаково хорошо работает и в корне пользовательского сайта, и в подпапке вида `https://username.github.io/repo/`. Никакой сервер не нужен: GitHub Pages раздаёт только статические файлы.

Если Git на компьютере ещё не установлен, можно выложить файлы через веб-интерфейс GitHub или GitHub Desktop. Не загружайте вручную `node_modules/` и `dist/` (они в `.gitignore`): workflow установит зависимости и соберёт проект сам. Важно сохранить папку `.github/workflows/`.

После обновления листа достаточно закоммитить изменения в `main`. PWA обновится при следующем открытии/перезагрузке.

## Установка на iPad

Открой опубликованный HTTPS-адрес в Safari:

1. «Поделиться» → «На экран „Домой“».
2. Приложение откроется в полноэкранном standalone-режиме.
3. После первой загрузки ассеты кешируются service worker-ом, а состояние персонажа хранится локально.

## Архитектура

```text
src/
  domain/                 # Чистые правила и данные, без React
    constants.ts          # Константы персонажа, навыки, эффекты, лимиты
    types.ts              # CharacterState, CharacterDocument, Skill, AttackProfile...
    dice.ts               # d20, модификаторы, разбор формул
    rules.ts              # КБ, испытания, атаки, навыки, view-model, sanitize
    sources.ts            # пути к статьям pathfinder.family
    summonData.ts         # существа из списков Summon Monster IV
  state/
    characterStore.ts     # Zustand: изменяемое состояние персонажа
    uiStore.ts            # Zustand: активная вкладка, журнал бросков, toast, modal
    useCharacterPersistence.ts
    persistence/
      characterRepository.ts        # Порт persistence
      localStorageCharacterRepository.ts
      index.ts                      # Единственная точка подключения хранилища
  views/                  # Экраны листа
  components/             # Header, навигация, атаки, навыки, заклинания...
  styles/                 # Тема исходного листа + app-level дополнения
  test/                   # Vitest
```

### CharacterStore

`useCharacterStore` хранит только **данные персонажа**, которые имеют смысл для сохранения и будущей синхронизации:

- `fused` — активно ли слияние;
- `ownHp`, `eidolonHp`, `eidolonDead`;
- `slots` — потраченные ячейки 1/2/3 круга;
- `makerJumpUsed`, `summonUsed`;
- `buffs` — восемь боевых эффектов;
- `surgeArms`, `autoLink`.

Действия store (`applyDamage`, `spendSlot`, `toggleBuff`, `performRest` и т.д.) меняют состояние и возвращают `Feedback` для UI. Сами расчёты вынесены в чистые функции `src/domain/rules.ts`.

UI-состояние (активная вкладка, журнал бросков, modal, toast, результат проверки навыка) живёт в отдельном `useUiStore`. Это позволяет будущему бэкенду синхронизировать только персонажа, не смешивая его с интерфейсными предпочтениями.

### Готовность к бэкенду

Граница уже выделена портом:

```ts
interface CharacterRepository {
  load(id: string): Promise<CharacterDocument | null>;
  save(id: string, state: CharacterState, currentRevision: number): Promise<CharacterDocument>;
}
```

Сейчас подключён `LocalStorageCharacterRepository`. Чтобы перейти на Go/HTTP-бэкенд:

1. Добавить реализацию `HttpCharacterRepository` с тем же интерфейсом.
2. Заменить одну строку в `src/state/persistence/index.ts`.
3. На сервере хранить документ:
   ```json
   {
     "id": "zlaya-gusenitsa",
     "schemaVersion": 1,
     "revision": 12,
     "updatedAt": "2026-...",
     "data": { "...": "CharacterState" }
   }
   ```
4. Для защиты от одновременных правок передавать текущую ревизию (`If-Match`/`revision`) и отвечать `409 Conflict` на устаревшую запись.
5. Для офлайн-режима с бэкендом добавить очередь несохранённых изменений перед вызовом репозитория.

`CharacterDocument` уже содержит `schemaVersion` и `revision`, а `sanitizeCharacterState` мигрирует/нормализует старые или частичные данные. Импорт из старой версии листа с ключом `zlaya-gusenitsa-sheet-v1` также предусмотрен.

### Контент

Классы, навыки, заклинания и справочные тексты пока являются статическими данными приложения. Их можно позже вынести в таблицы Go-бэкенда и загружать через API; это не потребует менять `CharacterStore` или UI-состояние. Разделение уже проведено по слоям: правила/данные — `domain`, синхронизируемое состояние — `state`.

## PWA

- `manifest.webmanifest` генерируется `vite-plugin-pwa`.
- Иконки: `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon.svg`.
- `registerType: autoUpdate`, service worker кеширует все ассеты сборки.
- Приложение работает офлайн после первой загрузки; изменения состояния сохраняются в `localStorage`.
- Автосохранение в store имеет debounce 300 мс и дополнительный flush на `pagehide` / `visibilitychange`.

## Проверки

```bash
pnpm test
```

Сейчас 22 unit-теста: ключевые расчёты (КБ, испытания, атаки, боевые эффекты, навыки, списание урона, «Сплавленная связь», гибель/возвращение эйдолона, отдых и сброс), миграция состояния и состав справочника призыва.

## Ограничения текущего этапа

- Бэкенда пока нет: данные живут в `localStorage` одного браузера/устройства.
- Нет синхронизации между устройствами; это следующий слой после появления HTTP-репозитория.
- Справочный контент пока статический.
