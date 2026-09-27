import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://opinionpoll.pk';
  return ['/', '/features', '/about', '/contact', '/pricing', '/privacy', '/terms'].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.6,
  }));
}
