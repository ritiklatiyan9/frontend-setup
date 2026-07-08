import React, { useEffect, useRef, useState, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import { MapPin, ArrowLeft, X, ChevronLeft, ChevronRight, Trees, ShieldCheck, Droplets, Zap, Car, Landmark, Phone, Mail, Map, Fence, Eye, Clock, Sparkles, Award, Compass, ArrowDown, Volume2, VolumeX } from 'lucide-react';
import { projects, loadColonyPhotos } from '@/data/projects';

// Heavy interactive maps — loaded only when their colony is opened.
const RiverGreenMap = React.lazy(() => import('@/maps/RiverGreenMap'));
const DefenceGardenPhase2Map = React.lazy(() => import('@/maps/DefenceGardenPhase2Map'));

// ── Scroll progress bar (fixed across the top) ────────────────────────────────
const ScrollProgress = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-[3px] z-[9000] origin-left bg-gradient-to-r from-[#B49A5A] via-[#d9c28b] to-[#B49A5A] shadow-[0_0_15px_rgba(180,154,90,0.6)]"
            style={{ scaleX }}
        />
    );
};

// ── Element-linked parallax wrapper ───────────────────────────────────────────
const ParallaxLayer = ({ children, range = [0, -100], offset = ['start end', 'end start'], className = '' }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset });
    const y = useTransform(scrollYProgress, [0, 1], range);
    return (
        <motion.div ref={ref} style={{ y }} className={className}>
            {children}
        </motion.div>
    );
};

