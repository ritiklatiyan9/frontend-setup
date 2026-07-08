import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://rivergreenbackend.onrender.com/api';
const SITE_ID = import.meta.env.VITE_SITE_ID || '1';
const COLONY_NAME = 'Defence Garden Phase 2';

const ROAD = '#3a3a3a';        // darker road tarmac (was #6b6b6b)
const ROAD_DASH = '#FFFFFF';
const CHAKROAD_BG = 'transparent';  // chakroad service-strip — kept transparent to show grass per spec
const YELLOW = '#F4C04A';
const YELLOW_DK = '#E0A832';
const BLUE = '#A7D8F2';
const PINK = '#E94CA0';
const PINK_DK = '#C9388A';
const STROKE = '#1f1f1f';
const TEXT_DK = '#1f1f1f';
const GRASS = '#C7E5A6';
const CHAKROAD_GREEN = '#5fa451';
const OUTSIDE_BG = '#e9e2cc';   // sandy cream — area beyond the colony walls
const WALL_COLOR = '#7a5230';   // earthy brown — boundary wall stroke
const WALL_WIDTH = 10;          // wall thickness in svg units

// Status → fill colour. Per spec, plots use only three colours regardless of
// their type/series:
//   AVAILABLE → green
//   RESERVED / BOOKED → yellow
//   SOLD → red
const STATUS_GREEN = '#22c55e';
const STATUS_YELLOW = '#eab308';
const STATUS_RED = '#ef4444';
// `base` is kept as a parameter for backward compatibility with the call sites,
// but it's now ignored — colour is driven entirely by status.
// eslint-disable-next-line no-unused-vars
const tintForStatus = (base, status) => {
  if (status === 'SOLD') return STATUS_RED;
  if (status === 'RESERVED' || status === 'BOOKED') return STATUS_YELLOW;
  return STATUS_GREEN;
};

// White text reads better on the saturated green/yellow/red status fills.
const labelFillForStatus = (status) => (status === 'RESERVED' || status === 'BOOKED' ? '#1f2937' : '#ffffff');

// Plot — hand-instantiated for each plot. Renders rect + label + click target.
const Plot = ({ x, y, w, h, id, fill, status = 'AVAILABLE', onOpen, fontSize = 9 }) => (
  <g style={{ cursor: 'pointer' }} onClick={() => onOpen(id)}>
    <rect
      x={x} y={y} width={w} height={h}
      fill={tintForStatus(fill, status)}
      stroke={STROKE} strokeWidth="0.6"
    />
    <text
      x={x + w / 2} y={y + h / 2 + 3}
      textAnchor="middle"
      fontSize={fontSize}
      fontWeight="700"
      fontFamily="Arial, sans-serif"
      fill={labelFillForStatus(status)}
      pointerEvents="none"
    >{id}</text>
  </g>
);

// Polygon variant for irregular plots in the top-left curved chakroad area.
const PolyPlot = ({ points, cx, cy, id, fill, status = 'AVAILABLE', onOpen, fontSize = 9 }) => (
  <g style={{ cursor: 'pointer' }} onClick={() => onOpen(id)}>
    <polygon
      points={points}
      fill={tintForStatus(fill, status)}
      stroke={STROKE} strokeWidth="0.6"
    />
    <text
      x={cx} y={cy}
      textAnchor="middle"
      fontSize={fontSize}
      fontWeight="700"
      fontFamily="Arial, sans-serif"
      fill={labelFillForStatus(status)}
      pointerEvents="none"
    >{id}</text>
  </g>
);

// Compass rose
const Compass = ({ cx, cy }) => (
  <g pointerEvents="none">
    <circle cx={cx} cy={cy} r={28} fill="#fff" stroke="#d8508a" strokeWidth="2" />
    <circle cx={cx} cy={cy} r={20} fill="#fff" stroke="#d8508a" strokeWidth="1" />
    <polygon points={`${cx},${cy - 24} ${cx + 5},${cy} ${cx},${cy + 24} ${cx - 5},${cy}`} fill="#d8508a" />
    <polygon points={`${cx - 24},${cy} ${cx},${cy - 5} ${cx + 24},${cy} ${cx},${cy + 5}`} fill="#9c2a64" />
    <text x={cx} y={cy - 32} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9c2a64">N</text>
  </g>
);

// --- Animated vehicles on roads (SVG-based, mirrors RiverGreenMap) ---
// Coordinates are in SVG units of the 1460x1370 viewBox.
//
// Two route flavours:
//   • bounce  — vehicle bounces back at endpoints (default, used on inner roads)
//   • loop    — vehicle restarts from the start when it hits the end. Combined
//               with off-canvas waypoints this makes vehicles appear to enter
//               from outside the visible map, drive across, and exit again.
//               Multiple vehicles per lane with staggered `startOffset` give
//               the impression of a continuous one-way traffic stream.
const VEHICLE_ROUTES = [
  // ───── Inner colony roads (bounce, two-way) ─────
  { id: 'car1', type: 'car', color: '#D32F2F', speed: 90, waypoints: [[100, 112], [1300, 112]] },   // top horizontal road
  { id: 'car2', type: 'car', color: '#F4C04A', speed: 70, waypoints: [[1000, 333], [1320, 333]] }, // internal road right side
  { id: 'car3', type: 'car', color: '#1565C0', speed: 85, waypoints: [[150, 547], [1300, 547]] },  // middle horizontal road
  { id: 'car4', type: 'car', color: '#2E7D32', speed: 65, waypoints: [[970, 200], [970, 1020]] },  // big vertical road
  { id: 'car5', type: 'car', color: '#7E22CE', speed: 80, waypoints: [[40, 1004], [930, 1004]] },  // bottom horizontal road

  // ───── Diagonal highway — one-way loop, two opposite lanes ─────
  // Lane UPPER (north of centre divider): vehicles entering colony.
  // Lane centre: (1460, 820) → (803, 1170). Extended off-canvas at both ends
  // so the wrap-around teleport happens outside the visible viewBox.
  { id: 'hw-u1', type: 'car',   color: '#D32F2F', speed: 60, loop: true, startOffset: 0.00,
    waypoints: [[1505, 796], [765, 1190]] },
  { id: 'hw-u2', type: 'truck', color: '#1d4ed8', speed: 50, loop: true, startOffset: 0.50,
    waypoints: [[1505, 796], [765, 1190]] },

  // Lane LOWER (south of centre divider): vehicles leaving colony.
  // Lane centre: (1460, 880) → (933, 1170). Extended off-canvas.
  { id: 'hw-d1', type: 'car',   color: '#16a34a', speed: 65, loop: true, startOffset: 0.00,
    waypoints: [[897, 1190], [1505, 855]] },
  { id: 'hw-d2', type: 'car',   color: '#fbbf24', speed: 55, loop: true, startOffset: 0.50,
    waypoints: [[897, 1190], [1505, 855]] },
];

const getPathLength = (waypoints) => {
  let total = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const dx = waypoints[i][0] - waypoints[i - 1][0];
    const dy = waypoints[i][1] - waypoints[i - 1][1];
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total;
};

const getPositionOnPath = (waypoints, progress) => {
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
};

// Car drawn centered at origin so transform(x,y) + rotate(angle) lines up neatly.
const SvgCar = ({ color }) => (
  <g>
    <rect x={-10} y={-5.5} width={20} height={11} rx={2} fill={color} stroke="#222" strokeWidth={0.6} />
    <rect x={2.5} y={-4} width={5.5} height={3} rx={0.6} fill="rgba(180,220,255,0.7)" />
    <rect x={2.5} y={1} width={5.5} height={3} rx={0.6} fill="rgba(180,220,255,0.7)" />
    <rect x={-7.5} y={-3.5} width={3.5} height={2.5} rx={0.5} fill="rgba(180,220,255,0.4)" />
    <rect x={-7.5} y={1} width={3.5} height={2.5} rx={0.5} fill="rgba(180,220,255,0.4)" />
    <circle cx={-7} cy={-6.2} r={1.4} fill="#222" />
    <circle cx={-7} cy={6.2} r={1.4} fill="#222" />
    <circle cx={7} cy={-6.2} r={1.4} fill="#222" />
    <circle cx={7} cy={6.2} r={1.4} fill="#222" />
  </g>
);

// Truck — longer + a separate cab for visual variety on the highway.
const SvgTruck = ({ color }) => (
  <g>
    {/* Cargo body */}
    <rect x={-14} y={-6} width={20} height={12} rx={1.2} fill={color} stroke="#222" strokeWidth={0.6} />
    {/* Cab */}
    <rect x={6} y={-5.5} width={8} height={11} rx={1.4} fill={color} stroke="#222" strokeWidth={0.6} />
    {/* Cab windshield */}
    <rect x={9.5} y={-4} width={3.5} height={8} rx={0.5} fill="rgba(180,220,255,0.7)" />
    {/* Cargo dividers */}
    <line x1={-9} y1={-6} x2={-9} y2={6} stroke="#222" strokeWidth={0.4} />
    <line x1={-3} y1={-6} x2={-3} y2={6} stroke="#222" strokeWidth={0.4} />
    <line x1={3} y1={-6} x2={3} y2={6} stroke="#222" strokeWidth={0.4} />
    {/* Wheels */}
    <circle cx={-11} cy={-6.6} r={1.5} fill="#222" />
    <circle cx={-11} cy={6.6} r={1.5} fill="#222" />
    <circle cx={-2} cy={-6.6} r={1.5} fill="#222" />
    <circle cx={-2} cy={6.6} r={1.5} fill="#222" />
    <circle cx={11} cy={-6.6} r={1.5} fill="#222" />
    <circle cx={11} cy={6.6} r={1.5} fill="#222" />
  </g>
);

