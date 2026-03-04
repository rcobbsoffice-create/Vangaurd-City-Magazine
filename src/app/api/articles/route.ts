import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb, generateId, slugify } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const status = searchParams.get('status');
    const authorId = searchParams.get('authorId');

    let articles = db.articles;

    if (status) articles = articles.filter(a => a.status === status);
    else articles = articles.filter(a => a.status === 'PUBLISHED');

    if (category) {
        const cat = db.categories.find(c => c.slug === category);
        if (cat) articles = articles.filter(a => a.categoryId === cat.id);
    }

    if (featured === 'true') articles = articles.filter(a => a.featured);
    if (authorId) articles = articles.filter(a => a.authorId === authorId);

    articles.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

    // Attach category and author names
    const enriched = articles.map(a => ({
        ...a,
        categoryName: db.categories.find(c => c.id === a.categoryId)?.name || '',
        categorySlug: db.categories.find(c => c.id === a.categoryId)?.slug || '',
        authorName: db.users.find(u => u.id === a.authorId)?.name || 'Staff',
    }));

    return NextResponse.json(enriched);
}

export async function POST(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const body = await request.json();

    const { title, content, excerpt, coverImage, categoryId, authorId, status, featured, tags } = body;

    if (!title || !content) {
        return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const article = {
        id: generateId(),
        title,
        slug: slugify(title),
        excerpt: excerpt || '',
        content,
        coverImage: coverImage || '',
        categoryId: categoryId || '',
        authorId: authorId || '',
        status: status || 'DRAFT',
        featured: featured || false,
        tags: tags || [],
        publishedAt: status === 'PUBLISHED' ? new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    db.articles.push(article);
    writeDb(db);

    return NextResponse.json(article, { status: 201 });
}