// ── Reveal-on-scroll wrapper ──────────────────────────────────────────────────
const Reveal = ({ children, delay = 0, y = 40, className = '' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-80px' });
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

// ── Reveal-on-scroll paragraph (single fade) ──────────────────────────────────
// Previous version called useTransform in a loop (one per word), which violates
// the Rules of Hooks and creates dozens of scroll subscribers per paragraph —
// the main cause of /project/:id scroll jank. A single whileInView fade gives
// the same visual intent at a fraction of the cost.
const ScrollWordReveal = ({ text, className = '' }) => (
    <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={className}
    >
        {text}
    </motion.p>
);

// ── Tilt-on-hover card with scroll-linked entrance ────────────────────────────
const TiltCard = ({ children, delay = 0, className = '' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const handleMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: y * -8, y: x * 12 });
    };
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
                transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 200ms ease-out',
                transformStyle: 'preserve-3d',
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

// ── Side-rail section navigator (scroll-linked highlighting) ──────────────────
// ── CTA panel with parallax glow + reveal ────────────────────────────────────
const CtaPanel = ({ navigate }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-100px' });
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const glowX = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);
    const glowY = useTransform(scrollYProgress, [0, 1], ['-10%', '20%']);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-3xl overflow-hidden border border-[#B49A5A]/20 bg-[#0d0d0d]"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-[#B49A5A]/[0.06] via-transparent to-[#B49A5A]/[0.03]" />
            <motion.div
                className="absolute w-[450px] h-[450px] rounded-full pointer-events-none"
                style={{ x: glowX, y: glowY, top: '20%', left: '40%', background: 'radial-gradient(circle, rgba(180,154,90,0.25) 0%, transparent 70%)' }}
            />

            <div className="relative z-10 p-8 md:p-14">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div>
                        <motion.p
                            initial={{ opacity: 0, x: -20 }}
                            animate={inView ? { opacity: 1, x: 0 } : {}}
                            transition={{ duration: 0.6, delay: 0.15 }}
                            className="text-[#B49A5A] uppercase tracking-[0.3em] text-[10px] font-bold mb-3"
                        >
                            Get In Touch
                        </motion.p>
                        <motion.h3
                            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
                            animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
                            transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className="text-2xl md:text-4xl font-serif font-bold text-white mb-3"
                        >
                            Interested in this property?
                        </motion.h3>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={inView ? { opacity: 1 } : {}}
                            transition={{ duration: 0.6, delay: 0.45 }}
                            className="text-white/45 text-sm md:text-base max-w-lg"
                        >
                            Get in touch with our team for pricing, availability, and site visits. We're here to help you find your perfect plot.
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={inView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6, delay: 0.55 }}
                            className="flex flex-col sm:flex-row gap-4 mt-5"
                        >
                            <a href="tel:+919876543210" className="flex items-center gap-2.5 text-[#B49A5A] text-sm hover:text-white transition-colors">
                                <Phone size={14} /> +91 98765 43210
                            </a>
                            <a href="mailto:info@rivergreen.in" className="flex items-center gap-2.5 text-[#B49A5A] text-sm hover:text-white transition-colors">
                                <Mail size={14} /> info@rivergreen.in
                            </a>
                        </motion.div>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={inView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="flex flex-col sm:flex-row gap-3"
                    >
                        <motion.button
                            whileHover={{ y: -3, boxShadow: '0 12px 30px rgba(180,154,90,0.45)' }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => navigate('/contact')}
                            className="bg-[#B49A5A] text-black py-3.5 px-8 rounded-xl font-bold uppercase tracking-widest text-[11px] hover:bg-[#d4b96a] transition-colors whitespace-nowrap"
                        >
                            Inquire Now
                        </motion.button>
                        <motion.button
                            whileHover={{ y: -3 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="bg-white/[0.05] text-white py-3.5 px-8 rounded-xl font-bold uppercase tracking-widest text-[11px] hover:bg-white/[0.1] transition-colors border border-white/10 whitespace-nowrap"
                        >
                            Book A Plot
                        </motion.button>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

// ── Auto-scrolling marquee row of clickable images ───────────────────────────
// Direction 'left' drifts content right→left; 'right' drifts left→right.
// Hovering anywhere in the row pauses it (CSS animation-play-state).
const MarqueeRow = ({ images, direction = 'left', speed = 60, onImageClick, indexOffset = 0, height = 220 }) => {
    const doubled = [...images, ...images];
    const trackClass = direction === 'left' ? 'dg-marquee-left' : 'dg-marquee-right';
    return (
        <div className="dg-marquee group overflow-hidden relative" style={{ maskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)' }}>
            <div
                className={`flex gap-4 w-max ${trackClass}`}
                style={{ animationDuration: `${speed}s` }}
            >
                {doubled.map((img, i) => {
                    const realIndex = indexOffset + (i % images.length);
                    return (
                        <button
                            key={`${i}-${img}`}
                            type="button"
                            onClick={() => onImageClick(realIndex)}
                            className="relative flex-shrink-0 rounded-2xl overflow-hidden border border-white/10 hover:border-[#B49A5A]/40 transition-colors group/tile cursor-pointer"
                            style={{ width: `${Math.round(height * 1.55)}px`, height: `${height}px` }}
                        >
                            <img
                                src={img}
                                alt={`Gallery photo ${realIndex + 1}`}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover/tile:scale-105"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover/tile:bg-black/35 transition-colors duration-300" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/tile:opacity-100 transition-opacity duration-300">
                                <span className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                                    <Eye size={16} className="text-white" />
                                </span>
                            </div>
                            <span className="absolute top-3 left-3 text-[9px] uppercase tracking-[0.3em] font-bold text-white/0 group-hover/tile:text-white/80 transition-colors duration-500">
                                {String(realIndex + 1).padStart(2, '0')}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

// ── Gallery tile with parallax-on-scroll lift + image zoom ───────────────────
const GalleryTile = ({ img, index, featured, onClick }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-40px' });
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.7, delay: (index % 8) * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className={`relative group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.06] ${featured ? 'col-span-2 row-span-2' : ''}`}
            onClick={onClick}
        >
            <motion.img
                src={img}
                alt={`Gallery ${index + 1}`}
                style={{ y: imgY }}
                className={`w-full object-cover transition-transform duration-700 group-hover:scale-110 ${featured ? 'h-full min-h-[280px] md:min-h-[420px]' : 'h-[140px] md:h-[200px]'}`}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <Eye size={16} className="text-white" />
                </div>
            </div>
            <div className="absolute top-3 left-3 text-[9px] uppercase tracking-[0.3em] font-bold text-white/0 group-hover:text-white/70 transition-colors duration-500">
                {String(index + 1).padStart(2, '0')}
            </div>
        </motion.div>
    );
};

// ── Image banner — gentle Y parallax only (no scale, no breathing) ──────────
const ParallaxBanner = ({ image, video, title }) => {
    const ref = useRef(null);
    const videoRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const imgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
    const captionY = useTransform(scrollYProgress, [0, 1], [30, -30]);
    const inView = useInView(ref, { once: true, margin: '-80px' });
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [bannerVisible, setBannerVisible] = useState(false);
    // Sound preference — default ON. Browser still requires the video to be
    // muted at autoplay time; we unmute only once the banner is in view.
    const [soundOn, setSoundOn] = useState(true);

    // One observer for play/pause + visibility (drives both lazy-load + sound).
    useEffect(() => {
        const el = ref.current;
        if (!el || !video) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                const visible = entry.isIntersecting;
                setBannerVisible(visible);
                if (visible) {
                    setVideoLoaded(true);
                    if (videoRef.current) videoRef.current.play().catch(() => { });
                } else if (videoRef.current) {
                    videoRef.current.pause();
                }
            },
            // threshold ~0.4 so sound only fires when the banner is actually on
            // screen, not while it's still 100px below the fold
            { rootMargin: '0px', threshold: 0.4 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [video]);

    // Sync mute state with (visible AND user preference). Browsers only
    // allow programmatic unmute once the user has interacted with the page —
    // scrolling counts on most modern browsers, so by the time the banner is
    // in view the unmute will succeed.
    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        v.muted = !(bannerVisible && soundOn);
    }, [bannerVisible, soundOn, videoLoaded]);

    // Mute hard whenever the user navigates away from this page.
    useEffect(() => {
        return () => {
            if (videoRef.current) videoRef.current.muted = true;
        };
    }, []);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-[55vh] md:h-[70vh] w-full rounded-3xl overflow-hidden border border-white/[0.06] shadow-[0_30px_80px_rgba(0,0,0,0.45)] bg-[#0a0a0a]"
        >
            {/* Poster image — instant paint, also drifts with scroll */}
            <motion.img
                src={image}
                alt={title}
                className="absolute inset-0 w-full h-[112%] object-cover will-change-transform"
                style={{ y: imgY }}
            />

            {/* Optional video overlay — replaces the image when ready.
                Always mounted muted so the browser allows autoplay; the
                muted state is then synced to (in-view AND soundOn) above. */}
            {video && videoLoaded && (
                <video
                    ref={videoRef}
                    src={video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

            {/* Sound toggle — only visible when the banner has a video */}
            {video && (
                <button
                    type="button"
                    onClick={() => setSoundOn((s) => !s)}
                    aria-label={soundOn ? 'Mute video' : 'Unmute video'}
                    className="absolute top-6 right-6 md:top-8 md:right-8 z-10 inline-flex items-center gap-2 px-3 py-2 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-white hover:bg-black/75 hover:border-[#B49A5A]/45 transition-colors"
                >
                    {soundOn ? <Volume2 size={14} className="text-[#E8D08E]" /> : <VolumeX size={14} className="text-white/70" />}
                    <span className="text-[10px] uppercase tracking-[0.25em] font-bold">
                        Sound {soundOn ? 'On' : 'Off'}
                    </span>
                </button>
            )}

            {/* Floating accent line + optional Live Tour badge */}
            <motion.div
                className="absolute top-8 left-8 md:top-10 md:left-10 flex items-center gap-3"
                initial={{ opacity: 0, x: -30 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.3 }}
            >
                <span className="w-12 h-[1px] bg-[#B49A5A]" />
                <span className="text-[#B49A5A] uppercase tracking-[0.4em] text-[10px] font-bold">Premium Township</span>
                {video && (
                    <span className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-[#E8D08E]/40 text-[#E8D08E] text-[9px] uppercase tracking-[0.3em] font-bold">
                        <span className="relative flex w-1.5 h-1.5">
                            <span className="absolute inline-flex w-full h-full rounded-full bg-[#E8D08E] opacity-75 animate-ping" />
                            <span className="relative inline-flex rounded-full w-1.5 h-1.5 bg-[#E8D08E]" />
                        </span>
                        Live Tour
                    </span>
                )}
            </motion.div>

            <motion.div
                className="absolute bottom-0 left-0 right-0 p-6 md:p-12"
                style={{ y: captionY }}
            >
                <motion.h2
                    initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                    animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
                    transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="text-3xl md:text-6xl font-serif font-bold text-white tracking-tight"
                >
                    {title}
                </motion.h2>
                <motion.div
                    className="mt-4 h-[1px] bg-gradient-to-r from-[#B49A5A] via-white/30 to-transparent"
                    initial={{ scaleX: 0 }}
                    animate={inView ? { scaleX: 1 } : {}}
                    transition={{ duration: 1.1, delay: 0.6, ease: 'easeOut' }}
                    style={{ transformOrigin: 'left' }}
                />
            </motion.div>
        </motion.div>
    );
};

// ── Hero — premium two-column layout with featured image ─────────────────────
// Subtle scroll parallax only (translateY + opacity). NO scaling on imagery so
// the eye has a stable focal point.
const HeroSection = ({ project, navigate }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const contentY = useTransform(scrollYProgress, [0, 1], [0, -50]);
    const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
    const orb1Y = useTransform(scrollYProgress, [0, 1], [0, 120]);
    const orb2Y = useTransform(scrollYProgress, [0, 1], [0, -90]);

    const words = (project.title || '').trim().split(' ');
    const accent = words.length > 1 ? words.pop() : '';
    const lead = words.join(' ');

    return (
        <div id="hero" ref={ref} className="relative pt-24 md:pt-32 pb-16 md:pb-24 overflow-hidden">
            {/* Soft ambient layers — no scale, just gentle drift */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,154,90,0.06)_0%,transparent_55%)] pointer-events-none" />
            <motion.div
                className="absolute -top-40 -left-24 w-[460px] h-[460px] rounded-full pointer-events-none blur-3xl"
                style={{ y: orb1Y, background: 'radial-gradient(circle, rgba(180,154,90,0.18) 0%, transparent 70%)' }}
            />
            <motion.div
                className="absolute top-40 right-[-12%] w-[560px] h-[560px] rounded-full pointer-events-none blur-3xl"
                style={{ y: orb2Y, background: 'radial-gradient(circle, rgba(180,154,90,0.10) 0%, transparent 70%)' }}
            />
            {/* Subtle grid pattern for premium texture */}
            <div
                className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(rgba(180,154,90,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(180,154,90,0.5) 1px, transparent 1px)',
                    backgroundSize: '64px 64px',
                }}
            />

            <div className="max-w-[1280px] mx-auto px-4 md:px-8 relative z-10">
                {/* Top row: back button + breadcrumb */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex items-center justify-between mb-10 md:mb-14"
                >
                    <button
                        onClick={() => navigate('/ourproject')}
                        className="group flex items-center gap-2.5 text-white/45 hover:text-[#B49A5A] transition-colors"
                    >
                        <span className="w-8 h-8 rounded-full border border-white/10 group-hover:border-[#B49A5A]/40 flex items-center justify-center transition-colors">
                            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                        </span>
                        <span className="uppercase tracking-[0.25em] text-[10px] font-bold">Back to Projects</span>
                    </button>
                    <div className="hidden md:flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/30 font-bold">
                        <span>Portfolio</span>
                        <span className="text-white/20">/</span>
                        <span className="text-[#B49A5A]">Township #{String(project.id).padStart(2, '0')}</span>
                    </div>
                </motion.div>

                {/* Full-width hero — text only, centered emphasis */}
                <motion.div
                    className="w-full"
                    style={{ y: contentY, opacity: contentOpacity }}
                >
                    {/* Status row */}
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="flex flex-wrap items-center gap-3 mb-8"
                    >
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#B49A5A]/10 border border-[#B49A5A]/25 text-[#B49A5A] text-[10px] uppercase tracking-[0.25em] font-bold">
                            <span className="relative flex w-1.5 h-1.5">
                                <span className="absolute inline-flex w-full h-full rounded-full bg-[#B49A5A] opacity-70 animate-ping" />
                                <span className="relative inline-flex rounded-full w-1.5 h-1.5 bg-[#B49A5A]" />
                            </span>
                            {project.status}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-white/40 text-[10px] uppercase tracking-[0.25em] font-bold">
                            <Sparkles size={11} className="text-[#B49A5A]" />
                            Premium Township
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-white/40 text-[10px] uppercase tracking-[0.25em] font-bold">
                            <Award size={11} className="text-[#B49A5A]" />
                            Rera Approved
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-white/40 text-[10px] uppercase tracking-[0.25em] font-bold">
                            <Compass size={11} className="text-[#B49A5A]" />
                            North-East Facing
                        </span>
                    </motion.div>

                    {/* Headline — single line, sized to always fit container.
                        Use loose line-height + bottom padding so italic / large
                        glyphs aren't clipped by the inline-block bounding box. */}
                    <h1
                        className="w-full font-serif font-bold text-white tracking-tight whitespace-nowrap pb-3 md:pb-4"
                        style={{ fontSize: 'clamp(26px, 4.8vw, 76px)', lineHeight: 1.18 }}
                    >
                        {lead.split(' ').map((w, i) => (
                            <motion.span
                                key={`lead-${i}`}
                                initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                                className="inline-block mr-2 md:mr-3 align-baseline"
                            >
                                {w}
                            </motion.span>
                        ))}
                        {accent ? (
                            <motion.span
                                initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
                                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                className="bg-gradient-to-r from-[#B49A5A] via-[#e6cc88] to-[#B49A5A] bg-clip-text text-transparent inline-block italic align-baseline pr-2"
                                style={{ paddingBottom: '0.15em' }}
                            >
                                {accent}
                            </motion.span>
                        ) : null}
                    </h1>

                    {/* Drawn underline */}
                    <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 1.1, delay: 0.7, ease: 'easeOut' }}
                        style={{ transformOrigin: 'left' }}
                        className="mt-8 md:mt-10 h-[1px] w-full bg-gradient-to-r from-[#B49A5A] via-white/15 to-transparent"
                    />

                    {/* Lower row — location + description + meta */}
                    <div className="grid md:grid-cols-12 gap-8 md:gap-10 mt-8 md:mt-10">
                        {/* Description block */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.6 }}
                            className="md:col-span-7"
                        >
                            <div className="flex items-center gap-2.5 text-white/65 mb-4">
                                <span className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center">
                                    <MapPin size={13} className="text-[#B49A5A]" />
                                </span>
                                <span className="text-sm tracking-wide font-medium">{project.location}</span>
                            </div>
                            <p className="text-white/55 text-[16px] md:text-lg leading-relaxed font-light max-w-2xl">
                                A thoughtfully planned residential township with wide roads, landscaped parks, and modern amenities — crafted for those who value space, security, and serenity.
                            </p>
                        </motion.div>

                        {/* Right meta — vertical key/value pairs */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.7 }}
                            className="md:col-span-5 md:border-l md:border-white/10 md:pl-10 grid grid-cols-2 gap-y-5 gap-x-6 self-start"
                        >
                            <div>
                                <p className="text-[#B49A5A] text-[9px] uppercase tracking-[0.3em] font-bold mb-1">Township No.</p>
                                <p className="text-white font-serif text-2xl">#{String(project.id).padStart(2, '0')}</p>
                            </div>
                            <div>
                                <p className="text-[#B49A5A] text-[9px] uppercase tracking-[0.3em] font-bold mb-1">Series</p>
                                <p className="text-white font-serif text-2xl">Signature</p>
                            </div>
                            <div>
                                <p className="text-[#B49A5A] text-[9px] uppercase tracking-[0.3em] font-bold mb-1">Type</p>
                                <p className="text-white font-serif text-2xl">Plotted</p>
                            </div>
                            <div>
                                <p className="text-[#B49A5A] text-[9px] uppercase tracking-[0.3em] font-bold mb-1">Pricing</p>
                                <p className="text-white font-serif text-2xl">On Request</p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Stats strip — full-width 4-up */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.8 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-10 md:mt-14"
                    >
                        {HIGHLIGHTS.map((h, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -3 }}
                                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                                className="group bg-white/[0.025] border border-white/[0.06] rounded-2xl px-5 py-5 hover:border-[#B49A5A]/30 hover:bg-white/[0.04] transition-colors backdrop-blur-sm"
                            >
                                <p className="text-white/35 text-[10px] uppercase tracking-[0.2em] font-bold">{h.label}</p>
                                <p className="text-white text-xl md:text-2xl font-serif font-bold mt-1.5 group-hover:text-[#B49A5A] transition-colors">{h.value}</p>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* CTA row */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.95 }}
                        className="flex flex-wrap items-center gap-4 mt-10 md:mt-12"
                    >
                        <button
                            onClick={() => document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })}
                            className="group inline-flex items-center gap-3 bg-[#B49A5A] text-black px-7 py-3.5 rounded-full font-bold uppercase tracking-[0.18em] text-[11px] hover:bg-[#d4b96a] transition-colors shadow-[0_10px_30px_rgba(180,154,90,0.25)]"
                        >
                            Explore Plots
                            <ArrowDown size={14} className="group-hover:translate-y-0.5 transition-transform" />
                        </button>
                        <button
                            onClick={() => navigate('/contact')}
                            className="group inline-flex items-center gap-2.5 text-white/70 hover:text-white px-3 py-2 text-[12px] uppercase tracking-[0.18em] font-bold transition-colors"
                        >
                            <span className="w-9 h-9 rounded-full border border-white/15 group-hover:border-white/30 flex items-center justify-center">
                                <Phone size={13} />
                            </span>
                            Book a site visit
                        </button>
                    </motion.div>
                </motion.div>

                {/* Scroll cue */}
                <motion.div
                    className="mt-14 md:mt-20 flex items-center gap-3 text-white/30"
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <div className="w-[1px] h-8 bg-gradient-to-b from-[#B49A5A] to-transparent" />
                    <span className="text-[9px] uppercase tracking-[0.4em] font-bold">Scroll to explore the layout</span>
                </motion.div>
            </div>
        </div>
    );
};

const SECTION_DOTS = [
    { id: 'hero', label: 'Overview' },
    { id: 'map', label: 'Booking Map' },
    { id: 'banner', label: 'Township' },
    { id: 'about', label: 'About' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'cta', label: 'Contact' },
];

const SectionNav = () => {
    const [active, setActive] = useState('hero');
    useEffect(() => {
        const observers = SECTION_DOTS.map(({ id }) => {
            const el = document.getElementById(id);
            if (!el) return null;
            const obs = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) setActive(id);
                },
                { rootMargin: '-40% 0px -55% 0px' }
            );
            obs.observe(el);
            return obs;
        });
        return () => observers.forEach((o) => o?.disconnect());
    }, []);
    return (
        <nav className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-[60] flex-col gap-3 items-end">
            {SECTION_DOTS.map(({ id, label }) => (
                <button
                    key={id}
                    onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
                    className="group flex items-center gap-3"
                    aria-label={`Jump to ${label}`}
                >
                    <span
                        className={`text-[10px] uppercase tracking-[0.25em] font-bold transition-all duration-300 ${
                            active === id ? 'text-[#B49A5A] opacity-100 translate-x-0' : 'text-white/30 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0'
                        }`}
                    >
                        {label}
                    </span>
                    <span
                        className={`block rounded-full transition-all duration-300 ${
                            active === id
                                ? 'w-3 h-3 bg-[#B49A5A] shadow-[0_0_12px_rgba(180,154,90,0.7)]'
                                : 'w-2 h-2 bg-white/30 group-hover:bg-white/60'
                        }`}
                    />
                </button>
            ))}
        </nav>
    );
};

// Maps registered per colony id. Add an entry here once a colony has its own
// interactive booking map component.
const COLONY_MAPS = {
    1: RiverGreenMap,
    5: DefenceGardenPhase2Map,
};

const AMENITIES = [
    { icon: Trees, label: 'Green Spaces', desc: 'Landscaped parks & gardens' },
    { icon: Car, label: 'Wide Roads', desc: '30-40 ft planned roads' },
    { icon: ShieldCheck, label: '24/7 Security', desc: 'Gated community with CCTV' },
    { icon: Droplets, label: 'Water Supply', desc: 'Underground water & boring' },
    { icon: Zap, label: 'Electricity', desc: 'Underground cabling' },
    { icon: Landmark, label: 'Temple', desc: 'Community temple inside colony' },
    { icon: Fence, label: 'Boundary Wall', desc: 'Fully compound walled colony' },
];

const HIGHLIGHTS = [
    { label: 'Plot Sizes', value: '60–200 sq. yd' },
    { label: 'Total Area', value: '10+ Acres' },
    { label: 'Road Width', value: '30–40 ft' },
    { label: 'Status', value: 'Ongoing' },
];

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const project = projects.find(p => p.id === parseInt(id));
    const ColonyMap = project ? COLONY_MAPS[project.id] : null;
    const hasMap = Boolean(ColonyMap);
    // Gallery URLs resolve lazily so the route chunk never bundles photo
    // modules — they stream in right after mount.
    const [galleryImages, setGalleryImages] = useState([]);
    useEffect(() => {
        if (!project) return;
        let alive = true;
        loadColonyPhotos(project.id).then((photos) => {
            if (alive) setGalleryImages(photos);
        });
        return () => { alive = false; };
    }, [project?.id]);

    const [mapScale, setMapScale] = useState(1);
    const [lightboxIndex, setLightboxIndex] = useState(null);
    // Tracks plot-status hydration only — the page itself is interactive
    // immediately, the spinner sits inside the map panel.
    const [mapDataLoaded, setMapDataLoaded] = useState(!hasMap);

    // Hard cap: even if the backend is cold-starting on Render and never calls
    // back, drop the in-map spinner after a short window. Plot status will
    // hydrate in place once it eventually arrives.
    useEffect(() => {
        if (!hasMap) return;
        const cap = setTimeout(() => setMapDataLoaded(true), 2200);
        return () => clearTimeout(cap);
    }, [hasMap]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const updateMapScale = () => {
            const mapWidth = 1460;
            // The container is capped at 1280px with side paddings
            const containerWidth = Math.min(window.innerWidth, 1280);
            const viewportPadding = window.innerWidth < 768 ? 48 : 100; // Account for px-4/8 and p-2/6
            const visibleWidth = Math.max(320, containerWidth - viewportPadding);
            
            // Allow full map to fit inside the parent container box precisely without scrollbars
            const fitScale = visibleWidth / mapWidth;
            setMapScale(fitScale);
        };

        updateMapScale();
        window.addEventListener('resize', updateMapScale);
        return () => window.removeEventListener('resize', updateMapScale);
    }, []);

    // Lightbox keyboard navigation
    useEffect(() => {
        if (lightboxIndex === null) return;
        const total = galleryImages.length;
        if (total === 0) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') setLightboxIndex(null);
            if (e.key === 'ArrowRight') setLightboxIndex(i => (i + 1) % total);
            if (e.key === 'ArrowLeft') setLightboxIndex(i => (i - 1 + total) % total);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [lightboxIndex, galleryImages.length]);

    if (!project) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-white">
                <div className="text-center">
                    <h1 className="text-4xl font-serif mb-4">Project Not Found</h1>
                    <button onClick={() => navigate('/ourproject')} className="text-[#B49A5A] hover:text-white transition-colors underline">Return to Portfolio</button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-black text-white min-h-screen font-sans selection:bg-[#B49A5A] selection:text-black relative overflow-x-hidden">

            {/* Scroll progress + side-rail navigator */}
            <ScrollProgress />
            <SectionNav />

            {/* Ambient grain / vignette layer */}
            <div className="pointer-events-none fixed inset-0 z-[1] opacity-[0.06] mix-blend-overlay" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.6) 0%, transparent 60%), radial-gradient(circle at 80% 70%, rgba(180,154,90,0.5) 0%, transparent 55%)' }} />

            {/* ═══ HERO HEADER ═══ */}
            <HeroSection project={project} navigate={navigate} />

            {/* ═══ BOOKING MAP HEADER ═══ */}
            <div id="map" className="max-w-[1280px] mx-auto px-4 md:px-8 mb-4">
                <Reveal>
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-1 h-6 rounded-full bg-[#B49A5A]" />
                            <h2 className="text-lg md:text-xl font-serif font-bold text-white">Booking Layout Map</h2>
                        </div>
                        <span className="hidden md:inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/30 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#B49A5A] animate-pulse" />
                            Live Availability
                        </span>
                    </div>
                </Reveal>
            </div>

            {/* ═══ MAP SECTION ═══ */}
            <div className="max-w-[1280px] mx-auto px-4 md:px-8">
                {hasMap ? (
                    <motion.section
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
                        className="relative w-full border border-white/[0.08] bg-[#111] rounded-3xl overflow-hidden"
                        style={{ height: `${Math.round(1370 * mapScale)}px` }}
                    >
                        <div className="w-full h-full flex items-start justify-center">
                            <div
                                style={{
                                    width: `${Math.round(1460 * mapScale)}px`,
                                    height: `${Math.round(1370 * mapScale)}px`,
                                    flex: '0 0 auto'
                                }}
                            >
                                <div
                                    className="origin-top-left"
                                    style={{
                                        width: '1460px',
                                        height: '1370px',
                                        transform: `scale(${mapScale})`,
                                        transition: 'transform 240ms ease-out'
                                    }}
                                >
                                    <Suspense fallback={null}>
                                        <ColonyMap onLoaded={() => setMapDataLoaded(true)} />
                                    </Suspense>
                                </div>
                            </div>
                        </div>

                        {/* Inline spinner over the map only — page itself stays interactive */}
                        <AnimatePresence>
                            {!mapDataLoaded && (
                                <motion.div
                                    initial={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="absolute inset-0 flex items-center justify-center bg-[#111]/85 backdrop-blur-sm pointer-events-none"
                                >
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-10 h-10 rounded-full border-2 border-[#B49A5A]/20 border-t-[#B49A5A] animate-spin" />
                                        <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-bold">Loading plots</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.section>
                ) : (
                    <motion.section
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
                        className="w-full border border-white/[0.08] bg-[#111] rounded-3xl overflow-hidden relative"
                    >
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(180,154,90,0.10)_0%,transparent_60%)] pointer-events-none" />
                        <div className="relative flex flex-col items-center justify-center text-center px-6 py-20 md:py-28">
                            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-[#B49A5A]/20 to-[#8B733D]/20 border border-[#B49A5A]/25 flex items-center justify-center mb-6">
                                <Map size={36} className="text-[#B49A5A]" strokeWidth={1.4} />
                            </div>
                            <p className="text-[#B49A5A] uppercase tracking-[0.35em] text-[10px] font-bold mb-3">Booking Layout Map</p>
                            <h3 className="text-2xl md:text-4xl font-serif font-bold text-white mb-3">Map Coming Soon</h3>
                            <p className="text-white/40 max-w-xl text-sm md:text-base font-light leading-relaxed">
                                The interactive plot booking map for {project.title} is being prepared.
                                In the meantime, please reach out to our team for live availability and pricing.
                            </p>
                            <div className="mt-7 inline-flex items-center gap-2 text-white/30 text-[11px] uppercase tracking-[0.25em] font-bold">
                                <Clock size={13} className="text-[#B49A5A]" /> Launching soon
                            </div>
                            <button
                                onClick={() => navigate('/contact')}
                                className="mt-8 inline-flex items-center gap-2.5 py-3.5 px-8 bg-[#B49A5A] text-black font-bold uppercase tracking-[0.2em] text-[11px] rounded-full hover:bg-[#d4b96a] transition-colors"
                            >
                                Enquire Availability
                            </button>
                        </div>
                    </motion.section>
                )}
            </div>

            {/* ═══ IMAGE BANNER (parallax) ═══ */}
            <div id="banner" className="max-w-[1280px] mx-auto px-4 md:px-8 mt-16 md:mt-24">
                <ParallaxBanner image={project.image} video={project.video} title={project.title} />
            </div>

            {/* ═══ ABOUT + HIGHLIGHTS ═══ */}
            <div id="about" className="max-w-[1280px] mx-auto px-4 md:px-8 mt-16 md:mt-24">
                <Reveal>
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-1 h-6 rounded-full bg-[#B49A5A]" />
                        <h2 className="text-2xl md:text-4xl font-serif font-bold text-white">About the Colony</h2>
                    </div>
                </Reveal>

                <div className="grid lg:grid-cols-5 gap-8">
                    {/* Word-by-word scroll-revealed text */}
                    <div className="lg:col-span-3 space-y-5">
                        <ScrollWordReveal
                            text={`${project.desc} ${project.title} is a premium residential plotted development located in ${project.location}. Designed with modern infrastructure and thoughtful planning, it offers a perfect blend of urban convenience and natural serenity.`}
                            className="text-white/55 font-light leading-relaxed text-base md:text-lg"
                        />
                        <ScrollWordReveal
                            text="Every aspect of the colony is crafted to ensure a premium lifestyle — from wide, well-laid roads to beautiful green landscapes. With 24/7 security, underground electricity, and dedicated water supply, this is where your dream home begins."
                            className="text-white/55 font-light leading-relaxed text-base md:text-lg"
                        />
                    </div>

                    {/* Stats Card with parallax lift */}
                    <ParallaxLayer range={[40, -40]} className="lg:col-span-2">
                        <Reveal delay={0.1}>
                            <div className="relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 overflow-hidden">
                                <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#B49A5A]/10 blur-3xl pointer-events-none" />
                                <p className="text-[#B49A5A] uppercase tracking-[0.25em] text-[10px] font-bold mb-5 relative z-10">Key Details</p>
                                <div className="space-y-4 relative z-10">
                                    {HIGHLIGHTS.map((h, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: 20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.5, delay: i * 0.08 }}
                                            className="flex items-center justify-between border-b border-white/[0.05] pb-3 last:border-0 last:pb-0"
                                        >
                                            <span className="text-white/40 text-sm">{h.label}</span>
                                            <span className="text-white font-semibold text-sm">{h.value}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    </ParallaxLayer>
                </div>
            </div>

            {/* ═══ AMENITIES (3D tilt cards on scroll) ═══ */}
            <div id="amenities" className="max-w-[1280px] mx-auto px-4 md:px-8 mt-16 md:mt-24">
                <Reveal>
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-1 h-6 rounded-full bg-[#B49A5A]" />
                        <h2 className="text-2xl md:text-4xl font-serif font-bold text-white">Amenities & Features</h2>
                    </div>
                </Reveal>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {AMENITIES.map((item, i) => (
                        <TiltCard
                            key={i}
                            delay={i * 0.06}
                            className="group relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 md:p-6 hover:bg-white/[0.06] hover:border-[#B49A5A]/30 transition-colors duration-300 overflow-hidden cursor-pointer"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-[#B49A5A]/0 via-transparent to-[#B49A5A]/0 group-hover:from-[#B49A5A]/10 transition-all duration-500 pointer-events-none" />
                            <div className="w-11 h-11 rounded-xl bg-[#B49A5A]/10 flex items-center justify-center mb-3 group-hover:bg-[#B49A5A]/25 transition-colors relative z-10" style={{ transform: 'translateZ(20px)' }}>
                                <item.icon size={20} className="text-[#B49A5A]" strokeWidth={1.5} />
                            </div>
                            <h4 className="font-bold text-white text-sm mb-1 relative z-10">{item.label}</h4>
                            <p className="text-white/30 text-xs relative z-10">{item.desc}</p>
                        </TiltCard>
                    ))}
                </div>
            </div>

            {/* ═══ PHOTO GALLERY (two-row auto-scrolling carousel) ═══ */}
            <div id="gallery" className="mt-16 md:mt-24">
                {/* Inject keyframes once for the marquee tracks */}
                <style>{`
                    @keyframes dg-scroll-left { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
                    @keyframes dg-scroll-right { from { transform: translate3d(-50%,0,0); } to { transform: translate3d(0,0,0); } }
                    .dg-marquee-left { animation: dg-scroll-left linear infinite; }
                    .dg-marquee-right { animation: dg-scroll-right linear infinite; }
                    .dg-marquee:hover .dg-marquee-left,
                    .dg-marquee:hover .dg-marquee-right { animation-play-state: paused; }
                `}</style>

                <div className="max-w-[1280px] mx-auto px-4 md:px-8">
                    <Reveal>
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-1 h-6 rounded-full bg-[#B49A5A]" />
                                <h2 className="text-2xl md:text-4xl font-serif font-bold text-white">Photo Gallery</h2>
                            </div>
                            <div className="hidden md:flex items-center gap-3 text-white/30 text-[11px] uppercase tracking-[0.25em] font-bold">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B49A5A] animate-pulse" />
                                Hover to pause · Click to expand
                                <span className="text-white/20">·</span>
                                <span>{galleryImages.length} Photos</span>
                            </div>
                        </div>
                    </Reveal>
                </div>

                <Reveal>
                    {(() => {
                        if (galleryImages.length === 0) return null;
                        const half = Math.ceil(galleryImages.length / 2);
                        const row1 = galleryImages.slice(0, half);
                        const row2 = galleryImages.slice(half);
                        return (
                            <div className="space-y-4 md:space-y-5">
                                <MarqueeRow
                                    images={row1}
                                    direction="left"
                                    speed={55}
                                    indexOffset={0}
                                    height={220}
                                    onImageClick={(i) => setLightboxIndex(i)}
                                />
                                {row2.length > 0 && (
                                    <MarqueeRow
                                        images={row2}
                                        direction="right"
                                        speed={70}
                                        indexOffset={half}
                                        height={220}
                                        onImageClick={(i) => setLightboxIndex(i)}
                                    />
                                )}
                            </div>
                        );
                    })()}
                </Reveal>
            </div>

            {/* ═══ CTA SECTION (parallax glow) ═══ */}
            <div id="cta" className="max-w-[1280px] mx-auto px-4 md:px-8 mt-16 md:mt-24 pb-20 md:pb-28">
                <CtaPanel navigate={navigate} />
            </div>

            {/* ── Image Lightbox ── */}
            <AnimatePresence>
                {lightboxIndex !== null && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setLightboxIndex(null)}
                    >
                        <button
                            onClick={() => setLightboxIndex(null)}
                            className="absolute top-4 right-4 md:top-6 md:right-6 z-10 bg-white/10 hover:bg-white/20 rounded-full p-2.5 transition-colors"
                        >
                            <X size={22} className="text-white" />
                        </button>

                        <button
                            onClick={(e) => { e.stopPropagation(); setLightboxIndex(i => (i - 1 + galleryImages.length) % galleryImages.length); }}
                            className="absolute left-3 md:left-6 z-10 bg-white/10 hover:bg-white/20 rounded-full p-2.5 transition-colors"
                        >
                            <ChevronLeft size={24} className="text-white" />
                        </button>

                        <motion.img
                            key={lightboxIndex}
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.92 }}
                            transition={{ duration: 0.3 }}
                            src={galleryImages[lightboxIndex]}
                            alt={`Gallery ${lightboxIndex + 1}`}
                            className="max-w-full max-h-[85vh] object-contain rounded-xl"
                            onClick={(e) => e.stopPropagation()}
                        />

                        <button
                            onClick={(e) => { e.stopPropagation(); setLightboxIndex(i => (i + 1) % galleryImages.length); }}
                            className="absolute right-3 md:right-6 z-10 bg-white/10 hover:bg-white/20 rounded-full p-2.5 transition-colors"
                        >
                            <ChevronRight size={24} className="text-white" />
                        </button>

                        <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full">
                            <span className="text-white/80 text-xs font-bold tracking-wider">
                                {lightboxIndex + 1} / {galleryImages.length}
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProjectDetails;
