import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { readDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import NewsletterSection from '@/components/NewsletterSection';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Our Writers — Vanguard City Magazine',
    description: 'Meet the talented writers behind Vanguard City Magazine.',
};

export const dynamic = 'force-dynamic';

const avatarColors = [
    'linear-gradient(135deg, #f5c518, #e67e22)',
    'linear-gradient(135deg, #9b59b6, #e74c3c)',
    'linear-gradient(135deg, #3498db, #2ecc71)',
    'linear-gradient(135deg, #e74c3c, #f5c518)',
];

export default function WritersPage() {
    seedDatabase();
    const db = readDb();
    const writers = db.users.filter(u => u.role === 'WRITER');

    return (
        <>
            <Navigation />

            <div className="category-hero">
                <h1>Our <span className="text-gold">Writers</span></h1>
                <p>The voices behind Vanguard City Magazine. Bold storytelling from culture&apos;s sharpest minds.</p>
            </div>

            <section className="section" style={{ paddingTop: '2rem' }}>
                <div className="writer-grid stagger-children">
                    {writers.map((writer, i) => {
                        const articleCount = db.articles.filter(a => a.authorId === writer.id && a.status === 'PUBLISHED').length;
                        return (
                            <Link href={`/writers/${writer.id}`} key={writer.id}>
                                <div className="writer-card animate-fadeInUp">
                                    <div className="writer-avatar" style={{ background: avatarColors[i % avatarColors.length] }}>
                                        {writer.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <h3 className="writer-name">{writer.name}</h3>
                                    <p className="writer-bio">{writer.bio}</p>
                                    <p className="mt-2 text-muted" style={{ fontSize: '0.8rem' }}>{articleCount} published article{articleCount !== 1 ? 's' : ''}</p>
                                    {writer.socialLinks && (
                                        <div className="mt-2" style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', fontSize: '0.8rem' }}>
                                            {writer.socialLinks.twitter && <span className="text-muted">{writer.socialLinks.twitter}</span>}
                                            {writer.socialLinks.instagram && <span className="text-muted">{writer.socialLinks.instagram}</span>}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {writers.length === 0 && (
                    <p className="text-center text-secondary mt-4">No writers yet. <Link href="/writer/register" className="text-gold">Become our first!</Link></p>
                )}
            </section>

            {/* CTA for writers */}
            <section className="section">
                <NewsletterSection />
            </section>

            <Footer />
        </>
    );
}
