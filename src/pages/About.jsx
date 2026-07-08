import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Leaf,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Quote,
} from 'lucide-react';
import newHomeVideo from '../assets/compressed/newhome-web.mp4';
import SmoothScroll from '../components/SmoothScroll';
import r1 from '../assets/compressed/img/r1.webp';
import r2 from '../assets/compressed/img/r2.webp';
import r3 from '../assets/compressed/img/r3.webp';
import r4 from '../assets/compressed/img/r4.webp';

const EASE = [0.22, 1, 0.36, 1];

const STATS = [
  { value: '5000+', label: 'Residential Plots' },
  { value: '11', label: 'Township Developments' },
  { value: '3000+', label: 'Happy Families' },
  { value: '20+', label: 'Years of Trust' },
];

const VALUES = [
  {
    icon: Leaf,
    title: 'Sustainable Living',
    desc: 'Neighborhoods designed around trees, airflow, and open greens — so each community breathes naturally.',
  },
  {
    icon: Compass,
    title: 'Future-Ready Planning',
    desc: 'Wide roads, clear zoning, and practical amenities that create value today and confidence tomorrow.',
  },
  {
    icon: ShieldCheck,
    title: 'Trust & Transparency',
    desc: 'Legal clarity, ethical delivery, and open communication behind every plot we hand over.',
  },
];

const MILESTONES = [
  { year: '2006', title: 'The Beginning', desc: 'Meerut — where our journey in land development began.' },
  { year: '2011', title: 'Saipuram', desc: 'Meerut — our first plotted colony.' },
  { year: '2012', title: 'Defence Park', desc: 'Meerut' },
  { year: '2014', title: 'Defence Garden', desc: 'Meerut' },
  { year: '2016', title: 'Defence Kunj · Ganpati Enclave', desc: 'Meerut' },
  { year: '2018', title: 'Basant Kunj', desc: 'Meerut' },
  { year: '2019', title: 'Gayatri Enclave', desc: 'Meerut' },
  { year: '2021', title: 'Defence Garden Phase 1', desc: 'Shamli' },
  { year: '2022', title: 'Defence Garden Phase 2 · Defence Garden Budhana', desc: 'Shamli & Budhana' },
  { year: '2024', title: 'River Green', desc: 'Shamli — our flagship township.' },
];

const STORY_WORDS =
  'Our story began in Meerut with a quiet conviction — that land, carefully shaped, becomes a legacy.'.split(' ');

const About = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const reduce = reduceMotion || isMobile;

  return (
    <SmoothScroll>
      <div className="overflow-x-hidden bg-[#0b0906]">
        <Hero navigate={navigate} reduce={reduce} />
        <Story reduce={reduce} />
        <Founder reduce={reduce} />
        <Journey />
        <Values />
        <ClosingCta navigate={navigate} />
      </div>
    </SmoothScroll>
  );
};

/* --------------------------------- HERO --------------------------------- */

const Hero = ({ navigate, reduce }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.1]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-[#0b0906] text-white">
      <motion.div style={reduce ? undefined : { y: mediaY }} className="absolute inset-0 will-change-transform">
        <video
          src={newHomeVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.55)_0%,rgba(0,0,0,0.35)_40%,rgba(11,9,6,0.92)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(208,173,107,0.22)_0%,transparent_55%)]" />
      </motion.div>

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col justify-end px-6 pb-20 pt-32 md:px-10 will-change-transform"
      >
        <motion.span
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-[#d0ad6b]/30 bg-[#d0ad6b]/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.32em] text-[#e8d08e] backdrop-blur-sm"
        >
          <Sparkles size={12} /> A Story of Land & Legacy
        </motion.span>

        <div className="mb-10">
          <h1 className="font-serif tracking-[-0.025em] leading-[0.95]" style={{ fontSize: 'clamp(44px, 7.5vw, 120px)' }}>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="block text-white"
              >
                Designed for
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="block italic bg-gradient-to-r from-[#e8d08e] via-[#d0ad6b] to-[#b48b48] bg-clip-text text-transparent pb-2"
              >
                legacy living.
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 1, delay: 0.5, ease: EASE }}
            style={{ transformOrigin: 'left' }}
            className="mt-7 h-[1px] w-full max-w-2xl bg-gradient-to-r from-[#d0ad6b] via-white/15 to-transparent"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45, ease: EASE }}
          className="flex flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between md:gap-12"
        >
          <p className="max-w-md text-[13px] leading-relaxed text-white/65 md:text-[15px]">
            Since 2006, we have shaped land into communities families call their own — starting in Meerut, now eleven colonies across Meerut, Budhana, and Shamli.
          </p>

          <div className="flex flex-shrink-0 flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('/ourproject')}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#d0ad6b] px-7 py-4 text-[11px] font-bold uppercase tracking-[0.24em] text-black transition-all hover:bg-white active:scale-[0.97]"
            >
              Explore Projects
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-7 py-4 text-[11px] font-bold uppercase tracking-[0.24em] text-white transition-all hover:bg-white/10 active:scale-[0.97]"
            >
              Talk to Team
            </button>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-white/50"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="h-8 w-px bg-gradient-to-b from-[#d0ad6b] to-transparent"
        />
      </motion.div>
    </section>
  );
};

