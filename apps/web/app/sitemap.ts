import type { MetadataRoute } from 'next';
import { catalog } from '@astraflame/science';

const BASE_URL = 'https://astraflame.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/compare',
    '/lab',
    '/fire-safety',
    '/dashboard',
    '/missions',
    '/adventure',
    '/model-lab',
    '/vision',
    '/ask',
    '/gaps',
    '/investigations',
    '/brief',
    '/sources',
    '/methodology',
    '/proof',
    '/impact',
    '/challenge',
    '/passport',
    '/judge-guide',
    '/roadmap',
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const experimentRoutes = catalog.experiments.map((e) => ({
    url: `${BASE_URL}/experiments/${e.id}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...routes, ...experimentRoutes];
}
