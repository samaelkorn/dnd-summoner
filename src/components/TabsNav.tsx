import { TABS } from '../domain/constants';
import { useUiStore } from '../state/uiStore';
import { TabIcon } from './TabIcon';

export function TabsNav({ variant }: { variant: 'top' | 'bottom' }) {
  const activeTab = useUiStore((store) => store.activeTab);
  const setTab = useUiStore((store) => store.setTab);

  const handleTab = (tab: (typeof TABS)[number]['id']) => {
    setTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  return (
    <nav className={`tabs tabs-${variant}`} aria-label="Разделы листа">
      {TABS.map((tab) => {
        const active = activeTab === tab.id;
        const label = variant === 'bottom' ? (tab.mobileLabel ?? tab.label) : tab.label;
        return (
          <button
            key={tab.id}
            type="button"
            className={`tab${active ? ' is-active' : ''}`}
            data-action="tab"
            data-tab={tab.id}
            aria-current={active ? 'page' : undefined}
            onClick={() => handleTab(tab.id)}
          >
            <TabIcon tab={tab.id} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
