import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, ArrowRight, Phone } from 'lucide-react';
import videoSrc from '../assets/compressed/newhome-web.mp4';
import LazyVideo from './LazyVideo';

const Hero5 = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const yText = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const videoScale = useTransform(scrollYProgress, [0, 0.5], [1.1, 1]);

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i = 1) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.15, duration: 1.2, ease: "easeOut" },
    }),
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen w-full bg-black flex items-center justify-center overflow-hidden"
    >
      {/* Video Background */}
      <motion.div style={{ scale: videoScale }} className="absolute inset-0 w-full h-full z-0">
        <LazyVideo
          ref={videoRef}
          src={videoSrc}
          className="w-full h-full object-cover opacity-50"
          onPlay={(e) => { if (e.target) e.target.playbackRate = 0.8; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/70 z-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-transparent z-10" />
      </motion.div>

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 z-[5] pointer-events-none opacity-[0.03]">
        <div className="absolute top-0 left-1/4 w-px h-full bg-white" />
        <div className="absolute top-0 left-1/2 w-px h-full bg-white" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-white" />
      </div>

      {/* Content */}
      <div className="relative z-20 w-full max-w-[1200px] px-6 text-center flex flex-col items-center justify-center py-32">
        <motion.div style={{ y: yText }} className="flex flex-col items-center">

          {/* Tagline Badge */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="flex items-center gap-3 mb-8"
          >
            <div className="w-10 h-px bg-[#B49A5A]" />
            <span className="text-[#B49A5A] text-[10px] md:text-[12px] tracking-[0.4em] uppercase font-bold">
              Premium Lifestyle
            </span>
            <div className="w-10 h-px bg-[#B49A5A]" />
          </motion.div>

          {/* Main Heading */}
          <motion.h2
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-white leading-[1.05] mb-8 font-serif font-black tracking-tight"
            style={{ fontSize: "clamp(36px, 6.5vw, 100px)" }}
          >
            EXPERIENCE LIFE
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E8D5A8] via-[#B49A5A] to-[#E8D5A8]">
              AT DEFENCE GARDEN
            </span>
          </motion.h2>

          {/* Gold Divider */}
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            whileInView={{ width: "100px", opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            viewport={{ once: true }}
            className="h-[2px] bg-gradient-to-r from-transparent via-[#B49A5A] to-transparent mb-8"
          />

          {/* Description */}
          <motion.p
            custom={4}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-gray-300/80 text-[15px] md:text-[20px] leading-[1.8] font-light max-w-2xl mx-auto mb-12"
          >
            A thoughtfully planned township where modern infrastructure meets natural beauty. Designed to offer peaceful living, open spaces, and a lifestyle that feels truly exceptional.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            custom={5}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <Link
              to="/investment"
              className="group relative inline-flex items-center justify-center gap-3 py-4 px-10 bg-gradient-to-r from-[#B49A5A] to-[#D4B96A] text-black font-bold text-[11px] md:text-[12px] tracking-[0.2em] uppercase rounded-full shadow-lg shadow-[#B49A5A]/20 hover:shadow-[#B49A5A]/40 transition-all duration-500 hover:scale-105"
            >
              <span>Explore the Lifestyle</span>
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <a
              href="tel:+919927669955"
              className="group inline-flex items-center justify-center gap-3 py-4 px-8 bg-white/5 backdrop-blur-md border border-white/15 text-white font-bold text-[11px] md:text-[12px] tracking-[0.15em] uppercase rounded-full hover:border-[#B49A5A]/50 hover:bg-white/10 transition-all duration-500"
            >
              <Phone size={14} className="text-[#B49A5A]" />
              <span>Call Now</span>
            </a>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            custom={6}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="flex items-center gap-8 sm:gap-14 mt-16 pt-10 border-t border-white/10"
          >
            {[
              { num: "500+", label: "Plots Available" },
              { num: "50+", label: "Families Joined" },
              { num: "100%", label: "Legal Clearance" },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-white text-2xl sm:text-3xl md:text-4xl font-serif font-bold">{s.num}</p>
                <p className="text-gray-500 text-[10px] sm:text-[11px] uppercase tracking-[0.15em] font-bold mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero5;