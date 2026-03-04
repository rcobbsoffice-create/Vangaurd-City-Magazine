'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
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

            if (data.user.role !== 'ADMIN') {
                setError('Access denied. Admin only.');
                setLoading(false);
                return;
            }

            localStorage.setItem('vc_token', data.token);
            localStorage.setItem('vc_user', JSON.stringify(data.user));
            router.push('/admin');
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
                <h1 className="login-title">Admin Login</h1>
                <p className="login-subtitle">Sign in to manage your magazine</p>

                {error && <div className="login-error">{error}</div>}

                <div className="form-group">
                    <label className="form-label" htmlFor="admin-email">Email</label>
                    <input
                        id="admin-email"
                        type="email"
                        className="form-input"
                        placeholder="admin@vanguardcity.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="admin-password">Password</label>
                    <input
                        id="admin-password"
                        type="password"
                        className="form-input"
                        placeholder="Enter password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }} disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="text-muted text-center mt-3" style={{ fontSize: '0.8rem' }}>
                    Default: admin@vanguardcity.com / admin123
                </p>
            </form>
        </div>
    );
}
