// Pure data module — no React, no framer-motion, no heavy deps.
// ProjectDetails imports from here so the route chunk stays lean and
// navigation from /ourproject → /project/:id is instant.

import rivergreenVideo from '../assets/compressed/rivergreen-web.mp4';
import dgphase2Video from '../assets/compressed/dgphase2-web.mp4';
import dgmeerutVideo from '../assets/compressed/dgmeerut-web.mp4';
import dgbudhanaVideo from '../assets/compressed/dgbudhana-web.mp4';

// Lightweight WebP previews (~100–300 KB each, generated from the colonies'
// curated `wow` photos) — the only images /ourproject ships.
import rivergreenPreview from '../assets/compressed/previews/rivergreen.webp';
import dgphase2Preview from '../assets/compressed/previews/dgphase2.webp';
import dgphase1Preview from '../assets/compressed/previews/dgphase1.webp';
import dgbudhanaPreview from '../assets/compressed/previews/dgbudhana.webp';
import dgmeerutPreview from '../assets/compressed/previews/dgmeerut.webp';
import defencekunjPreview from '../assets/compressed/previews/defencekunj.webp';
import ganpatiPreview from '../assets/compressed/previews/ganpati.webp';
import gayatriPreview from '../assets/compressed/previews/gayatri.webp';
import basnatkunjPreview from '../assets/compressed/previews/basnatkunj.webp';
import saipuramPreview from '../assets/compressed/previews/saipuram.webp';

// Gallery photos are lazy globs over the compressed WebP sets — nothing is
// fetched until ProjectDetails calls loadColonyPhotos(id), so this module
// stays instant to import and /ourproject never touches gallery bytes.
const PHOTO_GLOBS = {
    1: import.meta.glob('../assets/compressed/gallery/rivergreen/*.webp', { import: 'default' }),
    2: import.meta.glob('../assets/compressed/gallery/dgbudhana/*.webp', { import: 'default' }),
    3: import.meta.glob('../assets/compressed/gallery/dgmeerut/*.webp', { import: 'default' }),
    4: import.meta.glob('../assets/compressed/gallery/dgphase1/*.webp', { import: 'default' }),
    5: import.meta.glob('../assets/compressed/gallery/dgphase2/*.webp', { import: 'default' }),
    6: import.meta.glob('../assets/compressed/gallery/defencekunj/*.webp', { import: 'default' }),
    7: import.meta.glob('../assets/compressed/gallery/ganpati/*.webp', { import: 'default' }),
    8: import.meta.glob('../assets/compressed/gallery/gayatri/*.webp', { import: 'default' }),
    9: import.meta.glob('../assets/compressed/gallery/basnatkunj/*.webp', { import: 'default' }),
    10: import.meta.glob('../assets/compressed/gallery/saipuram/*.webp', { import: 'default' }),
};

export const loadColonyPhotos = async (projectId) => {
    const mods = PHOTO_GLOBS[projectId];
    if (!mods) return [];
    const entries = Object.entries(mods)
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
    return Promise.all(entries.map(([, loader]) => loader()));
};

// Google Maps link per colony — opened from the location buttons on the
// colonies grid and contact page.
const mapsUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const projects = [
    { id: 1, title: 'River Green Society', location: 'Shamli, UP', price: 'Premium', image: rivergreenPreview, video: rivergreenVideo, status: 'Ongoing', desc: 'Our flagship 2024 township in Shamli — landscaped fountain plaza, wide internal roads, and a live plot-booking map.', mapsUrl: mapsUrl('River Green Colony, Shamli Rd, Mundet, Shamli, Uttar Pradesh 247776'), hasMap: true },
    { id: 5, title: 'Defence Garden Phase 2', location: 'Shamli, UP', price: 'Premium', image: dgphase2Preview, video: dgphase2Video, status: 'Ongoing', desc: 'The newest Defence Garden phase in Shamli (2022) with commercial frontage on the main road and a live booking map.', mapsUrl: mapsUrl('Defence Garden Phase 2, Shamli, Uttar Pradesh'), hasMap: true },
    { id: 2, title: 'Defence Garden', location: 'Budhana, UP', price: 'Premium', image: dgbudhanaPreview, video: dgbudhanaVideo, status: 'Ongoing', desc: 'A gated plotted township on the Baraut Road belt in Budhana (2022), planned around parks and tree-lined roads.', mapsUrl: mapsUrl('Defence Garden, Budhana, Uttar Pradesh'), hasMap: false },
    { id: 3, title: 'Defence Garden', location: 'Meerut, UP', price: 'Premium', image: dgmeerutPreview, video: dgmeerutVideo, status: 'Delivered', desc: 'Our established Meerut township (2014) — a fully developed, family-occupied community with mature greens.', mapsUrl: mapsUrl('Defence Garden, Meerut, Uttar Pradesh'), hasMap: false },
    { id: 4, title: 'Defence Garden Phase 1', location: 'Shamli, UP', price: 'Premium', image: dgphase1Preview, status: 'Ongoing', desc: 'The phase that brought Defence Garden to Shamli (2021) — structured plotting with gated entry and green pockets.', mapsUrl: mapsUrl('Defence Garden Phase 1, Shamli, Uttar Pradesh'), hasMap: false },
    { id: 6, title: 'Defence Kunj', location: 'Meerut, UP', price: 'Premium', image: defencekunjPreview, status: 'Delivered', desc: 'A quiet plotted colony in Meerut (2016), planned for compact family homes with clear titles.', mapsUrl: mapsUrl('Defence Kunj, Meerut, Uttar Pradesh'), hasMap: false },
    { id: 7, title: 'Ganpati Enclave', location: 'Meerut, UP', price: 'Premium', image: ganpatiPreview, status: 'Delivered', desc: 'A well-connected Meerut enclave (2016) with practical plot sizes and everyday conveniences nearby.', mapsUrl: mapsUrl('Ganpati Enclave, Meerut, Uttar Pradesh'), hasMap: false },
    { id: 8, title: 'Gayatri Enclave', location: 'Meerut, UP', price: 'Premium', image: gayatriPreview, status: 'Delivered', desc: 'A serene Meerut enclave (2019) with landscaped greens and an easy connect to the city.', mapsUrl: mapsUrl('Gayatri Enclave, Meerut, Uttar Pradesh'), hasMap: false },
    { id: 9, title: 'Basant Kunj', location: 'Meerut, UP', price: 'Premium', image: basnatkunjPreview, status: 'Delivered', desc: 'A Meerut community (2018) built around open space, wide lanes, and long-term livability.', mapsUrl: mapsUrl('Basant Kunj, Meerut, Uttar Pradesh'), hasMap: false },
    { id: 10, title: 'Saipuram', location: 'Meerut, UP', price: 'Premium', image: saipuramPreview, status: 'Delivered', desc: 'Where it all began — our first plotted colony in Meerut (2011), delivered and thriving.', mapsUrl: mapsUrl('Saipuram, Meerut, Uttar Pradesh'), hasMap: false },
];
