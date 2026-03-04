import { readDb, writeDb, generateId, type Database } from './db';

const defaultPassword = '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36zQvMr6BKidLJfjGSBmVGK'; // hashed "admin123"

export function seedDatabase(): void {
    const db = readDb();
    if (db.users.length > 0) return; // Already seeded

    const adminId = generateId();
    const writer1Id = generateId();
    const writer2Id = generateId();

    const categories = [
        { id: generateId(), name: 'Entertainment', slug: 'entertainment', description: 'Movies, TV, celebrity news and pop culture', color: '#e74c3c' },
        { id: generateId(), name: 'Music News', slug: 'music-news', description: 'Latest in music, album drops, and artist spotlights', color: '#9b59b6' },
        { id: generateId(), name: 'Fashion', slug: 'fashion', description: 'Style trends, designer spotlights, and fashion week coverage', color: '#e67e22' },
    ];

    const users: Database['users'] = [
        {
            id: adminId,
            name: 'Admin',
            email: 'admin@vanguardcity.com',
            password: defaultPassword,
            role: 'ADMIN',
            bio: 'Vanguard City Magazine Editor-in-Chief',
            createdAt: new Date().toISOString(),
        },
        {
            id: writer1Id,
            name: 'Maya Johnson',
            email: 'maya@vanguardcity.com',
            password: defaultPassword,
            role: 'WRITER',
            bio: 'Pop culture journalist covering the intersection of music, art, and identity. Based in Atlanta.',
            avatar: '',
            socialLinks: { twitter: '@mayajwrites', instagram: '@mayajwrites' },
            createdAt: new Date().toISOString(),
        },
        {
            id: writer2Id,
            name: 'Darius Cole',
            email: 'darius@vanguardcity.com',
            password: defaultPassword,
            role: 'WRITER',
            bio: 'Entertainment critic and fashion editor. Formerly at Complex and Highsnobiety.',
            avatar: '',
            socialLinks: { twitter: '@dariuscole', instagram: '@dariuscole' },
            createdAt: new Date().toISOString(),
        },
    ];

    const now = new Date().toISOString();

    const articles: Database['articles'] = [
        {
            id: generateId(),
            title: 'The Renaissance of Live Music: How 2026 Became the Year of the Concert',
            slug: 'renaissance-of-live-music-2026',
            excerpt: 'From sold-out stadium tours to intimate jazz club revivals, 2026 is rewriting the rules of live performance.',
            content: `<p>The year 2026 has been nothing short of revolutionary for live music. After years of digital-first experiences, audiences are flooding back to venues with an intensity that has redefined what it means to experience music in person.</p>
<h2>Stadium Tours Breaking Records</h2>
<p>Major artists have reported record-breaking ticket sales, with some tours selling out in under 60 seconds. The hunger for shared musical experiences has created a new golden age of touring.</p>
<h2>The Jazz Revival</h2>
<p>Perhaps the most surprising trend has been the resurgence of jazz clubs in major cities. New venues in Brooklyn, Chicago, and Los Angeles are drawing younger audiences with contemporary jazz fusion acts that blend tradition with electronic experimentation.</p>
<h2>Festival Culture Evolves</h2>
<p>Music festivals are no longer just about the lineup — they've become immersive cultural experiences incorporating art installations, culinary programming, and wellness activities alongside world-class performances.</p>
<p>As we look toward the second half of the year, one thing is clear: live music isn't just back — it's been completely reimagined.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200',
            categoryId: categories[1].id,
            authorId: writer1Id,
            status: 'PUBLISHED',
            featured: true,
            tags: ['live music', 'concerts', 'festivals', '2026'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
        {
            id: generateId(),
            title: 'Inside the New Wave of Afrobeats: How African Artists Are Dominating Global Charts',
            slug: 'new-wave-afrobeats-global-charts',
            excerpt: 'Afrobeats continues its meteoric rise with a new generation of artists pushing boundaries and topping charts worldwide.',
            content: `<p>The global dominance of Afrobeats is no longer a prediction — it's a reality. A new wave of artists from Nigeria, Ghana, and across the continent are reshaping the sound of popular music.</p>
<h2>Beyond Borders</h2>
<p>What makes this moment unique is the genre's ability to fuse with other styles — from R&B and hip-hop to electronic and Latin music — creating sounds that feel both fresh and universal.</p>
<h2>Streaming Revolution</h2>
<p>Streaming platforms have played a crucial role, with Afrobeats playlists consistently ranking among the most-followed globally. The data is clear: audiences everywhere are ready for African music.</p>
<p>The movement shows no signs of slowing down, and the artists leading it are only getting started.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200',
            categoryId: categories[1].id,
            authorId: writer1Id,
            status: 'PUBLISHED',
            featured: false,
            tags: ['afrobeats', 'global music', 'streaming'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
        {
            id: generateId(),
            title: 'Hollywood\'s Bold New Direction: The Films Redefining Cinema in 2026',
            slug: 'hollywoods-bold-new-direction-2026',
            excerpt: 'From groundbreaking indie films to reimagined blockbusters, Hollywood is taking creative risks that are paying off.',
            content: `<p>Hollywood in 2026 looks radically different from just a few years ago. Studios are embracing diverse storytelling, unconventional formats, and emerging directors in ways that are reshaping the entire industry.</p>
<h2>The Indie Takeover</h2>
<p>Independent filmmakers are no longer relegated to the margins. Several indie productions have crossed the $100 million mark this year, proving that audiences crave original stories told with artistic integrity.</p>
<h2>Diverse Voices, Universal Stories</h2>
<p>The push for representation has yielded some of the year's most critically acclaimed films. Stories from underrepresented communities are resonating with global audiences.</p>
<h2>The Streaming vs. Theater Debate</h2>
<p>Rather than competing, streaming and theatrical releases have found a symbiotic relationship. Exclusive theatrical windows followed by streaming debuts have become the new standard.</p>
<p>As award season approaches, 2026 is shaping up to be one of the most exciting years in cinema history.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200',
            categoryId: categories[0].id,
            authorId: writer2Id,
            status: 'PUBLISHED',
            featured: true,
            tags: ['hollywood', 'cinema', 'film', '2026'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
        {
            id: generateId(),
            title: 'Street Style Revolution: How Gen-Z is Rewriting Fashion Rules',
            slug: 'street-style-revolution-gen-z',
            excerpt: 'From thrift flips to digital fashion, a new generation is dismantling the old guard and building something entirely new.',
            content: `<p>The fashion landscape is undergoing a seismic shift, driven by a generation that views clothing as both personal expression and political statement.</p>
<h2>Thrift Culture Goes Mainstream</h2>
<p>What was once a niche movement has become the dominant force in fashion. Vintage and second-hand clothing is no longer a budget choice — it's a conscious lifestyle decision embraced by millions.</p>
<h2>Digital Fashion Takes Shape</h2>
<p>Virtual clothing and digital fashion shows are no longer experimental gimmicks. Major brands are investing heavily in digital-first fashion lines designed for social media and virtual environments.</p>
<h2>Sustainability as Standard</h2>
<p>Gen-Z consumers demand transparency and sustainability from brands. Companies that fail to meet these expectations are being left behind as ethical fashion becomes the default expectation.</p>
<p>The revolution is here, and it's being led by the most style-conscious generation in history.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1200',
            categoryId: categories[2].id,
            authorId: writer2Id,
            status: 'PUBLISHED',
            featured: false,
            tags: ['fashion', 'gen-z', 'street style', 'sustainability'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
        {
            id: generateId(),
            title: 'The Rise of Reality TV 3.0: Interactive Shows Changing Entertainment',
            slug: 'reality-tv-3-interactive-shows',
            excerpt: 'A new breed of reality television lets viewers shape storylines in real time, blurring the line between audience and participant.',
            content: `<p>Reality television has entered its third major era, and this time, the audience is in the driver's seat. Interactive reality shows are giving viewers unprecedented control over storylines and outcomes.</p>
<h2>Vote With Your Phone</h2>
<p>New platforms allow real-time audience voting that directly influences what happens next. It's compelling television that keeps viewers glued to their screens.</p>
<h2>Social Media Integration</h2>
<p>Shows are leveraging social media in innovative ways, with cast members engaging directly with audiences between episodes to build storylines collaboratively.</p>
<p>This is the future of entertainment — and audiences are loving every minute of it.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=1200',
            categoryId: categories[0].id,
            authorId: writer1Id,
            status: 'PUBLISHED',
            featured: false,
            tags: ['reality tv', 'interactive', 'entertainment', 'streaming'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
        {
            id: generateId(),
            title: 'Haute Couture Meets the Metaverse: Fashion Week\'s Digital Frontier',
            slug: 'haute-couture-metaverse-fashion-week',
            excerpt: 'The world\'s top fashion houses are embracing virtual runways and digital collections in a bold new chapter for haute couture.',
            content: `<p>Paris Fashion Week 2026 marked a turning point: for the first time, several major houses presented collections simultaneously on physical runways and in immersive virtual spaces.</p>
<h2>Beyond the Front Row</h2>
<p>Virtual attendance has democratized fashion week. Anyone with an internet connection can now experience front-row seats at the world's most exclusive shows.</p>
<h2>NFT Collections</h2>
<p>Digital-only garments tied to NFTs are becoming a legitimate revenue stream for fashion houses seeking to engage younger, tech-savvy consumers.</p>
<h2>The Hybrid Future</h2>
<p>Industry leaders agree: the future isn't digital OR physical — it's both. The houses that master this hybrid approach will define fashion for the next decade.</p>`,
            coverImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200',
            categoryId: categories[2].id,
            authorId: writer1Id,
            status: 'PUBLISHED',
            featured: false,
            tags: ['fashion week', 'metaverse', 'haute couture', 'digital fashion'],
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
        },
    ];

    const submissions: Database['submissions'] = [
        {
            id: generateId(),
            title: 'The Underground Music Scene Nobody Is Talking About',
            content: '<p>An exploration of the underground electronic music scene thriving in warehouses across Detroit, Berlin, and Johannesburg...</p>',
            excerpt: 'Inside the underground electronic music movement that is reshaping nightlife culture globally.',
            coverImage: 'https://images.unsplash.com/photo-1571266028243-3716f02d2d3e?w=1200',
            categoryId: categories[1].id,
            authorId: writer1Id,
            status: 'PENDING',
            createdAt: now,
        },
    ];

    const newDb: Database = { users, categories, articles, submissions };
    writeDb(newDb);
}
