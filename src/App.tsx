import { useLayoutEffect } from 'react';
import { Header } from './components/Header';
import { Modal } from './components/Modal';
import { TabsNav } from './components/TabsNav';
import { Toast } from './components/Toast';
import { TABS } from './domain/constants';
import { useCharacterStore } from './state/characterStore';
import { useCharacterPersistence } from './state/useCharacterPersistence';
import { useUiStore } from './state/uiStore';
import { AbilitiesView } from './views/AbilitiesView';
import { BuildView } from './views/BuildView';
import { CombatView } from './views/CombatView';
import { EquipmentView } from './views/EquipmentView';
import { OverviewView } from './views/OverviewView';
import { SkillsView } from './views/SkillsView';
import { SpellsView } from './views/SpellsView';
import { SummonView } from './views/SummonView';

const VIEWS = {
  overview: OverviewView,
  combat: CombatView,
  skills: SkillsView,
  spells: SpellsView,
  summon: SummonView,
  abilities: AbilitiesView,
  equipment: EquipmentView,
  build: BuildView
} as const;

function LoadingScreen() {
  return (
    <div className="app-loading" role="status" aria-live="polite">
      <div className="app-loading-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="27" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M13 31c4-8 11-13 19-13s15 5 19 13c-4 8-11 13-19 13s-15-5-19-13Z"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="4.2" fill="currentColor" />
        </svg>
      </div>
      <p>Загрузка листа…</p>
    </div>
  );
}

export function App() {
  const { hydrated } = useCharacterPersistence();
  const activeTab = useUiStore((store) => store.activeTab);
  const fused = useCharacterStore((store) => store.state.fused);
  const level = useCharacterStore((store) => store.state.level);

  useLayoutEffect(() => {
    document.body.dataset.form = fused ? 'fused' : 'unfused';
  }, [fused]);

  useLayoutEffect(() => {
    document.title = `Злая Гусеница — лист персонажа ${level} уровня`;
  }, [level]);

  if (!hydrated) {
    return <LoadingScreen />;
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>

      <div className="app-shell">
        <div className="top-shell">
          <Header />
          <TabsNav variant="top" />
        </div>

        <main id="main" tabIndex={-1}>
          {TABS.map((tab) => {
            const View = VIEWS[tab.id];
            const active = activeTab === tab.id;
            return (
              <section
                key={tab.id}
                className="view"
                id={`view-${tab.id}`}
                data-view={tab.id}
                aria-label={tab.label}
                hidden={!active}
              >
                <View />
              </section>
            );
          })}
        </main>

        <footer className="footer">
          <div className="footer-inner">
            <p>Лист персонажа для игры за столом. Расчёты учитывают слияние, эффекты и текущее состояние.</p>
            <p>Состояние сохраняется на этом устройстве автоматически и работает офлайн после первой загрузки.</p>
          </div>
        </footer>
      </div>

      <TabsNav variant="bottom" />
      <Toast />
      <Modal />
    </>
  );
}
