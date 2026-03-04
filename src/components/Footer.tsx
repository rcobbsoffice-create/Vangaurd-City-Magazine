import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-brand">
                    <h3>VANGUARD <span className="text-gold">CITY</span></h3>
                    <p>Your premier destination for entertainment, music, and fashion news. Bold storytelling. Fresh perspectives. Culture-defining coverage.</p>
                </div>
                <div className="footer-col">
                    <h4>Categories</h4>
                    <ul>
                        <li><Link href="/category/entertainment">Entertainment</Link></li>
                        <li><Link href="/category/music-news">Music News</Link></li>
                        <li><Link href="/category/fashion">Fashion</Link></li>
                    </ul>
                </div>
                <div className="footer-col">
                    <h4>Magazine</h4>
                    <ul>
                        <li><Link href="/writers">Our Writers</Link></li>
                        <li><Link href="/writer/submit">Submit a Story</Link></li>
                        <li><Link href="/writer/register">Become a Writer</Link></li>
                    </ul>
                </div>
                <div className="footer-col">
                    <h4>Admin</h4>
                    <ul>
                        <li><Link href="/admin">Dashboard</Link></li>
                        <li><Link href="/admin/login">Admin Login</Link></li>
                    </ul>
                </div>
            </div>
            <div className="footer-bottom">
                <span>&copy; {new Date().getFullYear()} Vanguard City Magazine. All rights reserved.</span>
                <span>Built with vision.</span>
            </div>
        </footer>
    );
}
