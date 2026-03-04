'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function WriterLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'login', email, password }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Login failed');
                setLoading(false);
                return;
            }

            localStorage.setItem('vc_token', data.token);
            localStorage.setItem('vc_user', JSON.stringify(data.user));
            router.push('/writer');
        } catch {
            setError('Network error. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="login-page">
            <form onSubmit={handleLogin} className="login-card">
                <div className="text-center mb-4">
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>
                        VANGUARD <span className="text-gold">CITY</span>
                    </span>
                </div>
                <h1 className="login-title">Writer Login</h1>
                <p className="login-subtitle">Sign in to your writer dashboard</p>

                {error && <div className="login-error">{error}</div>}

                <div className="form-group">
                    <label className="form-label" htmlFor="writer-email">Email</label>
                    <input id="writer-email" type="email" className="form-input" placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="writer-password">Password</label>
                    <input id="writer-password" type="password" className="form-input" placeholder="Your password" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }} disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="text-center mt-3" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Don&apos;t have an account? <Link href="/writer/register" className="text-gold">Register here</Link>
                </p>
            </form>
        </div>
    );
}
