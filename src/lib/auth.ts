// Simple password hashing using Web Crypto API (no external deps)
export async function hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'vanguard-city-salt-2026');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const computed = await hashPassword(password);
    return computed === hash;
}

// Simple JWT-like token (base64 encoded JSON with expiry)
export function createToken(payload: { userId: string; role: string; email: string }): string {
    const data = {
        ...payload,
        exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };
    return Buffer.from(JSON.stringify(data)).toString('base64');
}

export function verifyToken(token: string): { userId: string; role: string; email: string } | null {
    try {
        const data = JSON.parse(Buffer.from(token, 'base64').toString());
        if (data.exp < Date.now()) return null;
        return { userId: data.userId, role: data.role, email: data.email };
    } catch {
        return null;
    }
}
