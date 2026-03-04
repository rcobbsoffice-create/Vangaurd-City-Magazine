import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vanguard City Magazine — Entertainment, Music & Fashion News",
  description: "Vanguard City Magazine is your premier source for entertainment news, music coverage, and fashion trends. Featuring bold storytelling and fresh perspectives.",
  keywords: ["entertainment news", "music news", "fashion", "culture", "magazine", "vanguard city"],
  authors: [{ name: "Vanguard City Magazine" }],
  openGraph: {
    type: "website",
    siteName: "Vanguard City Magazine",
    title: "Vanguard City Magazine — Entertainment, Music & Fashion News",
    description: "Your premier source for entertainment news, music coverage, and fashion trends.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vanguard City Magazine",
    description: "Entertainment, Music & Fashion News",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "news_keywords": "entertainment, music, fashion, culture, celebrity, concerts",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Vanguard City Magazine",
              url: "https://vanguardcitymagazine.com",
              logo: "https://vanguardcitymagazine.com/logo.png",
              description: "Premier source for entertainment, music, and fashion news.",
              sameAs: [],
            }),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
