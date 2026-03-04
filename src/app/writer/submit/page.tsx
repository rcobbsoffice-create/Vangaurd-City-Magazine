'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

interface Category {
    id: string;
    name: string;
    slug: string;
}

export default function WriterSubmitPage() {
    const [user, setUser] = useState<{ id: string; name: string } | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        const stored = localStorage.getItem('vc_user');
        if (!stored) {
            router.push('/writer/login');
            return;
        }
        setUser(JSON.parse(stored));
        fetch('/api/categories').then(r => r.json()).then(data => {
            if (Array.isArray(data)) setCategories(data);
        });
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const res = await fetch('/api/submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    excerpt,
                    content,
                    coverImage,
                    categoryId,
                    authorId: user?.id,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Submission failed');
                setSubmitting(false);
                return;
            }

            setSuccess(true);
        } catch {
            setError('Network error. Please try again.');
        }
        setSubmitting(false);
    };

    if (!user) return null;

    if (success) {
        return (
            <>
                <Navigation />
                <div className="writer-dashboard" style={{ textAlign: 'center', paddingTop: '6rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, marginBottom: '0.8rem' }}>
                        Story Submitted!
                    </h1>
                    <p className="text-secondary" style={{ maxWidth: 450, margin: '0 auto 2rem', lineHeight: 1.7 }}>
                        Thank you, {user.name}! Your story has been submitted for editorial review. You&apos;ll be able to track its status on your dashboard.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link href="/writer" className="btn btn-primary">Go to Dashboard</Link>
                        <button onClick={() => { setSuccess(false); setTitle(''); setExcerpt(''); setContent(''); setCoverImage(''); setCategoryId(''); }} className="btn btn-secondary">Submit Another</button>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navigation />
            <div className="writer-dashboard">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', marginTop: '1rem' }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>
                            Submit a <span className="text-gold">Story</span>
                        </h1>
                        <p className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.3rem' }}>
                            Share your perspective with the Vanguard City audience
                        </p>
                    </div>
                    <Link href="/writer" className="btn btn-secondary">← Dashboard</Link>
                </div>

                {error && <div className="login-error">{error}</div>}

                <form onSubmit={handleSubmit} style={{ maxWidth: '800px' }}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="sub-title">Headline</label>
                        <input id="sub-title" className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Your story headline" required />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="sub-excerpt">Summary</label>
                        <input id="sub-excerpt" className="form-input" value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Brief summary of your story (1-2 sentences)" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="sub-category">Category</label>
                            <select id="sub-category" className="form-select" value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
                                <option value="">Select category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label" htmlFor="sub-cover">Cover Image URL</label>
                            <input id="sub-cover" className="form-input" value={coverImage} onChange={e => setCoverImage(e.target.value)} placeholder="https://images.unsplash.com/..." />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Your Story</label>
                        <div className="editor-toolbar">
                            <button type="button" className="editor-btn" onClick={() => setContent(content + '\n<h2>Subheading</h2>\n')}>H2</button>
                            <button type="button" className="editor-btn" onClick={() => setContent(content + '\n<p>New paragraph</p>\n')}>P</button>
                            <button type="button" className="editor-btn" onClick={() => setContent(content + '<strong>bold</strong>')}>B</button>
                            <button type="button" className="editor-btn" onClick={() => setContent(content + '<em>italic</em>')}>I</button>
                            <button type="button" className="editor-btn" onClick={() => setContent(content + '\n<blockquote>Quote</blockquote>\n')}>Quote</button>
                        </div>
                        <textarea
                            className="form-textarea"
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            placeholder="Write your story here using HTML tags for formatting...&#10;&#10;<p>Start with your opening paragraph...</p>&#10;&#10;<h2>Add subheadings for structure</h2>&#10;&#10;<p>Continue your story...</p>"
                            style={{ minHeight: '350px', borderRadius: '0 0 var(--radius-sm) var(--radius-sm)', marginTop: 0, borderTop: 'none' }}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit for Review'}
                        </button>
                        <span className="text-muted" style={{ fontSize: '0.8rem' }}>Your story will be reviewed by our editorial team</span>
                    </div>
                </form>
            </div>
            <Footer />
        </>
    );
}
