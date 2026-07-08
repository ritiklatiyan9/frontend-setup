import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Sparkles, Map as MapIcon, Building2, ArrowRight } from 'lucide-react';
import bannerPoster from '../assets/compressed/previews/banner-poster.webp';
import projectVideo from '../assets/compressed/main-web.mp4';
import { projects } from '@/data/projects';

// Re-export so existing imports of `projects` from this module keep working.
export { projects };

// Warm the /project/:id chunk + its lazy map deps. Triggered on hover/touchstart
// so the JS is already in flight by the time the user actually clicks.
let prefetched = false;
const prefetchProjectDetails = () => {
    if (prefetched) return;
    prefetched = true;
    import('@/pages/ProjectDetails');
    import('@/maps/RiverGreenMap');
    import('@/maps/DefenceGardenPhase2Map');
};

const Ourprojects = () => {
    const navigate = useNavigate();
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(max-width: 768px)').matches;
    });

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

    const liveMapCount = projects.filter((p) => p.hasMap).length;

    return (
        <div className="bg-[#0b0b0b] text-white font-sans overflow-x-hidden selection:bg-[#B49A5A] selection:text-black">
            <section
                id="portfolio-grid"
                className="relative w-full overflow-hidden bg-[#f7f4ed] text-[#111] px-5 sm:px-8 pt-28 pb-24"
                style={{ contentVisibility: 'auto', containIntrinsicSize: '1400px' }}
            >
                {/* Soft ambient glows */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(180,154,90,0.14)_0%,transparent_55%),radial-gradient(circle_at_85%_75%,rgba(18,18,18,0.06)_0%,transparent_50%)]" />

                <div className="relative z-10 max-w-7xl mx-auto">
                    {/* HEADER */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="text-center mb-12 md:mb-16"
                    >
                        <p className="inline-flex items-center gap-2 text-[#8d7442] text-[11px] tracking-[0.3em] font-bold uppercase mb-4">
                            <Sparkles size={14} />
                            Signature Colonies
                        </p>
                        <h2 className="text-4xl md:text-6xl font-serif font-bold mb-4 tracking-tight">
                            Curated Township <span className="italic text-[#8c6d32]">Collection</span>
                        </h2>
                        <div className="h-0.5 w-12 bg-[#B49A5A] mx-auto mb-6" />
                        <p className="text-[#5d574d] max-w-2xl mx-auto text-base md:text-lg font-light">
                            Explore premium plotted communities designed for modern living, open green spaces, and long-term value.
                        </p>

                        {/* Quick stat strip */}
                        <div className="mt-8 inline-flex items-center divide-x divide-black/10 rounded-full border border-black/10 bg-white/70 backdrop-blur-sm px-2 py-1 shadow-[0_8px_24px_rgba(17,17,17,0.05)]">
                            {[
                                { icon: Building2, v: projects.length, l: 'Townships' },
                                { icon: MapIcon, v: liveMapCount, l: 'Live Maps' },
                            ].map((s) => (
                                <div key={s.l} className="flex items-center gap-2.5 px-4 sm:px-5 py-2">
                                    <s.icon size={14} className="text-[#8c6d32]" />
                                    <span className="font-serif text-base text-[#1f1f1f]">{s.v}</span>
                                    <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7a715f]">{s.l}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* ALL PROJECTS — every colony as a big horizontal River-Green-style card */}
                    <div className="space-y-10 md:space-y-14">
                        {projects.map((proj, i) => (
                            <ProjectCard key={proj.id} proj={proj} index={i} />
                        ))}
                    </div>
                </div>
            </section>

            <section
                className="relative w-full overflow-hidden border-y border-white/10"
                style={{ contentVisibility: 'auto', containIntrinsicSize: '900px' }}
            >
                <div className="absolute inset-0 z-0">
                    {isMobile ? (
                        <img src={bannerPoster} alt="Township" className="w-full h-full object-cover opacity-75" loading="lazy" decoding="async" />
                    ) : (
                        <DeferredVideo src={projectVideo} poster={bannerPoster} />
                    )}
                    <div className="absolute inset-0 bg-linear-to-r from-black via-black/60 to-black/20" />
                    <div className="absolute inset-0 bg-linear-to-t from-black/90 via-transparent to-black/35" />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28">
                    <div className="w-full lg:w-3/5">
                        <p className="text-[#B49A5A] text-[11px] tracking-[0.35em] uppercase font-bold mb-5">Curated Portfolio</p>
                        <h3 className="text-[clamp(40px,6vw,78px)] font-serif font-black leading-none mb-6">
                            MASTERPIECES
                            <br />
                            <span className="font-light italic text-[#d8d1c4]">OF ARCHITECTURE</span>
                        </h3>
                        <p className="text-gray-200 text-[15px] sm:text-[18px] leading-[1.8] max-w-2xl">
                            Every site is planned for walkability, structured circulation, and lasting aesthetics that uplift both investment and lifestyle.
                        </p>

                        <div className="mt-10 flex items-center gap-4">
                            <button
                                onClick={() => navigate('/project/1')}
                                onMouseEnter={prefetchProjectDetails}
                                onTouchStart={prefetchProjectDetails}
                                onFocus={prefetchProjectDetails}
                                className="inline-flex items-center gap-3 py-4 px-8 border border-[#b49a5a]/60 bg-[#b49a5a] text-black font-bold text-[11px] tracking-[0.2em] uppercase rounded-full transition-all duration-300 hover:bg-[#d9c28b] hover:border-[#d9c28b]"
                            >
                                Open Featured Colony
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-24 bg-[#0b0b0b] border-t border-white/10 text-center px-6" style={{ contentVisibility: 'auto', containIntrinsicSize: '400px' }}>
                <h3 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-white">Start Your Journey</h3>
                <button
                    onClick={() => navigate('/contact')}
                    className="bg-transparent border-2 border-[#B49A5A] text-white hover:bg-[#B49A5A] hover:text-black px-10 py-4 rounded-full font-bold uppercase tracking-[0.2em] text-[11px] transition-all"
                >
                    Contact Us
                </button>
            </section>
        </div>
    );
};

/* ----------------------- DEFERRED VIDEO (intersection-mounted) ----------------------- */
// Mounts the <video> element only after the section is in view, so the giant
// main.mp4 never starts streaming on initial page load.

const DeferredVideo = ({ src, poster }) => {
    const containerRef = useRef(null);
    const videoRef = useRef(null);
    const [mount, setMount] = useState(false);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setMount(true);
                    if (videoRef.current) videoRef.current.play().catch(() => { });
                } else if (videoRef.current) {
                    videoRef.current.pause();
                }
            },
            { rootMargin: '200px', threshold: 0.05 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <div ref={containerRef} className="absolute inset-0">
            {poster && (
                <img
                    src={poster}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-75"
                    loading="lazy"
                    decoding="async"
                />
            )}
            {mount && (
                <video
                    ref={videoRef}
                    src={src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover opacity-70"
                />
            )}
        </div>
    );
};

/* ----------------------- PROJECT CARD (big horizontal) ----------------------- */
// Reused for every colony. Image side alternates left/right by index for visual
// rhythm. The first project (River Green Society) gets a "Featured" badge.

const ProjectCard = ({ proj, index }) => {
    const isReversed = index % 2 === 1;
    const isFeatured = index === 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
            <Link
                to={`/project/${proj.id}`}
                className="block group"
                onMouseEnter={prefetchProjectDetails}
                onTouchStart={prefetchProjectDetails}
                onFocus={prefetchProjectDetails}
            >
                <article
                    className={`relative grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-[32px] border border-black/10 bg-[#fdfbf5] shadow-[0_18px_45px_rgba(17,17,17,0.08)] transition-shadow duration-500 hover:shadow-[0_28px_70px_rgba(140,109,50,0.18)] ${
                        isReversed ? 'lg:[&>*:first-child]:order-2' : ''
                    }`}
                >
                    {/* MEDIA — 7 cols (single best preview photo) */}
                    <div className="relative lg:col-span-7 h-72 sm:h-96 lg:h-auto min-h-[360px] overflow-hidden bg-[#0d0b08]">
                        <img
                            src={proj.image}
                            alt={proj.title}
                            loading={isFeatured ? 'eager' : 'lazy'}
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.4s] group-hover:scale-105"
                        />
                        <div className={`absolute inset-0 ${isReversed ? 'bg-gradient-to-tl' : 'bg-gradient-to-tr'} from-black/70 via-black/20 to-transparent pointer-events-none`} />

                        {/* Top-left chips */}
                        <div className="absolute top-5 left-5 flex flex-wrap items-center gap-2 pointer-events-none">
                            {isFeatured && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B49A5A] text-black px-3 py-1 text-[10px] uppercase tracking-[0.22em] font-black">
                                    <Sparkles size={11} />
                                    Featured
                                </span>
                            )}
                            <span className="inline-flex items-center rounded-full border border-white/70 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#2d2d2d]">
                                {proj.status}
                            </span>
                            {proj.hasMap && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.22em] font-bold text-white/90">
                                    <MapIcon size={11} className="text-[#E8D08E]" />
                                    Booking Map Live
                                </span>
                            )}
                        </div>

                        {/* Bottom-left location */}
                        <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 text-white">
                            <MapPin size={14} className="text-[#E8D08E]" />
                            <span className="text-sm font-medium tracking-wide">{proj.location}</span>
                        </div>

                        {/* Index badge bottom-right */}
                        <div className="absolute bottom-5 right-5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-sm border border-white/15 text-[10px] uppercase tracking-[0.25em] font-bold text-white/70">
                            {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                        </div>
                    </div>

                    {/* CONTENT — 5 cols */}
                    <div className="relative lg:col-span-5 p-7 md:p-10 flex flex-col justify-between">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.32em] font-bold text-[#8c6d32] mb-3">
                                {isFeatured ? 'Flagship Township' : 'Premium Township'}
                            </p>
                            <h3 className="text-3xl md:text-4xl font-serif font-bold leading-tight text-[#171717]">
                                {proj.title}
                            </h3>
                            <p className="mt-5 text-[15px] leading-relaxed text-[#5a5347]">
                                {proj.desc}
                            </p>

                            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-black/10 py-4">
                                <div>
                                    <p className="font-serif text-xl text-[#1f1f1f]">60–200</p>
                                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.22em] font-bold text-[#7a715f]">Sq. Yd</p>
                                </div>
                                <div className="border-l border-black/10 pl-3">
                                    <p className="font-serif text-xl text-[#1f1f1f]">10+</p>
                                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.22em] font-bold text-[#7a715f]">Acres</p>
                                </div>
                                <div className="border-l border-black/10 pl-3">
                                    <p className="font-serif text-xl text-[#1f1f1f]">30–40ft</p>
                                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.22em] font-bold text-[#7a715f]">Roads</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-7 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1d1712] text-white text-[10px] font-bold uppercase tracking-[0.22em] group-hover:bg-[#B49A5A] group-hover:text-black transition-colors duration-300">
                                Explore Township
                                <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
                            </span>
                            {proj.mapsUrl && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        window.open(proj.mapsUrl, '_blank', 'noopener,noreferrer');
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-[#8c6d32]/40 text-[10px] uppercase tracking-[0.2em] font-bold text-[#8c6d32] transition-colors duration-300 hover:bg-[#8c6d32] hover:text-white"
                                    aria-label={`Open ${proj.title} location in Google Maps`}
                                >
                                    <MapPin size={12} />
                                    Location
                                </button>
                            )}
                        </div>
                    </div>
                </article>
            </Link>
        </motion.div>
    );
};

export default Ourprojects;