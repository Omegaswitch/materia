import { IM_Fell_English } from 'next/font/google';
import { site, origin } from '../content';
import './globals.css';
import NoPageZoom from '../components/NoPageZoom';

// Stand-in for the reference face. Swap here (next/font/google, or next/font/local with files in public/fonts/).
const text = IM_Fell_English({ weight: '400', subsets: ['latin'], variable: '--f-text' });

// Link previews (Discord, iMessage, Slack, X): Open Graph tags plus app/opengraph-image.jpg.

export const metadata = {
  metadataBase: new URL(origin),
  title: site.title,
  description: site.description,
  openGraph: { type: 'website', siteName: site.title, title: site.title, description: site.description, url: '/', locale: 'en_GB' },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
};
// Discord colours the embed's side bar with theme-color: Pantone 7592 C.
// The page does not zoom (NoPageZoom covers iOS, which ignores the tag); the pictures have their own zoom.
export const viewport = { themeColor: '#8b453a', width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={text.variable}>
      <head>
        {/* A refresh always lands at the top of the page (no restored scroll, no #anchor jump); a shared #link still works on first visit.
            Entrance states only apply while JS runs. If the app has not started within 4 s (blocked or failed chunks), they are dropped so nothing stays hidden. */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__live)d.classList.remove('js')},4000);"
          + "history.scrollRestoration='manual';var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];"
          + "if(n&&n.type==='reload'){if(location.hash)history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)}" }} />
      </head>
      <body><NoPageZoom />{children}</body>
    </html>
  );
}
