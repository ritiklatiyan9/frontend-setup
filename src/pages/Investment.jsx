import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useInView } from 'framer-motion';
import {
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  MapPin,
  FileCheck,
  Sparkles,
  Phone,
  Mail,
  Calculator,
  Search,
  ClipboardCheck,
  KeyRound,
  Handshake,
} from 'lucide-react';
import SmoothScroll from '../components/SmoothScroll';
import investImg from '../assets/compressed/img/investimg.webp';
import investImg2 from '../assets/compressed/img/investimg2.webp';
import r4 from '../assets/compressed/img/r4.webp';
import r21 from '../assets/compressed/img/r21.webp';
import r22 from '../assets/compressed/img/r22.webp';
import r25 from '../assets/compressed/img/r25.webp';
import r1 from '../assets/compressed/img/r1.webp';

/* ============================ DATA ============================ */

const OPPORTUNITIES = [
  { id: 1, title: 'Residential Plots', tag: '01', img: r4, stat: '₹2,400', statLabel: 'sqft' },
  { id: 2, title: 'Commercial Frontage', tag: '02', img: r22, stat: '18–22%', statLabel: 'CAGR' },
  { id: 3, title: 'Strategic Land', tag: '03', img: r25, stat: '3–5y', statLabel: 'Hold' },
  { id: 4, title: 'Premium Villas', tag: '04', img: r21, stat: '<20', statLabel: 'Left' },
];

const PILLARS = [
  { icon: TrendingUp, num: '01', title: 'Measurable Growth', desc: 'Plots in the path of new highways and corridors.' },
  { icon: ShieldCheck, num: '02', title: 'Verified Titles', desc: 'Clean chain-of-title and legal documentation.' },
  { icon: MapPin, num: '03', title: 'Prime Geography', desc: 'Shamli–Meerut belt, fast-tracked to Delhi NCR.' },
  { icon: FileCheck, num: '04', title: 'Legal Clarity', desc: 'Single-window registry, mutation, and handover.' },
];

const PLANS = [
  { name: 'Residential', tagline: 'Dream Home Canvas', features: ['Vastu layouts', 'Grid roads', 'Gated entry', 'Green parks'] },
  { name: 'Investment', tagline: 'High Appreciation', features: ['Strategic location', 'New infrastructure', 'Clear titles', 'Boundary wall'], popular: true },
  { name: 'Premium Corner', tagline: 'Prime Visibility', features: ['Wider road access', 'Multi-facing', 'Better airflow', 'Exclusive entry'] },
];

const JOURNEY = [
  { icon: Search, num: '01', title: 'Discovery', desc: 'Site walk-through and corridor brief.' },
  { icon: ClipboardCheck, num: '02', title: 'Due Diligence', desc: 'Title chain and legal opinion.' },
  { icon: Handshake, num: '03', title: 'Booking', desc: 'Token, agreement, registration.' },
  { icon: KeyRound, num: '04', title: 'Handover', desc: 'Possession with lifelong support.' },
];

const INTRO_WORDS = 'Land, chosen carefully and planned patiently, becomes more than an asset.'.split(' ');

/* ============================ ROOT ============================ */

const Investment = () => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  return (
    <SmoothScroll>
      <div className="bg-[#060606] text-white font-sans antialiased overflow-x-hidden selection:bg-[#B49A5A] selection:text-black">
        <AmbientGlows />
        <Hero onExplore={() => navigate('/ourproject')} reduce={reduce} />
        <Thesis reduce={reduce} />
        <Opportunities navigate={navigate} />
        <ROICalculator />
        <Pillars />
        <Journey />
        <Plans navigate={navigate} />
        <CTA navigate={navigate} />
      </div>
    </SmoothScroll>
  );
};

/* ===================== SHARED PRIMITIVES ===================== */

const AmbientGlows = () => (
  <div className="fixed inset-0 z-0 pointer-events-none">
    <div className="absolute top-1/4 -left-64 w-[40vw] h-[40vw] rounded-full bg-[radial-gradient(circle,rgba(180,154,90,0.06)_0%,transparent_70%)]" />
    <div className="absolute top-3/4 -right-64 w-[50vw] h-[50vw] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.03)_0%,transparent_70%)]" />
  </div>
);

