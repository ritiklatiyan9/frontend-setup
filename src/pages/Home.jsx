import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PropertySection from '../components/PropertySection';
import mainVideo from "../assets/compressed/main-web.mp4";
import TestimonialSection from '@/components/Testimonials';
import Videodesign from '../components/hero4';
import SmoothScroll from '@/components/SmoothScroll';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import ParallaxMarquee from '@/components/ParallaxMarquee';
import ScrollTextReveal from '@/components/ScrollTextReveal';
import ParallaxAmenities from '@/components/ParallaxAmenities';
import ParallaxCTA from '@/components/ParallaxCTA';

// ====== 3. MAIN PAGE COMPONENT ======
const HeroSection = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 768px)').matches;
  });
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top on every reload/mount
    window.scrollTo(0, 0);

    // Prevent browser from restoring scroll position
    if (window.history.scrollRestoration) {
      window.history.scrollRestoration = 'manual';
    }

    // Safety timeout: Ensure intro is removed even if animation events fail
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 6000);

    // Reset scroll restoration on unmount (optional but cleaner)
    return () => {
      clearTimeout(timer);
      if (window.history.scrollRestoration) {
        window.history.scrollRestoration = 'auto';
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const onChange = (event) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    }

    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  return (
    <SmoothScroll>
      <ScrollProgressBar />
      {/* Main wrapper. Note: Main wrapper par kabhi 'overflow-hidden' mat lagana warna 'sticky' kaam nahi karega. */}
      <main className="relative w-full bg-black">

        {/* ======= REDESIGNED HERO SECTION ======= */}
        {/* Lighter overlays so the background video stays clearly visible while
            the hero copy remains readable. Cinematic UI: status pills top-left,
            location chip top-right, stat ribbon under the CTA, decorative
            corner brackets. */}
        <section className="relative h-[100svh] min-h-[100svh] w-full overflow-hidden bg-black z-10">

          {/* 1. BACKGROUND VIDEO — much more visible */}
          <div className="absolute inset-0 z-0 bg-black">
            <video
              src={mainVideo}
              className="h-full w-full object-cover mobile-stable-layer"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
            />
            {/* Light vertical wash — readable copy without burying the video */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/75 pointer-events-none" />
            {/* Edge vignette */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.55) 100%)' }} />
            {/* Centered text-area darkening — protects copy on bright frames */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 45% at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 35%, transparent 70%)' }} />
            {/* Faint gold tint at the very top */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,154,90,0.18)_0%,transparent_45%)] pointer-events-none" />
          </div>

          {/* 2. CINEMATIC KEYHOLE INTRO (unchanged) */}
          <AnimatePresence>
            {showIntro && !isMobile && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
              >
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: [1, 1, 25], opacity: [1, 1, 0] }}
                  transition={{
                    duration: 5,
                    times: [0, 0.1, 1],
                    ease: [0.65, 0, 0.35, 1]
                  }}
                  onAnimationComplete={() => setShowIntro(false)}
                  className="absolute top-1/2 left-1/2 flex items-center justify-center w-0 h-0"
                >
                  <svg width="10000" height="10000" viewBox="0 0 10000 10000" className="absolute">
                    <path
                      fill="#0C120F"
                      fillRule="evenodd"
                      d="M0,0 L10000,0 L10000,10000 L0,10000 Z M5000,4830 A 85 85 0 0 0 4915 4915 C 4915 4970 4945 4995 4950 5030 L 4930 5170 L 5070 5170 L 5050 5030 C 5055 4995 5085 4970 5085 4915 A 85 85 0 0 0 5000 4830 Z"
                    />
                  </svg>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 4, times: [0, 0.1, 0.65, 0.8] }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[220px] flex flex-col items-center text-center z-50 w-full px-4"
                >
                  <h2 className="text-[#E0E0E0] text-xs sm:text-[13px] tracking-[0.25em] uppercase font-medium leading-[2]">
                    Unlock the true potential of your<br />multi-family real estate investment
                  </h2>
                  <div className="mt-6 text-[#B49A5A]">
                    <svg width="45" height="18" viewBox="0 0 60 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M 10 2 L 18 10 L 10 18 L 2 10 Z" />
                      <path d="M 10 6 L 14 10 L 10 14 L 6 10 Z" />
                      <path d="M 18 10 L 54 10" />
                      <path d="M 40 10 L 40 15 L 45 15 L 45 10" />
                      <path d="M 49 10 L 49 15 L 54 15 L 54 10" />
                    </svg>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3. CORNER BRACKETS — cinematic frame markers */}
          <div className="pointer-events-none absolute inset-6 sm:inset-10 z-10 hidden md:block">
            <div className="absolute top-0 left-0 w-8 h-8 border-l border-t border-[#B49A5A]/45" />
            <div className="absolute top-0 right-0 w-8 h-8 border-r border-t border-[#B49A5A]/45" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-l border-b border-[#B49A5A]/45" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-r border-b border-[#B49A5A]/45" />
          </div>

          {/* 4. TOP META BAR — status pills + location chip */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5 }}
            className="absolute top-6 sm:top-10 left-0 right-0 z-20 px-4 sm:px-12 md:px-16 flex items-center justify-between gap-3"
          >
            {/* Left — status pills */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#B49A5A]/40 bg-black/35 backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 text-[9px] sm:text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.28em] font-bold text-[#E8D08E]">
                <span className="relative flex w-1.5 h-1.5">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-[#22c55e] opacity-75 animate-ping" />
                  <span className="relative inline-flex rounded-full w-1.5 h-1.5 bg-[#22c55e]" />
                </span>
                Live · 4
              </span>
            </div>

            {/* Right — location chip (compact on mobile) */}
            <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/15 bg-black/25 backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 text-[9px] sm:text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.28em] font-bold text-white/75 whitespace-nowrap">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#B49A5A]"><path d="M12 22s-8-7.5-8-13a8 8 0 0 1 16 0c0 5.5-8 13-8 13z" /><circle cx="12" cy="9" r="2.5" /></svg>
              <span className="sm:hidden">Western UP</span>
              <span className="hidden sm:inline">Shamli · Meerut · Western UP</span>
            </span>
          </motion.div>

          {/* 5. MAIN HERO CONTENT */}
          <div className="relative z-10 flex h-full flex-col justify-center items-center px-4 sm:px-8 md:px-14 text-white">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.8 }}
              className="mb-5 sm:mb-7 inline-flex items-center gap-2 sm:gap-3"
            >
              <span className="h-[1px] w-6 sm:w-10 bg-[#B49A5A]" />
              <span className="text-[#E8D08E] text-[9px] sm:text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.4em] font-bold whitespace-nowrap">
                Welcome to Defence Garden
              </span>
              <span className="h-[1px] w-6 sm:w-10 bg-[#B49A5A]" />
            </motion.div>

            <motion.h1
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.2, delay: 2, ease: 'easeOut' }}
              className="font-serif font-black leading-[0.95] text-white text-center tracking-tight"
              style={{ textShadow: isMobile ? '0 2px 6px rgba(0,0,0,0.85)' : '0 4px 30px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)' }}
            >
              <span className="block text-2xl md:text-5xl text-white font-normal italic" style={{ textShadow: isMobile ? '0 1px 4px rgba(0,0,0,0.9)' : '0 3px 20px rgba(0,0,0,0.85), 0 1px 4px rgba(0,0,0,0.6)' }}>
                Luxury Living at
              </span>
              <span
                className="block mt-3 whitespace-nowrap text-[clamp(30px,9vw,46px)] md:text-8xl bg-gradient-to-b from-white via-white to-[#E8D08E] bg-clip-text text-transparent pb-2"
                style={{ filter: isMobile ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.85))' : 'drop-shadow(0 6px 24px rgba(0,0,0,0.75))' }}
              >
                Defence Garden
              </span>
            </motion.h1>

            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.2, delay: 3.1, ease: 'easeOut' }}
              className="mt-8 flex flex-col items-center gap-7 w-full max-w-2xl px-4"
            >
              <p
                className="text-[11px] sm:text-[13px] md:text-[14px] tracking-[0.18em] sm:tracking-[0.22em] uppercase text-white leading-[1.9] font-semibold text-center"
                style={{ textShadow: '0 2px 12px rgba(0,0,0,0.85), 0 1px 4px rgba(0,0,0,0.6)' }}
              >
                Premium residential plots surrounded by nature.
                Build your dream home in a peaceful, well-planned township.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => navigate('/ourproject')}
                  className="group inline-flex items-center justify-center gap-2.5 bg-[#B49A5A] text-black px-6 sm:px-8 py-3.5 sm:py-4 text-[10px] sm:text-[11px] md:text-[12px] tracking-[0.2em] sm:tracking-[0.22em] uppercase font-bold transition-all duration-300 hover:bg-[#d4b96a] active:scale-[0.97] shadow-[0_15px_40px_rgba(180,154,90,0.35)] whitespace-nowrap"
                >
                  View Available Plots
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform group-hover:translate-x-1"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </button>
                <button
                  onClick={() => navigate('/about')}
                  className="group inline-flex items-center justify-center gap-2 border border-white/40 bg-white/[0.04] backdrop-blur-sm px-6 sm:px-8 py-3.5 sm:py-4 text-[10px] sm:text-[11px] md:text-[12px] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-white font-bold transition-all duration-300 hover:bg-white/15 whitespace-nowrap"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#E8D08E]"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" /></svg>
                  Watch Story
                </button>
              </div>
            </motion.div>
          </div>

          {/* 6. BOTTOM STAT RIBBON — hidden on small screens to avoid overlapping the CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 3.5 }}
            className="hidden sm:block absolute bottom-24 left-0 right-0 z-10 px-4 sm:px-10"
          >
            <div className="mx-auto max-w-3xl flex items-center justify-center divide-x divide-white/15 rounded-full border border-white/10 bg-black/35 backdrop-blur-md px-4 py-3">
              {[
                { v: '5,000+', l: 'Plots Delivered' },
                { v: '20+', l: 'Years of Trust' },
                { v: '11', l: 'Townships' },
                { v: '4.8★', l: 'Buyer Rating' },
              ].map((s) => (
                <div key={s.l} className="flex-1 text-center px-3 sm:px-5">
                  <p className="font-serif text-[#E8D08E] text-base sm:text-lg leading-none">{s.v}</p>
                  <p className="mt-1 text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-white/45 font-bold">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 7. SCROLL CUE */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 3.7 }}
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          >
            <span className="text-white/40 text-[9px] tracking-[0.35em] uppercase font-bold">Scroll</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="w-5 h-8 border border-white/20 rounded-full flex items-start justify-center pt-1.5"
            >
              <div className="w-1 h-1.5 bg-[#B49A5A] rounded-full" />
            </motion.div>
          </motion.div>

          {/* Soft bottom fade for transition into next section */}
          <div className="absolute bottom-0 z-[5] h-32 w-full bg-gradient-to-t from-black to-transparent pointer-events-none" />
        </section>

        {/* ======= REDESIGNED PAGE FLOW ======= */}
        <ParallaxMarquee />
        <PropertySection />
        <Videodesign />
        <ScrollTextReveal />
       
    
      
      

      </main>
    </SmoothScroll>
  );
};

export default HeroSection;