/* ----------------------------- STORY + STATS ----------------------------- */

const Story = ({ reduce }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.35'],
  });
  const { scrollYProgress: imgProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(imgProgress, [0, 1], ['-8%', '8%']);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#f4f1eb] px-6 py-24 text-[#17120f] md:px-10 md:py-32">
      {/* Watermark */}
      <div className="pointer-events-none absolute right-[-4%] top-10 select-none">
        <span className="font-serif italic text-[#d0ad6b]/10 leading-none" style={{ fontSize: 'clamp(120px, 20vw, 320px)' }}>
          Story
        </span>
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        {/* Parallax image */}
        <motion.div style={reduce ? undefined : { y: imgY }} className="relative will-change-transform">
          <div className="relative overflow-hidden rounded-[28px] border border-black/8 shadow-[0_22px_60px_rgba(0,0,0,0.12)]">
            <img src={r2} alt="River Green beginnings" className="h-[420px] w-full object-cover md:h-[540px]" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="font-serif text-2xl italic leading-tight text-white md:text-3xl">
                "A quiet mission in Meerut, 2006."
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: -2 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE }}
            className="absolute -right-3 -top-5 rounded-2xl border border-[#d0ad6b]/30 bg-[#17120f] px-5 py-4 text-white shadow-[0_20px_50px_rgba(0,0,0,0.5)] md:-right-8"
          >
            <p className="font-serif text-3xl text-[#e8d08e]">2006</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.3em] text-white/50">Meerut Roots</p>
          </motion.div>
        </motion.div>

        {/* Text + stats */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#b48b48]"
          >
            <span className="h-[1px] w-6 bg-[#b48b48]" /> Our Story
          </motion.span>

          <h2 className="font-serif leading-[1.08] text-[#17120f]" style={{ fontSize: 'clamp(28px, 3.8vw, 54px)' }}>
            {STORY_WORDS.map((word, i) => {
              const start = i / STORY_WORDS.length;
              return (
                <Word key={i} progress={scrollYProgress} range={[start, start + 1 / STORY_WORDS.length]}>
                  {word}
                </Word>
              );
            })}
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            className="mt-7 max-w-xl text-[15px] leading-relaxed text-[#5c534b] md:text-base"
          >
            What started as a single layout in Meerut became a philosophy — plan with patience, build infrastructure first, leave the ground better than we found it. Today that philosophy shapes townships across Meerut, Budhana, and Shamli.
          </motion.p>

          <div className="mt-10 grid grid-cols-2 gap-3 border-y border-[#b48b48]/25 py-6 md:grid-cols-4 md:gap-4">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
              >
                <AnimatedCounter value={stat.value} />
                <p className="mt-1 text-[9px] uppercase tracking-[0.22em] text-[#8a7a6a]">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-8 flex items-center gap-4"
          >
            <MapPin size={16} className="text-[#b48b48]" />
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#8a7a6a]">
              Meerut · Budhana · Shamli · Since 2006
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">
      {children}
    </motion.span>
  );
};

/* -------------------------------- FOUNDER -------------------------------- */

