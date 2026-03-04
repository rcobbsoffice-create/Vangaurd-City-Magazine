import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb, generateId, slugify } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const authorId = searchParams.get('authorId');

    let submissions = db.submissions;
    if (status) submissions = submissions.filter(s => s.status === status);
    if (authorId) submissions = submissions.filter(s => s.authorId === authorId);

    submissions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const enriched = submissions.map(s => ({
        ...s,
        authorName: db.users.find(u => u.id === s.authorId)?.name || 'Unknown',
        categoryName: db.categories.find(c => c.id === s.categoryId)?.name || '',
    }));

    return NextResponse.json(enriched);
}

export async function POST(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const body = await request.json();

    const { title, content, excerpt, coverImage, categoryId, authorId } = body;

    if (!title || !content || !authorId) {
        return NextResponse.json({ error: 'Title, content, and author are required' }, { status: 400 });
    }

    const submission = {
        id: generateId(),
        title,
        content,
        excerpt: excerpt || '',
        coverImage: coverImage || '',
        categoryId: categoryId || '',
        authorId,
        status: 'PENDING' as const,
        createdAt: new Date().toISOString(),
    };

    db.submissions.push(submission);
    writeDb(db);

    return NextResponse.json(submission, { status: 201 });
}

export async function PATCH(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const body = await request.json();
    const { submissionId, action, feedback } = body;

    const index = db.submissions.findIndex(s => s.id === submissionId);
    if (index === -1) return NextResponse.json({ error: 'Submission not found' }, { status: 404 });

    const submission = db.submissions[index];

    if (action === 'approve') {
        // Move to published articles
        const article = {
            id: generateId(),
            title: submission.title,
            slug: slugify(submission.title),
            excerpt: submission.excerpt,
            content: submission.content,
            coverImage: submission.coverImage,
            categoryId: submission.categoryId,
            authorId: submission.authorId,
            status: 'PUBLISHED' as const,
            featured: false,
            tags: [],
            publishedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        db.articles.push(article);
        db.submissions[index] = { ...submission, status: 'APPROVED', feedback };
        writeDb(db);

        return NextResponse.json({ article, submission: db.submissions[index] });
    }

    if (action === 'reject') {
        db.submissions[index] = { ...submission, status: 'REJECTED', feedback };
        writeDb(db);
        return NextResponse.json(db.submissions[index]);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
