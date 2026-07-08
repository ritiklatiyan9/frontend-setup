import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Per-route document titles + descriptions for SEO. Project pages fall back
// to the base title (their own hero content carries the specifics).
const BASE_TITLE = 'Defence Garden — Premium Plotted Townships in Shamli, Meerut & Budhana';
const PAGE_META = {
  '/': { title: BASE_TITLE, desc: 'Premium plotted residential townships across Shamli, Meerut & Budhana — clear titles, gated colonies, and 20+ years of trust.' },
  '/about': { title: 'About Us | Defence Garden', desc: 'Since 2006 in Meerut — the story, founder, and eleven colonies behind Defence Garden and River Green.' },
  '/ourproject': { title: 'Our Colonies | Defence Garden', desc: 'Explore all Defence Garden townships — River Green Shamli, Defence Garden Phase 1 & 2, and colonies across Meerut and Budhana.' },
  '/gallery': { title: 'Photo Gallery | Defence Garden', desc: 'On-site photos from every Defence Garden colony — gates, greens, roads, and homes across Shamli, Meerut and Budhana.' },
  '/investment': { title: 'Investment | Defence Garden', desc: 'Plot investment in the Shamli–Meerut belt — verified titles, infrastructure-first townships, and long-term growth.' },
  '/contact': { title: 'Contact Us | Defence Garden', desc: 'Book a free site visit with pickup. Call +91 9389925497 or visit our office at VADHEH, Shamli Rd, Shamli, UP 247776.' },
};

/**
 * MainLayout Component
 *
 * Provides a consistent layout wrapper for all pages: Navbar, the current
 * page via Outlet, and Footer. Also stamps per-route <title> and
 * meta-description so each page indexes with its own snippet.
 */
export default function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = PAGE_META[pathname] ?? { title: BASE_TITLE };
    document.title = meta.title;
    if (meta.desc) {
      const tag = document.querySelector('meta[name="description"]');
      if (tag) tag.setAttribute('content', meta.desc);
    }
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Navbar - persistent across all pages */}
      <Navbar />

      {/* Main content area - renders the current page */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer - persistent across all pages */}
      <Footer />
    </div>
  );
}
