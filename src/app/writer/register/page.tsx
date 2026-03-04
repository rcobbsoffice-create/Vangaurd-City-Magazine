'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function WriterRegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [bio, setBio] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'register', name, email, password, bio }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Registration failed');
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
            <form onSubmit={handleRegister} className="login-card">
                <div className="text-center mb-4">
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>
                        VANGUARD <span className="text-gold">CITY</span>
                    </span>
                </div>
                <h1 className="login-title">Become a Writer</h1>
                <p className="login-subtitle">Join our team and share your voice with the world</p>

                {error && <div className="login-error">{error}</div>}

                <div className="form-group">
                    <label className="form-label" htmlFor="reg-name">Full Name</label>
                    <input id="reg-name" className="form-input" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} required />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reg-email">Email</label>
                    <input id="reg-email" type="email" className="form-input" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reg-password">Password</label>
                    <input id="reg-password" type="password" className="form-input" placeholder="Create a password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="reg-bio">Bio</label>
                    <textarea id="reg-bio" className="form-textarea" placeholder="Tell us about yourself..." value={bio} onChange={e => setBio(e.target.value)} style={{ minHeight: '100px' }} />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem' }} disabled={loading}>
                    {loading ? 'Creating account...' : 'Create Account'}
                </button>

                <p className="text-center mt-3" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Already have an account? <Link href="/writer/login" className="text-gold">Sign in</Link>
                </p>
            </form>
        </div>
    );
}
