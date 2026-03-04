import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import NewsletterSection from '@/components/NewsletterSection';
import { readDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

function getCategoryClass(slug: string) {
  if (slug === 'entertainment') return 'entertainment';
  if (slug === 'music-news') return 'music';
  if (slug === 'fashion') return 'fashion';
  return 'entertainment';
}

function getCategoryBadgeClass(slug: string) {
  return `category-${slug}`;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function HomePage() {
  // Ensure database is seeded
  seedDatabase();
  const db = readDb();

  const publishedArticles = db.articles
    .filter(a => a.status === 'PUBLISHED')
    .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

  const featuredArticles = publishedArticles.filter(a => a.featured);
  const heroArticle = featuredArticles[0] || publishedArticles[0];

  const getCategory = (id: string) => db.categories.find(c => c.id === id);
  const getAuthor = (id: string) => db.users.find(u => u.id === id);

  const entertainmentArticles = publishedArticles.filter(a => {
    const cat = getCategory(a.categoryId);
    return cat?.slug === 'entertainment';
  });

  const musicArticles = publishedArticles.filter(a => {
    const cat = getCategory(a.categoryId);
    return cat?.slug === 'music-news';
  });

  const fashionArticles = publishedArticles.filter(a => {
    const cat = getCategory(a.categoryId);
    return cat?.slug === 'fashion';
  });

  const heroCategory = heroArticle ? getCategory(heroArticle.categoryId) : null;
  const heroAuthor = heroArticle ? getAuthor(heroArticle.authorId) : null;

  return (
    <>
      <Navigation />

      {/* Hero Section */}
      {heroArticle && (
        <Link href={`/article/${heroArticle.slug}`}>
          <section className="hero">
            <div className="hero-bg" style={{ backgroundImage: `url(${heroArticle.coverImage})` }} />
            <div className="hero-overlay" />
            <div className="hero-content">
              {heroCategory && (
                <span className={`hero-badge ${getCategoryClass(heroCategory.slug)}`}>
                  ★ {heroCategory.name}
                </span>
              )}
              <h1 className="hero-title">{heroArticle.title}</h1>
              <p className="hero-excerpt">{heroArticle.excerpt}</p>
              <div className="hero-meta">
                <span className="hero-author">By {heroAuthor?.name || 'Staff'}</span>
                <span>•</span>
                <span>{formatDate(heroArticle.publishedAt)}</span>
              </div>
            </div>
          </section>
        </Link>
      )}

      {/* Entertainment Section */}
      {entertainmentArticles.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title entertainment">Entertainment</h2>
            <Link href="/category/entertainment" className="section-link">View All →</Link>
          </div>
          <div className="article-grid stagger-children">
            {entertainmentArticles.slice(0, 3).map(article => {
              const cat = getCategory(article.categoryId);
              const author = getAuthor(article.authorId);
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
                        <span className="article-card-author">{author?.name || 'Staff'}</span>
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Music News Section */}
      {musicArticles.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title music">Music News</h2>
            <Link href="/category/music-news" className="section-link">View All →</Link>
          </div>
          <div className="article-grid stagger-children">
            {musicArticles.slice(0, 3).map(article => {
              const cat = getCategory(article.categoryId);
              const author = getAuthor(article.authorId);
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
                        <span className="article-card-author">{author?.name || 'Staff'}</span>
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Fashion Section */}
      {fashionArticles.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title fashion">Fashion</h2>
            <Link href="/category/fashion" className="section-link">View All →</Link>
          </div>
          <div className="article-grid stagger-children">
            {fashionArticles.slice(0, 3).map(article => {
              const cat = getCategory(article.categoryId);
              const author = getAuthor(article.authorId);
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
                        <span className="article-card-author">{author?.name || 'Staff'}</span>
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Newsletter Section */}
      <section className="section">
        <NewsletterSection />
      </section>

      <Footer />
    </>
  );
}
