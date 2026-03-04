'use client';

export default function NewsletterSection() {
    return (
        <div className="newsletter-section">
            <h2 className="newsletter-title">Stay in the <span className="text-gold">Loop</span></h2>
            <p className="newsletter-subtitle">Get the latest in entertainment, music, and fashion delivered to your inbox weekly.</p>
            <form className="newsletter-form" onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing!'); }}>
                <input type="email" placeholder="Enter your email" className="newsletter-input" required />
                <button type="submit" className="newsletter-btn">Subscribe</button>
            </form>
        </div>
    );
}