const Founder = ({ reduce }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#0b0906] px-6 py-24 text-white md:px-10 md:py-32">
      {/* Watermark */}
      <div className="pointer-events-none absolute right-[-4%] top-12 select-none">
        <span className="font-serif italic text-white/[0.035] leading-none whitespace-nowrap" style={{ fontSize: 'clamp(120px, 22vw, 360px)' }}>
          Founder
        </span>
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        {/* Portrait */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1, ease: EASE }}
          className="relative"
        >
          <div className="absolute -top-3 -left-3 hidden h-full w-full rounded-[28px] border border-[#d0ad6b]/30 md:block pointer-events-none" />

          <motion.div
            style={reduce ? undefined : { y: portraitY }}
            className="relative overflow-hidden rounded-[28px] border border-[#d0ad6b]/20 bg-[#17120f] will-change-transform"
          >
            <img src={r3} alt="Kuldeep Tomar, Owner of River Green" className="h-[440px] w-full object-cover md:h-[540px]" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0906] via-[#0b0906]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#e8d08e]">River Green</p>
              <p className="mt-1 font-serif text-3xl text-white md:text-4xl">Kuldeep Tomar</p>
              <p className="mt-1 text-[12px] tracking-wide text-white/55">Owner &amp; Managing Director · Since 2006</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Quote + bio */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <span className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d0ad6b]">
            <span className="h-[1px] w-6 bg-[#d0ad6b]" /> Founder's Note
          </span>

          <div className="relative">
            <Quote size={48} className="absolute -top-2 -left-2 text-[#d0ad6b]/15" strokeWidth={1.5} />
            <h2 className="relative pl-8 font-serif italic leading-[1.1] text-white" style={{ fontSize: 'clamp(26px, 3.6vw, 50px)' }}>
              Land is patient. The right plan, given decades, becomes a quiet inheritance for an entire family.
            </h2>
          </div>

          <p className="mt-8 max-w-xl text-sm leading-relaxed text-white/60 md:text-[15px]">
            For two decades, Kuldeep has shaped plotted townships across Western UP with one simple thesis: roads first, parks first, titles first — sales come later. That order is what our residents have learned to trust.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <span className="font-serif text-2xl italic text-[#e8d08e]">— Kuldeep Tomar</span>
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#d0ad6b]/40 via-white/10 to-transparent" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* -------------------------------- JOURNEY -------------------------------- */

const Journey = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.6'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#0b0906] px-6 py-24 text-white md:px-10 md:py-32">
      {/* Watermark */}
      <div className="pointer-events-none absolute left-[-4%] top-8 select-none">
        <span className="font-serif italic text-white/[0.04] leading-none" style={{ fontSize: 'clamp(120px, 22vw, 360px)' }}>
          Journey
        </span>
      </div>

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mb-16 text-center md:mb-20"
        >
          <span className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d0ad6b]">
            <span className="h-[1px] w-6 bg-[#d0ad6b]" /> The Journey <span className="h-[1px] w-6 bg-[#d0ad6b]" />
          </span>
          <h2 className="font-serif leading-[1.04]" style={{ fontSize: 'clamp(32px, 5vw, 68px)' }}>
            Two decades, <span className="italic text-[#e8d08e]">one long view</span>.
          </h2>
        </motion.div>

        <div className="relative">
          {/* Spine */}
          <div className="absolute bottom-0 left-6 top-0 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2" />
          <motion.div
            style={{ scaleY: lineScale, transformOrigin: 'top' }}
            className="absolute bottom-0 left-6 top-0 w-px bg-gradient-to-b from-[#d0ad6b] via-[#e8d08e] to-[#b48b48] md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-14 md:space-y-20">
            {MILESTONES.map((item, i) => (
              <MilestoneRow key={item.year} item={item} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const MilestoneRow = ({ item, index }) => {
  const isEven = index % 2 === 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, ease: EASE }}
      className="relative grid grid-cols-1 items-center gap-2 pl-16 md:grid-cols-2 md:gap-16 md:pl-0"
    >
      {/* Node dot */}
      <div className="absolute left-6 top-3 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#d0ad6b] bg-[#0b0906] md:left-1/2 md:top-1/2 md:-translate-y-1/2">
        <div className="absolute inset-1 rounded-full bg-[#e8d08e]" />
      </div>

      {/* Year */}
      <div className={`${isEven ? 'md:order-1 md:pr-8 md:text-right' : 'md:order-2 md:pl-8'}`}>
        <p className="font-serif text-5xl leading-none text-[#e8d08e] md:text-6xl">{item.year}</p>
      </div>

      {/* Text */}
      <div className={`${isEven ? 'md:order-2 md:pl-8' : 'md:order-1 md:pr-8 md:text-right'}`}>
        <h3 className="font-serif text-xl text-white md:text-2xl">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/55 md:text-[15px]">{item.desc}</p>
      </div>
    </motion.div>
  );
};

/* -------------------------------- VALUES --------------------------------- */

