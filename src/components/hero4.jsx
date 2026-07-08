import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Trees, Shield, Route, Building2, Sparkles } from 'lucide-react';
import rivergreenPreview from '../assets/compressed/previews/rivergreen.webp';
import dgphase2Preview from '../assets/compressed/previews/dgphase2.webp';
import dgphase1Preview from '../assets/compressed/previews/dgphase1.webp';
import dgbudhanaPreview from '../assets/compressed/previews/dgbudhana.webp';
import dgmeerutPreview from '../assets/compressed/previews/dgmeerut.webp';
import defencekunjPreview from '../assets/compressed/previews/defencekunj.webp';

// Real colonies — ids match src/data/projects.js so each row opens its page.
const projects = [
  {
    id: 1,
    number: '01',
    name: 'River Green',
    location: 'Shamli, UP',
    tag: 'Flagship · 2024',
    image: rivergreenPreview,
  },
  {
    id: 5,
    number: '02',
    name: 'Defence Garden Phase 2',
    location: 'Shamli, UP',
    tag: 'Est. 2022',
    image: dgphase2Preview,
  },
  {
    id: 4,
    number: '03',
    name: 'Defence Garden Phase 1',
    location: 'Shamli, UP',
    tag: 'Est. 2021',
    image: dgphase1Preview,
  },
  {
    id: 2,
    number: '04',
    name: 'Defence Garden Budhana',
    location: 'Budhana, UP',
    tag: 'Est. 2022',
    image: dgbudhanaPreview,
  },
  {
    id: 3,
    number: '05',
    name: 'Defence Garden',
    location: 'Meerut, UP',
    tag: 'Est. 2014',
    image: dgmeerutPreview,
  },
  {
    id: 6,
    number: '06',
    name: 'Defence Kunj',
    location: 'Meerut, UP',
    tag: 'Est. 2016',
    image: defencekunjPreview,
  },
];

const pillars = [
  { icon: Trees, label: 'Green Living' },
  { icon: Shield, label: 'Gated Security' },
  { icon: Route, label: 'Wide Roads' },
  { icon: Building2, label: 'Smart Infra' },
];

function ProjectRow({ p, i }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
    >
    <Link
      to={`/project/${p.id}`}
      className="group relative grid grid-cols-12 items-center gap-3 sm:gap-4 md:gap-8 py-5 sm:py-7 md:py-10 border-b border-white/8 hover:border-[#B49A5A]/40 transition-colors duration-500 cursor-pointer"
    >
      {/* Hover image — floats in from bottom-right */}
      <div className="absolute top-1/2 right-20 -translate-y-1/2 w-[220px] h-[140px] md:w-[280px] md:h-[180px] rounded-2xl overflow-hidden opacity-0 scale-95 translate-x-6 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-0 transition-all duration-600 pointer-events-none z-0 shadow-2xl shadow-black/50 hidden md:block">
        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
      </div>

      {/* Number */}
      <div className="col-span-2 md:col-span-1 relative z-10">
        <span className="text-[#B49A5A] font-serif text-lg sm:text-xl md:text-2xl font-bold tracking-wider">
          {p.number}
        </span>
      </div>

      {/* Name */}
      <div className="col-span-7 md:col-span-5 relative z-10">
        <h3 className="text-white font-serif font-bold leading-[1.1] transition-transform duration-500 group-hover:translate-x-3" style={{ fontSize: 'clamp(18px, 3vw, 44px)' }}>
          {p.name}
        </h3>
      </div>

      {/* Tag */}
      <div className="col-span-3 md:col-span-3 relative z-10 text-right md:text-left">
        <span className="inline-block text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.15em] sm:tracking-[0.2em] uppercase text-white/40 group-hover:text-[#B49A5A] font-bold transition-colors duration-500">
          {p.tag}
        </span>
      </div>

      {/* Location */}
      <div className="hidden md:flex col-span-2 items-center gap-2 relative z-10 text-white/50 group-hover:text-white/80 transition-colors duration-500">
        <MapPin size={12} className="text-[#B49A5A]" />
        <span className="text-[12px]">{p.location}</span>
      </div>

      {/* Arrow */}
      <div className="hidden md:flex col-span-1 justify-end relative z-10">
        <div className="w-12 h-12 rounded-full border border-white/15 flex items-center justify-center group-hover:bg-[#B49A5A] group-hover:border-[#B49A5A] transition-all duration-400">
          <ArrowUpRight size={16} className="text-white/60 group-hover:text-black transition-colors duration-300" />
        </div>
      </div>
    </Link>
    </motion.div>
  );
}

