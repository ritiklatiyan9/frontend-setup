import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import useIsTouchDevice from '../lib/useIsTouchDevice';

const stats = [
  { value: '1500+', label: 'Premium Plots' },
  { value: '40ft', label: 'Wide Roads' },
  { value: '24/7', label: 'Gated Security' },
  { value: '100%', label: 'Clear Title' },
];

const marqueeWords = [
  'Defence Garden',
  'Luxury Living',
  'Green Spaces',
  'Premium Plots',
  'Heritage Trust',
  'Modern Infrastructure',
];

export default function ParallaxMarquee() {
  const ref = useRef(null);
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-80px' });
  const isTouch = useIsTouchDevice();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Marquee scroll-linked drift — disabled on touch so mobile scroll stays smooth
  const xLeft = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['0%', '-25%']);
  const xRight = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['-25%', '0%']);

  return (
    <section
      ref={ref}
      className="relative w-full bg-[#060606] overflow-hidden py-20 md:py-28 border-y border-white/5"
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[40vw] rounded-full bg-[radial-gradient(ellipse,rgba(180,154,90,0.08)_0%,transparent_70%)]" />
      </div>

      {/* Marquee row 1 — drifts left on scroll */}
      <motion.div
        style={{ x: xLeft }}
        className="flex whitespace-nowrap gap-8 sm:gap-12 md:gap-20 mb-4 sm:mb-6 md:mb-8 will-change-transform"
      >
        {[...marqueeWords, ...marqueeWords].map((word, i) => (
          <span
            key={`l-${i}`}
            className="text-4xl sm:text-5xl md:text-8xl font-serif font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white/90 to-white/20"
          >
            {word}
            <span className="inline-block mx-5 sm:mx-8 md:mx-12 text-[#B49A5A]">◆</span>
          </span>
        ))}
      </motion.div>

      {/* Marquee row 2 — drifts right on scroll */}
      <motion.div
        style={{ x: xRight }}
        className="flex whitespace-nowrap gap-8 sm:gap-12 md:gap-20 will-change-transform"
      >
        {[...marqueeWords.slice().reverse(), ...marqueeWords.slice().reverse()].map((word, i) => (
          <span
            key={`r-${i}`}
            className="text-4xl sm:text-5xl md:text-8xl font-serif font-black italic tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#B49A5A]/80 to-[#B49A5A]/20"
          >
            {word}
            <span className="inline-block mx-5 sm:mx-8 md:mx-12 text-white/30">◆</span>
          </span>
        ))}
      </motion.div>

      {/* Stats grid */}
      <div
        ref={statsRef}
        className="relative z-10 max-w-[1300px] mx-auto px-5 sm:px-6 md:px-12 mt-14 sm:mt-20 md:mt-28 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 md:gap-8"
      >
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30 }}
            animate={statsInView ? { opacity: 1, y: 0 } : {}}
            transition={{
              duration: 0.6,
              delay: i * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative group border-l-2 border-[#B49A5A]/30 pl-4 sm:pl-5 md:pl-7 hover:border-[#B49A5A] transition-colors duration-300"
          >
            <div className="text-3xl sm:text-4xl md:text-6xl font-serif font-black text-white leading-none mb-2 sm:mb-3">
              {stat.value}
            </div>
            <div className="text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] uppercase text-white/50 font-bold">
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
