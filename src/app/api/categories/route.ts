import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb, generateId, slugify } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function GET() {
    seedDatabase();
    const db = readDb();
    return NextResponse.json(db.categories);
}

export async function POST(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const body = await request.json();

    const { name, description, color } = body;
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const category = {
        id: generateId(),
        name,
        slug: slugify(name),
        description: description || '',
        color: color || '#f5c518',
    };

    db.categories.push(category);
    writeDb(db);

    return NextResponse.json(category, { status: 201 });
}

export async function DELETE(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    db.categories = db.categories.filter(c => c.id !== id);
    writeDb(db);

    return NextResponse.json({ success: true });
}
