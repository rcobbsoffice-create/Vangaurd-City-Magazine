'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

interface Submission {
    id: string;
    title: string;
    status: string;
    categoryName: string;
    createdAt: string;
    feedback?: string;
}

export default function WriterDashboardPage() {
    const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const router = useRouter();

    useEffect(() => {
        const stored = localStorage.getItem('vc_user');
        if (!stored) {
            router.push('/writer/login');
            return;
        }
        const u = JSON.parse(stored);
        setUser(u);
        loadSubmissions(u.id);
    }, [router]);

    const loadSubmissions = async (authorId: string) => {
        const res = await fetch(`/api/submissions?authorId=${authorId}`);
        const data = await res.json();
        setSubmissions(Array.isArray(data) ? data : []);
    };

    const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const handleLogout = () => {
        localStorage.removeItem('vc_token');
        localStorage.removeItem('vc_user');
        router.push('/');
    };

    if (!user) return null;

    return (
        <>
            <Navigation />
            <div className="writer-dashboard">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', marginTop: '1rem' }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>
                            Writer Dashboard
                        </h1>
                        <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.3rem' }}>
                            Welcome back, <span className="text-gold">{user.name}</span>
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.8rem' }}>
                        <Link href="/writer/submit" className="btn btn-primary">+ Submit New Story</Link>
                        <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
                    <div className="stat-card gold">
                        <p className="stat-label">Total Submissions</p>
                        <p className="stat-value">{submissions.length}</p>
                    </div>
                    <div className="stat-card purple">
                        <p className="stat-label">Pending Review</p>
                        <p className="stat-value">{submissions.filter(s => s.status === 'PENDING').length}</p>
                    </div>
                    <div className="stat-card" style={{ borderColor: 'rgba(46,204,113,0.3)' }}>
                        <p className="stat-label">Approved</p>
                        <p className="stat-value" style={{ color: '#2ecc71' }}>{submissions.filter(s => s.status === 'APPROVED').length}</p>
                    </div>
                </div>

                {/* Submissions list */}
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.2rem' }}>
                    Your Submissions
                </h2>

                {submissions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                        <p className="text-secondary" style={{ marginBottom: '1rem' }}>You haven&apos;t submitted any stories yet.</p>
                        <Link href="/writer/submit" className="btn btn-primary">Submit Your First Story</Link>
                    </div>
                ) : (
                    submissions.map(s => (
                        <div key={s.id} className="submission-card">
                            <div className="submission-header">
                                <h3 className="submission-title">{s.title}</h3>
                                <span className={`status-badge status-${s.status.toLowerCase()}`}>{s.status}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                <span>{s.categoryName || 'Uncategorized'}</span>
                                <span>Submitted {formatDate(s.createdAt)}</span>
                            </div>
                            {s.feedback && (
                                <div style={{ marginTop: '0.8rem', padding: '0.8rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', borderLeft: '3px solid var(--accent-gold)' }}>
                                    <strong className="text-gold">Editor Feedback: </strong>
                                    <span className="text-secondary">{s.feedback}</span>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
            <Footer />
        </>
    );
}