// Compact section eyebrow used everywhere — keeps headers consistent and tight.
const Eyebrow = ({ children, center }) => (
  <span className={`inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#B49A5A] ${center ? 'justify-center' : ''}`}>
    <span className="h-[1px] w-6 bg-[#B49A5A]" />
    {children}
    {center && <span className="h-[1px] w-6 bg-[#B49A5A]" />}
  </span>
);

// Reveal wrapper: fades + lifts content when scrolled into view. Centralizes
// the viewport/transition math so individual components don't repeat it.
const Reveal = ({ children, delay = 0, y = 24, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

const SectionHead = ({ chapter, title, accent, sub, center }) => (
  <Reveal className={`mb-10 md:mb-14 ${center ? 'text-center' : ''}`}>
    <Eyebrow center={center}>{chapter}</Eyebrow>
    <h2 className="mt-3 font-serif leading-[1.04] text-white" style={{ fontSize: 'clamp(26px, 4vw, 52px)' }}>
      {title} <span className="italic text-[#E8D08E]">{accent}</span>.
    </h2>
    {sub && <p className={`mt-3 text-[13px] md:text-sm text-white/55 leading-relaxed ${center ? 'mx-auto max-w-md' : 'max-w-md'}`}>{sub}</p>}
  </Reveal>
);

// Animated counter — counts up to `to` once on enter view.
const Counter = ({ to, suffix = '', className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / 1400, 1);
      setVal((1 - Math.pow(1 - p, 3)) * to);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref} className={className}>{Math.floor(val).toLocaleString('en-IN')}{suffix}</span>;
};

/* ============================ HERO ============================ */

const Hero = ({ onExplore, reduce }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-8%']);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[92svh] overflow-hidden z-10 bg-[#060606] flex flex-col">
      <div className="absolute inset-0">
        <img src={investImg} alt="" className="w-full h-full object-cover opacity-[0.16]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,6,0.55)_0%,rgba(6,6,6,0.5)_45%,rgba(6,6,6,0.96)_100%)]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:60px_60px]" />

      <motion.div
        style={reduce ? undefined : { y, opacity: fade }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10 pt-24 md:pt-28 pb-12 flex-1 flex flex-col"
      >
        {/* Pulsing badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-5"
        >
          <span className="inline-flex mt-20 items-center gap-2.5 rounded-full border border-[#B49A5A]/40 bg-[#B49A5A]/10 px-4 py-1.5 backdrop-blur-md">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex w-full h-full rounded-full bg-[#E8D08E] opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full w-1.5 h-1.5 bg-[#E8D08E]" />
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.35em] text-[#E8D08E]">Pre-Booking Open</span>
          </span>
        </motion.div>

        {/* Title */}
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-[10px] uppercase tracking-[0.5em] font-bold text-white/40 mb-4"
          >
            Introducing
          </motion.p>

          <h1 className="overflow-hidden mt-10 font-serif leading-[0.92] tracking-[-0.025em]">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block bg-gradient-to-r from-[#E8D08E] via-[#fff5d4] to-[#B49A5A] bg-clip-text text-transparent pb-2"
                style={{ fontSize: 'clamp(44px, 7.5vw, 110px)' }}
              >
                Defence Garden
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="my-5 flex items-center justify-center gap-3"
          >
            <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#B49A5A]" />
            <span className="text-[#B49A5A] text-sm">◆</span>
            <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#B49A5A]" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mx-auto max-w-xl text-[13px] md:text-[14px] text-white/60"
          >
            Three flagship townships across Western UP — opening between <span className="text-[#E8D08E] font-semibold">2026 &amp; 2027</span>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="mt-6 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center"
          >
            <button
              onClick={onExplore}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#B49A5A] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.24em] text-black transition-all hover:bg-white shadow-[0_10px_30px_rgba(180,154,90,0.3)]"
            >
              Register Interest
              <ArrowUpRight size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <a
              href="#opportunities"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.24em] text-white hover:bg-white/10 transition-all"
            >
              <Sparkles size={11} className="text-[#E8D08E]" />
              Brochure
            </a>
          </motion.div>
        </div>
 
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[9px] uppercase tracking-[0.3em] text-white/35"
      >
        <span>Scroll</span>
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }} className="h-6 w-px bg-gradient-to-b from-[#B49A5A] to-transparent" />
      </motion.div>
    </section>
  );
};

