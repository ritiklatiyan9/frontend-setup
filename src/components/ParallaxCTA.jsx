import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Phone } from 'lucide-react';
import r21 from '../assets/compressed/img/r21.webp';
import useIsTouchDevice from '../lib/useIsTouchDevice';

export default function ParallaxCTA() {
  const ref = useRef(null);
  const isTouch = useIsTouchDevice();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Parallax disabled on touch devices to keep mobile scroll smooth
  const bgY = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['-15%', '15%']);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], isTouch ? [1, 1, 1] : [1.1, 1.02, 1.1]);
  const contentY = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['8%', '-8%']);

  return (
    <section
      ref={ref}
      className="relative w-full h-[85vh] md:h-[95vh] overflow-hidden bg-black"
    >
      {/* Parallax background layer */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img src={r21} alt="Defence Garden" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 h-full flex flex-col justify-center max-w-[1300px] mx-auto px-6 md:px-12"
      >
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-[#B49A5A] text-[11px] md:text-[12px] tracking-[0.35em] uppercase font-bold mb-6"
        >
          Your Dream Home Awaits
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-white font-serif font-black leading-[1.02] mb-8 max-w-4xl"
          style={{ fontSize: 'clamp(40px, 7vw, 96px)' }}
        >
          Build a life in <br />
          <span className="italic text-[#B49A5A]">Defence Garden.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-white/70 max-w-xl text-sm md:text-base leading-relaxed mb-10"
        >
          Schedule a private site visit and walk the plots yourself. Our team
          will handle everything from documentation to financing guidance.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <Link
            to="/contact"
            className="group relative inline-flex items-center gap-3 py-4 px-8 md:px-10 bg-[#B49A5A] text-black font-bold text-[11px] md:text-[12px] tracking-[0.25em] uppercase overflow-hidden rounded-full transition-transform duration-200 active:scale-[0.97]"
          >
            <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out rounded-full" />
            <span className="relative z-10">Schedule a Visit</span>
            <ArrowUpRight
              size={16}
              className="relative z-10 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
            />
          </Link>

          <Link
            to="/contact"
            className="group inline-flex items-center gap-3 py-4 px-8 border border-white/25 hover:border-[#B49A5A] bg-white/5 hover:bg-[#B49A5A]/10 backdrop-blur-sm text-white font-bold text-[11px] md:text-[12px] tracking-[0.25em] uppercase rounded-full transition-all duration-300"
          >
            <Phone size={14} className="text-[#B49A5A]" />
            <span>Talk to Us</span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Corner accents */}
      <div className="absolute top-6 right-6 md:top-10 md:right-10 z-10 text-right">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/40 font-bold">Est. Meerut</p>
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#B49A5A] font-bold mt-1">Defence Garden</p>
      </div>
    </section>
  );
}
