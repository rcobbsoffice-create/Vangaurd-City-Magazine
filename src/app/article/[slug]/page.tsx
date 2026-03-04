import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { readDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

function getCategoryBadgeClass(slug: string) {
    return `category-${slug}`;
}

function getCategoryClass(slug: string) {
    if (slug === 'entertainment') return 'entertainment';
    if (slug === 'music-news') return 'music';
    if (slug === 'fashion') return 'fashion';
    return 'entertainment';
}

function formatDate(dateStr: string | null) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    seedDatabase();
    const db = readDb();
    const article = db.articles.find(a => a.slug === params.slug);
    if (!article) return { title: 'Article Not Found' };

    const author = db.users.find(u => u.id === article.authorId);
    const category = db.categories.find(c => c.id === article.categoryId);

    return {
        title: `${article.title} — Vanguard City Magazine`,
        description: article.excerpt,
        keywords: article.tags,
        authors: [{ name: author?.name || 'Staff' }],
        openGraph: {
            title: article.title,
            description: article.excerpt,
            type: 'article',
            publishedTime: article.publishedAt || undefined,
            authors: [author?.name || 'Staff'],
            section: category?.name,
            images: [{ url: article.coverImage, width: 1200, height: 630 }],
        },
        twitter: {
            card: 'summary_large_image',
            title: article.title,
            description: article.excerpt,
            images: [article.coverImage],
        },
        other: {
            'article:published_time': article.publishedAt || '',
            'article:author': author?.name || 'Staff',
            'article:section': category?.name || '',
            'news_keywords': article.tags.join(', '),
        },
    };
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
    seedDatabase();
    const db = readDb();
    const article = db.articles.find(a => a.slug === params.slug && a.status === 'PUBLISHED');
    if (!article) notFound();

    const author = db.users.find(u => u.id === article.authorId);
    const category = db.categories.find(c => c.id === article.categoryId);

    const relatedArticles = db.articles
        .filter(a => a.id !== article.id && a.categoryId === article.categoryId && a.status === 'PUBLISHED')
        .slice(0, 2);

    // JSON-LD NewsArticle structured data
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: article.title,
        description: article.excerpt,
        image: [article.coverImage],
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        author: {
            '@type': 'Person',
            name: author?.name || 'Staff',
        },
        publisher: {
            '@type': 'Organization',
            name: 'Vanguard City Magazine',
            logo: {
                '@type': 'ImageObject',
                url: 'https://vanguardcitymagazine.com/logo.png',
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://vanguardcitymagazine.com/article/${article.slug}`,
        },
        keywords: article.tags.join(', '),
        articleSection: category?.name,
    };

    return (
        <>
            <Navigation />

            {/* JSON-LD Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <article className="article-detail">
                {/* Hero Image */}
                <div className="article-detail-hero">
                    <img src={article.coverImage} alt={article.title} />
                    <div className="article-detail-hero-overlay" />
                </div>

                {/* Header */}
                <header className="article-detail-header">
                    {category && (
                        <span className={`article-card-category ${getCategoryBadgeClass(category.slug)}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>
                            {category.name}
                        </span>
                    )}
                    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '1rem' }}>
                        {article.title}
                    </h1>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                        {article.excerpt}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <span style={{ color: 'var(--accent-gold)', fontWeight: 500 }}>By {author?.name || 'Staff'}</span>
                        <span>•</span>
                        <span>{formatDate(article.publishedAt)}</span>
                        {article.tags.length > 0 && (
                            <>
                                <span>•</span>
                                <span>{Math.ceil(article.content.split(' ').length / 200)} min read</span>
                            </>
                        )}
                    </div>
                </header>

                {/* Content */}
                <div className="article-detail-content" dangerouslySetInnerHTML={{ __html: article.content }} />

                {/* Tags */}
                <div className="article-detail-content" style={{ paddingTop: 0 }}>
                    <div className="article-detail-tags">
                        {article.tags.map(tag => (
                            <span key={tag} className="article-tag">#{tag}</span>
                        ))}
                    </div>

                    {/* Author card */}
                    {author && (
                        <div className="article-detail-author-card">
                            <div className="article-detail-author-avatar">
                                {author.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.3rem' }}>
                                    <Link href={`/writers/${author.id}`} style={{ color: 'var(--accent-gold)' }}>{author.name}</Link>
                                </div>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{author.bio}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Related Articles */}
                {relatedArticles.length > 0 && (
                    <section className="section">
                        <div className="section-header">
                            <h2 className="section-title" style={{ paddingLeft: '1rem' }}>More in {category?.name}</h2>
                        </div>
                        <div className="article-grid article-grid-2">
                            {relatedArticles.map(related => {
                                const relAuthor = db.users.find(u => u.id === related.authorId);
                                return (
                                    <Link href={`/article/${related.slug}`} key={related.id}>
                                        <div className="article-card">
                                            <div className="article-card-image-wrapper">
                                                <img src={related.coverImage} alt={related.title} className="article-card-image" loading="lazy" />
                                            </div>
                                            <div className="article-card-body">
                                                <h3 className="article-card-title">{related.title}</h3>
                                                <p className="article-card-excerpt">{related.excerpt}</p>
                                                <div className="article-card-meta">
                                                    <span className="article-card-author">{relAuthor?.name || 'Staff'}</span>
                                                    <span>{formatDate(related.publishedAt)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </article>

            <Footer />
        </>
    );
}
