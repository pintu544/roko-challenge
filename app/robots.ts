import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/c/'] },
    sitemap: (process.env.NEXT_PUBLIC_SITE_URL || 'https://roko-challenge.onrender.com') + '/sitemap.xml',
  }
}
