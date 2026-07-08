import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://rivergreenbackend.onrender.com/api';
const SITE_ID = import.meta.env.VITE_SITE_ID || '1';

// Match plot labels: C-10, B-55, A-54, S34, (S34), 1.5 etc.
const PLOT_LABEL_PATTERN = /^(?:\(?[A-Z]{1,2}[.\-]?\d+(?:\.\d+)?\)?|\d+\.\d+)$/;

// Normalize plot label: strip parentheses, uppercase, trim
const normalizePlotLabel = (s) => s.replace(/[()]/g, '').trim().toUpperCase();

// Pull the facilities array out of map_plots.documents. The admin panel stores
// them as [{name: '__facilities__', value: ['Park view', 'Corner', …]}] so we
// don't need a new column. Returns [] for any malformed payload.
const extractFacilities = (documents) => {
  if (!documents) return [];
  let docs = documents;
  if (typeof docs === 'string') {
    try { docs = JSON.parse(docs); } catch { return []; }
  }
  if (!Array.isArray(docs)) return [];
  const entry = docs.find((d) => d?.name === '__facilities__');
  if (!entry) return [];
  return Array.isArray(entry.value) ? entry.value.filter(Boolean) : [];
};

const formatINR = (n) => {
  const v = Number(n);
  if (!isFinite(v) || v <= 0) return null;
  return '₹' + v.toLocaleString('en-IN');
};

// --- Animated Vehicles on Roads ---
const VEHICLE_ROUTES = [
  { id: 'car1', type: 'car', color: '#D32F2F', speed: 55, waypoints: [[60, 333], [640, 333]] },
  { id: 'car2', type: 'car', color: '#1565C0', speed: 40, waypoints: [[700, 735], [1100, 735]] },
  { id: 'car3', type: 'car', color: '#2E7D32', speed: 48, waypoints: [[700, 935], [1050, 935]] },
  { id: 'bike1', type: 'bike', color: '#FF6F00', speed: 70, waypoints: [[60, 143], [640, 143]] },
];

function getPathLength(waypoints) {
  let total = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const dx = waypoints[i][0] - waypoints[i - 1][0];
    const dy = waypoints[i][1] - waypoints[i - 1][1];
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total;
}

function getPositionOnPath(waypoints, progress) {
  const totalLen = getPathLength(waypoints);
  let remaining = progress * totalLen;
  for (let i = 1; i < waypoints.length; i++) {
    const dx = waypoints[i][0] - waypoints[i - 1][0];
    const dy = waypoints[i][1] - waypoints[i - 1][1];
    const segLen = Math.sqrt(dx * dx + dy * dy);
    if (remaining <= segLen) {
      const t = segLen > 0 ? remaining / segLen : 0;
      return {
        x: waypoints[i - 1][0] + dx * t,
        y: waypoints[i - 1][1] + dy * t,
        angle: Math.atan2(dy, dx) * (180 / Math.PI),
      };
    }
    remaining -= segLen;
  }
  const last = waypoints[waypoints.length - 1];
  const prev = waypoints[waypoints.length - 2];
  return {
    x: last[0],
    y: last[1],
    angle: Math.atan2(last[1] - prev[1], last[0] - prev[0]) * (180 / Math.PI),
  };
}

const CarSVG = ({ color }) => (
  <svg width="28" height="14" viewBox="0 0 28 14" style={{ display: 'block', marginLeft: '-14px', marginTop: '-7px', filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.4))' }}>
    <rect x="1" y="1" width="26" height="12" rx="3" fill={color} stroke="#222" strokeWidth="0.7" />
    <rect x="16" y="2.5" width="6" height="3.5" rx="1.5" fill="rgba(180,220,255,0.6)" />
    <rect x="16" y="8" width="6" height="3.5" rx="1.5" fill="rgba(180,220,255,0.6)" />
    <rect x="5" y="3" width="4" height="3" rx="1" fill="rgba(180,220,255,0.4)" />
    <rect x="5" y="8" width="4" height="3" rx="1" fill="rgba(180,220,255,0.4)" />
    <circle cx="6" cy="0.8" r="1.5" fill="#222" />
    <circle cx="6" cy="13.2" r="1.5" fill="#222" />
    <circle cx="22" cy="0.8" r="1.5" fill="#222" />
    <circle cx="22" cy="13.2" r="1.5" fill="#222" />
  </svg>
);

const BikeSVG = ({ color }) => (
  <svg width="18" height="10" viewBox="0 0 18 10" style={{ display: 'block', marginLeft: '-9px', marginTop: '-5px', filter: 'drop-shadow(1px 1px 1px rgba(0,0,0,0.3))' }}>
    <circle cx="3" cy="5" r="2.5" fill="none" stroke="#333" strokeWidth="1.2" />
    <circle cx="15" cy="5" r="2.5" fill="none" stroke="#333" strokeWidth="1.2" />
    <path d="M3 5 L7 2.5 L11 2.5 L15 5" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="9" cy="2" r="1.8" fill={color} stroke="#222" strokeWidth="0.4" />
  </svg>
);

