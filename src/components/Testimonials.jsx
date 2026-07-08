import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import r26 from '../assets/compressed/img/r26.webp';
import r4 from '../assets/compressed/img/r4.webp';
import r22 from '../assets/compressed/img/r22.webp';

const testimonials = [
  {
    quote:
      'Great communities are built with vision, trust, and attention to every detail. At Defence Garden, we design spaces that bring people closer to nature while offering the comfort of modern living.',
    author: 'Kuldeep Tomar',
    role: 'Founder, Defence Garden',
    image: r26,
    badge: 'Defence Garden',
  },
  {
    quote:
      'We looked at many options before choosing Defence Garden. The wide roads, green spaces, and clear legal documentation made the decision easy. It truly feels like a premium community.',
    author: 'Rajesh Kumar',
    role: 'Happy Homeowner',
    image: r4,
    badge: 'River Green, Shamli',
  },
  {
    quote:
      "The planning and infrastructure here is exceptional. Every corner of the colony reflects thoughtful design — it's a place where you feel proud to build your home.",
    author: 'Anita Sharma',
    role: 'Plot Owner',
    image: r22,
    badge: 'Defence Garden Phase 2, Shamli',
  },
];

const TestimonialSection = () => {
  const containerRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], isMobile ? [0, 0] : [-40, 40]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], isMobile ? [1, 1, 1] : [1.08, 1, 1.08]);
  const bgX = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const goTo = (dir) => {
    setDirection(dir);
    setCurrent((prev) => (prev + dir + testimonials.length) % testimonials.length);
  };

  const t = testimonials[current];

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#F8F7F2] overflow-hidden py-20 md:py-32"
    >
      {/* Watermark background */}
      <motion.div
        style={{ x: bgX }}
        aria-hidden
        className="absolute inset-0 pointer-events-none flex items-center justify-center select-none"
      >
        <span className="text-[22vw] md:text-[18vw] font-serif font-black text-[#0D180C]/[0.025] leading-none tracking-tighter">
          Voices
        </span>
      </motion.div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[1px] bg-[#AB8D54]" />
              <p className="text-[#AB8D54] text-[10px] font-bold tracking-[0.35em] uppercase">
                Testimonials
              </p>
            </div>
            <h2 className="text-[#0D180C] font-serif font-black leading-[0.95]" style={{ fontSize: 'clamp(40px, 6vw, 88px)' }}>
              What people
              <br />
              <span className="italic text-[#AB8D54]">are saying.</span>
            </h2>
          </motion.div>

          {/* Nav + counter */}
          <div className="flex flex-col items-start md:items-end gap-4">
            <div className="text-[#0D180C]/50 text-[11px] tracking-[0.3em] uppercase font-bold">
              <span className="text-[#AB8D54] text-2xl font-serif mr-2">
                {String(current + 1).padStart(2, '0')}
              </span>
              / {String(testimonials.length).padStart(2, '0')}
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => goTo(-1)}
                className="w-12 h-12 md:w-14 md:h-14 rounded-full border border-black/10 flex items-center justify-center hover:bg-[#0D180C] hover:border-[#0D180C] hover:text-white text-[#0D180C] transition-all duration-300 active:scale-[0.95]"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => goTo(1)}
                className="w-12 h-12 md:w-14 md:h-14 rounded-full border border-black/10 flex items-center justify-center hover:bg-[#AB8D54] hover:border-[#AB8D54] hover:text-white text-[#0D180C] transition-all duration-300 active:scale-[0.95]"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Editorial split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Quote column */}
          <div className="md:col-span-7 relative">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Giant quote glyph */}
                <Quote
                  size={80}
                  className="text-[#AB8D54]/15 absolute -top-8 -left-2 md:-top-10 md:-left-4"
                  strokeWidth={1}
                />

                {/* Stars */}
                <div className="flex items-center gap-1 mb-6 md:mb-8 relative">
                  {[...Array(5)].map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + i * 0.06, duration: 0.3 }}
                    >
                      <Star size={15} className="fill-[#AB8D54] text-[#AB8D54]" />
                    </motion.span>
                  ))}
                </div>

                <p className="text-[#0D180C] font-serif leading-[1.3] mb-10 md:mb-14 relative" style={{ fontSize: 'clamp(22px, 2.6vw, 38px)' }}>
                  &ldquo;{t.quote}&rdquo;
                </p>

                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-[#AB8D54]/30 flex-shrink-0">
                    <img src={t.image} alt={t.author} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-[#0D180C] font-bold text-lg md:text-xl font-serif">
                      {t.author}
                    </h4>
                    <p className="text-[#AB8D54] text-[11px] uppercase tracking-[0.2em] font-bold mt-1">
                      {t.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Dots */}
            <div className="flex gap-2 mt-12 pt-8 border-t border-[#0D180C]/10">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDirection(idx > current ? 1 : -1);
                    setCurrent(idx);
                  }}
                  className={`rounded-full transition-all duration-500 ${
                    idx === current ? 'w-10 h-2 bg-[#AB8D54]' : 'w-2 h-2 bg-black/15 hover:bg-black/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Image column */}
          <div className="md:col-span-5 relative">
            <div className="relative h-[420px] sm:h-[520px] md:h-[640px] rounded-[28px] md:rounded-[36px] overflow-hidden shadow-2xl shadow-black/10">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current}
                  style={isMobile ? undefined : { y: imageY, scale: imageScale }}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  src={t.image}
                  alt={t.author}
                  className="w-full h-full object-cover will-change-transform"
                  loading="lazy"
                  decoding="async"
                />
              </AnimatePresence>

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

              {/* Floating badge */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={`badge-${current}`}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="absolute top-5 left-5 bg-[#0D180C]/85 backdrop-blur-md text-white/90 px-4 py-2 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase"
              >
                {t.badge}
              </motion.div>

              {/* Bottom author strip */}
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
                <p className="text-[10px] tracking-[0.3em] uppercase text-[#B49A5A] font-bold mb-1">
                  Verified Voice
                </p>
                <p className="text-white font-serif text-xl md:text-2xl leading-tight">
                  {t.author}
                </p>
              </div>

              {/* Corner accent */}
              <div className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                <Quote size={14} className="text-white" />
              </div>
            </div>

            {/* Stat card under image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="hidden md:flex absolute -bottom-8 -left-8 bg-white border border-[#EBEAD8] rounded-2xl px-6 py-4 shadow-lg items-center gap-4"
            >
              <div className="text-3xl font-serif font-black text-[#0D180C]">4.9<span className="text-[#AB8D54]">.</span></div>
              <div>
                <div className="flex gap-0.5 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={11} className="fill-[#AB8D54] text-[#AB8D54]" />
                  ))}
                </div>
                <p className="text-[9px] tracking-[0.2em] uppercase text-[#0D180C]/50 font-bold">
                  Avg. client rating
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
