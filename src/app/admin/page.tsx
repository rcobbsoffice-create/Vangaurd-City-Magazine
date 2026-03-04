'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Article {
    id: string;
    title: string;
    slug: string;
    status: string;
    featured: boolean;
    categoryName: string;
    authorName: string;
    publishedAt: string | null;
    createdAt: string;
}

interface Submission {
    id: string;
    title: string;
    status: string;
    authorName: string;
    categoryName: string;
    createdAt: string;
}

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [articles, setArticles] = useState<Article[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [categories, setCategories] = useState<{ id: string; name: string; slug: string; description: string; color: string }[]>([]);
    const [user, setUser] = useState<{ name: string; role: string } | null>(null);
    const router = useRouter();

    useEffect(() => {
        const stored = localStorage.getItem('vc_user');
        if (!stored) {
            router.push('/admin/login');
            return;
        }
        const u = JSON.parse(stored);
        if (u.role !== 'ADMIN') {
            router.push('/admin/login');
            return;
        }
        setUser(u);
        loadData();
    }, [router]);

    const loadData = async () => {
        const [artRes, subRes, catRes] = await Promise.all([
            fetch('/api/articles?status=ALL').then(r => r.json()).catch(() => []),
            fetch('/api/submissions').then(r => r.json()).catch(() => []),
            fetch('/api/categories').then(r => r.json()).catch(() => []),
        ]);
        // For articles, get ALL articles regardless of status
        const allArticlesRes = await fetch('/api/articles?status=PUBLISHED').then(r => r.json()).catch(() => []);
        const draftArticlesRes = await fetch('/api/articles?status=DRAFT').then(r => r.json()).catch(() => []);
        setArticles([...allArticlesRes, ...draftArticlesRes]);
        setSubmissions(Array.isArray(subRes) ? subRes : []);
        setCategories(Array.isArray(catRes) ? catRes : []);
    };

    const handleDeleteArticle = async (slug: string) => {
        if (!confirm('Delete this article?')) return;
        await fetch(`/api/articles/${slug}`, { method: 'DELETE' });
        loadData();
    };

    const handleToggleFeatured = async (slug: string, featured: boolean) => {
        await fetch(`/api/articles/${slug}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ featured: !featured }),
        });
        loadData();
    };

    const handleToggleStatus = async (slug: string, status: string) => {
        const newStatus = status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
        await fetch(`/api/articles/${slug}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });
        loadData();
    };

    const handleSubmissionAction = async (submissionId: string, action: string) => {
        const feedback = action === 'reject' ? prompt('Feedback for rejection (optional):') || '' : '';
        await fetch('/api/submissions', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ submissionId, action, feedback }),
        });
        loadData();
    };

    const handleAddCategory = async () => {
        const name = prompt('Category name:');
        if (!name) return;
        const description = prompt('Description:') || '';
        await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description }),
        });
        loadData();
    };

    const handleDeleteCategory = async (id: string) => {
        if (!confirm('Delete this category?')) return;
        await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
        loadData();
    };

    const handleLogout = () => {
        localStorage.removeItem('vc_token');
        localStorage.removeItem('vc_user');
        router.push('/admin/login');
    };

    const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—';

    const pendingCount = submissions.filter(s => s.status === 'PENDING').length;
    const publishedCount = articles.filter(a => a.status === 'PUBLISHED').length;
    const draftCount = articles.filter(a => a.status === 'DRAFT').length;

    if (!user) return null;

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Top bar */}
            <div className="nav" style={{ position: 'fixed' }}>
                <div className="nav-inner">
                    <Link href="/" className="nav-logo">VANGUARD <span className="nav-logo-accent">CITY</span></Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>Welcome, {user.name}</span>
                        <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
                    </div>
                </div>
            </div>

            <div className="admin-layout">
                {/* Sidebar */}
                <aside className="admin-sidebar">
                    <p className="admin-sidebar-title">CMS</p>
                    <ul className="admin-nav">
                        <li className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
                            📊 Dashboard
                        </li>
                        <li className={`admin-nav-item ${activeTab === 'articles' ? 'active' : ''}`} onClick={() => setActiveTab('articles')}>
                            📝 Articles
                        </li>
                        <li className={`admin-nav-item ${activeTab === 'submissions' ? 'active' : ''}`} onClick={() => setActiveTab('submissions')}>
                            📥 Submissions {pendingCount > 0 && <span className="status-badge status-pending" style={{ marginLeft: 'auto' }}>{pendingCount}</span>}
                        </li>
                        <li className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
                            🏷️ Categories
                        </li>
                        <li className={`admin-nav-item ${activeTab === 'newArticle' ? 'active' : ''}`} onClick={() => setActiveTab('newArticle')}>
                            ✏️ New Article
                        </li>
                    </ul>
                    <p className="admin-sidebar-title" style={{ marginTop: '2rem' }}>Quick Links</p>
                    <ul className="admin-nav">
                        <li className="admin-nav-item"><Link href="/" style={{ color: 'inherit' }}>🌐 View Site</Link></li>
                    </ul>
                </aside>

                {/* Main content */}
                <main className="admin-content animate-fadeIn">
                    {/* DASHBOARD TAB */}
                    {activeTab === 'dashboard' && (
                        <>
                            <div className="admin-header">
                                <h1 className="admin-title">Dashboard</h1>
                            </div>

                            <div className="stats-grid">
                                <div className="stat-card gold">
                                    <p className="stat-label">Published Articles</p>
                                    <p className="stat-value">{publishedCount}</p>
                                </div>
                                <div className="stat-card purple">
                                    <p className="stat-label">Draft Articles</p>
                                    <p className="stat-value">{draftCount}</p>
                                </div>
                                <div className="stat-card red">
                                    <p className="stat-label">Pending Submissions</p>
                                    <p className="stat-value">{pendingCount}</p>
                                </div>
                                <div className="stat-card orange">
                                    <p className="stat-label">Categories</p>
                                    <p className="stat-value">{categories.length}</p>
                                </div>
                            </div>

                            {/* Recent articles */}
                            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', marginTop: '2rem' }}>Recent Articles</h3>
                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th></tr></thead>
                                    <tbody>
                                        {articles.slice(0, 5).map(a => (
                                            <tr key={a.id}>
                                                <td style={{ fontWeight: 500 }}>{a.title.substring(0, 50)}{a.title.length > 50 ? '...' : ''}</td>
                                                <td className="text-muted">{a.categoryName}</td>
                                                <td><span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span></td>
                                                <td className="text-muted">{formatDate(a.publishedAt || a.createdAt)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* ARTICLES TAB */}
                    {activeTab === 'articles' && (
                        <>
                            <div className="admin-header">
                                <h1 className="admin-title">Articles</h1>
                                <button className="btn btn-primary" onClick={() => setActiveTab('newArticle')}>+ New Article</button>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead><tr><th>Title</th><th>Category</th><th>Author</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {articles.map(a => (
                                            <tr key={a.id}>
                                                <td style={{ fontWeight: 500, maxWidth: '250px' }}>{a.title.substring(0, 45)}{a.title.length > 45 ? '...' : ''}</td>
                                                <td className="text-muted">{a.categoryName}</td>
                                                <td className="text-muted">{a.authorName}</td>
                                                <td><span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span></td>
                                                <td>
                                                    <button className={`btn btn-sm ${a.featured ? 'btn-primary' : 'btn-secondary'}`} onClick={() => handleToggleFeatured(a.slug, a.featured)}>
                                                        {a.featured ? '★ Featured' : '☆'}
                                                    </button>
                                                </td>
                                                <td style={{ display: 'flex', gap: '0.4rem' }}>
                                                    <button className="btn btn-sm btn-secondary" onClick={() => handleToggleStatus(a.slug, a.status)}>
                                                        {a.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                                                    </button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteArticle(a.slug)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                        {articles.length === 0 && <tr><td colSpan={6} className="text-center text-muted">No articles yet</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* SUBMISSIONS TAB */}
                    {activeTab === 'submissions' && (
                        <>
                            <div className="admin-header">
                                <h1 className="admin-title">Writer Submissions</h1>
                            </div>

                            {submissions.length === 0 ? (
                                <p className="text-muted">No submissions yet.</p>
                            ) : (
                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                                        <tbody>
                                            {submissions.map(s => (
                                                <tr key={s.id}>
                                                    <td style={{ fontWeight: 500, maxWidth: '250px' }}>{s.title.substring(0, 45)}{s.title.length > 45 ? '...' : ''}</td>
                                                    <td className="text-muted">{s.authorName}</td>
                                                    <td className="text-muted">{s.categoryName}</td>
                                                    <td><span className={`status-badge status-${s.status.toLowerCase()}`}>{s.status}</span></td>
                                                    <td className="text-muted">{formatDate(s.createdAt)}</td>
                                                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                                                        {s.status === 'PENDING' && (
                                                            <>
                                                                <button className="btn btn-sm btn-success" onClick={() => handleSubmissionAction(s.id, 'approve')}>Approve</button>
                                                                <button className="btn btn-sm btn-danger" onClick={() => handleSubmissionAction(s.id, 'reject')}>Reject</button>
                                                            </>
                                                        )}
                                                        {s.status !== 'PENDING' && <span className="text-muted" style={{ fontSize: '0.8rem' }}>Reviewed</span>}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}

                    {/* CATEGORIES TAB */}
                    {activeTab === 'categories' && (
                        <>
                            <div className="admin-header">
                                <h1 className="admin-title">Categories</h1>
                                <button className="btn btn-primary" onClick={handleAddCategory}>+ Add Category</button>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead><tr><th>Name</th><th>Slug</th><th>Description</th><th>Articles</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {categories.map(c => (
                                            <tr key={c.id}>
                                                <td style={{ fontWeight: 500 }}>{c.name}</td>
                                                <td className="text-muted">{c.slug}</td>
                                                <td className="text-muted" style={{ maxWidth: '300px' }}>{c.description}</td>
                                                <td>{articles.filter(a => a.categoryName === c.name).length}</td>
                                                <td>
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteCategory(c.id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* NEW ARTICLE TAB */}
                    {activeTab === 'newArticle' && (
                        <NewArticleForm categories={categories} onSaved={() => { loadData(); setActiveTab('articles'); }} />
                    )}
                </main>
            </div>
        </div>
    );
}

function NewArticleForm({ categories, onSaved }: { categories: { id: string; name: string }[]; onSaved: () => void }) {
    const [title, setTitle] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [tags, setTags] = useState('');
    const [status, setStatus] = useState('DRAFT');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const stored = localStorage.getItem('vc_user');
            const user = stored ? JSON.parse(stored) : null;

            const res = await fetch('/api/articles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    excerpt,
                    content,
                    coverImage,
                    categoryId,
                    authorId: user?.id || '',
                    status,
                    featured: false,
                    tags: tags.split(',').map(t => t.trim()).filter(Boolean),
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Failed to save');
                setSaving(false);
                return;
            }

            onSaved();
        } catch {
            setError('Network error');
        }
        setSaving(false);
    };

    return (
        <>
            <div className="admin-header">
                <h1 className="admin-title">New Article</h1>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleSubmit} style={{ maxWidth: '800px' }}>
                <div className="form-group">
                    <label className="form-label" htmlFor="article-title">Title</label>
                    <input id="article-title" className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Article title" required />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="article-excerpt">Excerpt</label>
                    <input id="article-excerpt" className="form-input" value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Brief summary..." />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="article-category">Category</label>
                        <select id="article-category" className="form-select" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                            <option value="">Select category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="article-status">Status</label>
                        <select id="article-status" className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                            <option value="DRAFT">Draft</option>
                            <option value="PUBLISHED">Published</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="cover-image">Cover Image URL</label>
                    <input id="cover-image" className="form-input" value={coverImage} onChange={e => setCoverImage(e.target.value)} placeholder="https://images.unsplash.com/..." />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="article-tags">Tags (comma separated)</label>
                    <input id="article-tags" className="form-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="music, culture, news" />
                </div>

                <div className="form-group">
                    <label className="form-label">Content (HTML)</label>
                    <div className="editor-toolbar">
                        <button type="button" className="editor-btn" onClick={() => setContent(content + '<h2></h2>')}>H2</button>
                        <button type="button" className="editor-btn" onClick={() => setContent(content + '<p></p>')}>P</button>
                        <button type="button" className="editor-btn" onClick={() => setContent(content + '<strong></strong>')}>B</button>
                        <button type="button" className="editor-btn" onClick={() => setContent(content + '<em></em>')}>I</button>
                        <button type="button" className="editor-btn" onClick={() => setContent(content + '<blockquote></blockquote>')}>Quote</button>
                    </div>
                    <textarea
                        className="form-textarea"
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="<p>Article content goes here...</p>"
                        style={{ minHeight: '300px', borderRadius: '0 0 var(--radius-sm) var(--radius-sm)', marginTop: 0, borderTop: 'none' }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : status === 'PUBLISHED' ? 'Publish Article' : 'Save Draft'}
                    </button>
                </div>
            </form>
        </>
    );
}
