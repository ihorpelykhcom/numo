import overviewMd from './content/overview.md?raw';
import trackerMd from './content/tracker.md?raw';
import utmMd from './content/utm.md?raw';
import eventsMd from './content/events.md?raw';
import authMd from './content/auth.md?raw';
import endpointsMd from './content/endpoints.md?raw';
import mcpMd from './content/mcp.md?raw';

export interface DocArticle {
  slug: string;
  title: string;
  category: string;
  badge?: string;
  content: string;
}

export const DOCS_ARTICLES: DocArticle[] = [
  { slug: 'overview', title: 'Швидкий старт та Base URL', category: 'Швидкий старт', content: overviewMd },
  { slug: 'tracker', title: 'Встановлення трекера', category: 'Трекер', content: trackerMd },
  { slug: 'utm', title: 'Відстеження UTM-міток', category: 'Трекер', content: utmMd },
  { slug: 'events', title: 'Кастомні події та цілі', category: 'Трекер', content: eventsMd },
  { slug: 'auth', title: 'Авторизація та API-токени', category: 'API та ШІ', content: authMd },
  { slug: 'endpoints', title: 'Ендпоінти /v1/numo/*', category: 'API та ШІ', badge: 'REST', content: endpointsMd },
  { slug: 'mcp', title: 'Numo MCP Server (AI Асистент)', category: 'API та ШІ', badge: 'AI / MCP', content: mcpMd },
];
