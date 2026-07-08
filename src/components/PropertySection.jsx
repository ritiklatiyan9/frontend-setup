import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Compass, Sparkles, Building2, Calendar } from 'lucide-react';
import leftTree from '../assets/lefttree.png';
import logo from '../assets/logo.png';
import rightTree from '../assets/righttree.png';

const PropertySection = () => {
    return (
        <div className="bg-white text-[#0A0A0A]">
            {/* HERO INTRO — premium editorial intro to the portfolio */}
            <div className="relative min-h-[88vh] sm:min-h-screen flex flex-col items-center justify-center z-10 bg-gradient-to-b from-white via-[#fdfaf3] to-white overflow-hidden pt-20 pb-32 sm:py-24">
                {/* Subtle dot/cross pattern overlay for premium texture */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: 'radial-gradient(circle, #B49A5A 1.2px, transparent 1.2px)',
                        backgroundSize: '36px 36px',
                    }}
                />

                {/* Soft ambient gold glow at top */}
                <div className="pointer-events-none absolute top-[-10%] left-1/2 -translate-x-1/2 w-[60vw] h-[40vw] rounded-full bg-[radial-gradient(ellipse,rgba(180,154,90,0.18)_0%,transparent_60%)] blur-2xl" />

                {/* Palm trees — smaller + faded on mobile so they don't overlap content */}
                <motion.img
                    src={leftTree}
                    initial={{ opacity: 0, x: -150, rotate: 0 }}
                    whileInView={{ opacity: 1, x: 0, rotate: 25 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ type: 'spring', stiffness: 30, damping: 25, duration: 2.5 }}
                    className="absolute -left-8 sm:left-0 -bottom-4 sm:bottom-0 h-[22%] sm:h-[60%] md:h-[70%] object-contain pointer-events-none z-0 origin-bottom-left opacity-40 sm:opacity-100"
                />
                <motion.img
                    src={rightTree}
                    initial={{ opacity: 0, x: 150, rotate: 0 }}
                    whileInView={{ opacity: 1, x: 0, rotate: -25 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ type: 'spring', stiffness: 30, damping: 25, duration: 2.5 }}
                    className="absolute -right-8 sm:right-0 -bottom-4 sm:bottom-0 h-[22%] sm:h-[60%] md:h-[70%] object-contain pointer-events-none z-0 origin-bottom-right opacity-40 sm:opacity-100"
                />

                {/* Top gold drop line */}
                <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 100 }}
                    transition={{ duration: 1.5 }}
                    className="w-[1px] bg-gradient-to-b from-transparent to-[#bfa065] absolute top-0"
                />

                {/* Compass — rotates slowly */}
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="relative z-20 mb-8 p-4 border border-[#bfa065]/30 rounded-full bg-white shadow-[0_15px_40px_rgba(180,154,90,0.18)]"
                >
                    {/* Outer rotating ring */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-1 rounded-full border border-dashed border-[#bfa065]/35"
                    />
                    <Compass className="relative w-6 h-6 text-[#bfa065]" strokeWidth={1} />
                </motion.div>

                {/* Tagline with separator pills */}
                <motion.div
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="relative z-20 flex items-center gap-2 sm:gap-3 mb-5 sm:mb-7 px-4"
                >
                    <span className="h-[1px] w-5 sm:w-8 bg-[#bfa065]" />
                    <span className="text-[#AB8D54] text-[9px] sm:text-[11px] font-bold tracking-[0.3em] sm:tracking-[0.4em] uppercase inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                        <Sparkles size={10} />
                        Curated Portfolio
                        <span className="text-[#bfa065]">·</span>
                        Est. 2006
                    </span>
                    <span className="h-[1px] w-5 sm:w-8 bg-[#bfa065]" />
                </motion.div>

                {/* Headline — stacked reveal with gradient italic accent */}
                <h1 className="relative z-20 text-center px-4 font-serif leading-[1.0]" style={{ fontSize: 'clamp(36px, 6vw, 86px)' }}>
                    <span className="block overflow-hidden pb-1">
                        <motion.span
                            initial={{ y: '110%' }}
                            animate={{ y: 0 }}
                            transition={{ duration: 0.9, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
                            className="block text-[#1a1a1a]"
                        >
                            Explore Our Premium
                        </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-2">
                        <motion.span
                            initial={{ y: '110%' }}
                            animate={{ y: 0 }}
                            transition={{ duration: 0.9, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
                            className="block italic bg-gradient-to-r from-[#8c6d32] via-[#bfa065] to-[#8c6d32] bg-clip-text text-transparent"
                        >
                            Developments
                        </motion.span>
                    </span>
                </h1>

                {/* Sub line */}
                <motion.p
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1.4, duration: 0.7 }}
                    className="relative z-20 mt-6 max-w-xl text-center text-[#5d574d] text-[14px] sm:text-[15px] leading-relaxed px-6"
                >
                    A curated collection of plotted townships across Shamli, Meerut &amp; Western UP — built with two decades of trust.
                </motion.p>

                {/* Stat ribbon */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.6, duration: 0.7 }}
                    className="relative z-20 mt-6 sm:mt-8 inline-flex items-center divide-x divide-[#1a1a1a]/10 rounded-full border border-[#bfa065]/30 bg-white/85 backdrop-blur-sm px-1.5 sm:px-2 py-1 shadow-[0_10px_30px_rgba(180,154,90,0.12)]"
                >
                    {[
                        { icon: Building2, v: '10', l: 'Townships' },
                        { icon: MapPin, v: '03', l: 'Cities' },
                        { icon: Calendar, v: '20+', l: 'Years' },
                    ].map((s) => (
                        <div key={s.l} className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-5 py-2">
                            <s.icon size={12} className="text-[#bfa065]" />
                            <span className="font-serif text-sm sm:text-base text-[#1f1f1f]">{s.v}</span>
                            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.22em] font-bold text-[#7a715f]">{s.l}</span>
                        </div>
                    ))}
                </motion.div>

                {/* Logo footer marker — flanked by hairlines */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.85, duration: 0.7 }}
                    className="relative z-20 mt-10 flex items-center gap-4"
                >
                    <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#bfa065]/60" />
                    <img className="h-12 sm:h-14" src={logo} alt="Defence Garden" />
                    <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#bfa065]/60" />
                </motion.div>

                {/* Scroll cue */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2.1, duration: 0.7 }}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
                >
                    <span className="text-[#7a715f] text-[9px] tracking-[0.35em] uppercase font-bold">Scroll</span>
                    <motion.span
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-8 w-[1px] bg-gradient-to-b from-[#bfa065] to-transparent"
                    />
                </motion.div>
            </div>
        </div>
    );
};

export default PropertySection;
