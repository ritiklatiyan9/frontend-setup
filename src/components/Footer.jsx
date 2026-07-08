import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const Footer = () => {
    const navigate = useNavigate();

    const quickLinks = [
        { label: 'Home', path: '/' },
        { label: 'About Us', path: '/about' },
        { label: 'Colonies', path: '/ourproject' },
        { label: 'Gallery', path: '/gallery' },
        { label: 'Investment', path: '/investment' },
        { label: 'Contact', path: '/contact' },
    ];

    const handleNav = (path) => {
        navigate(path);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="relative w-full overflow-hidden bg-[#070707] text-white font-sans selection:bg-[#B49A5A] selection:text-black">

            {/* Ambient Background Glows */}
            <div className="absolute -top-40 right-0 w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(180,154,90,0.10)_0%,transparent_70%)] pointer-events-none" />
            <div className="absolute -bottom-40 left-0 w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.04)_0%,transparent_70%)] pointer-events-none" />

            {/* Top hairline */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#B49A5A]/60 to-transparent" />

            {/* CTA Banner */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-16 pt-16 pb-10">
                <div className="relative overflow-hidden rounded-2xl border border-[#B49A5A]/25 bg-gradient-to-br from-[#0d0d0d] via-[#0a0a0a] to-[#0d0d0d] px-8 md:px-12 py-10 md:py-12">
                    <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(180,154,90,0.18)_0%,transparent_70%)] pointer-events-none" />
                    <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(180,154,90,0.10)_0%,transparent_70%)] pointer-events-none" />
                    <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="max-w-xl">
                            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#B49A5A]">Premium Living Awaits</span>
                            <h3 className="mt-3 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
                                Ready to find your forever address?
                            </h3>
                            <p className="mt-2 text-sm text-gray-400 font-light">
                                Speak with our advisors and schedule a private site visit today.
                            </p>
                        </div>
                        <button
                            onClick={() => handleNav('/contact')}
                            className="self-start md:self-auto bg-gradient-to-r from-[#B49A5A] to-[#C9B37E] hover:from-white hover:to-white text-black px-8 py-3.5 rounded-full font-bold uppercase tracking-widest text-[11px] transition-all shadow-[0_0_25px_rgba(180,154,90,0.25)] hover:shadow-[0_0_35px_rgba(255,255,255,0.4)]"
                        >
                            Schedule a Visit
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Footer Grid */}
            <footer className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-16 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">

                    {/* Brand */}
                    <div className="lg:col-span-4 flex flex-col gap-5">
                        <div className="flex items-center cursor-pointer group" onClick={() => handleNav('/')}>
                            <img src={logo} alt="Defence Garden" className="h-14 w-auto object-contain transition-transform group-hover:scale-105" />
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed font-light max-w-sm">
                            Creating premium residential communities where modern luxury meets natural serenity. Thoughtfully planned, high-value townships designed for elevated living.
                        </p>
                        <div className="flex items-center gap-3 pt-2">
                            {[
                                { label: 'Facebook', href: '#', path: 'M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z' },
                                { label: 'Instagram', href: '#', path: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.86 5.86 0 0 0-2.13 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.73 1.46 1.38 2.13.67.65 1.34 1.07 2.13 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.86 5.86 0 0 0 2.13-1.38 5.86 5.86 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.86 5.86 0 0 0-1.38-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-10.4a1.44 1.44 0 1 0 0-2.88 1.44 1.44 0 0 0 0 2.88z' },
                                { label: 'YouTube', href: '#', path: 'M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.6 12 3.6 12 3.6s-7.55 0-9.4.48A3 3 0 0 0 .5 6.2C0 8.05 0 12 0 12s0 3.95.5 5.8a3 3 0 0 0 2.1 2.12C4.45 20.4 12 20.4 12 20.4s7.55 0 9.4-.48a3 3 0 0 0 2.1-2.12C24 15.95 24 12 24 12s0-3.95-.5-5.8zM9.6 15.6V8.4l6.24 3.6-6.24 3.6z' },
                            ].map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    aria-label={s.label}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-9 h-9 flex items-center justify-center rounded-full border border-white/10 hover:border-[#B49A5A] hover:bg-[#B49A5A]/10 transition-all group/sc"
                                >
                                    <svg className="w-4 h-4 fill-gray-400 group-hover/sc:fill-[#B49A5A] transition-colors" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d={s.path} />
                                    </svg>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="lg:col-span-3 flex flex-col gap-5">
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B49A5A]">Explore</h4>
                        <ul className="flex flex-col gap-3">
                            {quickLinks.map((link) => (
                                <li key={link.path}>
                                    <span
                                        onClick={() => handleNav(link.path)}
                                        className="inline-flex items-center text-sm text-gray-400 hover:text-white cursor-pointer transition-colors relative group/link pl-0 hover:pl-5"
                                        style={{ transition: 'all 0.3s ease' }}
                                    >
                                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-[1px] bg-[#B49A5A] group-hover/link:w-3 transition-all duration-300" />
                                        {link.label}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="lg:col-span-5 flex flex-col gap-5">
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B49A5A]">Get in Touch</h4>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <a href="tel:+919389925497" className="flex items-start gap-3 p-4 rounded-xl border border-white/5 hover:border-[#B49A5A]/40 bg-white/[0.02] hover:bg-white/[0.04] transition-all group/ct">
                                <span className="w-9 h-9 rounded-lg bg-[#B49A5A]/10 flex items-center justify-center shrink-0 group-hover/ct:bg-[#B49A5A]/20 transition-colors">
                                    <svg className="w-4 h-4 fill-[#B49A5A]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                                    </svg>
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-1">Call Us</p>
                                    <p className="text-sm text-gray-300 group-hover/ct:text-white transition-colors truncate">+91 9389925497</p>
                                </div>
                            </a>
                            <a href="mailto:defencegarden009@gmail.com" className="flex items-start gap-3 p-4 rounded-xl border border-white/5 hover:border-[#B49A5A]/40 bg-white/[0.02] hover:bg-white/[0.04] transition-all group/em">
                                <span className="w-9 h-9 rounded-lg bg-[#B49A5A]/10 flex items-center justify-center shrink-0 group-hover/em:bg-[#B49A5A]/20 transition-colors">
                                    <svg className="w-4 h-4 fill-[#B49A5A]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                                    </svg>
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-1">Email Us</p>
                                    <p className="text-sm text-gray-300 group-hover/em:text-white transition-colors truncate">defencegarden009@gmail.com</p>
                                </div>
                            </a>
                            <a href="https://www.google.com/maps?q=VADHEH,+Shamli+Rd,+Shamli,+Mundetkalan,+Uttar+Pradesh+247776" target="_blank" rel="noopener noreferrer" className="sm:col-span-2 flex items-start gap-3 p-4 rounded-xl border border-white/5 hover:border-[#B49A5A]/40 bg-white/[0.02] hover:bg-white/[0.04] transition-all group/loc">
                                <span className="w-9 h-9 rounded-lg bg-[#B49A5A]/10 flex items-center justify-center shrink-0 group-hover/loc:bg-[#B49A5A]/20 transition-colors">
                                    <svg className="w-4 h-4 fill-[#B49A5A]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                                    </svg>
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-1 group-hover/loc:text-white transition-colors">Visit Us</p>
                                    <p className="text-sm text-gray-300 group-hover/loc:text-white transition-colors">VADHEH, Shamli Rd, Shamli, Mundetkalan, Uttar Pradesh 247776</p>
                                    <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-bold text-[#B49A5A] group-hover/loc:text-[#E8D08E] transition-colors">
                                        Open in Google Maps
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M7 17L17 7M7 7h10v10" /></svg>
                                    </span>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Copyright bar */}
            <div className="relative z-10 border-t border-white/10">
                <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-gray-500 font-light tracking-wide">
                        © {new Date().getFullYear()} River Green. All rights reserved.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-gray-500 tracking-wide">
                        <span onClick={() => handleNav('/privacy-policy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                        <span onClick={() => handleNav('/terms')} className="hover:text-white transition-colors cursor-pointer">Terms</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                        <span onClick={() => handleNav('/refund-policy')} className="hover:text-white transition-colors cursor-pointer">Refunds</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                        <span onClick={() => handleNav('/data-deletion')} className="hover:text-white transition-colors cursor-pointer">Data Deletion</span>
                    </div>
                </div>
            </div>

            {/* Wiest Developers signature strip */}
            <div className="relative z-10 bg-gradient-to-r from-black via-[#0a0a0a] to-black border-t border-[#B49A5A]/20">
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#B49A5A]/40 to-transparent" />
                <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-4 flex items-center justify-center">
                    <a
                        href="https://wa.me/919760302690"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Contact Wiest Developers on WhatsApp"
                        className="group/wd inline-flex items-center gap-3 text-[11px] tracking-[0.25em] uppercase font-medium text-gray-500 hover:text-white transition-colors"
                    >
                        <span className="hidden sm:inline">Developed By</span>
                        <span className="inline-block text-[#B49A5A] group-hover/wd:rotate-180 group-hover/wd:scale-110 transition-all duration-500 text-sm">◆</span>
           
                        <span className="relative flex items-center gap-2 text-[#B49A5A] group-hover/wd:text-white font-semibold tracking-[0.3em] transition-colors">
                       
                            Beaumount Dynamics 
                            <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#B49A5A] group-hover/wd:w-full transition-all duration-500" />
                        </span>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Footer;
