import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { readDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

function getCategoryBadgeClass(slug: string) {
    return `category-${slug}`;
}

function formatDate(dateStr: string | null) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function WriterProfilePage({ params }: { params: { id: string } }) {
    seedDatabase();
    const db = readDb();
    const writer = db.users.find(u => u.id === params.id);
    if (!writer) notFound();

    const articles = db.articles
        .filter(a => a.authorId === writer.id && a.status === 'PUBLISHED')
        .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

    const getCategory = (id: string) => db.categories.find(c => c.id === id);

    return (
        <>
            <Navigation />

            <div className="category-hero">
                <div className="writer-avatar" style={{ width: 100, height: 100, fontSize: '2.2rem', background: 'linear-gradient(135deg, var(--accent-gold), var(--accent-orange))', margin: '0 auto 1.5rem' }}>
                    {writer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h1>{writer.name}</h1>
                <p>{writer.bio}</p>
                {writer.socialLinks && (
                    <div className="mt-2" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', fontSize: '0.85rem' }}>
                        {writer.socialLinks.twitter && <span className="text-muted">{writer.socialLinks.twitter}</span>}
                        {writer.socialLinks.instagram && <span className="text-muted">{writer.socialLinks.instagram}</span>}
                        {writer.socialLinks.website && <span className="text-gold">{writer.socialLinks.website}</span>}
                    </div>
                )}
            </div>

            <section className="section" style={{ paddingTop: '2rem' }}>
                <div className="section-header">
                    <h2 className="section-title" style={{ paddingLeft: '1rem' }}>Published Articles</h2>
                </div>
                {articles.length === 0 ? (
                    <p className="text-center text-secondary">No published articles yet.</p>
                ) : (
                    <div className="article-grid stagger-children">
                        {articles.map(article => {
                            const cat = getCategory(article.categoryId);
                            return (
                                <Link href={`/article/${article.slug}`} key={article.id}>
                                    <article className="article-card animate-fadeInUp">
                                        <div className="article-card-image-wrapper">
                                            {article.featured && <span className="featured-badge">Featured</span>}
                                            <img src={article.coverImage} alt={article.title} className="article-card-image" loading="lazy" />
                                        </div>
                                        <div className="article-card-body">
                                            {cat && <span className={`article-card-category ${getCategoryBadgeClass(cat.slug)}`}>{cat.name}</span>}
                                            <h3 className="article-card-title">{article.title}</h3>
                                            <p className="article-card-excerpt">{article.excerpt}</p>
                                            <div className="article-card-meta">
                                                <span className="article-card-author">{writer.name}</span>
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
