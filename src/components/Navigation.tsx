'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Navigation() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isActive = (path: string) => pathname === path;

    return (
        <nav className="nav" style={scrolled ? { background: 'rgba(10,10,10,0.95)' } : {}}>
            <div className="nav-inner">
                <Link href="/" className="nav-logo">
                    VANGUARD <span className="nav-logo-accent">CITY</span>
                </Link>

                <button className="nav-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <ul className={`nav-links ${mobileOpen ? 'open' : ''}`}>
                    <li><Link href="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link></li>
                    <li><Link href="/category/entertainment" className={`nav-link ${pathname.includes('entertainment') ? 'active' : ''}`}>Entertainment</Link></li>
                    <li><Link href="/category/music-news" className={`nav-link ${pathname.includes('music-news') ? 'active' : ''}`}>Music</Link></li>
                    <li><Link href="/category/fashion" className={`nav-link ${pathname.includes('fashion') ? 'active' : ''}`}>Fashion</Link></li>
                    <li><Link href="/writers" className={`nav-link ${isActive('/writers') ? 'active' : ''}`}>Writers</Link></li>
                    <li><Link href="/writer/submit" className="nav-cta">Submit a Story</Link></li>
                </ul>
            </div>
        </nav>
    );
}
