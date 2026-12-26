import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://roko-challenge.onrender.com'
  return [{ url: base + '/', changeFrequency: 'daily', priority: 1 },
    { url: base + '/daily', changeFrequency: 'daily', priority: 0.9 },
    { url: base + '/board', changeFrequency: 'daily', priority: 0.9 }]
}
