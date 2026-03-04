import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function GET(_request: NextRequest, { params }: { params: { slug: string } }) {
    seedDatabase();
    const db = readDb();
    const article = db.articles.find(a => a.slug === params.slug);
    if (!article) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const enriched = {
        ...article,
        categoryName: db.categories.find(c => c.id === article.categoryId)?.name || '',
        categorySlug: db.categories.find(c => c.id === article.categoryId)?.slug || '',
        authorName: db.users.find(u => u.id === article.authorId)?.name || 'Staff',
    };

    return NextResponse.json(enriched);
}

export async function PUT(request: NextRequest, { params }: { params: { slug: string } }) {
    seedDatabase();
    const db = readDb();
    const index = db.articles.findIndex(a => a.slug === params.slug);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await request.json();
    const article = db.articles[index];

    db.articles[index] = {
        ...article,
        ...body,
        updatedAt: new Date().toISOString(),
        publishedAt: body.status === 'PUBLISHED' && !article.publishedAt ? new Date().toISOString() : article.publishedAt,
    };

    writeDb(db);
    return NextResponse.json(db.articles[index]);
}

export async function DELETE(_request: NextRequest, { params }: { params: { slug: string } }) {
    seedDatabase();
    const db = readDb();
    const index = db.articles.findIndex(a => a.slug === params.slug);
    if (index === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    db.articles.splice(index, 1);
    writeDb(db);
    return NextResponse.json({ success: true });
}
