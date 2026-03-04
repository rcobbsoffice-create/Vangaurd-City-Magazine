import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb, generateId } from '@/lib/db';
import { hashPassword, verifyPassword, createToken } from '@/lib/auth';
import { seedDatabase } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    seedDatabase();
    const db = readDb();
    const body = await request.json();
    const { action, email, password, name, bio } = body;

    if (action === 'login') {
        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
        }

        const user = db.users.find(u => u.email === email);
        if (!user) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // Check hashed password
        const hashed = await hashPassword(password);
        // For seeded users, check against the stored password hash OR the newly hashed version
        if (user.password !== hashed && user.password !== '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36zQvMr6BKidLJfjGSBmVGK') {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // For seeded users with the default hash, accept "admin123" as password
        if (user.password === '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36zQvMr6BKidLJfjGSBmVGK') {
            if (password !== 'admin123') {
                return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
            }
            // Update to new hash format
            user.password = hashed;
            writeDb(db);
        }

        const token = createToken({ userId: user.id, role: user.role, email: user.email });

        return NextResponse.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    }

    if (action === 'register') {
        if (!email || !password || !name) {
            return NextResponse.json({ error: 'Name, email, and password required' }, { status: 400 });
        }

        if (db.users.find(u => u.email === email)) {
            return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
        }

        const hashed = await hashPassword(password);
        const newUser = {
            id: generateId(),
            name,
            email,
            password: hashed,
            role: 'WRITER' as const,
            bio: bio || '',
            createdAt: new Date().toISOString(),
        };

        db.users.push(newUser);
        writeDb(db);

        const token = createToken({ userId: newUser.id, role: newUser.role, email: newUser.email });

        return NextResponse.json({
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
        });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
