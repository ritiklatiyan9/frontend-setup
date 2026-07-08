import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Send,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';
import { projects } from '@/data/projects';

const EASE = [0.22, 1, 0.36, 1];

const OFFICE_ADDRESS = 'River Green Colony , Shamli Rd, Shamli, Mundet Kalan, Uttar Pradesh 247776';
const OFFICE_MAPS_URL = 'https://www.google.com/maps?q=VADHEH,+Shamli+Rd,+Shamli,+Mundetkalan,+Uttar+Pradesh+247776';
const PHONE = '+91 99276 69955';
const PHONE_HREF = 'tel:+919927669955';
const WHATSAPP = 'https://wa.me/919927669955';
const EMAIL = 'defencegarden009@gmail.com';

const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.id]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `*New Inquiry — Defence Garden*%0A%0A*Name:* ${encodeURIComponent(form.name)}%0A*Phone:* ${encodeURIComponent(form.phone)}%0A*Message:* ${encodeURIComponent(form.message)}`;
    window.open(`${WHATSAPP}?text=${text}`, '_blank');
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#B49A5A]/60 focus:bg-white/[0.05]';

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0906] text-white selection:bg-[#B49A5A] selection:text-black">
      {/* ===== HEADER ===== */}
      <div className="relative overflow-hidden px-6 pt-32 pb-12 md:px-10 md:pt-40 md:pb-16">
        <div className="pointer-events-none absolute right-[-4%] top-16 select-none">
          <span className="font-serif italic leading-none text-white/[0.04] whitespace-nowrap" style={{ fontSize: 'clamp(100px, 18vw, 300px)' }}>
            Contact
          </span>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,154,90,0.14)_0%,transparent_55%)]" />

        <Reveal className="relative mx-auto max-w-7xl">
          <span className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#B49A5A]">
            <span className="h-[1px] w-6 bg-[#B49A5A]" /> Get In Touch
          </span>
          <h1 className="max-w-3xl font-serif leading-[1.02]" style={{ fontSize: 'clamp(38px, 6vw, 84px)' }}>
            Let's find your <span className="italic bg-gradient-to-r from-[#E8D08E] via-[#B49A5A] to-[#8c6d32] bg-clip-text text-transparent">forever address</span>.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/55 md:text-[15px]">
            Free site visits with pickup for every colony. Message us and our team responds within working hours — usually much sooner.
          </p>
        </Reveal>
      </div>

      {/* ===== FORM + INFO ===== */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 pb-16 md:px-10 lg:grid-cols-12 lg:gap-8">
        {/* FORM */}
        <Reveal className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="relative h-full overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-[#13100a] to-[#0d0b08] p-7 md:p-10"
          >
            <div className="absolute -top-px left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-[#B49A5A]/60 to-transparent" />

            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#B49A5A]">Send a Message</p>
            <h2 className="mt-2 font-serif text-2xl text-white md:text-3xl">Book your free site visit</h2>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">Your Name</label>
                <input id="name" type="text" required value={form.name} onChange={handleChange} placeholder="Full name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="phone" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">Phone</label>
                <input id="phone" type="tel" required value={form.phone} onChange={handleChange} placeholder="+91 …" className={inputClass} />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="message" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">Message</label>
              <textarea
                id="message"
                rows={4}
                value={form.message}
                onChange={handleChange}
                placeholder="Which colony are you interested in? Preferred visit day?"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#B49A5A] px-8 py-4 text-[11px] font-bold uppercase tracking-[0.22em] text-black transition-all hover:bg-white active:scale-[0.97]"
              >
                {sent ? 'Opening WhatsApp…' : 'Send via WhatsApp'}
                <Send size={13} className="transition-transform group-hover:translate-x-1" />
              </button>
              <p className="text-[11px] leading-relaxed text-white/35">
                Opens WhatsApp with your message pre-filled — no forms lost in inboxes.
              </p>
            </div>
          </form>
        </Reveal>

        {/* INFO STACK */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Main office — the anchor card */}
          <Reveal delay={0.08}>
            <a
              href={OFFICE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-[24px] border border-[#B49A5A]/30 bg-gradient-to-br from-[#1a140a] to-[#0d0b08] p-6 transition-colors hover:border-[#B49A5A]/60 md:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B49A5A]/15 text-[#E8D08E]">
                  <MapPin size={20} strokeWidth={1.5} />
                </div>
                <ArrowUpRight size={18} className="text-white/25 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E8D08E]" />
              </div>
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.28em] text-[#B49A5A]">Main Office</p>
              <p className="mt-1.5 font-serif text-lg leading-snug text-white md:text-xl">{OFFICE_ADDRESS}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8D08E]">
                Open in Google Maps <ArrowRight size={11} />
              </span>
            </a>
          </Reveal>

          {/* Call + Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Reveal delay={0.14}>
              <a href={PHONE_HREF} className="group block h-full rounded-[24px] border border-white/10 bg-white/[0.02] p-6 transition-colors hover:border-[#B49A5A]/40">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B49A5A]/15 text-[#E8D08E]">
                  <Phone size={19} strokeWidth={1.5} />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Call Us</p>
                <p className="mt-1 text-sm text-white transition-colors group-hover:text-[#E8D08E]">{PHONE}</p>
              </a>
            </Reveal>
            <Reveal delay={0.18}>
              <a href={`mailto:${EMAIL}`} className="group block h-full rounded-[24px] border border-white/10 bg-white/[0.02] p-6 transition-colors hover:border-[#B49A5A]/40">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B49A5A]/15 text-[#E8D08E]">
                  <Mail size={19} strokeWidth={1.5} />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Email Us</p>
                <p className="mt-1 break-all text-sm text-white transition-colors group-hover:text-[#E8D08E]">{EMAIL}</p>
              </a>
            </Reveal>
          </div>

          {/* Hours + WhatsApp */}
          <Reveal delay={0.22}>
            <div className="flex items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/[0.02] p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B49A5A]/15 text-[#E8D08E]">
                  <Clock size={19} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">Working Hours</p>
                  <p className="mt-1 text-sm text-white">Mon – Sat · 9 AM – 8 PM</p>
                </div>
              </div>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-transform hover:scale-110 active:scale-95"
              >
                <MessageCircle size={20} />
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ===== SITE LOCATIONS — compact chips ===== */}
      <div className="mx-auto max-w-7xl px-6 pb-16 md:px-10">
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#B49A5A]">Site Locations</p>
              <h2 className="mt-1 font-serif text-2xl text-white md:text-3xl">Visit any colony</h2>
            </div>
            <p className="hidden max-w-xs text-right text-[12px] leading-relaxed text-white/40 sm:block">
              Tap a colony to open its location — pickup available for every site visit.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="flex flex-wrap gap-2.5">
            {projects.map((p) => (
              <a
                key={p.id}
                href={p.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] py-2.5 pl-4 pr-3 text-[12px] text-white/70 transition-all hover:border-[#B49A5A]/60 hover:bg-[#B49A5A]/10 hover:text-white"
              >
                <MapPin size={12} className="text-[#B49A5A]" />
                {p.title} · {p.location.split(',')[0]}
                <ArrowUpRight size={12} className="text-white/25 transition-colors group-hover:text-[#E8D08E]" />
              </a>
            ))}
          </div>
        </Reveal>
      </div>

      {/* ===== MAP — main office ===== */}
      <div className="mx-auto max-w-7xl px-6 pb-20 md:px-10">
        <Reveal>
          <div className="relative h-[380px] overflow-hidden rounded-[24px] border border-white/10 md:h-[460px]">
            <iframe
              src="https://www.google.com/maps?q=VADHEH,+Shamli+Rd,+Shamli,+Mundetkalan,+Uttar+Pradesh+247776&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'grayscale(0.2) contrast(1.05)' }}
              allowFullScreen=""
              loading="lazy"
              title="Defence Garden Main Office — VADHEH, Shamli Rd, Shamli"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {/* Office label overlay */}
            <a
              href={OFFICE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b0906]/90 px-5 py-4 backdrop-blur-md transition-colors hover:border-[#B49A5A]/50 sm:right-auto sm:max-w-md"
            >
              <div className="flex items-center gap-3">
                <MapPin size={16} className="shrink-0 text-[#E8D08E]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#B49A5A]">Main Office</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-white">{OFFICE_ADDRESS}</p>
                </div>
              </div>
              <ArrowUpRight size={16} className="shrink-0 text-white/30 transition-colors group-hover:text-[#E8D08E]" />
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
