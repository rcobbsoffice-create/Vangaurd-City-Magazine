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

function formatDate(dateStr: string | null) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    seedDatabase();
    const db = readDb();
    const category = db.categories.find(c => c.slug === params.slug);
    if (!category) return { title: 'Category Not Found' };

    return {
        title: `${category.name} — Vanguard City Magazine`,
        description: category.description,
    };
}

export default function CategoryPage({ params }: { params: { slug: string } }) {
    seedDatabase();
    const db = readDb();
    const category = db.categories.find(c => c.slug === params.slug);
    if (!category) notFound();

    const articles = db.articles
        .filter(a => a.categoryId === category.id && a.status === 'PUBLISHED')
        .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

    const getAuthor = (id: string) => db.users.find(u => u.id === id);

    return (
        <>
            <Navigation />

            <div className="category-hero">
                <span className={`article-card-category ${getCategoryBadgeClass(category.slug)}`} style={{ marginBottom: '1rem', display: 'inline-block', fontSize: '0.8rem' }}>
                    {category.name}
                </span>
                <h1>{category.name}</h1>
                <p>{category.description}</p>
            </div>

            <section className="section" style={{ paddingTop: '2rem' }}>
                {articles.length === 0 ? (
                    <p className="text-center text-secondary">No articles in this category yet.</p>
                ) : (
                    <div className="article-grid stagger-children">
                        {articles.map(article => {
                            const author = getAuthor(article.authorId);
                            return (
                                <Link href={`/article/${article.slug}`} key={article.id}>
                                    <article className="article-card animate-fadeInUp">
                                        <div className="article-card-image-wrapper">
                                            {article.featured && <span className="featured-badge">Featured</span>}
                                            <img src={article.coverImage} alt={article.title} className="article-card-image" loading="lazy" />
                                        </div>
                                        <div className="article-card-body">
                                            <h3 className="article-card-title">{article.title}</h3>
                                            <p className="article-card-excerpt">{article.excerpt}</p>
                                            <div className="article-card-meta">
                                                <span className="article-card-author">{author?.name || 'Staff'}</span>
                                                <span>{formatDate(article.publishedAt)}</span>
                                            </div>
                                        </div>
                                    </article>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            <Footer />
        </>
    );
}
