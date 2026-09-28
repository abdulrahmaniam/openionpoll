import type { Metadata } from 'next';

export function marketingMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: path, siteName: 'OpinionPoll', locale: 'en_US', title, description, images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'OpinionPoll - free opinion polls for teams and organizations' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
  };
}
