import { readDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
    seedDatabase();
    const db = readDb();
    const baseUrl = 'https://vanguardcitymagazine.com';

    const articles = db.articles
        .filter(a => a.status === 'PUBLISHED')
        .map(a => ({
            url: `${baseUrl}/article/${a.slug}`,
            lastModified: new Date(a.updatedAt),
            changeFrequency: 'weekly' as const,
            priority: a.featured ? 0.9 : 0.7,
        }));

    const categories = db.categories.map(c => ({
        url: `${baseUrl}/category/${c.slug}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.8,
    }));

    return [
        { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
        { url: `${baseUrl}/writers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
        ...categories,
        ...articles,
    ];
}
