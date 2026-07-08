import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import logo from '@/assets/logo.png';

const API_URL = import.meta.env.VITE_API_URL || 'https://rivergreenbackend.onrender.com/api';

const STATUS_CONFIG = {
  PENDING_APPROVAL: { label: 'Pending Verification', color: '#eab308', bg: '#fef9c3', icon: '⏳' },
  ACTIVE: { label: 'Confirmed & Active', color: '#3b82f6', bg: '#dbeafe', icon: '✅' },
  COMPLETED: { label: 'Sold', color: '#16a34a', bg: '#dcfce7', icon: '🎉' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fee2e2', icon: '❌' },
  TRANSFERRED: { label: 'Transferred', color: '#8b5cf6', bg: '#ede9fe', icon: '🔄' },
};

const fmt = (v) => Number(v || 0).toLocaleString('en-IN');

const BookingTrack = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const receiptRef = useRef(null);

  const fetchBooking = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/bookings/track/${id}`);
      if (data.success) setBooking(data.booking);
      else setError('Booking not found');
    } catch {
      setError('Booking not found or invalid link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooking(); }, [id]);

  const handleScreenshotUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setUploadMsg('');
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('screenshots', f));
      const { data } = await axios.post(`${API_URL}/bookings/track/${id}/screenshots`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        setUploadMsg('Screenshots uploaded successfully!');
        setBooking(prev => ({ ...prev, screenshot_urls: JSON.stringify(data.screenshot_urls) }));
      }
    } catch {
      setUploadMsg('Failed to upload. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const downloadReceipt = () => {
    const el = receiptRef.current;
    if (!el) return;
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Booking Receipt - Plot ${booking.plot_number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', system-ui, sans-serif; padding: 40px; color: #1e293b; background: white; }
          .receipt { max-width: 600px; margin: 0 auto; border: 2px solid #16a34a; border-radius: 16px; overflow: hidden; }
          .header { background: white; padding: 28px 32px; text-align: center; color: #1e293b; border-bottom: 2px solid #e2e8f0; }
          .header img { height: 48px; margin-bottom: 12px; }
          .header h1 { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
          .header p { font-size: 12px; opacity: 0.85; }
          .badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 11px; font-weight: 700; margin-top: 10px; }
          .body { padding: 28px 32px; }
          .section-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #94a3b8; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #f1f5f9; }
          .row { display: flex; justify-content: space-between; padding: 7px 0; font-size: 13px; }
          .row .label { color: #64748b; }
          .row .value { font-weight: 600; color: #1e293b; text-align: right; }
          .amount-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0; }
          .amount-box .amt { font-size: 28px; font-weight: 800; color: #16a34a; }
          .amount-box .lbl { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
          .footer { padding: 16px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 10px; color: #94a3b8; }
          .divider { height: 1px; background: #f1f5f9; margin: 16px 0; }
          @media print { body { padding: 0; } .receipt { border: none; } }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="header">
            <img src="${logo}" alt="Defence Garden" />
            <h1>Booking Receipt</h1>
            <p>${booking.colony_name || 'River Green Colony'}</p>
            <span class="badge" style="background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0;">
              ${STATUS_CONFIG[booking.status]?.icon || ''} ${STATUS_CONFIG[booking.status]?.label || booking.status}
            </span>
          </div>
          <div class="body">
            <p class="section-title">Plot Details</p>
            <div class="row"><span class="label">Plot Number</span><span class="value">${booking.plot_number || '—'}</span></div>
            ${booking.block ? `<div class="row"><span class="label">Block</span><span class="value">${booking.block}</span></div>` : ''}
            ${booking.plot_type ? `<div class="row"><span class="label">Type</span><span class="value">${booking.plot_type}</span></div>` : ''}
            ${booking.area_sqft ? `<div class="row"><span class="label">Area</span><span class="value">${booking.area_sqft} sqft</span></div>` : ''}
            ${booking.dimensions ? `<div class="row"><span class="label">Dimensions</span><span class="value">${booking.dimensions}</span></div>` : ''}
            ${booking.facing ? `<div class="row"><span class="label">Facing</span><span class="value">${booking.facing}</span></div>` : ''}

            <div class="divider"></div>
            <p class="section-title">Customer Details</p>
            <div class="row"><span class="label">Name</span><span class="value">${booking.client_name}</span></div>
            <div class="row"><span class="label">Phone</span><span class="value">${booking.client_phone}</span></div>

            <div class="amount-box">
              <div class="amt">₹${fmt(booking.booking_amount)}</div>
              <div class="lbl">Booking Amount Paid</div>
            </div>

            <p class="section-title">Payment Info</p>
            <div class="row"><span class="label">Payment Method</span><span class="value">Razorpay</span></div>
            ${booking.razorpay_payment_id ? `<div class="row"><span class="label">Transaction ID</span><span class="value" style="font-family:monospace;font-size:11px;">${booking.razorpay_payment_id}</span></div>` : ''}
            <div class="row"><span class="label">Payment Date</span><span class="value">${booking.payment_date ? new Date(booking.payment_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date(booking.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
            <div class="row"><span class="label">Booking Date</span><span class="value">${booking.booking_date ? new Date(booking.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span></div>
          </div>
          <div class="footer">
            <p>This is a computer-generated receipt. For queries, contact our team.</p>
            <p style="margin-top: 4px;">Booking ID: ${booking.id}</p>
          </div>
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-3 border-green-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900">Booking Not Found</h2>
          <p className="text-sm text-gray-500 mt-2">{error || 'The booking link is invalid or has expired.'}</p>
        </div>
      </div>
    );
  }

  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.PENDING_APPROVAL;
  const screenshots = (() => {
    try {
      const urls = typeof booking.screenshot_urls === 'string' ? JSON.parse(booking.screenshot_urls) : (booking.screenshot_urls || []);
      return Array.isArray(urls) ? urls.filter(Boolean) : [];
    } catch { return []; }
  })();

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-8 px-4">
      <div className="max-w-lg mx-auto space-y-5">
        {/* Logo + Colony */}
        <div className="text-center">
          <img src={logo} alt="Defence Garden" className="h-10 mx-auto mb-2" />
          <p className="text-xs text-gray-500 font-medium">{booking.colony_name || 'River Green Colony'}</p>
        </div>

        {/* Status Banner */}
        <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-100">
          <div className="px-5 py-4 text-center" style={{ background: sc.bg }}>
            <span className="text-3xl">{sc.icon}</span>
            <h2 className="text-lg font-bold mt-2" style={{ color: sc.color }}>{sc.label}</h2>
            <p className="text-xs text-gray-500 mt-1">
              {booking.status === 'PENDING_APPROVAL'
                ? 'Your booking is being reviewed by our team.'
                : booking.status === 'ACTIVE'
                ? 'Your booking has been confirmed!'
                : booking.status === 'COMPLETED'
                ? 'Your plot purchase is complete.'
                : booking.status === 'CANCELLED'
                ? 'This booking has been cancelled.'
                : 'Booking is being processed.'
              }
            </p>
          </div>

          {/* Status Steps */}
          <div className="bg-white px-5 py-4">
            <div className="flex items-center justify-between relative">
              {[
                { key: 'PENDING_APPROVAL', label: 'Submitted' },
                { key: 'ACTIVE', label: 'Verified' },
                { key: 'COMPLETED', label: 'Sold' },
              ].map((step, i, arr) => {
                const statusOrder = ['PENDING_APPROVAL', 'ACTIVE', 'COMPLETED'];
                const currentIdx = statusOrder.indexOf(booking.status);
                const stepIdx = statusOrder.indexOf(step.key);
                const isDone = booking.status === 'CANCELLED' ? false : stepIdx <= currentIdx;
                const isCurrent = step.key === booking.status;
                return (
                  <div key={step.key} className="flex flex-col items-center z-10 relative" style={{ flex: 1 }}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${isDone ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-200 text-gray-400'} ${isCurrent ? 'ring-4 ring-green-100' : ''}`}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    <span className={`text-[10px] mt-1.5 font-semibold ${isDone ? 'text-green-700' : 'text-gray-400'}`}>{step.label}</span>
                    {i < arr.length - 1 && (
                      <div className={`absolute top-4 left-[calc(50%+16px)] h-0.5 ${isDone && stepIdx < currentIdx ? 'bg-green-600' : 'bg-gray-200'}`} style={{ width: 'calc(100% - 32px)' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plot & Payment Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Booking Details</h3>
          </div>
          <div className="p-5 space-y-2.5">
            <InfoRow label="Plot" value={booking.plot_number} />
            {booking.block && <InfoRow label="Block" value={booking.block} />}
            <InfoRow label="Colony" value={booking.colony_name} />
            {booking.area_sqft && <InfoRow label="Area" value={`${booking.area_sqft} sqft`} />}
            {booking.dimensions && <InfoRow label="Dimensions" value={booking.dimensions} />}
            {booking.facing && <InfoRow label="Facing" value={booking.facing} />}
            <div className="border-t border-gray-100 pt-2.5 mt-2.5" />
            <InfoRow label="Customer" value={booking.client_name} />
            <InfoRow label="Phone" value={booking.client_phone} />
            <div className="border-t border-gray-100 pt-2.5 mt-2.5" />
            <InfoRow label="Booking Amount" value={<span className="text-green-700 font-bold">₹{fmt(booking.booking_amount)}</span>} />
            <InfoRow label="Total Paid" value={<span className="text-green-600">₹{fmt(booking.total_paid)}</span>} />
            {booking.razorpay_payment_id && <InfoRow label="Transaction ID" value={<span className="font-mono text-xs">{booking.razorpay_payment_id}</span>} />}
            <InfoRow label="Payment Date" value={booking.payment_date ? new Date(booking.payment_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} />
            <InfoRow label="Booking Date" value={booking.booking_date ? new Date(booking.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} />
          </div>
        </div>

        {/* Screenshots */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Payment Proof / Screenshots</h3>
            {screenshots.length > 0 && (
              <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{screenshots.length}</span>
            )}
          </div>
          <div className="p-5">
            {screenshots.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {screenshots.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt={`Screenshot ${i + 1}`} className="w-full h-24 object-cover rounded-xl border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" />
                  </a>
                ))}
              </div>
            )}

            <label className="flex flex-col items-center justify-center w-full py-5 rounded-xl border-2 border-dashed border-gray-200 hover:border-green-400 cursor-pointer transition-colors bg-gray-50/50">
              {uploading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="animate-spin w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full" />
                  Uploading...
                </div>
              ) : (
                <>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5" className="mb-1"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
                  <span className="text-xs text-gray-500 font-medium">Upload payment screenshots</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">PNG, JPG up to 5 files</span>
                </>
              )}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleScreenshotUpload} disabled={uploading} />
            </label>
            {uploadMsg && (
              <p className={`text-xs mt-2 text-center font-medium ${uploadMsg.includes('success') ? 'text-green-600' : 'text-red-500'}`}>{uploadMsg}</p>
            )}
          </div>
        </div>

        {/* Download Receipt */}
        <button
          onClick={downloadReceipt}
          className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-green-700/20 transition-all active:scale-[0.98]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          Download Receipt
        </button>

        {/* Booking ID */}
        <p className="text-center text-[10px] text-gray-400">
          Booking ID: <span className="font-mono">{booking.id}</span>
        </p>
      </div>

      {/* Hidden receipt ref for print */}
      <div ref={receiptRef} className="hidden" />
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-gray-400 text-xs">{label}</span>
    <span className="font-medium text-gray-800">{value || '—'}</span>
  </div>
);

export default BookingTrack;
