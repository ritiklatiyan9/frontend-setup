import { useRef, useState } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const paragraph =
  'At Defence Garden, we believe a home is more than four walls. It is the rhythm of morning light across tree-lined avenues, the quiet of a colony built for generations, and the trust of land titles backed by clarity. Every plot is a promise.';

const WORDS = paragraph.split(' ');

// Scroll-linked word reveal with a SINGLE scroll subscriber. The original
// implementation called useTransform in a loop (~100 subscribers per paragraph)
// which ran on every scroll frame. Here we listen once via useMotionValueEvent,
// derive an integer "revealed up to" index by rounding scroll progress, and
// only re-render when that integer changes (≤ words.length renders total over
// the entire scroll). CSS handles the per-word opacity/Y transition.
export default function ScrollTextReveal() {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'start 0.15'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = Math.max(0, Math.min(WORDS.length, Math.round(latest * WORDS.length)));
    setRevealed((prev) => (prev !== next ? next : prev));
  });

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#F8F7F2] py-28 md:py-48 overflow-hidden"
    >
      {/* Decorative gold border line */}
      <div className="absolute left-1/2 top-0 w-px h-16 bg-gradient-to-b from-transparent to-[#B49A5A]/60" />

      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-[#B49A5A] text-[11px] tracking-[0.35em] uppercase font-bold mb-8 md:mb-12 text-center"
        >
          — Our Philosophy —
        </motion.p>

        <p className="text-[#0D180C] text-[22px] sm:text-3xl md:text-5xl leading-[1.4] md:leading-[1.35] font-serif font-medium text-center">
          {WORDS.map((word, i) => {
            const isRevealed = i < revealed;
            return (
              <span
                key={i}
                className="inline-block mr-[0.35em] transition-[opacity,transform] duration-500 ease-out will-change-[opacity,transform]"
                style={{
                  opacity: isRevealed ? 1 : 0.18,
                  transform: isRevealed ? 'translateY(0px)' : 'translateY(8px)',
                }}
              >
                {word}
              </span>
            );
          })}
        </p>

        <div className="flex justify-center mt-12 md:mt-20">
          <Link
            to="/about"
            className="group inline-flex items-center gap-3 border-b-2 border-[#0D180C]/15 hover:border-[#B49A5A] pb-2 transition-colors duration-500"
          >
            <span className="text-[11px] md:text-[12px] tracking-[0.3em] uppercase font-bold text-[#0D180C] group-hover:text-[#B49A5A] transition-colors duration-500">
              Read Our Story
            </span>
            <ArrowUpRight
              size={18}
              className="text-[#0D180C] group-hover:text-[#B49A5A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