export default function ProjectsSection() {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const yHero = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const scaleHero = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1, 1.12]);
  const yFloat1 = useTransform(scrollYProgress, [0, 1], [-40, 40]);
  const yFloat2 = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#060606] overflow-hidden py-16 md:py-24"
    >
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -right-[20vw] w-[60vw] h-[60vw] rounded-full bg-[#B49A5A]/5 blur-[180px]" />
        <div className="absolute bottom-0 -left-[20vw] w-[50vw] h-[50vw] rounded-full bg-white/3 blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12">
        {/* Header — compact, single-row on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-end mb-10 md:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-[#B49A5A]" />
              <p className="text-[#B49A5A] text-[11px] tracking-[0.35em] uppercase font-bold">
                Our Portfolio
              </p>
            </div>
            <h2 className="text-white font-serif font-black leading-[0.98] tracking-tight overflow-hidden" style={{ fontSize: 'clamp(36px, 4.8vw, 72px)' }}>
              <motion.span
                initial={{ y: '110%' }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block"
              >
                Projects{' '}
                <span className="italic bg-gradient-to-r from-[#B49A5A] to-[#E8D08E] bg-clip-text text-transparent">
                  that endure.
                </span>
              </motion.span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5"
          >
            <p className="text-white/55 text-[14px] md:text-[15px] leading-[1.65]">
              Six township developments, one shared standard of craft —
              planned around light, trees, and the rhythm of daily life.
            </p>
          </motion.div>
        </div>

        {/* Editorial image + meta */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 mb-16 md:mb-24">
          {/* Main hero image with parallax */}
          <motion.div
            ref={imageRef}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-8 relative h-[420px] md:h-[640px] rounded-[28px] md:rounded-[40px] overflow-hidden group"
          >
            <motion.img
              style={{ y: yHero, scale: scaleHero }}
              src={rivergreenPreview}
              alt="River Green flagship township"
              className="w-full h-full object-cover origin-center will-change-transform"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

            {/* Sparkle tag */}
            <div className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 bg-white/8 backdrop-blur-md border border-white/15 text-white text-[10px] font-bold uppercase tracking-[0.25em] px-4 py-2 rounded-full">
              <Sparkles size={12} className="text-[#B49A5A]" />
              <span>Flagship Development</span>
            </div>

            {/* Bottom info */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 flex items-end justify-between">
              <div>
                <p className="text-[10px] md:text-[11px] tracking-[0.3em] text-[#B49A5A] uppercase font-bold mb-2">
                  Featured Project
                </p>
                <h3 className="text-white font-serif font-bold mb-3" style={{ fontSize: 'clamp(28px, 3.6vw, 52px)' }}>
                  River Green
                </h3>
                <div className="flex items-center gap-2 text-white/70">
                  <MapPin size={13} />
                  <span className="text-[13px] tracking-wide">Shamli, UP</span>
                </div>
              </div>
              <Link
                to="/ourproject"
                className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-[#B49A5A] hover:border-[#B49A5A] transition-all duration-400 active:scale-[0.95]"
              >
                <ArrowUpRight size={20} className="text-white hover:text-black transition-colors duration-300" />
              </Link>
            </div>
          </motion.div>

          {/* Side stack */}
          <div className="md:col-span-4 flex flex-col gap-5 sm:gap-6 md:gap-8">
            {/* Floating card 1 */}
            <motion.div
              style={{ y: yFloat1 }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-[180px] md:h-[260px] rounded-[24px] overflow-hidden group will-change-transform"
            >
              <img src={dgphase2Preview} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#B49A5A] font-bold mb-1">Now Booking</p>
                <p className="text-white font-serif text-xl md:text-2xl">Defence Garden Phase 2</p>
              </div>
            </motion.div>

            {/* Stat card */}
            <motion.div
              style={{ y: yFloat2 }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-gradient-to-br from-[#B49A5A]/20 to-transparent border border-white/8 rounded-[24px] p-6 md:p-7 will-change-transform"
            >
              <div className="text-5xl md:text-6xl font-serif font-black text-white leading-none mb-2">
                20<span className="text-[#B49A5A]">+</span>
              </div>
              <p className="text-[11px] tracking-[0.25em] uppercase text-white/50 font-bold mb-4">
                Years of trust
              </p>
              <p className="text-white/60 text-[13px] leading-relaxed">
                Delivering legally-clear, thoughtfully-planned townships across North India.
              </p>
            </motion.div>

            {/* Pillars list */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="border border-white/8 rounded-[24px] p-5 md:p-6"
            >
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#B49A5A] font-bold mb-4">
                What we build around
              </p>
              <div className="grid grid-cols-2 gap-3">
                {pillars.map((pl, i) => {
                  const Icon = pl.icon;
                  return (
                    <motion.div
                      key={pl.label}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.4 + i * 0.06, duration: 0.4 }}
                      className="flex items-center gap-2.5"
                    >
                      <Icon size={14} className="text-[#B49A5A]" />
                      <span className="text-white/75 text-[12px] font-bold">{pl.label}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Project ledger (editorial rows) */}
        <div className="mb-14 md:mb-20">
          <div className="flex items-center justify-between mb-4 md:mb-6 px-1">
            <p className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-white/40 font-bold">
              The ledger
            </p>
            <p className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-white/40 font-bold">
              2026 — Active
            </p>
          </div>
          <div className="border-t border-white/8">
            {projects.map((p, i) => (
              <ProjectRow key={p.id} p={p} i={i} />
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pt-6"
        >
          <p className="text-white/55 text-sm md:text-base max-w-md">
            Every plot is backed by clear title, transparent pricing, and
            on-ground project management.
          </p>
          <Link
            to="/ourproject"
            className="group relative inline-flex items-center gap-3 py-4 px-10 border border-white/15 bg-transparent text-white font-bold text-[10px] sm:text-[11px] tracking-[0.25em] uppercase overflow-hidden transition-all duration-500 hover:border-[#B49A5A] rounded-full active:scale-[0.97]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#B49A5A] to-[#D4B96A] translate-y-[100%] transition-transform duration-500 ease-out group-hover:translate-y-0 rounded-full" />
            <span className="relative z-10 transition-colors duration-500 group-hover:text-black">
              View All Projects
            </span>
            <ArrowUpRight
              size={14}
              className="relative z-10 transition-all duration-300 group-hover:text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