/* =========================== THESIS =========================== */

const Thesis = ({ reduce }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.3'] });
  const { scrollYProgress: imgProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(imgProgress, [0, 1], ['-6%', '6%']);

  return (
    <section ref={ref} className="relative z-10 py-16 md:py-24 overflow-hidden">
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 md:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        {/* Compact image */}
        <motion.div style={reduce ? undefined : { y: imgY }} className="relative will-change-transform">
          <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/10">
            <img src={r1} alt="" className="h-[280px] md:h-[360px] w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060606]/75 to-transparent" />
            <div className="absolute left-4 top-4 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.3em] text-[#E8D08E]">
              <span className="h-[1px] w-4 bg-[#B49A5A]" /> Chapter 01
            </div>
            <p className="absolute bottom-4 left-4 right-4 font-serif text-base md:text-lg italic text-white">
              "Patience compounds. So does land."
            </p>
          </div>
          <Reveal delay={0.2} className="absolute -right-2 -top-4 rotate-[-3deg] rounded-xl border border-[#B49A5A]/30 bg-[#0d0b08] px-3.5 py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
            <p className="font-serif text-xl text-[#E8D08E]">20+</p>
            <p className="mt-0.5 text-[8px] uppercase tracking-[0.3em] text-white/50">Years Trust</p>
          </Reveal>
        </motion.div>

        {/* Word reveal text */}
        <div>
          <Eyebrow>The Thesis</Eyebrow>
          <h2 className="mt-3 font-serif leading-[1.15] text-white" style={{ fontSize: 'clamp(22px, 2.8vw, 38px)' }}>
            {INTRO_WORDS.map((w, i) => {
              const start = i / INTRO_WORDS.length;
              const end = start + 1 / INTRO_WORDS.length;
              return (
                <Word key={i} progress={scrollYProgress} range={[start, end]}>{w}</Word>
              );
            })}
          </h2>

          <Reveal delay={0.15}>
            <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              {[
                { to: 5000, suffix: '+', l: 'Plots' },
                { to: 12, suffix: '+', l: 'Townships' },
                { to: 20, suffix: '+', l: 'Years' },
              ].map((s) => (
                <div key={s.l}>
                  <Counter to={s.to} suffix={s.suffix} className="font-serif text-xl md:text-2xl text-[#E8D08E]" />
                  <p className="mt-0.5 text-[9px] uppercase tracking-[0.25em] text-white/45">{s.l}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.18, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return <motion.span style={{ opacity, y }} className="mr-[0.25em] inline-block">{children}</motion.span>;
};

/* ========================= OPPORTUNITIES ========================= */

const Opportunities = ({ navigate }) => (
  <section id="opportunities" className="relative z-10 overflow-hidden bg-[#0a0906] py-16 md:py-24">
    <div className="relative mx-auto max-w-7xl px-6 md:px-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
        <SectionHead chapter="Chapter 02 · Opportunities" title="Four ways to" accent="enter" />
        <Reveal delay={0.1} className="md:max-w-xs md:text-right">
          <p className="text-[13px] text-white/55">Each path is shaped for a different investor — entry plots, frontages, hold-and-appreciate parcels, or scarcity villas.</p>
        </Reveal>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {OPPORTUNITIES.map((item, i) => (
          <OpportunityCard key={item.id} item={item} idx={i} onOpen={() => navigate('/ourproject')} />
        ))}
      </div>
    </div>
  </section>
);

const OpportunityCard = ({ item, idx, onOpen }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      onClick={onOpen}
      className="group relative cursor-pointer overflow-hidden rounded-2xl ring-1 ring-white/8 bg-[#0d0b08] hover:ring-[#B49A5A]/40 transition-all"
    >
      <div className="relative h-[160px] md:h-[200px] overflow-hidden">
        <motion.img style={{ y: imgY }} src={item.img} alt={item.title} className="absolute inset-0 w-full h-[112%] object-cover will-change-transform" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b08] via-[#0d0b08]/30 to-transparent" />
        <div className="absolute top-2.5 left-2.5 text-[9px] font-bold uppercase tracking-[0.25em] text-[#E8D08E]">
          {item.tag}
        </div>
        <div className="absolute bottom-2.5 right-2.5 rounded-lg border border-[#B49A5A]/30 bg-black/55 px-2 py-1 backdrop-blur-md">
          <p className="font-serif text-sm md:text-base text-[#E8D08E] leading-tight">{item.stat}</p>
          <p className="text-[8px] uppercase tracking-[0.25em] text-white/55">{item.statLabel}</p>
        </div>
      </div>

      <div className="p-3.5 md:p-4">
        <h3 className="font-serif text-base md:text-lg text-white group-hover:translate-x-0.5 transition-transform">{item.title}</h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#B49A5A] font-bold">Explore</span>
          <span className="w-7 h-7 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/15 group-hover:bg-[#B49A5A] group-hover:border-[#B49A5A] transition-all">
            <ArrowUpRight size={11} className="text-white group-hover:text-black transition-colors" />
          </span>
        </div>
      </div>

      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#B49A5A] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.article>
  );
};

/* ===================== ROI CALCULATOR (compact) ===================== */

const fmtINR = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};

const Slider = ({ label, value, min, max, step, onChange, format }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#B49A5A]">{label}</span>
        <span className="font-serif text-lg md:text-xl text-white">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--p': `${pct}%` }}
        className="dg-range w-full"
      />
    </div>
  );
};

const ROICalculator = () => {
  const [amount, setAmount] = useState(500000);
  const [years, setYears] = useState(5);
  const [cagr, setCagr] = useState(20);

  const finalValue = amount * Math.pow(1 + cagr / 100, years);
  const profit = finalValue - amount;
  const multiplier = finalValue / amount;
  const series = Array.from({ length: years + 1 }, (_, i) => amount * Math.pow(1 + cagr / 100, i));
  const maxVal = series[series.length - 1];

  return (
    <section className="relative z-10 overflow-hidden py-16 md:py-24">
      <style>{`
        .dg-range { -webkit-appearance: none; appearance: none; height: 3px; border-radius: 999px; background: linear-gradient(to right, #B49A5A 0%, #B49A5A var(--p,50%), rgba(255,255,255,0.08) var(--p,50%), rgba(255,255,255,0.08) 100%); outline: none; cursor: pointer; }
        .dg-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 2.5px solid #B49A5A; box-shadow: 0 3px 10px rgba(180,154,90,0.4); cursor: grab; transition: transform 0.15s; }
        .dg-range::-webkit-slider-thumb:active { transform: scale(1.15); }
        .dg-range::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 2.5px solid #B49A5A; box-shadow: 0 3px 10px rgba(180,154,90,0.4); cursor: grab; }
      `}</style>

      <div className="relative mx-auto max-w-6xl px-6 md:px-10">
        <SectionHead chapter="Chapter 03 · Calculator" title="What could land" accent="build" sub="Slide the dials. Numbers update with compound growth at our historical CAGR." center />

        <Reveal delay={0.1}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
            {/* Controls */}
            <div className="rounded-2xl border border-white/8 bg-[#0d0b08] p-5 md:p-7 space-y-6">
              <Slider label="Amount" value={amount} min={100000} max={20000000} step={50000} onChange={setAmount} format={fmtINR} />
              <Slider label="Hold" value={years} min={1} max={15} step={1} onChange={setYears} format={(v) => `${v} ${v === 1 ? 'Yr' : 'Yrs'}`} />
              <Slider label="CAGR" value={cagr} min={10} max={28} step={1} onChange={setCagr} format={(v) => `${v}%`} />

              <div className="border-t border-white/10 pt-4 flex flex-wrap gap-1.5">
                {[
                  { l: '₹5L · 5y', a: 500000, y: 5, c: 18 },
                  { l: '₹15L · 7y', a: 1500000, y: 7, c: 20 },
                  { l: '₹50L · 10y', a: 5000000, y: 10, c: 22 },
                ].map((p) => (
                  <button
                    key={p.l}
                    onClick={() => { setAmount(p.a); setYears(p.y); setCagr(p.c); }}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-bold text-white/65 hover:border-[#B49A5A]/40 hover:text-white transition-colors"
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Results */}
            <div className="relative overflow-hidden rounded-2xl border border-[#B49A5A]/25 bg-gradient-to-br from-[#1a140a] via-[#0d0b08] to-[#0d0b08] p-5 md:p-7">
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#B49A5A]/15 blur-3xl pointer-events-none" />

              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#B49A5A] mb-1 relative z-10">Projected</p>
              <h3 className="font-serif text-white leading-none mb-1 relative z-10" style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>
                {fmtINR(finalValue)}
              </h3>
              <p className="text-white/45 text-xs relative z-10">{years}y · {multiplier.toFixed(2)}× growth</p>

              <div className="mt-5 grid grid-cols-3 gap-2 relative z-10">
                <div className="rounded-xl border border-white/8 bg-black/30 px-2.5 py-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-white/40 mb-0.5">In</p>
                  <p className="text-white font-serif text-sm">{fmtINR(amount)}</p>
                </div>
                <div className="rounded-xl border border-[#B49A5A]/30 bg-[#B49A5A]/10 px-2.5 py-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#E8D08E] mb-0.5">Profit</p>
                  <p className="text-[#E8D08E] font-serif text-sm">{fmtINR(profit)}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-black/30 px-2.5 py-2">
                  <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-white/40 mb-0.5">×</p>
                  <p className="text-white font-serif text-sm">{multiplier.toFixed(1)}x</p>
                </div>
              </div>

              <div className="mt-5 relative z-10">
                <div className="flex items-end gap-1 h-20 md:h-24">
                  {series.map((v, i) => {
                    const h = (v / maxVal) * 100;
                    const isLast = i === series.length - 1;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center group/b">
                        <motion.div
                          className={`w-full rounded-t-sm ${isLast ? 'bg-gradient-to-t from-[#B49A5A] to-[#E8D08E]' : 'bg-gradient-to-t from-[#B49A5A]/30 to-[#B49A5A]/55'}`}
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        />
                        <span className="text-[8px] font-bold tracking-wider text-white/30 mt-1">Y{i}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* =========================== PILLARS =========================== */

const Pillars = () => (
  <section className="relative z-10 py-16 md:py-24 bg-[#0a0906]">
    <div className="relative mx-auto max-w-7xl px-6 md:px-10">
      <SectionHead chapter="Chapter 04 · Why It Works" title="Four pillars of" accent="conviction" center />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {PILLARS.map((p, i) => (
          <motion.article
            key={p.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
            className="group relative overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] p-4 md:p-5 hover:border-[#B49A5A]/40 hover:bg-white/[0.04] transition-all"
          >
            <span
              className="pointer-events-none absolute -right-1 -top-3 font-serif italic text-[#B49A5A]/10 leading-none group-hover:text-[#B49A5A]/25 transition-colors"
              style={{ fontSize: 'clamp(50px, 7vw, 90px)' }}
            >
              {p.num}
            </span>
            <div className="relative">
              <div className="mb-3 w-9 h-9 rounded-lg bg-[#B49A5A]/10 flex items-center justify-center group-hover:bg-[#B49A5A]/25 group-hover:rotate-[-6deg] transition-all">
                <p.icon size={16} className="text-[#E8D08E]" strokeWidth={1.5} />
              </div>
              <p className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#B49A5A] mb-1">Pillar {p.num}</p>
              <h3 className="font-serif text-base md:text-lg text-white mb-1.5 leading-tight">{p.title}</h3>
              <p className="text-white/55 text-[12px] md:text-[13px] leading-relaxed">{p.desc}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);

/* =========================== JOURNEY =========================== */

const Journey = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.3'] });
  const lineProgress = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const smooth = useSpring(lineProgress, { stiffness: 60, damping: 20 });

  return (
    <section ref={ref} className="relative z-10 py-16 md:py-24">
      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <SectionHead chapter="Chapter 05 · Your Journey" title="Discovery to" accent="handover" center />

        <div className="relative">
          {/* Desktop rail */}
          <div className="absolute hidden md:block top-[42px] left-[6%] right-[6%] h-[2px] bg-white/8 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-[#B49A5A] via-[#E8D08E] to-[#B49A5A]" style={{ width: smooth }} />
          </div>

          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4">
            {JOURNEY.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative z-10 mb-3 w-[80px] h-[80px] rounded-full bg-[#0a0906] ring-1 ring-[#B49A5A]/30 flex items-center justify-center">
                  <div className="w-[58px] h-[58px] rounded-full bg-gradient-to-br from-[#B49A5A]/20 to-transparent flex items-center justify-center">
                    <s.icon size={20} className="text-[#E8D08E]" strokeWidth={1.5} />
                  </div>
                  <span className="absolute -top-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#B49A5A] text-black flex items-center justify-center text-[10px] font-bold">{s.num}</span>
                </div>
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#B49A5A] mb-1">Step {s.num}</p>
                <h3 className="font-serif text-sm md:text-base text-white mb-1">{s.title}</h3>
                <p className="max-w-[180px] text-[11px] md:text-[12px] leading-relaxed text-white/55">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================ PLANS ============================ */

const Plans = ({ navigate }) => (
  <section className="relative z-10 py-16 md:py-24 bg-[#0a0906]">
    <div className="relative mx-auto max-w-6xl px-6 md:px-10">
      <SectionHead chapter="Chapter 06 · Choose Your Path" title="Three" accent="tracks" center />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
        {PLANS.map((plan, idx) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: idx * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className={`group relative rounded-2xl p-5 md:p-7 transition-all ${
              plan.popular
                ? 'bg-gradient-to-b from-[#1a140a] to-[#0d0b08] ring-1 ring-[#B49A5A]/40 shadow-[0_20px_60px_rgba(180,154,90,0.18)] md:-translate-y-3'
                : 'bg-[#0d0b08] ring-1 ring-white/8'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#E8D08E] via-[#B49A5A] to-[#8B733D] text-black px-4 py-1 rounded-full text-[9px] font-bold tracking-[0.22em] uppercase shadow-lg">
                ★ Top Pick
              </div>
            )}

            <p className="text-[#B49A5A] text-[9px] uppercase tracking-[0.3em] font-bold mb-2">{plan.name}</p>
            <h3 className="font-serif text-lg md:text-xl text-white mb-4 leading-tight">{plan.tagline}</h3>
            <div className="w-full h-[1px] bg-gradient-to-r from-[#B49A5A]/40 via-white/10 to-transparent mb-4" />

            <ul className="space-y-2.5 mb-6">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-white/65 text-[12px] md:text-[13px]">
                  <span className="mt-[6px] h-[4px] w-[4px] rounded-full bg-[#B49A5A] flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => navigate('/contact')}
              className={`w-full py-3 rounded-full font-bold tracking-[0.22em] uppercase text-[10px] transition-all ${
                plan.popular ? 'bg-[#B49A5A] text-black hover:bg-white' : 'bg-white/5 text-white border border-white/15 hover:bg-white hover:text-black'
              }`}
            >
              Request Details
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

/* ============================ CTA ============================ */

const CTA = ({ navigate }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <section ref={ref} className="relative z-10 overflow-hidden py-16 md:py-24 px-6 md:px-10">
      <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform">
        <img src={investImg2} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(6,6,6,0.88)_10%,rgba(6,6,6,0.72)_55%,rgba(6,6,6,0.95)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(180,154,90,0.16)_0%,transparent_55%)]" />
      </motion.div>

      <Reveal className="relative z-10 mx-auto max-w-3xl text-center">
        <Eyebrow center>Epilogue · Your Move</Eyebrow>
        <h2 className="mt-3 font-serif leading-[1] tracking-tight text-white" style={{ fontSize: 'clamp(28px, 4.5vw, 60px)' }}>
          Long-term value.
          <br />
          <span className="italic bg-gradient-to-r from-[#E8D08E] via-[#B49A5A] to-[#8a7240] bg-clip-text text-transparent">Smart investment.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[13px] text-white/65">
          Schedule a private walkthrough or request the investor deck.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button onClick={() => navigate('/contact')} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#B49A5A] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.24em] text-black transition-all hover:bg-white">
            Schedule Visit
            <ArrowUpRight size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <button onClick={() => navigate('/ourproject')} className="rounded-full border border-white/30 bg-white/[0.05] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.24em] text-white hover:bg-white/15 transition-all">
            Compare
          </button>
        </div>

        <div className="mt-7 flex flex-col items-center justify-center gap-2 text-[12px] text-[#E8D08E] sm:flex-row sm:gap-6">
          <a href="tel:+919876543210" className="flex items-center gap-1.5 hover:text-white transition-colors"><Phone size={12} /> +91 98765 43210</a>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <a href="mailto:info@rivergreen.in" className="flex items-center gap-1.5 hover:text-white transition-colors"><Mail size={12} /> info@rivergreen.in</a>
        </div>
      </Reveal>
    </section>
  );
};

export default Investment;
