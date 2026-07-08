import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Trees, Shield, Route, Building2, Droplets } from 'lucide-react';
import layoutDgphase2 from '../assets/compressed/previews/layout-dgphase2.webp';
import layoutBudhana from '../assets/compressed/previews/layout-budhana.webp';
import gateRivergreen from '../assets/compressed/previews/gate-rivergreen.webp';
import useIsTouchDevice from '../lib/useIsTouchDevice';

const amenities = [
  { icon: Trees, title: 'Lush Green Cover', desc: 'Curated parks and mature trees throughout the colony.' },
  { icon: Shield, title: '24/7 Gated Security', desc: 'CCTV surveillance with trained guards at every gate.' },
  { icon: Route, title: '40 & 50 ft Roads', desc: 'Wide, thoughtfully planned roads for effortless living.' },
  { icon: Building2, title: 'Modern Infrastructure', desc: 'Underground utilities with RCC drainage network.' },
  { icon: Droplets, title: 'Water & Drainage', desc: 'Reliable municipal water supply and storm drainage.' },
];

function AmenityCard({ item, i }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const Icon = item.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="group relative p-5 sm:p-6 md:p-8 rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#B49A5A]/40 transition-colors duration-500"
    >
      <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl bg-[#B49A5A]/10 flex items-center justify-center mb-4 sm:mb-5 group-hover:bg-[#B49A5A]/20 transition-colors duration-500">
        <Icon size={20} className="text-[#B49A5A]" strokeWidth={1.5} />
      </div>
      <h4 className="text-white font-serif text-base sm:text-lg md:text-xl mb-2">{item.title}</h4>
      <p className="text-white/50 text-[12px] sm:text-[13px] leading-relaxed">{item.desc}</p>
      <div className="absolute top-4 right-4 sm:top-5 sm:right-5 text-[10px] font-bold tracking-[0.2em] text-white/10 group-hover:text-[#B49A5A]/40 transition-colors duration-500">
        0{i + 1}
      </div>
    </motion.div>
  );
}

export default function ParallaxAmenities() {
  const ref = useRef(null);
  const isTouch = useIsTouchDevice();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Parallax y-translates — disabled on touch devices to keep mobile scroll smooth
  const yBack = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['-8%', '8%']);
  const yMid = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['-4%', '4%']);
  const yFront = useTransform(scrollYProgress, [0, 1], isTouch ? ['0%', '0%'] : ['-2%', '2%']);

  return (
    <section
      ref={ref}
      className="relative w-full bg-[#060606] overflow-hidden py-20 sm:py-24 md:py-32"
    >
      {/* Balanced 2-column gallery — no empty space */}
      <div className="relative max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 mb-16 sm:mb-20 md:mb-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 md:gap-6">
          {/* LEFT: Large hero image */}
          <motion.div
            style={{ y: yBack }}
            className="md:col-span-7 relative h-[50vh] sm:h-[60vh] md:h-[70vh] rounded-[22px] md:rounded-[28px] overflow-hidden will-change-transform group"
          >
            <img
              src={layoutDgphase2}
              alt="Township master layout"
              className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7">
              <p className="text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#B49A5A] font-bold mb-2">
                Master Layout
              </p>
              <p className="text-white font-serif text-xl sm:text-2xl md:text-3xl leading-tight">
                Every plot has its own story.
              </p>
            </div>
          </motion.div>

          {/* RIGHT: Stacked column */}
          <div className="md:col-span-5 grid grid-cols-1 gap-4 sm:gap-5 md:gap-6 md:h-[70vh]">
            {/* Landmark image */}
            <motion.div
              style={{ y: yMid }}
              className="relative h-[30vh] sm:h-[35vh] md:h-auto rounded-[22px] md:rounded-[28px] overflow-hidden will-change-transform group"
            >
              <img
                src={gateRivergreen}
                alt="River Green main gate"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#B49A5A] font-bold mb-1">
                  Landmark
                </p>
                <p className="text-white font-serif text-lg sm:text-xl">Grand Entrance</p>
              </div>
            </motion.div>

            {/* Philosophy card with backdrop image */}
            <motion.div
              style={{ y: yFront }}
              className="relative rounded-[22px] md:rounded-[28px] overflow-hidden border border-white/8 will-change-transform min-h-[220px] sm:min-h-[260px]"
            >
              <img
                src={layoutBudhana}
                alt=""
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#060606]/80 via-[#060606]/70 to-[#B49A5A]/20" />
              <div className="relative z-10 h-full p-5 sm:p-6 md:p-8 flex flex-col justify-between">
                <p className="text-[10px] tracking-[0.3em] uppercase text-[#B49A5A] font-bold">
                  Design Philosophy
                </p>
                <p className="text-white text-base sm:text-lg md:text-2xl font-serif leading-snug mt-6">
                  Where architecture meets the calm of nature, crafted to outlast trends.
                </p>
                <div className="flex items-center gap-3 pt-4 sm:pt-6 border-t border-white/10 mt-4">
                  <span className="w-2 h-2 rounded-full bg-[#B49A5A]" />
                  <span className="text-[10px] sm:text-[11px] tracking-[0.25em] uppercase text-white/60 font-bold">
                    Defence Garden Standard
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Amenities grid */}
      <div className="relative max-w-[1300px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="mb-12 sm:mb-14 md:mb-20 text-center">
          <p className="text-[#B49A5A] text-[10px] sm:text-[11px] tracking-[0.3em] uppercase font-bold mb-3 sm:mb-4">
            Lifestyle & Amenities
          </p>
          <h2 className="text-white font-serif font-black leading-[1.05]" style={{ fontSize: 'clamp(30px, 5vw, 64px)' }}>
            Crafted for a <span className="italic text-[#B49A5A]">higher</span> standard
          </h2>
          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-[#B49A5A] to-transparent mx-auto mt-5 sm:mt-6" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {amenities.map((item, i) => (
            <AmenityCard key={item.title} item={item} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
