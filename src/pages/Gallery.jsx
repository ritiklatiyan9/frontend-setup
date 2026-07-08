import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Camera, ChevronLeft, ChevronRight, MapPin, X, ArrowRight } from 'lucide-react';
import { projects, loadColonyPhotos } from '@/data/projects';

const EASE = [0.22, 1, 0.36, 1];

// Photo gallery for every colony — tabs load each colony's compressed WebP
// set on demand via loadColonyPhotos, so switching stays light and fast.
const ALL = 'all';

const Gallery = () => {
    const navigate = useNavigate();
    const [activeId, setActiveId] = useState(ALL);
    const [photos, setPhotos] = useState([]); // [{ src, title, projectId }]
    const [loading, setLoading] = useState(true);
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const activeProject = activeId === ALL ? null : projects.find((p) => p.id === activeId);

    useEffect(() => {
        let alive = true;
        setLoading(true);
        setLightboxIndex(null);

        const load = async () => {
            if (activeId === ALL) {
                const sets = await Promise.all(
                    projects.map(async (p) => {
                        const urls = await loadColonyPhotos(p.id);
                        return urls.map((src) => ({ src, title: p.title, projectId: p.id }));
                    })
                );
                // Interleave colonies so the "All" wall doesn't start with one
                // colony's entire set before the next appears.
                const mixed = [];
                for (let i = 0; sets.some((s) => i < s.length); i++) {
                    for (const s of sets) if (s[i]) mixed.push(s[i]);
                }
                return mixed;
            }
            const p = projects.find((pr) => pr.id === activeId);
            const urls = await loadColonyPhotos(activeId);
            return urls.map((src) => ({ src, title: p?.title ?? '', projectId: activeId }));
        };

        load().then((items) => {
            if (!alive) return;
            setPhotos(items);
            setLoading(false);
        });
        return () => { alive = false; };
    }, [activeId]);

    // Lightbox keyboard navigation
    useEffect(() => {
        if (lightboxIndex === null || photos.length === 0) return;
        const onKey = (e) => {
            if (e.key === 'Escape') setLightboxIndex(null);
            if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
            if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % photos.length);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIndex, photos.length]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-[#0b0906] text-white overflow-x-hidden selection:bg-[#B49A5A] selection:text-black">
            {/* HEADER */}
            <div className="relative overflow-hidden px-6 pt-32 pb-14 md:px-10 md:pt-40 md:pb-20">
                <div className="pointer-events-none absolute right-[-4%] top-16 select-none">
                    <span className="font-serif italic text-white/[0.04] leading-none whitespace-nowrap" style={{ fontSize: 'clamp(100px, 18vw, 300px)' }}>
                        Gallery
                    </span>
                </div>
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(208,173,107,0.14)_0%,transparent_55%)]" />

                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="relative mx-auto max-w-7xl text-center"
                >
                    <span className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d0ad6b]">
                        <Camera size={13} /> On-Site Photography
                    </span>
                    <h1 className="font-serif leading-[1.02]" style={{ fontSize: 'clamp(38px, 6vw, 88px)' }}>
                        Inside our <span className="italic bg-gradient-to-r from-[#e8d08e] via-[#d0ad6b] to-[#b48b48] bg-clip-text text-transparent">colonies</span>.
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/55 md:text-[15px]">
                        Real frames from our townships — gates, greens, roads, and homes, captured as ground becomes community.
                    </p>
                </motion.div>
            </div>

            {/* COLONY TABS */}
            <div className="sticky top-0 z-30 border-y border-white/10 bg-[#0b0906]/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 py-3 md:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <button
                        type="button"
                        onClick={() => setActiveId(ALL)}
                        className={`whitespace-nowrap rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-all duration-300 ${
                            activeId === ALL
                                ? 'border-[#d0ad6b] bg-[#d0ad6b] text-black'
                                : 'border-white/15 bg-white/[0.03] text-white/60 hover:border-[#d0ad6b]/50 hover:text-white'
                        }`}
                    >
                        All Colonies
                    </button>
                    {projects.map((p) => {
                        const isActive = p.id === activeId;
                        return (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setActiveId(p.id)}
                                className={`whitespace-nowrap rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-all duration-300 ${
                                    isActive
                                        ? 'border-[#d0ad6b] bg-[#d0ad6b] text-black'
                                        : 'border-white/15 bg-white/[0.03] text-white/60 hover:border-[#d0ad6b]/50 hover:text-white'
                                }`}
                            >
                                {p.title} · {p.location.split(',')[0]}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* GRID */}
            <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16">
                <div className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-serif text-2xl text-white md:text-3xl">
                            {activeProject ? activeProject.title : 'All Colonies'}
                        </h2>
                        <p className="mt-1 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-white/45 font-bold">
                            <MapPin size={12} className="text-[#d0ad6b]" />
                            {activeProject ? activeProject.location : 'Meerut · Budhana · Shamli'} · {loading ? '…' : `${photos.length} Photos`}
                        </p>
                    </div>
                    {activeProject && (
                        <button
                            type="button"
                            onClick={() => navigate(`/project/${activeId}`)}
                            className="group inline-flex items-center gap-2 rounded-full border border-[#d0ad6b]/40 bg-[#d0ad6b]/10 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#e8d08e] transition-all hover:bg-[#d0ad6b] hover:text-black"
                        >
                            Explore Township
                            <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                        {Array.from({ length: 9 }).map((_, i) => (
                            <div key={i} className="h-44 animate-pulse rounded-2xl bg-white/[0.04] md:h-64" />
                        ))}
                    </div>
                ) : (
                    <motion.div
                        key={activeId}
                        initial="hidden"
                        animate="show"
                        variants={{ show: { transition: { staggerChildren: 0.045 } } }}
                        className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4"
                    >
                        {photos.map((item, i) => (
                            <motion.figure
                                key={item.src}
                                variants={{
                                    hidden: { opacity: 0, y: 24, scale: 0.97 },
                                    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: EASE } },
                                }}
                                onClick={() => setLightboxIndex(i)}
                                className={`group relative cursor-zoom-in overflow-hidden rounded-2xl border border-white/5 bg-[#13100a] ${
                                    i % 7 === 0 ? 'col-span-2 row-span-2 h-[376px] md:h-[544px]' : 'h-44 md:h-64'
                                }`}
                            >
                                <img
                                    src={item.src}
                                    alt={`${item.title} photo`}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                                <span className="absolute bottom-3 left-3 translate-y-2 text-[9px] font-bold uppercase tracking-[0.25em] text-[#e8d08e] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                                    {item.title}
                                </span>
                            </motion.figure>
                        ))}
                    </motion.div>
                )}
            </div>

            {/* LIGHTBOX */}
            <AnimatePresence>
                {lightboxIndex !== null && photos[lightboxIndex] && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm md:p-10"
                        onClick={() => setLightboxIndex(null)}
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxIndex(null)}
                            aria-label="Close"
                            className="absolute right-5 top-5 z-20 rounded-full border border-white/20 bg-black/40 p-2.5 text-white transition-colors hover:bg-white/20"
                        >
                            <X size={18} />
                        </button>

                        <button
                            type="button"
                            aria-label="Previous photo"
                            onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i - 1 + photos.length) % photos.length); }}
                            className="absolute left-3 z-20 rounded-full border border-white/20 bg-black/40 p-3 text-white transition-colors hover:bg-[#d0ad6b] hover:text-black md:left-8"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <motion.img
                            key={photos[lightboxIndex].src}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            src={photos[lightboxIndex].src}
                            alt={`${photos[lightboxIndex].title} full view`}
                            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />

                        <button
                            type="button"
                            aria-label="Next photo"
                            onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i + 1) % photos.length); }}
                            className="absolute right-3 z-20 rounded-full border border-white/20 bg-black/40 p-3 text-white transition-colors hover:bg-[#d0ad6b] hover:text-black md:right-8"
                        >
                            <ChevronRight size={20} />
                        </button>

                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/50 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-white/80">
                            {photos[lightboxIndex].title} · {lightboxIndex + 1} / {photos.length}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Gallery;