const VehicleOverlay = () => {
  const containerRef = useRef(null);
  const vehicleRefs = useRef({});
  const stateRef = useRef(
    VEHICLE_ROUTES.map(() => ({
      progress: Math.random() * 0.5,
      direction: 1,
    }))
  );
  const visibleRef = useRef(false);

  useEffect(() => {
    let animId;
    let lastTime = performance.now();

    const animate = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // Skip the per-frame DOM writes when the map isn't on screen — the
      // animation loop still ticks (cheap) but stops touching the layout.
      if (visibleRef.current) {
        VEHICLE_ROUTES.forEach((route, i) => {
          const state = stateRef.current[i];
          const pathLen = getPathLength(route.waypoints);
          if (pathLen === 0) return;
          const progressDelta = (route.speed * dt) / pathLen;
          state.progress += progressDelta * state.direction;

          if (state.progress >= 1) {
            state.progress = 1;
            state.direction = -1;
          } else if (state.progress <= 0) {
            state.progress = 0;
            state.direction = 1;
          }

          const pos = getPositionOnPath(route.waypoints, state.progress);
          const el = vehicleRefs.current[route.id];
          if (el) {
            const angle = state.direction === -1 ? pos.angle + 180 : pos.angle;
            el.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${angle}deg)`;
          }
        });
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Toggle visibility based on whether the map is in the viewport. Without this
  // the rAF loop keeps writing transforms even after the user scrolls past the
  // map, which shows up as scroll jank further down the page.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { rootMargin: '0px', threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none z-[45]" style={{ overflow: 'visible' }}>
      {VEHICLE_ROUTES.map((route) => (
        <div
          key={route.id}
          ref={(el) => { vehicleRefs.current[route.id] = el; }}
          style={{ position: 'absolute', left: 0, top: 0, willChange: 'transform' }}
        >
          {route.type === 'car' ? <CarSVG color={route.color} /> : <BikeSVG color={route.color} />}
        </div>
      ))}
    </div>
  );
};

const RiverGreenMap = ({ onLoaded }) => {
  const mapRef = useRef(null);
  const [plotLookup, setPlotLookup] = useState({});       // normalized_label → { id, status, plot_number }
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [razorpayConfig, setRazorpayConfig] = useState(null);
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', address: '',
    booking_amount: '', sponsor_code: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  // Download the same HMAC-signed PDF receipt the agent panel generates,
  // using the public /track/:id/receipt-token endpoint. Only available after
  // a Razorpay payment has cleared (booking persisted with payment record).
  const handleDownloadReceipt = async () => {
    if (!bookingId || downloadingReceipt) return;
    setDownloadingReceipt(true);
    try {
      const { downloadPublicBookingReceipt } = await import('@/lib/bookingReceipt');
      await downloadPublicBookingReceipt(bookingId, { signatoryName: 'RiverGreen Sales' });
    } catch (err) {
      console.error('[receipt]', err);
      setSubmitError(err?.message || 'Could not download receipt');
    } finally {
      setDownloadingReceipt(false);
    }
  };

  // Extract sponsor code from URL ?ref=
  const urlRef = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('ref') : null;

  // Fetch ALL plots for the site on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plotsRes, rpConfigRes] = await Promise.all([
          axios.get(`${API_URL}/colony-maps/public/site-plots/${SITE_ID}`),
          axios.get(`${API_URL}/razorpay/config/${SITE_ID}`).catch(() => null),
        ]);
        if (plotsRes.data?.success) {
          const lookup = {};
          (plotsRes.data.plots || []).forEach(p => {
            if (!p.plot_number) return;
            // Keep the entire row — dimensions, area, facing, price, facilities
            // (in `documents`), notes, etc. — so the booking modal can display
            // whatever the admin filled in.
            const entry = { ...p };
            const raw = p.plot_number.trim().toUpperCase();
            lookup[raw] = entry;
            const noSep = raw.replace(/[.\-]/g, '');
            lookup[noSep] = entry;
            const withHyphen = raw.replace(/^([A-Z]{1,2})(\d)/, '$1-$2');
            lookup[withHyphen] = entry;
          });
          setPlotLookup(lookup);
          if (plotsRes.data.financialSettings) {
            // financialSettings available if needed
          }
          onLoaded?.();
        }
        if (rpConfigRes?.data?.success) {
          setRazorpayConfig(rpConfigRes.data);
          if (rpConfigRes.data.default_booking_amount > 0) {
            setFormData(prev => ({ ...prev, booking_amount: String(rpConfigRes.data.default_booking_amount) }));
          }
        }
      } catch {
        // Fallback: just fetch financial settings
        try {
          const fsRes = await axios.get(`${API_URL}/financial-settings/public/${SITE_ID}`);
          // financial settings fallback if needed
        } catch { /* silent */ }
        onLoaded?.();
      }
    };
    fetchData();
  }, []);

  // Find DB plot entry for a given map label
  const findPlotEntry = (label) => {
    const key = normalizePlotLabel(label);
    return plotLookup[key] || plotLookup[key.replace(/[.\-]/g, '')] || plotLookup[key.replace(/^([A-Z]{1,2})(\d)/, '$1-$2')] || null;
  };

  // ── Pass 1 — mount-only: discover plot cells & assign immutable styles ──
  // Runs ONCE. Tags every cell with data-plot-id, sets default green, applies
  // cursor/transition/text colors. No querySelector or label-parsing work
  // happens again on subsequent renders.
  useEffect(() => {
    const root = mapRef.current;
    if (!root) return;

    const cells = root.querySelectorAll('.box-border');

    cells.forEach((cell) => {
      const directSpans = Array.from(cell.children).filter((child) => child.tagName === 'SPAN');
      if (directSpans.length === 0) return;

      const rawLabel = directSpans[0].textContent?.trim() || '';
      const cleanLabel = normalizePlotLabel(rawLabel);
      if (!PLOT_LABEL_PATTERN.test(rawLabel.toUpperCase()) && !PLOT_LABEL_PATTERN.test(cleanLabel)) {
        return;
      }

      cell.dataset.plotId = cleanLabel;
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', '0');
      cell.setAttribute('title', `${cleanLabel} - Available`);
      // Default styling — applied immediately so the map paints with green
      // plots even before the status API responds.
      cell.style.cursor = 'pointer';
      cell.style.transition = 'transform 180ms ease-out, background-color 200ms ease';
      cell.style.boxShadow = 'none';
      cell.style.backgroundColor = '#2ca45f';
      cell.style.borderColor = '#111111';
      cell.style.outline = 'none';

      const measureTag = cell.querySelector('span.absolute');
      if (measureTag) measureTag.style.color = '#d8f5df';
      const titleTag = directSpans[0];
      if (titleTag) titleTag.style.color = '#f5fff8';
    });
  }, []);

  // ── Pass 2 — plotLookup-only: patch background + title for changed cells ──
  // Runs each time the API resolves with new statuses. Wrapped in rAF so the
  // browser can paint the previous frame first, eliminating the perceived
  // lag between "map is interactive" and "statuses appear".
  useEffect(() => {
    const root = mapRef.current;
    if (!root) return;

    let cancelled = false;
    const raf = requestAnimationFrame(() => {
      if (cancelled) return;
      const cells = root.querySelectorAll('[data-plot-id]');
      cells.forEach((cell) => {
        const label = cell.dataset.plotId;
        if (!label) return;
        const plotEntry = findPlotEntry(label);
        const plotStatus = plotEntry?.status || 'AVAILABLE';
        const statusLabel = plotStatus === 'AVAILABLE' ? 'Available'
          : plotStatus === 'RESERVED' ? 'Reserved'
            : plotStatus === 'SOLD' ? 'Sold'
              : plotStatus;
        const statusColor = plotStatus === 'SOLD' ? '#7f1d1d'
          : plotStatus === 'RESERVED' ? '#d97706'
            : plotStatus !== 'AVAILABLE' ? '#e74c3c'
              : '#2ca45f';
        // Skip writes when nothing changed — avoids triggering a paint when
        // the API returns the same status the cell already shows.
        if (cell.style.backgroundColor !== statusColor) cell.style.backgroundColor = statusColor;
        const nextTitle = `${label} - ${statusLabel}`;
        if (cell.getAttribute('title') !== nextTitle) cell.setAttribute('title', nextTitle);
      });
    });

    return () => { cancelled = true; cancelAnimationFrame(raf); };
  }, [plotLookup]);

  const handleMapPlotOpen = (plotId) => {
    if (!plotId) return;
    const entry = findPlotEntry(plotId);
    setSubmitSuccess(false);
    setSubmitError('');
    setBookingId(null);
    // Reset booking amount to default from config each time modal opens
    if (razorpayConfig?.default_booking_amount > 0) {
      setFormData(prev => ({ ...prev, booking_amount: String(razorpayConfig.default_booking_amount) }));
    }
    setSelectedPlot({
      // Preserve the map label as the visible id (used everywhere in the modal
      // copy + booking submit). Spread the rest of the DB row underneath so the
      // modal can render whatever admin-filled details are present.
      ...(entry || {}),
      id: plotId,
      plotDbId: entry?.id || null,
      status: entry?.status || 'AVAILABLE',
    });
  };

  const handleMapClick = (event) => {
    const plotCell = event.target.closest('[data-plot-id]');
    if (!plotCell || !mapRef.current?.contains(plotCell)) return;
    handleMapPlotOpen(plotCell.dataset.plotId);
  };

  const handleMapKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const plotCell = event.target.closest('[data-plot-id]');
    if (!plotCell || !mapRef.current?.contains(plotCell)) return;
    event.preventDefault();
    handleMapPlotOpen(plotCell.dataset.plotId);
  };

  // Load Razorpay checkout script
  useEffect(() => {
    if (razorpayConfig?.razorpay_enabled && !document.getElementById('razorpay-script')) {
      const script = document.createElement('script');
      script.id = 'razorpay-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, [razorpayConfig]);

  const submitBooking = async (extraFields = {}) => {
    const plotDbId = selectedPlot.plotDbId;
    const fd = new FormData();
    fd.append('client_name', formData.name.trim());
    fd.append('client_phone', formData.phone.trim());
    if (formData.email) fd.append('client_email', formData.email.trim());
    if (formData.address) fd.append('client_address', formData.address.trim());
    fd.append('booking_amount', formData.booking_amount);
    fd.append('payment_method', 'RAZORPAY');
    if (extraFields.razorpay_payment_id) fd.append('razorpay_payment_id', extraFields.razorpay_payment_id);
    if (extraFields.razorpay_order_id) fd.append('razorpay_order_id', extraFields.razorpay_order_id);
    fd.append('ref_sponsor_code', formData.sponsor_code?.trim() || urlRef || '');

    if (plotDbId) {
      const { data } = await axios.post(`${API_URL}/bookings/public-book/${plotDbId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.booking?.id) setBookingId(data.booking.id);
    } else {
      fd.append('plot_label', selectedPlot.id);
      fd.append('site_id', SITE_ID);
      const { data } = await axios.post(`${API_URL}/bookings/public-book-by-label`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.booking?.id) setBookingId(data.booking.id);
    }

    setSubmitSuccess(true);
    setFormData(prev => ({ ...prev, name: '', phone: '', email: '', address: '', sponsor_code: '' }));

    // Update local lookup
    const plotLabel = normalizePlotLabel(selectedPlot.id);
    setPlotLookup(prev => {
      const updated = { ...prev };
      if (plotDbId) {
        Object.keys(updated).forEach(k => {
          if (updated[k]?.id === plotDbId) updated[k] = { ...updated[k], status: 'RESERVED' };
        });
      }
      const existing = updated[plotLabel] || {};
      updated[plotLabel] = { ...existing, status: 'RESERVED', plot_number: plotLabel };
      const noSep = plotLabel.replace(/[.\-]/g, '');
      updated[noSep] = { ...updated[plotLabel] };
      const withHyphen = plotLabel.replace(/^([A-Z]{1,2})(\d)/, '$1-$2');
      updated[withHyphen] = { ...updated[plotLabel] };
      return updated;
    });
  };

  const initiateRazorpayPayment = async () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.booking_amount) {
      setSubmitError('Please fill name, phone, and booking amount before paying');
      return;
    }
    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setSubmitError('Please enter a valid 10-digit phone number');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      // Step 1: Create Razorpay order
      const { data: orderData } = await axios.post(`${API_URL}/razorpay/create-order`, {
        site_id: SITE_ID,
        amount: formData.booking_amount,
        plot_label: selectedPlot.id,
        client_name: formData.name.trim(),
        client_phone: formData.phone.trim(),
      });

      if (!orderData.success) {
        setSubmitError(orderData.message || 'Failed to create payment order');
        setSubmitting(false);
        return;
      }

      // Step 2: Open Razorpay checkout
      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'River Green Colony',
        description: `Plot ${selectedPlot.id} Booking`,
        order_id: orderData.order_id,
        prefill: {
          name: formData.name.trim(),
          contact: formData.phone.trim(),
          email: formData.email.trim() || undefined,
        },
        theme: { color: '#166534' },
        handler: async (response) => {
          try {
            // Step 3: Verify payment
            const { data: verifyData } = await axios.post(`${API_URL}/razorpay/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              site_id: SITE_ID,
            });

            if (verifyData.success) {
              // Step 4: Create booking with verified payment
              await submitBooking({
                payment_method: 'RAZORPAY',
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
              });
            } else {
              setSubmitError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            setSubmitError(err.response?.data?.message || 'Payment verification failed');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => { setSubmitting(false); },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setSubmitError(`Payment failed: ${response.error?.description || 'Unknown error'}`);
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to initiate payment');
      setSubmitting(false);
    }
  };

  const handleBookSubmit = async (event) => {
    event.preventDefault();
    if (!selectedPlot || submitting) return;
    await initiateRazorpayPayment();
  };

  const closeModal = () => {
    setSelectedPlot(null);
    setSubmitSuccess(false);
    setSubmitError('');
    setBookingId(null);
  };

  return (
    <>
      <div
        ref={mapRef}
        onClick={handleMapClick}
        onKeyDown={handleMapKeyDown}
        className="relative overflow-hidden font-sans"
        style={{
          width: '1460px',
          height: '1370px',
          backgroundColor: '#E8E4D9',
          margin: '0 auto',
        }}
      >
        <div className="absolute inset-0" style={{ top: '80px' }}>
          {/* SVG on TOP (z-50) to perfectly cover the clipped right edge with a clean diagonal line */}
          <svg className="absolute inset-0 pointer-events-none z-50" width="1460" height="1255" style={{ overflow: 'visible' }}>
            <path d="M 37.5 38 L 1393 -22 L 1118 1227.5 L 37.5 1227.5 Z" fill="none" stroke="#5A5A5A" strokeWidth="25" strokeLinejoin="round" />
          </svg>

          {/* PERIMETER TREES */}
          <div className="absolute inset-0 z-[60] pointer-events-none">
            {Array.from({ length: 23 }).map((_, i) => (
              <span
                key={`top-tree-${i}`}
                aria-hidden="true"
                className="absolute select-none leading-none"
                style={{ left: `${25 + i * 60}px`, top: `${2 - i * 2.6}px`, fontSize: '24px' }}
              >
                🌳
              </span>
            ))}
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={`left-tree-${i}`}
                aria-hidden="true"
                className="absolute select-none leading-none z-50 inline-block"
                style={{ left: '-5px', top: `${60 + i * 58}px`, fontSize: '24px' }}
              >
                🌲
              </span>
            ))}
            {Array.from({ length: 21 }).map((_, i) => {
              const topY = 60 + i * 58;
              const leftX = 1393 - (topY * 0.22);
              return (
                <span
                  key={`right-tree-${i}`}
                  aria-hidden="true"
                  className="absolute select-none leading-none"
                  style={{ left: `${leftX + 22}px`, top: `${topY - 10}px`, fontSize: '24px' }}
                >
                  🌳
                </span>
              );
            })}
            {/* BOTTOM TREES ALONG PROPERTY LINE */}
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={`bottom-tree-${i}`}
                aria-hidden="true"
                className="absolute select-none leading-none"
                style={{ left: `${40 + i * 60}px`, top: '1242px', fontSize: '24px' }}
              >
                🌲
              </span>
            ))}



          </div>

          {/* ================= CENTRAL ELEMENTS ================= */}
          {/* 40' Vertical Road. 
              Changed z-index to 30 so it cuts horizontal roads. Added solid borders to cleanly separate intersections! */}
          <div className="absolute bg-[#4A4A4A] center-road-mask flex flex-col items-center z-30 border-x border-[#333]" style={{ left: '650px', top: '15px', width: '40px', height: '1215px' }}>
            <div className="absolute inset-0 flex flex-col items-center justify-start overflow-hidden pt-8 pb-4" style={{ gap: '22px' }}>
              {Array.from({ length: 45 }).map((_, i) => (
                <div key={`tree-${i}`} className="w-4 h-4 flex items-center justify-center" aria-hidden="true">
                  <span className="text-[13px] leading-none">{i % 2 === 0 ? '🌳' : '🌲'}</span>
                </div>
              ))}
            </div>
            <div className="absolute" style={{ top: '135px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
              <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
                ROAD 40'-0" WD
              </span>
            </div>
            <div className="absolute" style={{ top: '650px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
              <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
                ROAD 40'-0" WD
              </span>
            </div>
            <div className="absolute" style={{ top: '950px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
              <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
                ROAD 40'-0" WD
              </span>
            </div>
          </div>

          {/* Roundabout - Anchored accurately at intersection (Center: X=670 Y=532.5) -> elevated to z-40 so it stays above the vertical road */}
          <div className="absolute z-40 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none" style={{ left: '670px', top: '532.5px', width: '180px', height: '160px' }}>

            {/* Main Circular Road (Seamless blend with roads) */}
            <div className="absolute inset-0 rounded-full bg-[#4A4A4A] flex items-center justify-center overflow-hidden">              </div>
            {/* Central Island Background (Dark Green) */}
            <div className="rounded-full bg-[#4CA049] flex items-center justify-center relative border-[3px] border-white shadow-xl z-30 overflow-hidden" style={{ width: '85px', height: '85px' }}>

              {/* Decorative grass texture */}
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '8px 8px' }} />

              {/* Interlocking green decorative chain */}
              <div className="absolute inset-0 flex items-center justify-center">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={`ring-${i}`} className="absolute w-[18px] h-[18px] border-[4px] border-[#2c8f30] rounded-full opacity-90" style={{ transform: `rotate(${i * 30}deg) translateY(-22px)` }} />
                ))}
              </div>
              <div className="w-[14px] h-[14px] bg-[#111] rounded-full shadow-lg relative flex items-center justify-center overflow-hidden border border-[#000]">
                <div className="absolute bg-[#555] w-[5px] h-[6px] rounded-full top-1 left-1" />
              </div>
            </div>

          </div>


          {/* ================= LEFT SIDE LAYOUT ================= */}
          <div className="absolute flex flex-col z-20" style={{ left: '50px', top: '50px', width: '600px' }}>

            {/* L1: Cream Row */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '107px', marginTop: '-27px', clipPath: 'polygon(0 27px, 100% 0, 100% 100%, 0 100%)', gridTemplateColumns: 'repeat(8, 1fr) 84px' }}>
              {['10', '11', '12', '13', '14', '15', '16', '17'].map((num, i) => (
                <div key={`l1-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#A32A2A]">C-{num}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">{num === '10' ? "21'" : "22'"}</span>
                </div>
              ))}
              <div className="relative flex flex-col items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#A32A2A]">C-18</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
              </div>
            </div>

            {/* L Road 1: 25' (H: 25px) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
              <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] px-2 bg-[#4A4A4A] rounded">ROAD 25'-0" WD.</span>
            </div>

            {/* L2: Cream Row (H: 80px)  */}
            <div className="grid w-full bg-green-800 border-y-2 border-[#222]" style={{ height: '80px', gridTemplateColumns: 'repeat(8, 1fr) 84px' }}>
              {['9', '8', '7', '6', '5', '4', '3', '2'].map((num, i) => (
                <div key={`l2-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#A32A2A]">C-{num}</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">{num === '9' ? "21'" : "22'"}</span>
                </div>
              ))}
              <div className="relative flex flex-col items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#A32A2A]">C-1</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
              </div>
            </div>

            {/* L3: Blue Row 1 (H: 85px)  */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 110px' }}>
              {['B-55', 'B-56', 'B-57', 'B-58', 'B-59', 'B-60', 'B-61'].map((txt, i) => (
                <div key={`l3-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[11px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#111]">B-62</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L Road 2: 25' (H: 25px) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
              <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] px-2 bg-[#4A4A4A] rounded">ROAD 30'-0" WD.</span>
            </div>

            {/* L4: Blue Row 2 (H: 85px) */}
            <div className="grid w-full bg-green-800 border-y-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 1.8fr' }}>
              {['B-54', 'B-53', 'B-52', 'B-51', 'B-50', 'B-49', 'B-48'].map((txt, i) => (
                <div key={`l4-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#111]">B-47</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L5: Blue Row 3 +  (H: 85px)  */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 140px' }}>
              {['B-40', 'B-41', 'B-42', 'B-43', 'B-44', 'B-45', 'B-46'].map((txt, i) => (
                <div key={`l5-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="bg-[#7BBA49] border-t border-l border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderBottomRightRadius: '90px' }}>
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
                <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
              </div>
            </div>

            {/* L Road 3 (Roundabout Road): 35' (H: 35px) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
              <div className="absolute left-0 right-[80px] top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
              <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 35'-0" WD.</span>
            </div>

            {/* L6: Blue Row 4 +  (H: 85px) */}
            <div className="grid w-full bg-green-800 border-y-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(6, 1fr) 1.8fr 140px' }}>
              {['B-39', 'B-38', 'B-37', 'B-36', 'B-35', 'B-34'].map((txt, i) => (
                <div key={`l6-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#111]">B-33</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
              <div className="bg-[#7BBA49] border-b border-l border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderTopRightRadius: '90px' }}>
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
              </div>
            </div>

            {/* L8: Blue Row 6 (H: 85px) */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 1.8fr' }}>
              {['B-25', 'B-26', 'B-27', 'B-28', 'B-29', 'B-30', 'B-31'].map((txt, i) => (
                <div key={`l8-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[14px] font-bold text-[#111]">B-32</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L Road 4: 30' (Moved below B-25..B-32) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
              <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
            </div>

            {/* L9: Blue Row 7 (H: 85px) */}
            <div className="grid w-full bg-green-800 border-t-2 border-b border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 1.8fr' }}>
              {['B-24', 'B-23', 'B-22', 'B-21', 'B-20', 'B-19', 'B-18'].map((txt, i) => (
                <div key={`l9-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[13px] font-bold text-[#111]">B-17</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L10: Blue Row 8 (H: 85px) */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 1.8fr' }}>
              {['B-9', 'B-10', 'B-11', 'B-12', 'B-13', 'B-14', 'B-15'].map((txt, i) => (
                <div key={`l10-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[13px] font-bold text-[#111]">B-16</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L Road 5: 30' (H: 30px) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
              <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
            </div>

            {/* L11: Blue Row 9 (H: 85px) */}
            <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: 'repeat(7, 1fr) 1.8fr' }}>
              {['B-8', 'B-7', 'B-6', 'B-5', 'B-4', 'B-3', 'B-2'].map((txt, i) => (
                <div key={`l11-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                  <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
                </div>
              ))}
              <div className="relative flex items-center justify-center bg-green-800 border-r border-[#222] box-border">
                <span className="text-[13px] font-bold text-[#111]">B-1</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
              </div>
            </div>

            {/* L12: Pink Row + Left  (H: 85px) */}
            <div className="flex w-full bg-[#E090B8] border-b-2 border-[#222]" style={{ height: '85px' }}>
              <div className="bg-[#7BBA49] border-r-2 border-[#38641C] relative flex items-center justify-center box-border w-[130px] shrink-0">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
                <span className="text-[#38641C] font-bold tracking-wider relative z-10 text-[10px]">PARK</span>
              </div>
              <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(17, 1fr)' }}>
                {['S34', 'S33', 'S32', 'S31', 'S30', 'S29', 'S28', 'S27', 'S26', 'S25', 'S24', 'S23', 'S22', 'S21', 'S20', 'S19', 'S18'].map((plot, i) => (
                  <div key={`l12-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[9px] font-bold text-[#7a2650]">({plot})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* L Road 6: 25' (H: 25px) */}
            <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
              <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 25'-0" WD.</span>
            </div>

          </div>

          {/* Bottom GREY strip between last roads and boundary */}
          <div className="absolute z-[15]" style={{ left: '37px', top: '1145px', width: '1090px', height: '83px', backgroundColor: '#5A5A5A' }} />


          {/* ================= RIGHT SIDE LAYOUT (X: 690, Width: 730px) ================= */}
          <div
            className="absolute z-20"
            style={{
              left: '690px',
              top: '50px',
              width: '730px',
              height: '1165px',
              clipPath: 'polygon(0px -100px, 709px -100px, 431px 1165px, 0px 1165px)',
              WebkitClipPath: 'polygon(0px -100px, 709px -100px, 431px 1165px, 0px 1165px)'
            }}
          >
            <div className="flex flex-col w-full absolute top-0 left-0">

              {/* R1: Cream Row */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '140px', marginTop: '-60px', clipPath: 'polygon(0 31px, 100% 0, 100% 100%, 0 100%)', gridTemplateColumns: '70px repeat(9, 1fr) minmax(40px, 200px)' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#A32A2A]">C-19</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
                </div>
                {['C-20', 'C-21', 'C-22', 'C-23', 'C-24', 'C-25', 'C-26', 'C-27', 'C-28'].map((txt, i) => (
                  <div key={`r1-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#A32A2A]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">25'</span>
                  </div>
                ))}
                <div className="relative flex items-center justify-start pl-2 overflow-hidden box-border border-r border-[#222]">
                  <span className="text-[13px] font-bold text-[#A32A2A]">C-29</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-gray-500 font-bold">55'</span>
                </div>
              </div>

              {/* R Road 1: 25' */}
              <div className="w-full bg-[#4A4A4A] border-y border-[#333] z-20" style={{ height: '25px', display: 'flex', alignItems: 'center', paddingLeft: '200px' }}>
                <span className="text-white/90 text-[9px] font-bold tracking-[6px]">ROAD 25'-0" WD.</span>
              </div>

              {/* R2: Cream Row (H: 80px) */}
              <div className="grid w-full bg-green-800 border-y-2 border-[#222]" style={{ height: '80px', gridTemplateColumns: '70px repeat(11, 1fr) minmax(60px, 200px)' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#A32A2A]">C-42</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
                </div>
                {['C-41', 'C-40', 'C-39', 'C-38', 'C-37', 'C-36', 'C-35', 'C-34', 'C-33', 'C-32', 'C-31'].map((txt, i) => (
                  <div key={`r2-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[11px] font-bold text-[#A32A2A]">{txt}</span>
                    <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">20'</span>
                  </div>
                ))}
                <div className="relative flex items-center justify-start pl-2 overflow-hidden box-border border-r border-[#222]">
                  <span className="text-[13px] font-bold text-[#A32A2A]">C-30</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-gray-500 font-bold">34'-6"</span>
                </div>
              </div>

              {/* R3: Yellow Row 1 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '80px', gridTemplateColumns: '70px repeat(8, 1fr) minmax(80px, 200px)' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-54</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-55', 'A-56', 'A-57', 'A-58', 'A-59', 'A-60', 'A-61', 'A-62'].map((txt, i) => (
                  <div key={`r3-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[11px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="relative border-r border-[#222] box-border flex items-center justify-start pl-2">
                  <span className="text-[12px] font-bold text-[#111]">A-63</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">29'-2"</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">45'-6"</span>
                </div>
              </div>

              {/* R Road 2: 30' */}
              <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
                <div className="absolute left-[80px] right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
                <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
              </div>

              {/* R4: Yellow Row 2 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-y-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '1.8fr repeat(7, 1fr) 200px' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-53</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-52', 'A-51', 'A-50', 'A-49', 'A-48', 'A-47', 'A-46'].map((txt, i) => (
                  <div key={`r4-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] relative box-border pl-2 flex items-center justify-start">
                  <span className="text-[12px] font-bold text-[#111]">A-45</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">48'-4"</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">34'-2"</span>
                </div>
              </div>

              {/* NO ROAD underneath this in new spec! It connects directly to the Roundabout Road, then R5 */}
              {/* We'll preserve the layout and insert the new Yellow rows at the bottom properly matching the visual! */}

              {/* R5: Yellow Row 3 +  (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '140px repeat(7, 1fr) 205px' }}>
                {/* Top-Right  */}
                <div className="border-l bg-[#7BBA49] border-t border-r border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderBottomLeftRadius: '90px' }}>
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
                  <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
                </div>
                {['A-36', 'A-37', 'A-38', 'A-39', 'A-40', 'A-41', 'A-42'].map((txt, i) => (
                  <div key={`r5-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] relative box-border pl-2 flex items-center justify-start">
                  <span className="text-[12px] font-bold text-[#111]">A-43</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">33'-8"</span>
                </div>
              </div>

              {/* R Road 2.5 (Roundabout Road Right): 30' */}
              <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
                <div className="absolute left-[50px] right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
                <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
              </div>

              {/* R6: Yellow Row 4 +  (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '140px repeat(6, 1fr) 240px' }}>
                {/* Bottom-Right  */}
                <div className="border-l bg-[#7BBA49] border-b border-r border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderTopLeftRadius: '90px' }}>
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
                </div>
                {['A-35', 'A-34', 'A-33', 'A-32', 'A-31', 'A-30'].map((txt, i) => (
                  <div key={`r6-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] relative box-border">
                  <span className="absolute top-1/2 -translate-y-1/2 left-[8px] text-[12px] font-bold text-[#111]">A-29</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">40'</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">29'-1"</span>
                </div>
              </div>

              {/* R8: Yellow Row 6 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '1.8fr repeat(6, 1fr) 240px' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-21</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-22', 'A-23', 'A-24', 'A-25', 'A-26', 'A-27'].map((txt, i) => (
                  <div key={`r8-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] relative box-border pl-2 flex items-center justify-start">
                  <span className="text-[12px] font-bold text-[#111]">A-28</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">20'-8"</span>
                </div>
              </div>

              {/* R Road 3: 30' (Moved below A-21..A-28) */}
              <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
                <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
              </div>

              {/* R9: Yellow Row 7 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-t-2 border-b border-[#222]" style={{ height: '85px', gridTemplateColumns: '1.8fr repeat(5, 1fr) 280px' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-20</span>
                  <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-19', 'A-18', 'A-17', 'A-16', 'A-15'].map((txt, i) => (
                  <div key={`r9-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] relative box-border">
                  <span className="absolute top-1/2 -translate-y-1/2 left-[8px] text-[12px] font-bold text-[#111]">A-14</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">40'-6½"</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">32'-0½"</span>
                </div>
              </div>

              {/* R10: Yellow Row 8 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '1.8fr repeat(5, 1fr) 280px' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-7</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-8', 'A-9', 'A-10', 'A-11', 'A-12'].map((txt, i) => (
                  <div key={`r10-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] box-border relative">
                  <span className="absolute top-1/2 -translate-y-1/2 left-[8px] text-[12px] font-bold text-[#111]">A-13</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">32'-0½"</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">23'-8½"</span>
                </div>
              </div>

              {/* R Road 4: 30' */}
              <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
                <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
              </div>

              {/* R11: Yellow Row 9 (H: 85px) */}
              <div className="grid w-full bg-green-800 border-b-2 border-[#222]" style={{ height: '85px', gridTemplateColumns: '1.8fr repeat(4, 1fr) 330px' }}>
                <div className="border-l border-r border-[#222] relative flex items-center justify-center bg-green-800 box-border">
                  <span className="text-[13px] font-bold text-[#111]">A-6</span>
                  <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
                </div>
                {['A-5', 'A-4', 'A-3', 'A-2'].map((txt, i) => (
                  <div key={`r11-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border">
                    <span className="text-[12px] font-bold text-[#111]">{txt}</span>
                    <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
                  </div>
                ))}
                <div className="border-r border-[#222] box-border relative">
                  <span className="absolute top-1/2 -translate-y-1/2 left-[8px] text-[12px] font-bold text-[#111]">A-1</span>
                  <span className="absolute top-[2px] left-[5px] text-[6px] text-[#444] font-bold">43'</span>
                  <span className="absolute bottom-[2px] left-[5px] text-[6px] text-[#444] font-bold">35'-3"</span>
                </div>
              </div>

              {/* R12: Pink Row (H: 85px) */}
              <div className="flex bg-[#E090B8] border-b-2 border-[#222]" style={{ height: '85px', width: '455px' }}>
                <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(17, 1fr)' }}>
                  {['S17', 'S16', 'S15', 'S14', 'S13', 'S12', 'S11', 'S10', 'S9', 'S8', 'S7', 'S6', 'S5', 'S4', 'S3', 'S2', 'S1'].map((plot, i) => (
                    <div key={`r12-${i}`} className="border-r border-[#222] relative flex items-center justify-center box-border bg-[#E090B8]">
                      <span className="text-[9px] font-bold text-[#7a2650]">({plot})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* R Road 5: 25' */}
              <div className="bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px', width: '445px' }}>
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
                <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] bg-[#4A4A4A] px-2 rounded">ROAD 25'-0" WD.</span>
              </div>

              <div style={{ height: '25px', width: '435px', backgroundColor: '#5A5A5A' }} />

            </div>
          </div>

          {/* Animated vehicles on roads */}
          <VehicleOverlay />
        </div>
      </div>

      {selectedPlot && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4">
          <button
            type="button"
            aria-label="Close booking modal"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />

          <div className="relative w-full max-w-md sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white shadow-[0_25px_60px_rgba(0,0,0,0.3)] border border-gray-100">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-gradient-to-r from-green-800 to-green-700 px-4 sm:px-6 py-4 sm:py-5 rounded-t-2xl sm:rounded-t-3xl">
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                aria-label="Close"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-green-200 font-semibold">River Green Colony</p>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">Plot {selectedPlot.id}</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${selectedPlot.status === 'AVAILABLE' ? 'bg-green-400/30 text-green-100' : selectedPlot.status === 'RESERVED' ? 'bg-yellow-400/30 text-yellow-100' : 'bg-red-400/30 text-red-100'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${selectedPlot.status === 'AVAILABLE' ? 'bg-green-300' : selectedPlot.status === 'RESERVED' ? 'bg-yellow-300' : 'bg-red-300'}`} />
                  {selectedPlot.status === 'AVAILABLE' ? 'Available' : selectedPlot.status}
                </span>
                {razorpayConfig?.razorpay_enabled && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-100 text-[10px] font-bold uppercase tracking-wider">
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0a8 8 0 100 16A8 8 0 008 0zm3.5 6.5l-4 4a.5.5 0 01-.7 0l-2-2a.5.5 0 11.7-.7L7.1 9.4l3.6-3.6a.5.5 0 11.8.7z" /></svg>
                    Secure Pay
                  </span>
                )}
              </div>
            </div>

            <div className="px-4 sm:px-6 py-4 sm:py-5">
              {/* Plot details from admin (only shown when at least one field is filled) */}
              {(() => {
                const facilities = extractFacilities(selectedPlot.documents);
                const rows = [
                  ['Dimensions', selectedPlot.dimensions],
                  ['Area', selectedPlot.area_sqft ? `${selectedPlot.area_sqft} sqft` : null],
                  ['Area (sqm)', selectedPlot.area_sqm || null],
                  ['Facing', selectedPlot.facing],
                  ['Block', selectedPlot.block],
                  ['Type', selectedPlot.plot_type && selectedPlot.plot_type !== 'RESIDENTIAL' ? selectedPlot.plot_type : null],
                  ['Total Price', formatINR(selectedPlot.total_price)],
                  ['Per sqft', formatINR(selectedPlot.price_per_sqft)],
                ].filter(([, v]) => v !== null && v !== undefined && v !== '');

                if (rows.length === 0 && facilities.length === 0 && !selectedPlot.notes) return null;

                return (
                  <div className="mb-4 rounded-2xl border border-green-100 bg-gradient-to-br from-green-50/70 to-white p-3.5 sm:p-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-green-800 mb-2.5">Plot Details</p>
                    {rows.length > 0 && (
                      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                        {rows.map(([label, value]) => (
                          <div key={label}>
                            <p className="text-[9px] uppercase tracking-wider font-bold text-gray-400">{label}</p>
                            <p className="text-[13px] font-semibold text-gray-800 truncate">{value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {facilities.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-green-100">
                        <p className="text-[9px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">Facilities</p>
                        <div className="flex flex-wrap gap-1.5">
                          {facilities.map((f, i) => (
                            <span key={i} className="px-2.5 py-0.5 rounded-full bg-white border border-green-200 text-[11px] text-green-800 font-medium">
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedPlot.notes && (
                      <p className="mt-3 pt-3 border-t border-green-100 text-[12px] text-gray-700 italic leading-relaxed">
                        “{selectedPlot.notes}”
                      </p>
                    )}
                  </div>
                );
              })()}

              {submitSuccess ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Booking Confirmed!</h4>
                  <p className="text-sm text-gray-600 mt-2">Your booking for <span className="font-semibold">Plot {selectedPlot.id}</span> has been submitted successfully.</p>
                  <p className="text-xs text-gray-500 mt-3">Our team will verify your payment and contact you shortly on your provided phone number.</p>
                  {bookingId && (
                    <>
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3">
                        <p className="text-xs font-semibold text-green-800 mb-2">Your Tracking Link</p>
                        <div className="flex items-center gap-2">
                          <input readOnly value={`${window.location.origin}/booking/track/${bookingId}`} className="flex-1 text-xs bg-white border border-green-200 rounded-lg px-2.5 py-2 text-gray-700 font-mono" />
                          <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/booking/track/${bookingId}`); }} className="shrink-0 bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-green-700 transition-colors">Copy</button>
                        </div>
                        <p className="text-[10px] text-green-600 mt-1.5">Use this link to track status & upload proof.</p>
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        disabled={downloadingReceipt}
                        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-900 hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {downloadingReceipt ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                            Preparing receipt…
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l4-4m-4 4l-4-4M5 21h14" /></svg>
                            Download Receipt (PDF)
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-gray-500 mt-1.5 text-center">Signed PDF · QR-verifiable on defencegarden.com</p>
                    </>
                  )}
                  <button type="button" onClick={closeModal} className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800 transition-colors">Done</button>
                </div>
              ) : selectedPlot.status !== 'AVAILABLE' ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Plot Unavailable</h4>
                  <p className="text-sm text-gray-600 mt-2">This plot is currently <span className="font-semibold text-red-600">{selectedPlot.status}</span>.</p>
                  <p className="text-xs text-gray-500 mt-2">Please choose another available plot (shown in green on the map).</p>
                  <button type="button" onClick={closeModal} className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">Back to Map</button>
                </div>
              ) : (
                <form onSubmit={handleBookSubmit} className="space-y-4">
                  {/* Personal Details Section */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Personal Details</p>
                    <div className="space-y-2.5">
                      <input
                        required
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Full Name *"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-600/10 transition-all"
                      />
                      <input
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Phone Number *"
                        type="tel"
                        pattern="[0-9]{10}"
                        title="Enter 10-digit phone number"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-600/10 transition-all"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="Email (optional)"
                          type="email"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-600/10 transition-all"
                        />
                        <input
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="Address (optional)"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-600/10 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-100" />

                  {/* Payment Section */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Payment</p>

                    {/* Booking Amount */}
                    <div className="relative mb-3">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
                      <input
                        required
                        value={formData.booking_amount}
                        placeholder="Booking Amount *"
                        type="number"
                        min="1"
                        readOnly
                        className="w-full rounded-xl border border-green-200 bg-green-50 pl-8 pr-3.5 py-2.5 sm:py-3 text-sm font-semibold text-green-800 outline-none cursor-not-allowed"
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded">Fixed</span>
                    </div>

                    {/* Razorpay info note */}
                    <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 mb-3">
                      <div className="flex items-start gap-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
                        <div>
                          <p className="text-xs font-semibold text-blue-800">Secure Online Payment</p>
                          <p className="text-[10px] text-blue-600 mt-0.5">You'll be redirected to Razorpay's secure checkout. Supports UPI, Cards, Net Banking & Wallets.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-100" />

                  {/* Sponsor Code */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Referral Code <span className="font-normal normal-case text-gray-300">(optional)</span></p>
                    <input
                      value={formData.sponsor_code || urlRef || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, sponsor_code: e.target.value }))}
                      placeholder="e.g. RG-ABC123"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-600/10 transition-all"
                    />
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
                      <p className="text-sm text-red-700">{submitError}</p>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-green-700 px-4 py-3 sm:py-3.5 text-sm font-bold text-white hover:bg-green-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-green-700/25 active:scale-[0.98]"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                        Processing...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" /><path d="M1 10h22" /></svg>
                        Pay ₹{formData.booking_amount || '0'} & Book Plot
                      </span>
                    )}
                  </button>
                  <p className="text-[10px] text-center text-gray-400">Secured by Razorpay. 100% safe & encrypted.</p>
                </form>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default RiverGreenMap;