const SvgVehicleOverlay = () => {
  const vehicleRefs = useRef({});
  // For loop routes use the route's startOffset (so multiple vehicles in the
  // same lane can be spaced out evenly). For bounce routes randomise so two
  // bouncing vehicles don't sync up.
  const stateRef = useRef(
    VEHICLE_ROUTES.map((r) => ({
      progress: r.loop ? (r.startOffset ?? 0) : Math.random() * 0.8,
      direction: 1,
    }))
  );

  useEffect(() => {
    let animId;
    let lastTime = performance.now();

    const animate = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      VEHICLE_ROUTES.forEach((route, i) => {
        const state = stateRef.current[i];
        const pathLen = getPathLength(route.waypoints);
        if (pathLen === 0) return;
        const progressDelta = (route.speed * dt) / pathLen;

        if (route.loop) {
          // One-way loop: never reverse, just wrap around when off the end.
          state.progress += progressDelta;
          if (state.progress >= 1) state.progress -= 1;
        } else {
          state.progress += progressDelta * state.direction;
          if (state.progress >= 1) { state.progress = 1; state.direction = -1; }
          else if (state.progress <= 0) { state.progress = 0; state.direction = 1; }
        }

        const pos = getPositionOnPath(route.waypoints, state.progress);
        const el = vehicleRefs.current[route.id];
        if (el) {
          const angle = state.direction === -1 ? pos.angle + 180 : pos.angle;
          el.setAttribute('transform', `translate(${pos.x} ${pos.y}) rotate(${angle})`);
        }
      });

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <g pointerEvents="none">
      {VEHICLE_ROUTES.map((route) => (
        <g
          key={route.id}
          ref={(el) => { vehicleRefs.current[route.id] = el; }}
          style={{ filter: 'drop-shadow(0.5px 1px 1px rgba(0,0,0,0.45))' }}
        >
          {route.type === 'truck'
            ? <SvgTruck color={route.color} />
            : <SvgCar color={route.color} />}
        </g>
      ))}
    </g>
  );
};

// Small road label rendered on the road
const RoadLabel = ({ x, y, text, vertical = false, color = '#fff' }) => (
  <text
    x={x} y={y}
    textAnchor="middle"
    fontSize="10"
    fontWeight="700"
    fontFamily="Arial, sans-serif"
    fill={color}
    transform={vertical ? `rotate(-90 ${x} ${y})` : ''}
    pointerEvents="none"
    letterSpacing="2"
  >{text}</text>
);

const DefenceGardenPhase2Map = ({ onLoaded }) => {
  const [plotLookup, setPlotLookup] = useState({}); // normalized label → { id, status }
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const [razorpayConfig, setRazorpayConfig] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '', booking_amount: '', sponsor_code: '' });
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  // Pick up an agent referral from the URL (?ref=RG-ABC123). Mirrors the
  // RiverGreen behaviour so links shared by agents auto-attribute the lead.
  const urlRef = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('ref')
    : null;

  // Download the same HMAC-signed PDF receipt as the agent panel.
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

  // Fetch plots scoped to this colony only + colony-scoped Razorpay config
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [plotsRes, rpRes] = await Promise.all([
          axios.get(`${API_URL}/colony-maps/public/site-plots/${SITE_ID}`, { params: { colony_name: COLONY_NAME } }),
          axios.get(`${API_URL}/razorpay/config/${SITE_ID}`, { params: { colony_name: COLONY_NAME } }).catch(() => null),
        ]);
        if (cancelled) return;
        if (plotsRes?.data?.success) {
          const lookup = {};
          (plotsRes.data.plots || []).forEach(p => {
            if (!p.plot_number) return;
            const raw = p.plot_number.trim().toUpperCase();
            const entry = { id: p.id, status: p.status, plot_number: p.plot_number };
            lookup[raw] = entry;
            lookup[raw.replace(/[.\-]/g, '')] = entry;
          });
          setPlotLookup(lookup);
        }
        if (rpRes?.data?.success) {
          setRazorpayConfig(rpRes.data);
          if (rpRes.data.default_booking_amount > 0) {
            setFormData(prev => ({ ...prev, booking_amount: String(rpRes.data.default_booking_amount) }));
          }
        }
      } catch { /* silent — map still renders */ }
      finally { if (!cancelled) onLoaded?.(); }
    })();
    return () => { cancelled = true; };
    // Run once on mount. `onLoaded` is recreated each parent render (the
    // loader's 1.5s message timer triggers re-renders), so depending on it
    // here would cancel the in-flight fetch every interval and leave the
    // page stuck on the loader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lazy-load Razorpay checkout script when enabled for this colony
  useEffect(() => {
    if (razorpayConfig?.razorpay_enabled && !document.getElementById('razorpay-script')) {
      const s = document.createElement('script');
      s.id = 'razorpay-script';
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      document.body.appendChild(s);
    }
  }, [razorpayConfig]);

  const findPlot = (id) => {
    const key = id.trim().toUpperCase();
    return plotLookup[key] || plotLookup[key.replace(/[.\-]/g, '')] || null;
  };

  const openPlot = (id) => {
    const entry = findPlot(id);
    setSubmitSuccess(false);
    setSubmitError('');
    setBookingId(null);
    if (razorpayConfig?.default_booking_amount > 0) {
      setFormData(prev => ({ ...prev, booking_amount: String(razorpayConfig.default_booking_amount) }));
    }
    setSelectedPlot({ id, plotDbId: entry?.id || null, status: entry?.status || 'AVAILABLE' });
  };

  const closeModal = () => {
    setSelectedPlot(null);
    setSubmitSuccess(false);
    setSubmitError('');
    setBookingId(null);
  };

  // Persist a booking after payment is verified (or for the no-Razorpay fallback).
  const submitBooking = async (extra = {}) => {
    const fd = new FormData();
    fd.append('client_name', formData.name.trim());
    fd.append('client_phone', formData.phone.trim());
    if (formData.email) fd.append('client_email', formData.email.trim());
    if (formData.address) fd.append('client_address', formData.address.trim());
    if (formData.booking_amount) fd.append('booking_amount', formData.booking_amount);
    fd.append('payment_method', extra.razorpay_payment_id ? 'RAZORPAY' : 'CASH');
    if (extra.razorpay_payment_id) fd.append('razorpay_payment_id', extra.razorpay_payment_id);
    if (extra.razorpay_order_id) fd.append('razorpay_order_id', extra.razorpay_order_id);
    fd.append('ref_sponsor_code', formData.sponsor_code?.trim() || urlRef || '');

    let data;
    if (selectedPlot.plotDbId) {
      const r = await axios.post(`${API_URL}/bookings/public-book/${selectedPlot.plotDbId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      data = r.data;
    } else {
      fd.append('plot_label', selectedPlot.id);
      fd.append('site_id', SITE_ID);
      fd.append('colony_name', COLONY_NAME);
      const r = await axios.post(`${API_URL}/bookings/public-book-by-label`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      data = r.data;
    }
    if (data?.booking?.id) setBookingId(data.booking.id);
    setSubmitSuccess(true);
    setFormData({ name: '', phone: '', email: '', address: '', booking_amount: '', sponsor_code: '' });
    // Mark plot reserved locally
    setPlotLookup(prev => {
      const updated = { ...prev };
      const k = selectedPlot.id.trim().toUpperCase();
      updated[k] = { ...(updated[k] || {}), status: 'RESERVED', plot_number: selectedPlot.id };
      return updated;
    });
  };

  // Open Razorpay checkout, verify the payment, then persist the booking.
  const initiateRazorpayPayment = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const { data: orderData } = await axios.post(`${API_URL}/razorpay/create-order`, {
        site_id: SITE_ID,
        colony_name: COLONY_NAME,
        amount: formData.booking_amount,
        plot_label: selectedPlot.id,
        client_name: formData.name.trim(),
        client_phone: formData.phone.trim(),
      });
      if (!orderData?.success) {
        setSubmitError(orderData?.message || 'Failed to create payment order');
        setSubmitting(false);
        return;
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: COLONY_NAME,
        description: `Plot ${selectedPlot.id} Booking`,
        order_id: orderData.order_id,
        prefill: {
          name: formData.name.trim(),
          contact: formData.phone.trim(),
          email: formData.email.trim() || undefined,
        },
        theme: { color: '#7e22ce' },
        handler: async (response) => {
          try {
            const { data: verifyData } = await axios.post(`${API_URL}/razorpay/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              site_id: SITE_ID,
              colony_name: COLONY_NAME,
            });
            if (verifyData?.success) {
              await submitBooking({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
              });
            } else {
              setSubmitError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            setSubmitError(err?.response?.data?.message || 'Payment verification failed');
          } finally {
            setSubmitting(false);
          }
        },
        modal: { ondismiss: () => setSubmitting(false) },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setSubmitError(`Payment failed: ${response.error?.description || 'Unknown error'}`);
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Failed to initiate payment');
      setSubmitting(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPlot || submitting) return;
    if (!formData.name.trim() || !formData.phone.trim()) {
      setSubmitError('Please fill name and phone');
      return;
    }
    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setSubmitError('Please enter a valid 10-digit phone number');
      return;
    }
    if (!formData.booking_amount || Number(formData.booking_amount) <= 0) {
      setSubmitError('Booking amount is missing — please contact support');
      return;
    }

    if (razorpayConfig?.razorpay_enabled) {
      await initiateRazorpayPayment();
      return;
    }

    // Fallback when Razorpay isn't configured for this colony — record the
    // booking as a regular cash submission (admin can collect manually).
    setSubmitting(true);
    setSubmitError('');
    try {
      await submitBooking();
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Failed to book plot');
    } finally {
      setSubmitting(false);
    }
  };

  // Resolve status for the visual
  const statusOf = (id) => findPlot(id)?.status || 'AVAILABLE';

  // Tighter alias to keep per-plot JSX shorter below
  const op = openPlot;
  const so = statusOf;

  return (
    <>
      <svg
        viewBox="0 0 1460 1370"
        width="1460"
        height="1370"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', userSelect: 'none' }}
        fontFamily="Arial, sans-serif"
      >
        {/* ============ BACKGROUND (sandy outside-the-colony) ============ */}
        <rect x="0" y="0" width="1460" height="1370" fill={OUTSIDE_BG} />

        {/* ============ COLONY GROUND (inside the wall) ============ */}
        {/* Inner playing field — sits inside the boundary wall. */}
        <rect x={WALL_WIDTH} y={WALL_WIDTH} width={1460 - WALL_WIDTH * 2} height={1170 - WALL_WIDTH} fill={GRASS} />

        {/* ============ TOP CHAKROAD (white service strip) ============ */}
        <rect x={WALL_WIDTH} y={WALL_WIDTH} width={1460 - WALL_WIDTH * 2} height={55 - WALL_WIDTH} fill={CHAKROAD_BG} />

        {/* ============ TOP RESIDENTIAL ROW — U-1 … U-30 (was the yellow strip) ============ */}
        {/* 30 plots of equal width spanning x=70..1330 (width 1260 → 42 each).
            Status-driven colour means AVAILABLE plots render green, RESERVED yellow, SOLD red. */}
        <PolyPlot points="70,55 112,55 112,95 75.33,95" cx={91} cy={75} id="U-1" fill={YELLOW} status={so('U-1')} onOpen={op} fontSize={8} />
        <Plot x={112} y={55} w={42} h={40} id="U-2" fill={YELLOW} status={so('U-2')} onOpen={op} fontSize={8} />
        <Plot x={154} y={55} w={42} h={40} id="U-3" fill={YELLOW} status={so('U-3')} onOpen={op} fontSize={8} />
        <Plot x={196} y={55} w={42} h={40} id="U-4" fill={YELLOW} status={so('U-4')} onOpen={op} fontSize={8} />
        <Plot x={238} y={55} w={42} h={40} id="U-5" fill={YELLOW} status={so('U-5')} onOpen={op} fontSize={8} />
        <Plot x={280} y={55} w={42} h={40} id="U-6" fill={YELLOW} status={so('U-6')} onOpen={op} fontSize={8} />
        <Plot x={322} y={55} w={42} h={40} id="U-7" fill={YELLOW} status={so('U-7')} onOpen={op} fontSize={8} />
        <Plot x={364} y={55} w={42} h={40} id="U-8" fill={YELLOW} status={so('U-8')} onOpen={op} fontSize={8} />
        <Plot x={406} y={55} w={42} h={40} id="U-9" fill={YELLOW} status={so('U-9')} onOpen={op} fontSize={8} />
        <Plot x={448} y={55} w={42} h={40} id="U-10" fill={YELLOW} status={so('U-10')} onOpen={op} fontSize={8} />
        <Plot x={490} y={55} w={42} h={40} id="U-11" fill={YELLOW} status={so('U-11')} onOpen={op} fontSize={8} />
        <Plot x={532} y={55} w={42} h={40} id="U-12" fill={YELLOW} status={so('U-12')} onOpen={op} fontSize={8} />
        <Plot x={574} y={55} w={42} h={40} id="U-13" fill={YELLOW} status={so('U-13')} onOpen={op} fontSize={8} />
        <Plot x={616} y={55} w={42} h={40} id="U-14" fill={YELLOW} status={so('U-14')} onOpen={op} fontSize={8} />
        <Plot x={658} y={55} w={42} h={40} id="U-15" fill={YELLOW} status={so('U-15')} onOpen={op} fontSize={8} />
        <Plot x={700} y={55} w={42} h={40} id="U-16" fill={YELLOW} status={so('U-16')} onOpen={op} fontSize={8} />
        <Plot x={742} y={55} w={42} h={40} id="U-17" fill={YELLOW} status={so('U-17')} onOpen={op} fontSize={8} />
        <Plot x={784} y={55} w={42} h={40} id="U-18" fill={YELLOW} status={so('U-18')} onOpen={op} fontSize={8} />
        <Plot x={826} y={55} w={42} h={40} id="U-19" fill={YELLOW} status={so('U-19')} onOpen={op} fontSize={8} />
        <Plot x={868} y={55} w={42} h={40} id="U-20" fill={YELLOW} status={so('U-20')} onOpen={op} fontSize={8} />
        <Plot x={910} y={55} w={42} h={40} id="U-21" fill={YELLOW} status={so('U-21')} onOpen={op} fontSize={8} />
        <Plot x={952} y={55} w={42} h={40} id="U-22" fill={YELLOW} status={so('U-22')} onOpen={op} fontSize={8} />
        <Plot x={994} y={55} w={42} h={40} id="U-23" fill={YELLOW} status={so('U-23')} onOpen={op} fontSize={8} />
        <Plot x={1036} y={55} w={42} h={40} id="U-24" fill={YELLOW} status={so('U-24')} onOpen={op} fontSize={8} />
        <Plot x={1078} y={55} w={42} h={40} id="U-25" fill={YELLOW} status={so('U-25')} onOpen={op} fontSize={8} />
        <Plot x={1120} y={55} w={42} h={40} id="U-26" fill={YELLOW} status={so('U-26')} onOpen={op} fontSize={8} />
        <Plot x={1162} y={55} w={42} h={40} id="U-27" fill={YELLOW} status={so('U-27')} onOpen={op} fontSize={8} />
        <Plot x={1204} y={55} w={42} h={40} id="U-28" fill={YELLOW} status={so('U-28')} onOpen={op} fontSize={8} />
        <Plot x={1246} y={55} w={42} h={40} id="U-29" fill={YELLOW} status={so('U-29')} onOpen={op} fontSize={8} />
        <Plot x={1288} y={55} w={42} h={40} id="U-30" fill={YELLOW} status={so('U-30')} onOpen={op} fontSize={8} />

        {/* ============ ROAD: top horizontal "ROAD 30'-0 WD." ============ */}
        <polygon points="75.33,95 1330,95 1330,130 80,130" fill={ROAD} />
        <line x1="77" y1="112.5" x2="1330" y2="112.5" stroke={ROAD_DASH} strokeWidth="1" strokeDasharray="6,8" opacity="0.6" />
        <RoadLabel x="350" y="116" text="ROAD 30'-0&quot; WD." />
        <RoadLabel x="600" y="116" text="ROAD 30'-0&quot; WD." />
        <RoadLabel x="850" y="116" text="ROAD 30'-0&quot; WD." />
        <RoadLabel x="1100" y="116" text="ROAD 30'-0&quot; WD." />
        <RoadLabel x="1260" y="116" text="ROAD 30'-0&quot; WD." />

        {/* ============ TOP-LEFT CURVED BLOCKS (Block 1 & Block 2) ============ */}
        {/* Block 1 */}
        <PolyPlot points="80,130 125,130 125,225 90,225" cx={105} cy={177} id="B-166" fill={YELLOW} status={so('B-166')} onOpen={op} />
        <PolyPlot points="90,225 125,225 125,320 100,320" cx={110} cy={272} id="B-158" fill={YELLOW} status={so('B-158')} onOpen={op} />
        <Plot x={125} y={130} w={40} h={95} id="B-188" fill={YELLOW} status={so('B-188')} onOpen={op} />
        <Plot x={125} y={225} w={40} h={95} id="B-113" fill={YELLOW} status={so('B-113')} onOpen={op} />
        <Plot x={165} y={130} w={40} h={95} id="B-168" fill={YELLOW} status={so('B-168')} onOpen={op} />
        <Plot x={165} y={225} w={40} h={95} id="B-118" fill={YELLOW} status={so('B-118')} onOpen={op} />
        <Plot x={205} y={130} w={40} h={95} id="B-193" fill={YELLOW} status={so('B-193')} onOpen={op} />
        <Plot x={205} y={225} w={40} h={95} id="B-143" fill={YELLOW} status={so('B-143')} onOpen={op} />
        <Plot x={245} y={130} w={50} h={95} id="B-183" fill={YELLOW} status={so('B-183')} onOpen={op} />
        <Plot x={245} y={225} w={50} h={95} id="B-163" fill={YELLOW} status={so('B-163')} onOpen={op} />

        {/* Horizontal Road 25' */}
        <polygon points="100,320 295,320 295,340 105,340" fill={ROAD} />
        <RoadLabel x="195" y="333" text="ROAD 25'-0&quot; WD." />

        {/* Block 2 */}
        <PolyPlot points="105,340 135,340 135,435 115,435" cx={122} cy={387} id="B-157" fill={YELLOW} status={so('B-157')} onOpen={op} />
        <PolyPlot points="115,435 135,435 135,530 125,530" cx={127} cy={482} id="B-101" fill={YELLOW} status={so('B-101')} onOpen={op} />
        <Plot x={135} y={340} w={40} h={95} id="B-153" fill={YELLOW} status={so('B-153')} onOpen={op} />
        <Plot x={135} y={435} w={40} h={95} id="B-108" fill={YELLOW} status={so('B-108')} onOpen={op} />
        <Plot x={175} y={340} w={40} h={95} id="B-143b" fill={YELLOW} status={so('B-143b')} onOpen={op} fontSize={8} />
        <Plot x={175} y={435} w={40} h={95} id="B-198" fill={YELLOW} status={so('B-198')} onOpen={op} />
        <Plot x={215} y={340} w={35} h={95} id="B-133" fill={YELLOW} status={so('B-133')} onOpen={op} />
        <Plot x={215} y={435} w={35} h={95} id="B-113b" fill={YELLOW} status={so('B-113b')} onOpen={op} fontSize={8} />
        <Plot x={250} y={340} w={45} h={63.3} id="B-189" fill={YELLOW} status={so('B-189')} onOpen={op} />
        <Plot x={250} y={403.3} w={45} h={63.3} id="B-168b" fill={YELLOW} status={so('B-168b')} onOpen={op} fontSize={8} />
        <Plot x={250} y={466.6} w={45} h={63.4} id="B-159" fill={YELLOW} status={so('B-159')} onOpen={op} />

        {/* Vertical road right of blocks 1 and 2 */}
        <rect x="295" y="130" width="25" height="400" fill={ROAD} />
        <RoadLabel x="307" y="330" text="ROAD 20'-0&quot; WD." vertical />

        {/* ============ BLOCK 2 (top, yellow) - 2 cols × 8 rows ============ */}
        {/* Left column */}
        <Plot x={320} y={130} w={70} h={50} id="B-219" fill={YELLOW} status={so('B-219')} onOpen={op} />
        <Plot x={320} y={180} w={70} h={50} id="B-29" fill={YELLOW} status={so('B-29')} onOpen={op} />
        <Plot x={320} y={230} w={70} h={50} id="B-30" fill={YELLOW} status={so('B-30')} onOpen={op} />
        <Plot x={320} y={280} w={70} h={50} id="B-31" fill={YELLOW} status={so('B-31')} onOpen={op} />
        <Plot x={320} y={330} w={70} h={50} id="B-32" fill={YELLOW} status={so('B-32')} onOpen={op} />
        <Plot x={320} y={380} w={70} h={50} id="B-123" fill={YELLOW} status={so('B-123')} onOpen={op} />
        <Plot x={320} y={430} w={70} h={50} id="B-134" fill={YELLOW} status={so('B-134')} onOpen={op} />
        <Plot x={320} y={480} w={70} h={50} id="B-126" fill={YELLOW} status={so('B-126')} onOpen={op} />
        {/* Right column */}
        <Plot x={390} y={130} w={70} h={50} id="B-119" fill={YELLOW} status={so('B-119')} onOpen={op} />
        <Plot x={390} y={180} w={70} h={50} id="B-122" fill={YELLOW} status={so('B-122')} onOpen={op} />
        <Plot x={390} y={230} w={70} h={50} id="B-127" fill={YELLOW} status={so('B-127')} onOpen={op} />
        <Plot x={390} y={280} w={70} h={50} id="B-116" fill={YELLOW} status={so('B-116')} onOpen={op} />
        <Plot x={390} y={330} w={70} h={50} id="B-124" fill={YELLOW} status={so('B-124')} onOpen={op} />
        <Plot x={390} y={380} w={70} h={50} id="B-114" fill={YELLOW} status={so('B-114')} onOpen={op} />
        <Plot x={390} y={430} w={70} h={50} id="B-113" fill={YELLOW} status={so('B-113')} onOpen={op} />
        <Plot x={390} y={480} w={70} h={50} id="B-111" fill={YELLOW} status={so('B-111')} onOpen={op} />

        {/* Vertical road between blocks 2 and 3 */}
        <rect x="460" y="130" width="25" height="400" fill={ROAD} />
        <RoadLabel x="472" y="330" text="ROAD 20'-0&quot; WD." vertical />

        {/* ============ BLOCK 3 (top, yellow) - 2 cols × 8 rows ============ */}
        <Plot x={485} y={130} w={70} h={50} id="B-19b" fill={YELLOW} status={so('B-19b')} onOpen={op} />
        <Plot x={485} y={180} w={70} h={50} id="B-24" fill={YELLOW} status={so('B-24')} onOpen={op} />
        <Plot x={485} y={230} w={70} h={50} id="B-30b" fill={YELLOW} status={so('B-30b')} onOpen={op} fontSize={8} />
        <Plot x={485} y={280} w={70} h={50} id="B-31b" fill={YELLOW} status={so('B-31b')} onOpen={op} fontSize={8} />
        <Plot x={485} y={330} w={70} h={50} id="B-32b" fill={YELLOW} status={so('B-32b')} onOpen={op} fontSize={8} />
        <Plot x={485} y={380} w={70} h={50} id="B-34" fill={YELLOW} status={so('B-34')} onOpen={op} />
        <Plot x={485} y={430} w={70} h={50} id="B-35" fill={YELLOW} status={so('B-35')} onOpen={op} />
        <Plot x={485} y={480} w={70} h={50} id="B-37" fill={YELLOW} status={so('B-37')} onOpen={op} />

        <Plot x={555} y={130} w={70} h={50} id="B-62" fill={YELLOW} status={so('B-62')} onOpen={op} />
        <Plot x={555} y={180} w={70} h={50} id="B-61" fill={YELLOW} status={so('B-61')} onOpen={op} />
        <Plot x={555} y={230} w={70} h={50} id="B-60" fill={YELLOW} status={so('B-60')} onOpen={op} />
        <Plot x={555} y={280} w={70} h={50} id="B-216" fill={YELLOW} status={so('B-216')} onOpen={op} />
        <Plot x={555} y={330} w={70} h={50} id="B-215" fill={YELLOW} status={so('B-215')} onOpen={op} />
        <Plot x={555} y={380} w={70} h={50} id="B-71" fill={YELLOW} status={so('B-71')} onOpen={op} />
        <Plot x={555} y={430} w={70} h={50} id="B-212" fill={YELLOW} status={so('B-212')} onOpen={op} />
        <Plot x={555} y={480} w={70} h={50} id="B-53" fill={YELLOW} status={so('B-53')} onOpen={op} />

        {/* Vertical road between blocks 3 and 4 */}
        <rect x="625" y="130" width="25" height="400" fill={ROAD} />
        <RoadLabel x="637" y="330" text="ROAD 20'-0&quot; WD." vertical />

        {/* ============ BLOCK 4 (top, yellow) ============ */}
        <Plot x={650} y={130} w={70} h={50} id="B-47" fill={YELLOW} status={so('B-47')} onOpen={op} />
        <Plot x={650} y={180} w={70} h={50} id="B-48" fill={YELLOW} status={so('B-48')} onOpen={op} />
        <Plot x={650} y={230} w={70} h={50} id="B-49" fill={YELLOW} status={so('B-49')} onOpen={op} />
        <Plot x={650} y={280} w={70} h={50} id="B-50" fill={YELLOW} status={so('B-50')} onOpen={op} />
        <Plot x={650} y={330} w={70} h={50} id="B-51" fill={YELLOW} status={so('B-51')} onOpen={op} />
        <Plot x={650} y={380} w={70} h={50} id="B-52" fill={YELLOW} status={so('B-52')} onOpen={op} />
        <Plot x={650} y={430} w={70} h={50} id="B-54" fill={YELLOW} status={so('B-54')} onOpen={op} />
        <Plot x={650} y={480} w={70} h={50} id="B-55" fill={YELLOW} status={so('B-55')} onOpen={op} />

        <Plot x={720} y={130} w={70} h={50} id="B-46" fill={YELLOW} status={so('B-46')} onOpen={op} />
        <Plot x={720} y={180} w={70} h={50} id="B-45" fill={YELLOW} status={so('B-45')} onOpen={op} />
        <Plot x={720} y={230} w={70} h={50} id="B-44" fill={YELLOW} status={so('B-44')} onOpen={op} />
        <Plot x={720} y={280} w={70} h={50} id="B-43" fill={YELLOW} status={so('B-43')} onOpen={op} />
        <Plot x={720} y={330} w={70} h={50} id="B-42" fill={YELLOW} status={so('B-42')} onOpen={op} />
        <Plot x={720} y={380} w={70} h={50} id="B-41" fill={YELLOW} status={so('B-41')} onOpen={op} />
        <Plot x={720} y={430} w={70} h={50} id="B-60b" fill={YELLOW} status={so('B-60b')} onOpen={op} fontSize={8} />
        <Plot x={720} y={480} w={70} h={50} id="B-38" fill={YELLOW} status={so('B-38')} onOpen={op} />

        {/* Vertical road between blocks 4 and 5 */}
        <rect x="790" y="130" width="25" height="400" fill={ROAD} />
        <RoadLabel x="802" y="330" text="ROAD 20'-0&quot; WD." vertical />

        {/* ============ BLOCK 5 (top, yellow, rightmost main) ============ */}
        {/* Clean labels matching the colony's reference layout — no suffixes. */}
        <Plot x={815} y={130} w={70} h={50} id="B-15" fill={YELLOW} status={so('B-15')} onOpen={op} />
        <Plot x={815} y={180} w={70} h={50} id="B-16" fill={YELLOW} status={so('B-16')} onOpen={op} />
        <Plot x={815} y={230} w={70} h={50} id="B-17" fill={YELLOW} status={so('B-17')} onOpen={op} />
        <Plot x={815} y={280} w={70} h={50} id="B-18" fill={YELLOW} status={so('B-18')} onOpen={op} />
        <Plot x={815} y={330} w={70} h={50} id="B-19" fill={YELLOW} status={so('B-19')} onOpen={op} />
        <Plot x={815} y={380} w={70} h={50} id="B-20" fill={YELLOW} status={so('B-20')} onOpen={op} />
        <Plot x={815} y={430} w={70} h={50} id="B-21" fill={YELLOW} status={so('B-21')} onOpen={op} />
        <Plot x={815} y={480} w={70} h={50} id="B-22" fill={YELLOW} status={so('B-22')} onOpen={op} />

        <Plot x={885} y={130} w={70} h={50} id="B-14" fill={YELLOW} status={so('B-14')} onOpen={op} />
        <Plot x={885} y={180} w={70} h={50} id="B-13" fill={YELLOW} status={so('B-13')} onOpen={op} />
        <Plot x={885} y={230} w={70} h={50} id="B-12" fill={YELLOW} status={so('B-12')} onOpen={op} />
        <Plot x={885} y={280} w={70} h={50} id="B-11" fill={YELLOW} status={so('B-11')} onOpen={op} />
        <Plot x={885} y={330} w={70} h={50} id="B-10" fill={YELLOW} status={so('B-10')} onOpen={op} />
        <Plot x={885} y={380} w={70} h={50} id="B-9" fill={YELLOW} status={so('B-9')} onOpen={op} />
        <Plot x={885} y={430} w={70} h={50} id="B-8" fill={YELLOW} status={so('B-8')} onOpen={op} />
        <Plot x={885} y={480} w={70} h={50} id="B-7" fill={YELLOW} status={so('B-7')} onOpen={op} />

        {/* Vertical road right of block 5 (also boundary to C-area) */}
        <rect x="955" y="130" width="30" height="400" fill={ROAD} />
        <RoadLabel x="970" y="330" text="ROAD 100'-0&quot; WD." vertical />

        {/* ============ TOP-RIGHT C SERIES — 4 rows × 90px high, 1 internal 40' WD road ============ */}
        {/* Mathematically: 4 × 90 + 1 × 40 = 400px, the exact gap between the
            top 30' WD road (ends at y=130) and the middle main road (starts at
            y=530). Same height as Block 5's 8 × 50 = 400px so both columns
            line up perfectly at top + bottom. */}

        {/* Row 1 (y=130–220): C-39 → C-31 */}
        <Plot x={985} y={130} w={38.33} h={90} id="C-39" fill={YELLOW_DK} status={so('C-39')} onOpen={op} />
        <Plot x={1023.33} y={130} w={38.33} h={90} id="C-38" fill={YELLOW_DK} status={so('C-38')} onOpen={op} />
        <Plot x={1061.66} y={130} w={38.34} h={90} id="C-37" fill={YELLOW_DK} status={so('C-37')} onOpen={op} />
        <Plot x={1100} y={130} w={38.33} h={90} id="C-36" fill={YELLOW_DK} status={so('C-36')} onOpen={op} />
        <Plot x={1138.33} y={130} w={38.33} h={90} id="C-35" fill={YELLOW_DK} status={so('C-35')} onOpen={op} />
        <Plot x={1176.66} y={130} w={38.34} h={90} id="C-34" fill={YELLOW_DK} status={so('C-34')} onOpen={op} />
        <Plot x={1215} y={130} w={38.33} h={90} id="C-33" fill={YELLOW_DK} status={so('C-33')} onOpen={op} />
        <Plot x={1253.33} y={130} w={38.33} h={90} id="C-32" fill={YELLOW_DK} status={so('C-32')} onOpen={op} />
        <Plot x={1291.66} y={130} w={38.34} h={90} id="C-31" fill={YELLOW_DK} status={so('C-31')} onOpen={op} />

        {/* Row 2 (y=220–310): C-40 → C-48 */}
        <Plot x={985} y={220} w={38.33} h={90} id="C-40" fill={YELLOW_DK} status={so('C-40')} onOpen={op} />
        <Plot x={1023.33} y={220} w={38.33} h={90} id="C-41" fill={YELLOW_DK} status={so('C-41')} onOpen={op} />
        <Plot x={1061.66} y={220} w={38.34} h={90} id="C-42" fill={YELLOW_DK} status={so('C-42')} onOpen={op} />
        <Plot x={1100} y={220} w={38.33} h={90} id="C-43" fill={YELLOW_DK} status={so('C-43')} onOpen={op} />
        <Plot x={1138.33} y={220} w={38.33} h={90} id="C-44" fill={YELLOW_DK} status={so('C-44')} onOpen={op} />
        <Plot x={1176.66} y={220} w={38.34} h={90} id="C-45" fill={YELLOW_DK} status={so('C-45')} onOpen={op} />
        <Plot x={1215} y={220} w={38.33} h={90} id="C-46" fill={YELLOW_DK} status={so('C-46')} onOpen={op} />
        <Plot x={1253.33} y={220} w={38.33} h={90} id="C-47" fill={YELLOW_DK} status={so('C-47')} onOpen={op} />
        <Plot x={1291.66} y={220} w={38.34} h={90} id="C-48" fill={YELLOW_DK} status={so('C-48')} onOpen={op} />

        {/* Internal ROAD 40'-0" WD. (y=310–350) */}
        <rect x="985" y="310" width="345" height="40" fill={ROAD} />
        <RoadLabel x="1160" y="333" text="ROAD 40'-0&quot; WD." />

        {/* Row 3 (y=350–440): C-49 → C-57 */}
        <Plot x={985} y={350} w={38.33} h={90} id="C-49" fill={YELLOW_DK} status={so('C-49')} onOpen={op} />
        <Plot x={1023.33} y={350} w={38.33} h={90} id="C-50" fill={YELLOW_DK} status={so('C-50')} onOpen={op} />
        <Plot x={1061.66} y={350} w={38.34} h={90} id="C-51" fill={YELLOW_DK} status={so('C-51')} onOpen={op} />
        <Plot x={1100} y={350} w={38.33} h={90} id="C-52" fill={YELLOW_DK} status={so('C-52')} onOpen={op} />
        <Plot x={1138.33} y={350} w={38.33} h={90} id="C-53" fill={YELLOW_DK} status={so('C-53')} onOpen={op} />
        <Plot x={1176.66} y={350} w={38.34} h={90} id="C-54" fill={YELLOW_DK} status={so('C-54')} onOpen={op} />
        <Plot x={1215} y={350} w={38.33} h={90} id="C-55" fill={YELLOW_DK} status={so('C-55')} onOpen={op} />
        <Plot x={1253.33} y={350} w={38.33} h={90} id="C-56" fill={YELLOW_DK} status={so('C-56')} onOpen={op} />
        <Plot x={1291.66} y={350} w={38.34} h={90} id="C-57" fill={YELLOW_DK} status={so('C-57')} onOpen={op} />

        {/* Row 4 (y=440–530): C-58 → C-66 */}
        <Plot x={985} y={440} w={38.33} h={90} id="C-58" fill={YELLOW_DK} status={so('C-58')} onOpen={op} />
        <Plot x={1023.33} y={440} w={38.33} h={90} id="C-59" fill={YELLOW_DK} status={so('C-59')} onOpen={op} />
        <Plot x={1061.66} y={440} w={38.34} h={90} id="C-60" fill={YELLOW_DK} status={so('C-60')} onOpen={op} />
        <Plot x={1100} y={440} w={38.33} h={90} id="C-61" fill={YELLOW_DK} status={so('C-61')} onOpen={op} />
        <Plot x={1138.33} y={440} w={38.33} h={90} id="C-62" fill={YELLOW_DK} status={so('C-62')} onOpen={op} />
        <Plot x={1176.66} y={440} w={38.34} h={90} id="C-63" fill={YELLOW_DK} status={so('C-63')} onOpen={op} />
        <Plot x={1215} y={440} w={38.33} h={90} id="C-64" fill={YELLOW_DK} status={so('C-64')} onOpen={op} />
        <Plot x={1253.33} y={440} w={38.33} h={90} id="C-65" fill={YELLOW_DK} status={so('C-65')} onOpen={op} />
        <Plot x={1291.66} y={440} w={38.34} h={90} id="C-66" fill={YELLOW_DK} status={so('C-66')} onOpen={op} />

        {/* ============ MIDDLE HORIZONTAL ROAD 40'-0" WD. — now spans full width ============ */}
        <polygon points="125,530 1330,530 1330,565 135,565" fill={ROAD} />
        <line x1="130" y1="547.5" x2="1330" y2="547.5" stroke={ROAD_DASH} strokeWidth="1" strokeDasharray="6,8" opacity="0.6" />
        <RoadLabel x="350" y="551" text="ROAD 40'-0&quot; WD." />
        <RoadLabel x="600" y="551" text="ROAD 40'-0&quot; WD." />
        <RoadLabel x="850" y="551" text="ROAD 40'-0&quot; WD." />
        <RoadLabel x="1160" y="551" text="ROAD 40'-0&quot; WD." />

        {/* ============ LOWER LEFT CURVED BLOCKS (Block 3, 4, 5) ============ */}
        {/* Vertical road right of blocks 3, 4, 5 */}
        <rect x="295" y="565" width="25" height="420" fill={ROAD} />
        <RoadLabel x="307" y="775" text="ROAD 20'-0&quot; WD." vertical />

        {/* Block 3 */}
        <PolyPlot points="135,565 170,565 170,635 150,635" cx={155} cy={600} id="B-148" fill={YELLOW} status={so('B-148')} onOpen={op} />
        <PolyPlot points="150,635 170,635 170,705 165,705" cx={163} cy={670} id="B-160" fill={YELLOW} status={so('B-160')} onOpen={op} />
        <Plot x={170} y={565} w={30} h={70} id="B-193b" fill={YELLOW} status={so('B-193b')} onOpen={op} fontSize={8} />
        <Plot x={170} y={635} w={30} h={70} id="B-198b" fill={YELLOW} status={so('B-198b')} onOpen={op} fontSize={8} />
        <Plot x={200} y={565} w={30} h={70} id="B-144" fill={YELLOW} status={so('B-144')} onOpen={op} />
        <Plot x={200} y={635} w={30} h={70} id="B-198c" fill={YELLOW} status={so('B-198c')} onOpen={op} fontSize={8} />
        <Plot x={230} y={565} w={30} h={70} id="B-133b" fill={YELLOW} status={so('B-133b')} onOpen={op} fontSize={8} />
        <Plot x={230} y={635} w={30} h={70} id="B-163b" fill={YELLOW} status={so('B-163b')} onOpen={op} fontSize={8} />
        <Plot x={260} y={565} w={35} h={70} id="B-188b" fill={YELLOW} status={so('B-188b')} onOpen={op} fontSize={8} />
        <Plot x={260} y={635} w={35} h={70} id="B-183b" fill={YELLOW} status={so('B-183b')} onOpen={op} fontSize={8} />

        {/* Horizontal Road 25' */}
        <polygon points="165,705 295,705 295,725 170,725" fill={ROAD} />
        <RoadLabel x="230" y="718" text="ROAD 25'-0&quot; WD." />

        {/* Block 4 */}
        <PolyPlot points="170,725 210,725 210,795 185,795" cx={192} cy={760} id="B-138" fill={YELLOW} status={so('B-138')} onOpen={op} />
        <PolyPlot points="185,795 210,795 210,865 200,865" cx={200} cy={830} id="B-168c" fill={YELLOW} status={so('B-168c')} onOpen={op} fontSize={8} />
        <Plot x={210} y={725} w={30} h={70} id="B-128" fill={YELLOW} status={so('B-128')} onOpen={op} />
        <Plot x={210} y={795} w={30} h={70} id="B-163c" fill={YELLOW} status={so('B-163c')} onOpen={op} fontSize={8} />
        <Plot x={240} y={725} w={30} h={70} id="B-198d" fill={YELLOW} status={so('B-198d')} onOpen={op} fontSize={8} />
        <Plot x={240} y={795} w={30} h={70} id="B-189b" fill={YELLOW} status={so('B-189b')} onOpen={op} fontSize={8} />
        <Plot x={270} y={725} w={25} h={70} id="B-183c" fill={YELLOW} status={so('B-183c')} onOpen={op} fontSize={8} />
        <Plot x={270} y={795} w={25} h={70} id="B-163d" fill={YELLOW} status={so('B-163d')} onOpen={op} fontSize={8} />

        {/* Horizontal Road 35' */}
        <rect x="200" y="865" width="95" height="30" fill={ROAD} />
        <RoadLabel x="247" y="883" text="ROAD 35'-0&quot; WD." />

        {/* Block 4b (4 plots below ROAD 35', touching Block 5) */}
        <g onClick={() => op('B-153')} style={{ cursor: 'pointer' }}>
          <polygon points="201,895 218,895 218,935 200,935" fill={tintForStatus(null, so('B-153'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={210} y={915} transform="rotate(-90 210 915)" textAnchor="middle" fontSize="6" fontWeight="700" fill={labelFillForStatus(so('B-153'))} pointerEvents="none">B-153</text>
        </g>
        <g onClick={() => op('B-158')} style={{ cursor: 'pointer' }}>
          <rect x={218} y={895} width={14.7} height={40} fill={tintForStatus(null, so('B-158'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={225.3} y={915} transform="rotate(-90 225.3 915)" textAnchor="middle" fontSize="6" fontWeight="700" fill={labelFillForStatus(so('B-158'))} pointerEvents="none">B-158</text>
        </g>
        <g onClick={() => op('B-159a')} style={{ cursor: 'pointer' }}>
          <rect x={232.7} y={895} width={14.8} height={40} fill={tintForStatus(null, so('B-159a'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={240.1} y={915} transform="rotate(-90 240.1 915)" textAnchor="middle" fontSize="6" fontWeight="700" fill={labelFillForStatus(so('B-159a'))} pointerEvents="none">B-159</text>
        </g>
        <g onClick={() => op('B-159b')} style={{ cursor: 'pointer' }}>
          <rect x={247.5} y={895} width={47.5} height={40} fill={tintForStatus(null, so('B-159b'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={271.2} y={915} transform="rotate(-90 271.2 915)" textAnchor="middle" fontSize="8" fontWeight="700" fill={labelFillForStatus(so('B-159b'))} pointerEvents="none">B-159</text>
        </g>

        {/* Horizontal CHAKROAD TEXT (Area is drawn by LEFT CHAKROAD path) */}
        <text x="105" y="931" textAnchor="middle" fontSize="10" fontWeight="700" fill={TEXT_DK} letterSpacing="1">CHAKROAD</text>

        {/* Block 5 (y=935 to 985) */}
        <Plot x={10} y={935} w={47.5} h={50} id="B-146" fill={YELLOW} status={so('B-146')} onOpen={op} />
        <Plot x={57.5} y={935} w={47.5} h={50} id="B-145" fill={YELLOW} status={so('B-145')} onOpen={op} />
        <Plot x={105} y={935} w={47.5} h={50} id="B-144" fill={YELLOW} status={so('B-144')} onOpen={op} />
        <Plot x={152.5} y={935} w={47.5} h={50} id="B-104" fill={YELLOW} status={so('B-104')} onOpen={op} />

        <g onClick={() => op('B-139')} style={{ cursor: 'pointer' }}>
          <rect x={200} y={935} width={18} height={50} fill={tintForStatus(null, so('B-139'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={209} y={960} transform="rotate(-90 209 960)" textAnchor="middle" fontSize="7" fontWeight="700" fill={labelFillForStatus(so('B-139'))} pointerEvents="none">B-139</text>
        </g>
        <g onClick={() => op('B-138')} style={{ cursor: 'pointer' }}>
          <rect x={218} y={935} width={29.5} height={50} fill={tintForStatus(null, so('B-138'))} stroke={STROKE} strokeWidth="0.6" />
          <text x={232.7} y={960} transform="rotate(-90 232.7 960)" textAnchor="middle" fontSize="8" fontWeight="700" fill={labelFillForStatus(so('B-138'))} pointerEvents="none">B-138</text>
        </g>

        <Plot x={247.5} y={935} w={47.5} h={50} id="B-132" fill={YELLOW} status={so('B-132')} onOpen={op} />

        {/* ============ C-PLOT COLUMN — right of the new vertical road ============ */}
        {/* 10 plots stacked, each 42px tall (10 × 42 = 420 = Plaza height). */}
        <Plot x={985} y={565} w={50} h={42} id="C-10" fill={YELLOW_DK} status={so('C-10')} onOpen={op} fontSize={8} />
        <Plot x={985} y={607} w={50} h={42} id="C-9" fill={YELLOW_DK} status={so('C-9')} onOpen={op} fontSize={8} />
        <Plot x={985} y={649} w={50} h={42} id="C-8" fill={YELLOW_DK} status={so('C-8')} onOpen={op} fontSize={8} />
        <Plot x={985} y={691} w={50} h={42} id="C-7" fill={YELLOW_DK} status={so('C-7')} onOpen={op} fontSize={8} />
        <Plot x={985} y={733} w={50} h={42} id="C-6" fill={YELLOW_DK} status={so('C-6')} onOpen={op} fontSize={8} />
        <Plot x={985} y={775} w={50} h={42} id="C-5" fill={YELLOW_DK} status={so('C-5')} onOpen={op} fontSize={8} />
        <Plot x={985} y={817} w={50} h={42} id="C-4" fill={YELLOW_DK} status={so('C-4')} onOpen={op} fontSize={8} />
        <Plot x={985} y={859} w={50} h={42} id="C-3" fill={YELLOW_DK} status={so('C-3')} onOpen={op} fontSize={8} />
        <Plot x={985} y={901} w={50} h={42} id="C-2" fill={YELLOW_DK} status={so('C-2')} onOpen={op} fontSize={8} />
        <Plot x={985} y={943} w={50} h={42} id="C-1" fill={YELLOW_DK} status={so('C-1')} onOpen={op} fontSize={8} />

        {/* ============ DEFENCE PLAZA (THE MALL) — Updated shape ============ */}
        <polygon
          points="1035,565 1330,565 1330,849 1035,1008.7"
          fill="#fdfcf6"
          stroke={STROKE}
          strokeWidth="1.2"
        />
        <text x="1190" y="730" textAnchor="middle" fontSize="32" fontWeight="800" fill="#7a2376">DEFENCE</text>
        <text x="1190" y="772" textAnchor="middle" fontSize="32" fontWeight="800" fill="#7a2376">PLAZA</text>
        <text x="1190" y="810" textAnchor="middle" fontSize="20" fontWeight="700" fill="#7a2376">(THE MALL)</text>
        <text x="1322" y="595" textAnchor="end" fontSize="11" fontWeight="700" fill={TEXT_DK}>190'-0"</text>
        <text x="1045" y="780" fontSize="11" fontWeight="700" fill={TEXT_DK}>350'-0"</text>
        <text
          x="1320"
          y="700"
          textAnchor="end"
          fontSize="11"
          fontWeight="700"
          fill={TEXT_DK}
        >360'-0"</text>

        {/* D-1 and D-2 moved to align with diagonal highway and widened */}
        <g onClick={() => op('D-2')} style={{ cursor: 'pointer' }}>
          <polygon points="985,985 1010,985 1010,1021.8 985,1035" fill={PINK_DK} stroke={STROKE} strokeWidth="0.6" className="transition-colors duration-300 hover:brightness-95" />
          <text x="997.5" y="1005" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" pointerEvents="none">D-2</text>
        </g>
        <g onClick={() => op('D-1')} style={{ cursor: 'pointer' }}>
          <polygon points="1010,985 1035,985 1035,1008.7 1010,1021.8" fill={PINK_DK} stroke={STROKE} strokeWidth="0.6" className="transition-colors duration-300 hover:brightness-95" />
          <text x="1022.5" y="1000" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" pointerEvents="none">D-1</text>
        </g>

        {/* ============ VERTICAL ROAD — between lower B-block and Defence Plaza ============ */}
        {/* Replaces what was the C-1 → C-10 column. Continues the upper 100'
            road below the middle main road, all the way down to the bottom
            chakroad. */}
        <polygon points="955,565 985,565 985,1040 955,1055.8" fill={ROAD} />
        {/* dashed centreline */}
        <line x1="970" y1="585" x2="970" y2="1047.9" stroke={ROAD_DASH} strokeWidth="1.2" strokeDasharray="8,10" opacity="0.6" />
        <RoadLabel x="970" y="780" text="ROAD 100'-0&quot; WD." vertical />


        {/* ============ LOWER B BLOCKS (below middle road) ============ */}
        {/* Block 6 — left lower */}
        <Plot x={320} y={565} w={70} h={47} id="B-127b" fill={YELLOW} status={so('B-127b')} onOpen={op} fontSize={8} />
        <Plot x={320} y={612} w={70} h={47} id="B-128" fill={YELLOW} status={so('B-128')} onOpen={op} />
        <Plot x={320} y={659} w={70} h={47} id="B-129" fill={YELLOW} status={so('B-129')} onOpen={op} />
        <Plot x={320} y={706} w={70} h={47} id="B-133b" fill={YELLOW} status={so('B-133b')} onOpen={op} fontSize={8} />
        <Plot x={320} y={753} w={70} h={47} id="B-137" fill={YELLOW} status={so('B-137')} onOpen={op} />
        <Plot x={320} y={800} w={70} h={47} id="B-133c" fill={YELLOW} status={so('B-133c')} onOpen={op} fontSize={8} />
        <Plot x={320} y={847} w={70} h={47} id="B-130" fill={YELLOW} status={so('B-130')} onOpen={op} />
        <Plot x={320} y={894} w={70} h={47} id="B-131" fill={YELLOW} status={so('B-131')} onOpen={op} />
        <Plot x={320} y={941} w={70} h={47} id="B-126b" fill={YELLOW} status={so('B-126b')} onOpen={op} fontSize={8} />

        <Plot x={390} y={565} w={70} h={47} id="B-119b" fill={YELLOW} status={so('B-119b')} onOpen={op} fontSize={8} />
        <Plot x={390} y={612} w={70} h={47} id="B-109" fill={YELLOW} status={so('B-109')} onOpen={op} />
        <Plot x={390} y={659} w={70} h={47} id="B-110" fill={YELLOW} status={so('B-110')} onOpen={op} />
        <Plot x={390} y={706} w={70} h={47} id="B-109b" fill={YELLOW} status={so('B-109b')} onOpen={op} fontSize={8} />
        <Plot x={390} y={753} w={70} h={47} id="B-105" fill={YELLOW} status={so('B-105')} onOpen={op} />
        <Plot x={390} y={800} w={70} h={47} id="B-135" fill={YELLOW} status={so('B-135')} onOpen={op} />
        <Plot x={390} y={847} w={70} h={47} id="B-134b" fill={YELLOW} status={so('B-134b')} onOpen={op} fontSize={8} />
        <Plot x={390} y={894} w={70} h={47} id="B-102" fill={YELLOW} status={so('B-102')} onOpen={op} />
        <Plot x={390} y={941} w={70} h={47} id="B-101" fill={YELLOW} status={so('B-101')} onOpen={op} />

        <rect x="460" y="565" width="25" height="423" fill={ROAD} />
        <RoadLabel x="472" y="780" text="ROAD 20'-0&quot; WD." vertical />

        {/* Block 7 — second from left lower */}
        <Plot x={485} y={565} w={70} h={47} id="B-91" fill={YELLOW} status={so('B-91')} onOpen={op} />
        <Plot x={485} y={612} w={70} h={47} id="B-92" fill={YELLOW} status={so('B-92')} onOpen={op} />
        <Plot x={485} y={659} w={70} h={47} id="B-93" fill={YELLOW} status={so('B-93')} onOpen={op} />
        <Plot x={485} y={706} w={70} h={47} id="B-96" fill={YELLOW} status={so('B-96')} onOpen={op} />
        <Plot x={485} y={753} w={70} h={47} id="B-96b" fill={YELLOW} status={so('B-96b')} onOpen={op} fontSize={8} />
        <Plot x={485} y={800} w={70} h={47} id="B-97" fill={YELLOW} status={so('B-97')} onOpen={op} />
        <Plot x={485} y={847} w={70} h={47} id="B-99" fill={YELLOW} status={so('B-99')} onOpen={op} />
        <Plot x={485} y={894} w={70} h={47} id="B-99b" fill={YELLOW} status={so('B-99b')} onOpen={op} fontSize={8} />
        <Plot x={485} y={941} w={70} h={47} id="B-100b" fill={YELLOW} status={so('B-100b')} onOpen={op} fontSize={8} />

        <Plot x={555} y={565} w={70} h={47} id="B-74" fill={YELLOW} status={so('B-74')} onOpen={op} />
        <Plot x={555} y={612} w={70} h={47} id="B-73" fill={YELLOW} status={so('B-73')} onOpen={op} />
        <Plot x={555} y={659} w={70} h={47} id="B-72" fill={YELLOW} status={so('B-72')} onOpen={op} />
        <Plot x={555} y={706} w={70} h={47} id="B-71b" fill={YELLOW} status={so('B-71b')} onOpen={op} fontSize={8} />
        <Plot x={555} y={753} w={70} h={47} id="B-69" fill={YELLOW} status={so('B-69')} onOpen={op} />
        <Plot x={555} y={800} w={70} h={47} id="B-69b" fill={YELLOW} status={so('B-69b')} onOpen={op} fontSize={8} />
        <Plot x={555} y={847} w={70} h={47} id="B-68" fill={YELLOW} status={so('B-68')} onOpen={op} />
        <Plot x={555} y={894} w={70} h={47} id="B-67" fill={YELLOW} status={so('B-67')} onOpen={op} />
        <Plot x={555} y={941} w={70} h={47} id="B-65" fill={YELLOW} status={so('B-65')} onOpen={op} />

        <rect x="625" y="565" width="25" height="423" fill={ROAD} />
        <RoadLabel x="637" y="780" text="ROAD 20'-0&quot; WD." vertical />

        {/* Block 8 — third lower */}
        <Plot x={650} y={565} w={70} h={47} id="B-55b" fill={YELLOW} status={so('B-55b')} onOpen={op} fontSize={8} />
        <Plot x={650} y={612} w={70} h={47} id="B-56" fill={YELLOW} status={so('B-56')} onOpen={op} />
        <Plot x={650} y={659} w={70} h={47} id="B-57" fill={YELLOW} status={so('B-57')} onOpen={op} />
        <Plot x={650} y={706} w={70} h={47} id="B-59" fill={YELLOW} status={so('B-59')} onOpen={op} />
        <Plot x={650} y={753} w={70} h={47} id="B-60c" fill={YELLOW} status={so('B-60c')} onOpen={op} fontSize={8} />
        <Plot x={650} y={800} w={70} h={47} id="B-61b" fill={YELLOW} status={so('B-61b')} onOpen={op} fontSize={8} />
        <Plot x={650} y={847} w={70} h={47} id="B-62b" fill={YELLOW} status={so('B-62b')} onOpen={op} fontSize={8} />
        <Plot x={650} y={894} w={70} h={47} id="B-63" fill={YELLOW} status={so('B-63')} onOpen={op} />
        <Plot x={650} y={941} w={70} h={47} id="B-64" fill={YELLOW} status={so('B-64')} onOpen={op} />

        <Plot x={720} y={565} w={70} h={47} id="B-38b" fill={YELLOW} status={so('B-38b')} onOpen={op} fontSize={8} />
        <Plot x={720} y={612} w={70} h={47} id="B-37b" fill={YELLOW} status={so('B-37b')} onOpen={op} fontSize={8} />
        <Plot x={720} y={659} w={70} h={47} id="B-36" fill={YELLOW} status={so('B-36')} onOpen={op} />
        <Plot x={720} y={706} w={70} h={47} id="B-34b" fill={YELLOW} status={so('B-34b')} onOpen={op} fontSize={8} />
        <Plot x={720} y={753} w={70} h={47} id="B-33" fill={YELLOW} status={so('B-33')} onOpen={op} />
        <Plot x={720} y={800} w={70} h={47} id="B-32c" fill={YELLOW} status={so('B-32c')} onOpen={op} fontSize={8} />
        <Plot x={720} y={847} w={70} h={47} id="B-31c" fill={YELLOW} status={so('B-31c')} onOpen={op} fontSize={8} />
        <Plot x={720} y={894} w={70} h={47} id="B-30c" fill={YELLOW} status={so('B-30c')} onOpen={op} fontSize={8} />
        <Plot x={720} y={941} w={70} h={47} id="B-29b" fill={YELLOW} status={so('B-29b')} onOpen={op} fontSize={8} />

        <rect x="790" y="565" width="25" height="423" fill={ROAD} />
        <RoadLabel x="802" y="780" text="ROAD 20'-0&quot; WD." vertical />

        {/* Block 9 — rightmost lower */}
        <Plot x={815} y={565} w={70} h={47} id="B-23" fill={YELLOW} status={so('B-23')} onOpen={op} />
        <Plot x={815} y={612} w={70} h={47} id="B-24b" fill={YELLOW} status={so('B-24b')} onOpen={op} fontSize={8} />
        <Plot x={815} y={659} w={70} h={47} id="B-25" fill={YELLOW} status={so('B-25')} onOpen={op} />
        <Plot x={815} y={706} w={70} h={47} id="B-26" fill={YELLOW} status={so('B-26')} onOpen={op} />
        <Plot x={815} y={753} w={70} h={47} id="B-27" fill={YELLOW} status={so('B-27')} onOpen={op} />
        <Plot x={815} y={800} w={70} h={47} id="B-28" fill={YELLOW} status={so('B-28')} onOpen={op} />

        <Plot x={885} y={565} w={70} h={47} id="B-6" fill={YELLOW} status={so('B-6')} onOpen={op} />
        <Plot x={885} y={612} w={70} h={47} id="B-5" fill={YELLOW} status={so('B-5')} onOpen={op} />
        <Plot x={885} y={659} w={70} h={47} id="B-4" fill={YELLOW} status={so('B-4')} onOpen={op} />
        <Plot x={885} y={706} w={70} h={47} id="B-3" fill={YELLOW} status={so('B-3')} onOpen={op} />
        <Plot x={885} y={753} w={70} h={47} id="B-2" fill={YELLOW} status={so('B-2')} onOpen={op} />
        <Plot x={885} y={800} w={70} h={47} id="B-1" fill={YELLOW} status={so('B-1')} onOpen={op} />

        {/* Fountain / garden island below block 9 */}
        <rect x={815} y={847} width={140} height={50} fill="#7fc97f" stroke={STROKE} strokeWidth="0.6" />
        <circle cx={885} cy={872} r={14} fill="#a3d4ff" stroke="#3784c4" strokeWidth="1.5" />
        <circle cx={885} cy={872} r={5} fill="#3784c4" />

        {/* Small horizontal road below block 9 */}
        <rect x={815} y={897} width={140} height={22} fill={ROAD} />
        <RoadLabel x={885} y={911} text="ROAD 10'-0&quot; WD." />

        {/* ============ D SERIES (small pink commercial) ============ */}
        {/* Two rows of small pink plots between block 9 and Defence Plaza */}
        <Plot x={815} y={920} w={20} h={40} id="D-12" fill={PINK} status={so('D-12')} onOpen={op} fontSize={7} />
        <Plot x={835} y={920} w={20} h={40} id="D-11" fill={PINK} status={so('D-11')} onOpen={op} fontSize={7} />
        <Plot x={855} y={920} w={20} h={40} id="D-10" fill={PINK} status={so('D-10')} onOpen={op} fontSize={7} />
        <Plot x={875} y={920} w={20} h={40} id="D-9" fill={PINK} status={so('D-9')} onOpen={op} fontSize={7} />
        <Plot x={895} y={920} w={20} h={40} id="D-8" fill={PINK} status={so('D-8')} onOpen={op} fontSize={7} />
        <Plot x={915} y={920} w={20} h={40} id="D-7" fill={PINK} status={so('D-7')} onOpen={op} fontSize={7} />
        <Plot x={935} y={920} w={20} h={40} id="D-6" fill={PINK} status={so('D-6')} onOpen={op} fontSize={7} />

        <Plot x={815} y={960} w={20} h={28} id="D-5" fill={PINK} status={so('D-5')} onOpen={op} fontSize={7} />
        <Plot x={835} y={960} w={20} h={28} id="D-4" fill={PINK} status={so('D-4')} onOpen={op} fontSize={7} />
        <Plot x={855} y={960} w={20} h={28} id="D-3" fill={PINK} status={so('D-3')} onOpen={op} fontSize={7} />
        <Plot x={875} y={960} w={20} h={28} id="D-2" fill={PINK} status={so('D-2')} onOpen={op} fontSize={7} />
        <Plot x={895} y={960} w={20} h={28} id="D-1" fill={PINK} status={so('D-1')} onOpen={op} fontSize={7} />
        <Plot x={915} y={960} w={20} h={28} id="D-13" fill={PINK} status={so('D-13')} onOpen={op} fontSize={7} />
        <Plot x={935} y={960} w={20} h={28} id="D-14" fill={PINK} status={so('D-14')} onOpen={op} fontSize={7} />

        {/* ============ ROAD 47'-0" WD. — extended up + right to meet vertical road and highway ============ */}
        {/* Top of road sits at y=985, flush with the bottom of the vertical
            road (and the C-1..C-10 column) so there's no green gap.
            Right edge now extends all the way to x=1460. */}
        <rect x="10" y="985" width="945" height="38" fill={ROAD} />
        {/* dashed centreline runs the full road, including under the mall */}
        <line x1="10" y1="1004" x2="955" y2="1004" stroke={ROAD_DASH} strokeWidth="1" strokeDasharray="6,8" opacity="0.6" />
        <RoadLabel x="350" y="1008" text="ROAD 47'-0&quot; WD." />
        <RoadLabel x="600" y="1008" text="ROAD 47'-0&quot; WD." />
        <RoadLabel x="900" y="1008" text="ROAD 47'-0&quot; WD." />
        <RoadLabel x="1250" y="1008" text="ROAD 47'-0&quot; WD." />

        {/* ============ A SERIES ============ */}
        <Plot x={10} y={1023} w={47.5} h={42} id="A-54" fill={BLUE} status={so('A-54')} onOpen={op} />
        <Plot x={57.5} y={1023} w={47.5} h={42} id="A-53" fill={BLUE} status={so('A-53')} onOpen={op} />
        <Plot x={105} y={1023} w={47.5} h={42} id="A-52" fill={BLUE} status={so('A-52')} onOpen={op} />
        <Plot x={152.5} y={1023} w={47.5} h={42} id="A-51" fill={BLUE} status={so('A-51')} onOpen={op} />
        <Plot x={200} y={1023} w={47.5} h={42} id="A-50" fill={BLUE} status={so('A-50')} onOpen={op} />
        <Plot x={247.5} y={1023} w={47.5} h={42} id="A-45" fill={BLUE} status={so('A-45')} onOpen={op} />
        <Plot x={295} y={1023} w={40} h={42} id="A-46" fill={BLUE} status={so('A-46')} onOpen={op} />
        <Plot x={335} y={1023} w={60} h={42} id="A-9" fill={BLUE} status={so('A-9')} onOpen={op} />
        <Plot x={395} y={1023} w={60} h={42} id="A-8" fill={BLUE} status={so('A-8')} onOpen={op} />
        <Plot x={455} y={1023} w={60} h={42} id="A-7" fill={BLUE} status={so('A-7')} onOpen={op} />
        <Plot x={515} y={1023} w={60} h={42} id="A-6" fill={BLUE} status={so('A-6')} onOpen={op} />
        <Plot x={575} y={1023} w={60} h={42} id="A-5" fill={BLUE} status={so('A-5')} onOpen={op} />
        <Plot x={635} y={1023} w={60} h={42} id="A-4" fill={BLUE} status={so('A-4')} onOpen={op} />
        <Plot x={695} y={1023} w={60} h={42} id="A-3" fill={BLUE} status={so('A-3')} onOpen={op} />
        <Plot x={755} y={1023} w={60} h={42} id="A-2" fill={BLUE} status={so('A-2')} onOpen={op} />
        <Plot x={815} y={1023} w={60} h={42} id="A-1" fill={BLUE} status={so('A-1')} onOpen={op} />

        {/* Left Pink Pillar (Left of vertical road) -> Commercial D-3 */}
        <g>
          <polygon points="875,1023 955,1023 955,1050.8 928,1065 875,1065" fill={PINK_DK} stroke={STROKE} strokeWidth="0.8" />
          <text x="915" y="1045" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" pointerEvents="none">D-3</text>
        </g>

        {/* Zebra crossing above intersection */}
        <g stroke="#fff" strokeWidth="1.5" opacity="0.8">
          <line x1="957" y1="975" x2="957" y2="985" />
          <line x1="961" y1="975" x2="961" y2="985" />
          <line x1="965" y1="975" x2="965" y2="985" />
          <line x1="969" y1="975" x2="969" y2="985" />
          <line x1="973" y1="975" x2="973" y2="985" />
          <line x1="977" y1="975" x2="977" y2="985" />
          <line x1="981" y1="975" x2="981" y2="985" />
        </g>

        {/* Zebra crossing left of intersection */}
        <g stroke="#fff" strokeWidth="1.5" opacity="0.8">
          <line x1="943" y1="987" x2="953" y2="987" />
          <line x1="943" y1="991" x2="953" y2="991" />
          <line x1="943" y1="995" x2="953" y2="995" />
          <line x1="943" y1="999" x2="953" y2="999" />
          <line x1="943" y1="1003" x2="953" y2="1003" />
          <line x1="943" y1="1007" x2="953" y2="1007" />
          <line x1="943" y1="1011" x2="953" y2="1011" />
          <line x1="943" y1="1015" x2="953" y2="1015" />
          <line x1="943" y1="1019" x2="953" y2="1019" />
        </g>

        {/* ============ BOTTOM CHAKROAD (white service strip — clipped before highway) ============ */}
        <path d="M 0 1065 L 937.5 1065 L 937.5 1170 L 0 1170 Z" fill={CHAKROAD_BG} stroke={STROKE} strokeWidth="0.4" />
        {/* Distance markers along chakroad */}
        <text x="50" y="1060" fontSize="9" fontWeight="700" fill={TEXT_DK}>50'-0"</text>
        <text x="170" y="1060" fontSize="9" fontWeight="700" fill={TEXT_DK}>374'-0"</text>
        <text x="630" y="1060" fontSize="9" fontWeight="700" fill={TEXT_DK}>181'-0"</text>

        {/* ============ LEFT CHAKROAD (transparent curved strip) ============ */}
        <path d="M 50 55 L 70 55 L 80 130 L 90 225 L 100 320 L 105 340 L 115 435 L 125 530 L 135 565 L 150 635 L 165 705 L 170 725 L 185 795 L 200 865 L 201 895 L 200 935 L 10 935 L 10 920 L 185 920 L 185 865 L 165 795 L 150 725 L 145 705 L 130 635 L 115 565 L 105 530 L 95 435 L 85 340 L 80 320 L 70 225 L 60 130 L 50 55 Z" fill={CHAKROAD_BG} stroke={STROKE} strokeWidth="0.4" />

        {/* ============ MAIN DIAGONAL HIGHWAY ============ */}
        <polygon
          points="1460,790 1460,910 998,1170 738,1170"
          fill={ROAD}
          stroke={STROKE}
          strokeWidth="0.8"
        />
        {/* dashed centreline for diagonal highway */}
        <line x1="1460" y1="850" x2="868" y2="1170" stroke={ROAD_DASH} strokeWidth="2.5" strokeDasharray="16,14" opacity="0.7" />

        {/* ============ COMPASS ============ */}
        <Compass cx={90} cy={510} />

        {/* Trees removed per request */}

        {/* ============ Animated cars driving on the roads ============ */}
        <SvgVehicleOverlay />

        {/* ============ COLONY BOUNDARY WALL ============ */}
        {/* Four separate filled rects with a real gate opening where the
            highway exits the colony at the bottom-right corner. */}
        <g pointerEvents="none">
          {/* Top wall — full width */}
          <rect x={0} y={0} width={1460} height={WALL_WIDTH} fill={WALL_COLOR} />
          <rect x={0} y={0} width={1460} height={2.5} fill="#a37650" />
          {Array.from({ length: 36 }).map((_, i) => (
            <rect key={`wall-top-${i}`} x={20 + i * 40} y={0} width={2.5} height={WALL_WIDTH} fill="#5e3e23" />
          ))}

          {/* Left wall — full height */}
          <rect x={0} y={0} width={WALL_WIDTH} height={1170} fill={WALL_COLOR} />
          <rect x={0} y={0} width={2.5} height={1170} fill="#a37650" />

          {/* Right wall — stops at y=1100 to leave a gate opening for the
              highway entrance on the right edge */}
          <rect x={1460 - WALL_WIDTH} y={0} width={WALL_WIDTH} height={1100} fill={WALL_COLOR} />
          <rect x={1460 - 2.5} y={0} width={2.5} height={1100} fill="#a37650" />

          {/* Bottom wall — stops at x=1208 to leave the gate opening for the
              highway exit at the bottom-right corner */}
          <rect x={0} y={1170 - WALL_WIDTH} width={1208} height={WALL_WIDTH} fill={WALL_COLOR} />
          <rect x={0} y={1170 - WALL_WIDTH} width={1208} height={2.5} fill="#a37650" />
          {Array.from({ length: 30 }).map((_, i) => (
            <rect key={`wall-bot-${i}`} x={20 + i * 40} y={1170 - WALL_WIDTH} width={2.5} height={WALL_WIDTH} fill="#5e3e23" />
          ))}

          {/* Gate-pillars flanking the highway exit so the opening is obvious */}
          <rect x={1198} y={1170 - WALL_WIDTH - 6} width={WALL_WIDTH + 4} height={WALL_WIDTH + 12} fill="#5e3e23" />
          <rect x={1460 - WALL_WIDTH - 4} y={1090} width={WALL_WIDTH + 4} height={WALL_WIDTH + 14} fill="#5e3e23" />
        </g>
      </svg>

      {/* ============ PERIMETER TREES ============ */}
      <div className="absolute inset-0 z-[60] pointer-events-none">
        {/* Top Trees */}
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={`top-tree-${i}`}
            aria-hidden="true"
            className="absolute select-none leading-none inline-block"
            style={{ left: `${20 + i * 60}px`, top: `${15 + (i % 3) * 3}px`, fontSize: '24px' }}
          >
            {i % 2 === 0 ? '🌳' : '🌲'}
          </span>
        ))}

        {/* Left Trees (Following Chakroad, ending before plots) */}
        {Array.from({ length: 15 }).map((_, i) => {
          const y = 50 + i * 60;
          const x = 30 + (y - 50) * 0.158;
          return (
            <span
              key={`left-tree-${i}`}
              aria-hidden="true"
              className="absolute select-none leading-none inline-block"
              style={{ left: `${x}px`, top: `${y}px`, fontSize: '24px' }}
            >
              {i % 2 === 0 ? '🌳' : '🌲'}
            </span>
          );
        })}

        {/* Right Trees (Vertical) */}
        {Array.from({ length: 13 }).map((_, i) => {
          const y = 20 + i * 60;
          return (
            <span
              key={`right-tree-${i}`}
              aria-hidden="true"
              className="absolute select-none leading-none inline-block"
              style={{ left: `${1420 + (i % 2) * 5}px`, top: `${y}px`, fontSize: '24px' }}
            >
              {i % 2 === 0 ? '🌲' : '🌳'}
            </span>
          );
        })}

        {/* Diagonal Trees (Top edge of highway) */}
        {Array.from({ length: 3 }).map((_, i) => {
          const x = 1360 + i * 35;
          const y = 1170 - ((x - 738) * 380) / 722 - 25;
          return (
            <span
              key={`diag-top-tree-${i}`}
              aria-hidden="true"
              className="absolute select-none leading-none inline-block"
              style={{ left: `${x}px`, top: `${y}px`, fontSize: '24px' }}
            >
              {i % 2 === 0 ? '🌳' : '🌲'}
            </span>
          );
        })}

        {/* Bottom Trees (Horizontal) */}
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 20 + i * 60;
          return (
            <span
              key={`bot-tree-${i}`}
              aria-hidden="true"
              className="absolute select-none leading-none inline-block"
              style={{ left: `${x}px`, top: `${1120 + (i % 2) * 5}px`, fontSize: '24px' }}
            >
              {i % 2 === 0 ? '🌲' : '🌳'}
            </span>
          );
        })}

        {/* Diagonal Trees (Inside colony, along top edge of highway) */}
        {Array.from({ length: 4 }).map((_, i) => {
          const x = 760 + i * 40;
          const y = 1170 - ((x - 738) * 380) / 722 - 20;
          return (
            <span
              key={`diag-inner-tree-${i}`}
              aria-hidden="true"
              className="absolute select-none leading-none inline-block"
              style={{ left: `${x}px`, top: `${y}px`, fontSize: '24px' }}
            >
              {i % 2 === 0 ? '🌳' : '🌲'}
            </span>
          );
        })}
      </div>

      {/* ============ BOOKING MODAL ============ */}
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
            <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-800 to-purple-700 px-4 sm:px-6 py-4 sm:py-5 rounded-t-2xl sm:rounded-t-3xl">
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                aria-label="Close"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-purple-200 font-semibold">{COLONY_NAME}</p>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">Plot {selectedPlot.id}</h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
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
              {submitSuccess ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Booking Submitted!</h4>
                  <p className="text-sm text-gray-600 mt-2">Your enquiry for <span className="font-semibold">Plot {selectedPlot.id}</span> has been submitted.</p>
                  {bookingId && (
                    <>
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3">
                        <p className="text-xs font-semibold text-green-800 mb-2">Tracking Link</p>
                        <div className="flex items-center gap-2">
                          <input readOnly value={`${window.location.origin}/booking/track/${bookingId}`} className="flex-1 text-xs bg-white border border-green-200 rounded-lg px-2.5 py-2 text-gray-700 font-mono" />
                          <button type="button" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/booking/track/${bookingId}`)} className="shrink-0 bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-green-700 transition-colors">Copy</button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        disabled={downloadingReceipt}
                        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-900 hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {downloadingReceipt ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" d="M21 12a9 9 0 11-6.219-8.56"/></svg>
                            Preparing receipt…
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l4-4m-4 4l-4-4M5 21h14"/></svg>
                            Download Receipt (PDF)
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-gray-500 mt-1.5 text-center">Signed PDF · QR-verifiable on defencegarden.com</p>
                    </>
                  )}
                  <button type="button" onClick={closeModal} className="mt-5 w-full rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-800 transition-colors">Done</button>
                </div>
              ) : selectedPlot.status !== 'AVAILABLE' ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Plot Unavailable</h4>
                  <p className="text-sm text-gray-600 mt-2">This plot is currently <span className="font-semibold text-red-600">{selectedPlot.status}</span>.</p>
                  <button type="button" onClick={closeModal} className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">Back to Map</button>
                </div>
              ) : (
                <form onSubmit={handleBookSubmit} className="space-y-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Personal Details</p>
                    <div className="space-y-2.5">
                      <input
                        required
                        value={formData.name}
                        onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                        placeholder="Full Name *"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10 transition-all"
                      />
                      <input
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                        placeholder="Phone Number *"
                        type="tel"
                        pattern="[0-9]{10}"
                        title="Enter 10-digit phone number"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10 transition-all"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          value={formData.email}
                          onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                          placeholder="Email (optional)"
                          type="email"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10 transition-all"
                        />
                        <input
                          value={formData.address}
                          onChange={(e) => setFormData(p => ({ ...p, address: e.target.value }))}
                          placeholder="Address (optional)"
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-gray-100" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Booking Amount</p>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
                      <input
                        required
                        value={formData.booking_amount}
                        onChange={(e) => setFormData(p => ({ ...p, booking_amount: e.target.value }))}
                        placeholder="Booking Amount *"
                        type="number"
                        min="1"
                        readOnly={razorpayConfig?.default_booking_amount > 0}
                        className={`w-full rounded-xl pl-8 pr-3.5 py-2.5 sm:py-3 text-sm outline-none transition-all ${razorpayConfig?.default_booking_amount > 0
                          ? 'border border-purple-200 bg-purple-50 font-semibold text-purple-800 cursor-not-allowed'
                          : 'border border-gray-200 bg-gray-50 focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10'}`}
                      />
                      {razorpayConfig?.default_booking_amount > 0 && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded">Fixed</span>
                      )}
                    </div>

                    {razorpayConfig?.razorpay_enabled ? (
                      <div className="mt-3 rounded-xl bg-blue-50 border border-blue-100 p-3 flex items-start gap-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
                        <div>
                          <p className="text-xs font-semibold text-blue-800">Secure Online Payment via Razorpay</p>
                          <p className="text-[10px] text-blue-600 mt-0.5">UPI, Cards, Net Banking & Wallets — checkout in your browser.</p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                        Razorpay isn’t configured for this colony — your enquiry will be recorded and our team will contact you.
                      </p>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-100" />

                  {/* Referral / sponsor code — picks up ?ref= from the URL when an
                      agent shares a deep link, mirroring the RiverGreen flow. */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Referral Code <span className="font-normal normal-case text-gray-300">(optional)</span>
                    </p>
                    <input
                      value={formData.sponsor_code || urlRef || ''}
                      onChange={(e) => setFormData(p => ({ ...p, sponsor_code: e.target.value }))}
                      placeholder="e.g. RG-ABC123"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 sm:py-3 text-sm outline-none focus:border-purple-600 focus:bg-white focus:ring-2 focus:ring-purple-600/10 transition-all"
                    />
                    {urlRef && !formData.sponsor_code && (
                      <p className="text-[10px] text-purple-600 mt-1.5 flex items-center gap-1">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                        Referred by agent <span className="font-mono font-semibold">{urlRef}</span>
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
                      <p className="text-sm text-red-700">{submitError}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-purple-700 px-4 py-3 sm:py-3.5 text-sm font-bold text-white hover:bg-purple-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-purple-700/25 active:scale-[0.98]"
                  >
                    {submitting
                      ? 'Processing…'
                      : razorpayConfig?.razorpay_enabled
                        ? `Pay ₹${formData.booking_amount || '0'} & Book Plot`
                        : 'Book Now'}
                  </button>
                  <p className="text-[10px] text-center text-gray-400">
                    {razorpayConfig?.razorpay_enabled
                      ? 'Secured by Razorpay. 100% safe & encrypted.'
                      : 'Our team will contact you shortly to confirm your booking.'}
                  </p>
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

export default DefenceGardenPhase2Map;