const Values = () => (
  <section className="relative overflow-hidden bg-[#0b0906] px-6 py-24 text-white md:px-10 md:py-32">
    {/* Watermark */}
    <div className="pointer-events-none absolute right-[-4%] top-10 select-none">
      <span className="font-serif italic text-white/[0.04] leading-none" style={{ fontSize: 'clamp(120px, 22vw, 360px)' }}>
        Values
      </span>
    </div>

    <div className="relative mx-auto max-w-7xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.9, ease: EASE }}
        className="mb-14 text-center md:mb-20"
      >
        <span className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d0ad6b]">
          <span className="h-[1px] w-6 bg-[#d0ad6b]" /> What Guides Us <span className="h-[1px] w-6 bg-[#d0ad6b]" />
        </span>
        <h2 className="font-serif leading-[1.04]" style={{ fontSize: 'clamp(32px, 5vw, 68px)' }}>
          Three guiding <span className="italic bg-gradient-to-r from-[#e8d08e] via-[#d0ad6b] to-[#b48b48] bg-clip-text text-transparent">principles</span>.
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
        {VALUES.map((item, i) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, delay: i * 0.12, ease: EASE }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-[24px] border border-white/8 bg-gradient-to-br from-[#13100a] to-[#0d0b08] p-8 transition-colors duration-500 hover:border-[#d0ad6b]/40 md:p-10"
          >
            <div className="absolute -top-px left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-[#d0ad6b]/60 to-transparent" />
            <span className="pointer-events-none absolute -bottom-4 right-2 font-serif italic text-[80px] leading-none text-[#d0ad6b]/8">
              0{i + 1}
            </span>

            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d0ad6b]/30 bg-[#d0ad6b]/15 text-[#e8d08e] transition-colors duration-500 group-hover:bg-[#d0ad6b] group-hover:text-black">
              <item.icon size={24} strokeWidth={1.5} />
            </div>
            <h3 className="font-serif text-2xl text-white md:text-[26px]">{item.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-white/55 md:text-[15px]">{item.desc}</p>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);

/* ------------------------------ CLOSING CTA ------------------------------ */

const ClosingCta = ({ navigate }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section ref={ref} className="relative overflow-hidden px-6 py-28 md:px-10 md:py-40">
      <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform">
        <img src={r4} alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(11,9,6,0.88)_10%,rgba(11,9,6,0.72)_55%,rgba(11,9,6,0.95)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(208,173,107,0.18)_0%,transparent_55%)]" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 1, ease: EASE }}
        className="relative z-10 mx-auto max-w-4xl text-center text-white"
      >
        <span className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#e8d08e]">
          <span className="h-[1px] w-6 bg-[#d0ad6b]" /> Your Next Chapter <span className="h-[1px] w-6 bg-[#d0ad6b]" />
        </span>

        <h2 className="font-serif leading-[0.98] tracking-tight" style={{ fontSize: 'clamp(38px, 6vw, 96px)' }}>
          Plan your next
          <br />
          <span className="italic bg-gradient-to-r from-[#e8d08e] via-[#d0ad6b] to-[#b48b48] bg-clip-text text-transparent">
            address with us.
          </span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-sm leading-relaxed text-white/70 md:text-[15px]">
          Connect with our team to compare project options, schedule site visits, and choose a plot aligned with your long-term goals.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#d0ad6b] px-8 py-4 text-[11px] font-bold uppercase tracking-[0.24em] text-black transition-all hover:bg-white active:scale-[0.97]"
          >
            Book Site Visit
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/ourproject')}
            className="rounded-full border border-white/30 bg-white/[0.05] px-8 py-4 text-[11px] font-bold uppercase tracking-[0.24em] text-white transition-all hover:bg-white/15 active:scale-[0.97]"
          >
            Compare Projects
          </button>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 text-sm text-[#e8d08e] sm:flex-row sm:gap-8">
          <a href="tel:+919876543210" className="flex items-center gap-2 transition-colors hover:text-white">
            <Phone size={14} /> +91 98765 43210
          </a>
          <span className="hidden h-4 w-px bg-white/20 sm:block" />
          <a href="mailto:info@rivergreen.in" className="flex items-center gap-2 transition-colors hover:text-white">
            <Mail size={14} /> info@rivergreen.in
          </a>
          <span className="hidden h-4 w-px bg-white/20 sm:block" />
          <a
            href="https://www.google.com/maps?q=VADHEH,+Shamli+Rd,+Shamli,+Mundetkalan,+Uttar+Pradesh+247776"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 transition-colors hover:text-white"
          >
            <MapPin size={14} /> VADHEH, Shamli
          </a>
        </div>
      </motion.div>
    </section>
  );
};

/* ------------------------------ COUNTER ------------------------------ */

const AnimatedCounter = ({ value }) => {
  const ref = useRef(null);
  const [displayValue, setDisplayValue] = useState('0');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const numeric = Number.parseInt(value.replace(/\D/g, ''), 10);
    const suffix = value.replace(/[\d]/g, '');
    const target = Number.isNaN(numeric) ? 0 : numeric;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const start = performance.now();
        const duration = 1700;
        const tick = (time) => {
          const p = Math.min((time - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplayValue(`${Math.round(target * eased)}${suffix}`);
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.45 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <p ref={ref} className="font-serif text-3xl text-[#b48b48] md:text-4xl">
      {displayValue}
    </p>
  );
};

export default About;
