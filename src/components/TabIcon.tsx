import type { TabKey } from '../domain/types';

const common = {
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7
} as const;

export function TabIcon({ tab }: { tab: TabKey }) {
  if (tab === 'overview') {
    return (
      <svg {...common} strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }

  if (tab === 'combat') {
    return (
      <svg {...common} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 4.5 19.5 4l-.5 5-9 9-2.5.5.5-2.5z" />
        <path d="m5 19 4.5-4.5M4 20l1-1" />
      </svg>
    );
  }

  if (tab === 'skills') {
    return (
      <svg {...common} strokeLinejoin="round">
        <path d="M12 2.6 20.7 7.4v9.2L12 21.4 3.3 16.6V7.4z" />
        <path d="M12 2.6 8.2 8.4 3.3 7.4M12 2.6l3.8 5.8 5.9-1M8.2 8.4h7.6M8.2 8.4 12 21.4l3.8-13M3.3 16.6l8.7 4.8 8.7-4.8" />
      </svg>
    );
  }

  if (tab === 'spells') {
    return (
      <svg {...common} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5.5c2.7-1.1 5.3-1 8 .5 2.7-1.5 5.3-1.6 8-.5v13c-2.7-1.1-5.3-1-8 .5-2.7-1.5-5.3-1.6-8-.5z" />
        <path d="M12 6v13M7 9.2c1-.2 1.9-.1 2.8.2M7 12.2c1-.2 1.9-.1 2.8.2M14.2 9.4c.9-.3 1.8-.4 2.8-.2M14.2 12.4c.9-.3 1.8-.4 2.8-.2" />
      </svg>
    );
  }

  if (tab === 'summon') {
    return (
      <svg {...common} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.4" />
        <circle cx="12" cy="12" r="4.3" />
        <path d="M12 3.6v2.9M12 17.5v2.9M3.6 12h2.9M17.5 12h2.9M6.1 6.1l2.1 2.1M15.8 15.8l2.1 2.1M17.9 6.1l-2.1 2.1M8.2 15.8l-2.1 2.1" />
      </svg>
    );
  }

  if (tab === 'abilities') {
    return (
      <svg {...common} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 5 6v5c0 4.2 2.8 7.6 7 9 4.2-1.4 7-4.8 7-9V6z" />
        <path d="m9 12 2.1 2.1L15 10" />
      </svg>
    );
  }

  if (tab === 'equipment') {
    return (
      <svg {...common} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 7V5.8A4 4 0 0 1 16 5.8V7" />
        <rect x="5" y="7" width="14" height="13" rx="4" />
        <path d="M5 12h14M10 12v3h4v-3" />
      </svg>
    );
  }

  return (
    <svg {...common} strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
      <path d="M12 2v2M12 20v2M4.3 5.7l1.4 1.4M18.3 16.9l1.4 1.4M19.7 5.7l-1.4 1.4M5.7 16.9l-1.4 1.4" strokeLinecap="round" />
    </svg>
  );
}
