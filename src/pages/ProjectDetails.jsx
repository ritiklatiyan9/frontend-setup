import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowLeft } from 'lucide-react';
import { projects } from './Ourprojects';
import RiverGreenMap from '@/maps/RiverGreenMap';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [mapScale, setMapScale] = useState(1);

    // Find the specific project based on the URL id parameter
    const project = projects.find(p => p.id === parseInt(id));

    // Scroll to top when the component mounts
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const updateMapScale = () => {
            const mapWidth = 1460;
            // The container is capped at 1280px with side paddings
            const containerWidth = Math.min(window.innerWidth, 1280);
            const viewportPadding = window.innerWidth < 768 ? 48 : 100; // Account for px-4/8 and p-2/6
            const visibleWidth = Math.max(320, containerWidth - viewportPadding);
            
            // Allow full map to fit inside the parent container box precisely without scrollbars
            const fitScale = visibleWidth / mapWidth;
            setMapScale(fitScale);
        };

        updateMapScale();
        window.addEventListener('resize', updateMapScale);
        return () => window.removeEventListener('resize', updateMapScale);
    }, []);

    if (!project) {
        return (
            <div className="min-h-screen bg-[#f7f3ea] flex items-center justify-center text-[#1f1f1f]">
                <div className="text-center">
                    <h1 className="text-4xl font-serif mb-4">Project Not Found</h1>
                    <button onClick={() => navigate('/ourproject')} className="text-[#8f6a2e] hover:text-[#1f1f1f] transition-colors underline">Return to Portfolio</button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#f7f3ea] text-[#1f1f1f] min-h-screen font-sans selection:bg-[#B49A5A] selection:text-black pb-16 md:pb-24">
            <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-24 md:pt-32">
                <button
                    onClick={() => navigate('/ourproject')}
                    className="mb-8 flex items-center gap-2 text-[#1f1f1f]/70 hover:text-[#1f1f1f] transition-colors group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="uppercase tracking-[0.2em] text-[10px] font-bold">Back to Portfolio</span>
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="text-center mb-8 md:mb-10"
                >
                    <p className="text-[#8f6a2e] uppercase tracking-[0.3em] text-[10px] font-bold mb-3">{project.status} Project</p>
                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold">River Green Colony</h1>
                    <p className="text-blue-500 text-md md:text-xl tracking-[0.28em] font-bold mt-2 uppercase">Booking Layout Map</p>
                </motion.div>
            </div>

            {/* Map Stage */}
            <div className="max-w-[1280px] mx-auto px-4 md:px-8">
                <motion.section
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
                    className="w-full border border-[#d8cfbe] bg-[#ece4d5] rounded-3xl overflow-hidden"
                    style={{ height: `${Math.round(1370 * mapScale)}px` }}
                >
                    <div className="w-full h-full flex items-start justify-center">
                            <div
                                style={{
                                    width: `${Math.round(1460 * mapScale)}px`,
                                    height: `${Math.round(1370 * mapScale)}px`,
                                    flex: '0 0 auto'
                                }}
                            >
                                <div
                                    className="origin-top-left"
                                    style={{
                                        width: '1460px',
                                        height: '1370px',
                                        transform: `scale(${mapScale})`,
                                        transition: 'transform 240ms ease-out'
                                    }}
                                >
                                    <RiverGreenMap />
                                </div>
                            </div>
                        </div>
                </motion.section>
            </div>

            <div className="max-w-[1280px] mx-auto px-4 md:px-8">
                <motion.section
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="relative h-[36vh] md:h-[48vh] w-full rounded-2xl overflow-hidden mt-8 md:mt-10 border border-[#ddd2bf]"
                >
                    <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                </motion.section>

                <div className="mt-8 md:mt-12">
                    <motion.div
                        initial={{ opacity: 0, y: 26 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="bg-white rounded-2xl md:rounded-[2rem] p-6 md:p-12 border border-[#ddd2bf] shadow-[0_20px_60px_rgba(38,28,10,0.08)]"
                    >
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10 pb-10 border-b border-[#eee5d7]">
                            <div>
                                <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">{project.title}</h2>
                                <div className="flex items-center gap-3 text-[#6d6a66] text-base md:text-lg">
                                    <MapPin size={20} className="text-[#8f6a2e]" />
                                    {project.location}
                                </div>
                            </div>
                            <div className="text-2xl md:text-4xl font-light text-[#8f6a2e]">{project.price}</div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-10">
                            <div>
                                <h3 className="text-xl font-serif font-bold mb-4 text-[#1f1f1f]">Overview</h3>
                                <p className="text-[#5f5b55] font-light leading-relaxed text-base md:text-lg">{project.desc}</p>
                                <p className="text-[#5f5b55] font-light leading-relaxed text-base md:text-lg mt-4">
                                    Discover a lifestyle of unparalleled luxury. This unique property is developed with absolute attention to detail, maximizing both natural light and environmental harmony to bring the outside in.
                                </p>
                            </div>

                            <div className="flex flex-col justify-center">
                                <div className="bg-[#f8f4ec] p-6 md:p-8 rounded-2xl border border-[#e5dbc8]">
                                    <h4 className="text-lg font-serif font-bold mb-6 text-[#1f1f1f]">Interested in this property?</h4>
                                    <button
                                        onClick={() => navigate('/contact')}
                                        className="w-full bg-[#8f6a2e] text-white py-4 rounded-xl font-bold uppercase tracking-widest text-[12px] hover:bg-[#725220] transition-colors"
                                    >
                                        Inquire Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetails;
