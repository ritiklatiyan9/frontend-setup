import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck, ShieldAlert, Loader2, Lock, Sparkles,
  Calendar, Hash, IndianRupee, User, Building2, MapPin,
  CreditCard, Home, ArrowRight,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://rivergreenbackend.onrender.com/api';
const PAGE_TITLE = 'Defence Garden Payment Verification System';

const fmtDate = (v) => {
  if (!v) return '—';
  try {
    return new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return String(v);
  }
};

const nowIST = () =>
  new Date().toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

export default function VerifyReceipt() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState('loading');
  const [receipt, setReceipt] = useState(null);
  const [message, setMessage] = useState('');
  const [verifiedAt, setVerifiedAt] = useState('');

  // Browser tab title
  useEffect(() => {
    const prev = document.title;
    document.title = PAGE_TITLE;
    return () => { document.title = prev; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        if (!cancelled) {
          setStatus('invalid');
          setMessage('No verification token provided.');
        }
        return;
      }
      try {
        const res = await fetch(
          `${API_URL}/payments/verify-receipt?token=${encodeURIComponent(token)}`,
          { method: 'GET' }
        );
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data?.valid) {
          // The signed token uses short keys to keep the QR small and scannable.
          // Map them back to the readable shape the UI uses. `type` drives the
          // per-receipt-type labels (Farmer vs Vendor vs Plot, etc).
          const r = data.receipt || {};
          setReceipt({
            type:         r.t  || 'FRM',
            id:           r.i  ?? r.id,
            party_name:   r.fn ?? r.pn ?? r.farmer_name ?? null,
            party_label:  r.pl || null,
            amount:       r.a  ?? r.amount,
            direction:    r.dr || null,
            date:         r.d  ?? r.date,
            payment_mode: r.pm ?? r.payment_mode,
            site_name:    r.sn ?? r.site_name,
            site_city:    r.sy ?? r.site_city,
            site_state:   r.ss ?? r.site_state,
            reference:    r.rf || null,
          });
          setStatus('valid');
          setVerifiedAt(nowIST());
        } else {
          setMessage(data?.message || 'This receipt could not be verified.');
          setStatus('invalid');
        }
      } catch {
        if (cancelled) return;
        setMessage('Unable to reach the verification service. Please try again.');
        setStatus('invalid');
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  return (
    <div style={styles.outer}>
      {/* Animated background */}
      <div style={{ ...styles.blob, ...styles.blobA }} />
      <div style={{ ...styles.blob, ...styles.blobB }} />
      <div style={{ ...styles.blob, ...styles.blobC }} />
      <div style={styles.grid} />
      <BeamLine />

      {/* Page title banner */}
      <div style={styles.titleBlock}>
        <div style={styles.titleKicker}>
          <Sparkles size={14} color="#86efac" strokeWidth={2.5} />
          <span style={styles.titleKickerText}>Official Verification Portal</span>
          <Sparkles size={14} color="#86efac" strokeWidth={2.5} />
        </div>
        <h1 style={styles.title}>Defence Garden Payment Verification System</h1>
        <p style={styles.subtitle}>
          Every receipt carries a cryptographic signature. This page confirms it was issued by Defence Garden and has not been tampered with.
        </p>
      </div>

      {/* Stage */}
      <div style={styles.stage}>
        {status === 'loading' && <LoadingState />}
        {status === 'valid' && <ValidCertificate receipt={receipt} verifiedAt={verifiedAt} />}
        {status === 'invalid' && <InvalidCard message={message} />}
      </div>

      {/* Bottom actions */}
      <div style={styles.actionsRow}>
        <Link to="/" style={styles.homeBtn}>
          <Home size={16} strokeWidth={2.5} />
          <span>Go to Home</span>
          <ArrowRight size={14} strokeWidth={2.5} style={{ marginLeft: 4, opacity: 0.85 }} />
        </Link>
        <div style={styles.securityChip}>
          <Lock size={11} /> HMAC-SHA256 signed · tamper-evident
        </div>
      </div>

      <style>{KEYFRAMES}</style>
    </div>
  );
}

/* ────── Background beam ────── */
function BeamLine() {
  return (
    <div style={styles.beamWrap}>
      <div style={styles.beam} />
    </div>
  );
}

/* ────────────────── VALID ────────────────── */
// Per-receipt-type display config. Keeps the certificate UI generic while
// showing correct labels for each module.
const RECEIPT_TYPE_CONFIG = {
  FRM: {
    title: 'Farmer Payment Receipt',
    receiptPrefix: 'FPR',
    partyLabel: 'Paid To (Farmer)',
    defaultDirection: 'OUT',
  },
  VND: {
    title: 'Vendor Payment Receipt',
    receiptPrefix: 'VPR',
    partyLabel: 'Paid To (Vendor)',
    defaultDirection: 'OUT',
  },
  PLT: {
    title: 'Plot Payment Receipt',
    receiptPrefix: 'PLT',
    partyLabel: 'Received From',
    defaultDirection: 'IN',
  },
  CMN: {
    title: 'Commission Receipt',
    receiptPrefix: 'CMN',
    partyLabel: 'Paid To (Agent)',
    defaultDirection: 'OUT',
  },
  EXP: {
    title: 'Expense / Voucher Receipt',
    receiptPrefix: 'EXP',
    partyLabel: 'Paid To / Received From',
    defaultDirection: 'OUT',
  },
  DBK: {
    title: 'DayBook Transaction Receipt',
    receiptPrefix: 'DBK',
    partyLabel: 'Party',
    defaultDirection: 'OUT',
  },
  IMP: {
    title: 'Imprest Receipt',
    receiptPrefix: 'IMP',
    partyLabel: 'Paid To',
    defaultDirection: 'OUT',
  },
  NOC: {
    title: 'Registry NOC Certificate',
    receiptPrefix: 'NOC',
    partyLabel: 'Issued To (Purchaser)',
    defaultDirection: 'IN',
  },
};

function ValidCertificate({ receipt, verifiedAt }) {
  if (!receipt) return null;

  const cfg = RECEIPT_TYPE_CONFIG[receipt.type] || RECEIPT_TYPE_CONFIG.FRM;
  const siteLocation = [receipt.site_city, receipt.site_state].filter(Boolean).join(', ');
  const partyLabel = receipt.party_label || cfg.partyLabel;
  const direction = receipt.direction || cfg.defaultDirection;
  const directionLabel = direction === 'IN' ? 'Amount Received' : 'Amount Paid';
  const receiptNo = typeof receipt.id === 'string' && receipt.id.includes('_')
    ? receipt.id.toUpperCase()
    : `${cfg.receiptPrefix}-${String(receipt.id ?? '').padStart(4, '0')}`;

  return (
    <div style={certStyles.outerWrap}>
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />

      <div style={certStyles.sheet}>
        {/* Rotating rubber stamp */}
        <div style={certStyles.stampWrap}>
          <div style={certStyles.stamp}>
            <div style={certStyles.stampRing}>
              <svg width="160" height="160" viewBox="0 0 160 160" style={{ position: 'absolute', inset: 0 }}>
                <defs>
                  <path id="arc" d="M 80,80 m -62,0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0" />
                </defs>
                <text fill="#14532d" fontSize="11" fontWeight="900" letterSpacing="3">
                  <textPath href="#arc" startOffset="0">
                    ★ DIGITALLY VERIFIED · DEFENCE GARDEN · AUTHENTIC RECEIPT ·
                  </textPath>
                </text>
              </svg>
            </div>
            <ShieldCheck size={44} color="#14532d" strokeWidth={2.6} />
            <div style={certStyles.stampCaption}>VERIFIED</div>
          </div>
        </div>

        {/* Top band */}
        <div style={certStyles.band}>
          <div>
            <div style={certStyles.bandKicker}>Certificate of Authenticity</div>
            <div style={certStyles.bandTitle}>{cfg.title}</div>
          </div>
          <div style={certStyles.serial}>
            <div style={certStyles.serialLabel}>Receipt No.</div>
            <div style={certStyles.serialValue}>{receiptNo}</div>
          </div>
        </div>

        {/* Hero amount */}
        <div style={certStyles.amountRow}>
          <div style={certStyles.amountLabel}>{directionLabel}</div>
          <div style={certStyles.amountValue}>
            <IndianRupee size={30} strokeWidth={3} style={{ marginRight: 2, verticalAlign: '-4px' }} />
            {parseFloat(receipt.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
          </div>
          <div style={certStyles.amountFoot}>Indian Rupees</div>
        </div>

        {/* Site details card */}
        <div style={certStyles.siteCard}>
          <div style={certStyles.siteIconWrap}>
            <Building2 size={22} color="#166534" strokeWidth={2.2} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={certStyles.siteKicker}>Site / Project</div>
            <div style={certStyles.siteName}>
              {receipt.site_name || '—'}
            </div>
            {siteLocation && (
              <div style={certStyles.siteAddr}>
                <MapPin size={12} strokeWidth={2.3} style={{ verticalAlign: '-2px', marginRight: 4, color: '#16a34a' }} />
                {siteLocation}
              </div>
            )}
          </div>
        </div>

        {/* Info tiles */}
        <div style={certStyles.infoStrip}>
          <InfoTile icon={<User size={14} />} label={partyLabel} value={receipt.party_name || '—'} />
          <InfoTile icon={<Calendar size={14} />} label="Transaction Date" value={fmtDate(receipt.date)} />
          <InfoTile icon={<CreditCard size={14} />} label="Payment Mode" value={(receipt.payment_mode || '—').toUpperCase()} />
          <InfoTile icon={<Hash size={14} />} label="Receipt ID" value={receiptNo} />
        </div>

        {/* Verification meta */}
        <div style={certStyles.metaRow}>
          <div style={certStyles.metaBadge}>
            <span style={certStyles.metaDot} />
            Verification succeeded
          </div>
          <div style={certStyles.metaTime}>Verified on&nbsp;<b>{verifiedAt}</b></div>
        </div>

        {/* Guilloche */}
        <div style={certStyles.guilloche}>
          {Array.from({ length: 60 }).map((_, i) => (
            <span key={i} style={{ ...certStyles.guillDot, left: `${(i / 59) * 100}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoTile({ icon, label, value }) {
  return (
    <div style={certStyles.tile}>
      <div style={certStyles.tileIcon}>{icon}</div>
      <div style={certStyles.tileLabel}>{label}</div>
      <div style={certStyles.tileValue}>{value}</div>
    </div>
  );
}

function Corner({ pos }) {
  const base = { position: 'absolute', width: '48px', height: '48px', borderColor: '#166534', borderStyle: 'solid', borderWidth: 0, pointerEvents: 'none' };
  const side = {
    tl: { top: -2, left: -2, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: '16px' },
    tr: { top: -2, right: -2, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: '16px' },
    bl: { bottom: -2, left: -2, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: '16px' },
    br: { bottom: -2, right: -2, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: '16px' },
  };
  return <div style={{ ...base, ...side[pos] }} />;
}

/* ────────────────── LOADING ────────────────── */
function LoadingState() {
  return (
    <div style={loadingStyles.wrap}>
      <div style={loadingStyles.ringWrap}>
        <div style={loadingStyles.ringA} />
        <div style={loadingStyles.ringB} />
        <div style={loadingStyles.ringC} />
        <Loader2 size={30} color="#86efac" style={{ animation: 'spin 1s linear infinite', position: 'relative', zIndex: 2 }} />
      </div>
      <div style={loadingStyles.label}>Verifying cryptographic signature…</div>
      <div style={loadingStyles.sub}>This only takes a second.</div>
      <div style={loadingStyles.dots}>
        <span style={{ ...loadingStyles.dot, animationDelay: '0s' }} />
        <span style={{ ...loadingStyles.dot, animationDelay: '0.2s' }} />
        <span style={{ ...loadingStyles.dot, animationDelay: '0.4s' }} />
      </div>
    </div>
  );
}

/* ────────────────── INVALID ────────────────── */
function InvalidCard({ message }) {
  return (
    <div style={invalidStyles.outer}>
      <div style={invalidStyles.stampWrap}>
        <div style={invalidStyles.stamp}>
          <ShieldAlert size={42} color="#7f1d1d" strokeWidth={2.6} />
          <div style={invalidStyles.stampCaption}>INVALID</div>
        </div>
      </div>
      <div style={invalidStyles.body}>
        <div style={invalidStyles.title}>Receipt Could Not Be Verified</div>
        <div style={invalidStyles.msg}>
          {message || 'This receipt may have been altered or is not a genuine Defence Garden receipt.'}
        </div>
        <div style={invalidStyles.hint}>If you believe this is an error, please contact the issuing office.</div>
      </div>
    </div>
  );
}

/* ────────────────── Styles ────────────────── */
const styles = {
  outer: {
    position: 'relative',
    minHeight: '90vh',
    overflow: 'hidden',
    background: 'radial-gradient(ellipse at 50% -10%, #0b3a22 0%, #041a10 55%, #020a07 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '44px 16px 56px',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    color: '#e7efe9',
  },
  blob: { position: 'absolute', borderRadius: '50%', filter: 'blur(90px)', opacity: 0.5, pointerEvents: 'none', zIndex: 0 },
  blobA: { width: '520px', height: '520px', background: 'radial-gradient(circle, #16a34a 0%, transparent 70%)', top: '-160px', left: '-120px', animation: 'drift 16s ease-in-out infinite' },
  blobB: { width: '440px', height: '440px', background: 'radial-gradient(circle, #059669 0%, transparent 70%)', bottom: '-140px', right: '-80px', animation: 'drift 22s ease-in-out infinite reverse' },
  blobC: { width: '340px', height: '340px', background: 'radial-gradient(circle, #34d399 0%, transparent 70%)', top: '32%', right: '18%', opacity: 0.25, animation: 'drift 28s ease-in-out infinite' },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'radial-gradient(rgba(134, 239, 172, 0.08) 1px, transparent 1px)',
    backgroundSize: '22px 22px', pointerEvents: 'none', zIndex: 0,
  },
  beamWrap: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 },
  beam: {
    position: 'absolute',
    top: '-10%',
    left: '50%',
    width: '2px',
    height: '120%',
    background: 'linear-gradient(to bottom, transparent, rgba(134, 239, 172, 0.45), transparent)',
    filter: 'blur(0.5px)',
    animation: 'beam 7s ease-in-out infinite',
  },
  titleBlock: { position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '720px', marginBottom: '36px' },
  titleKicker: { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', border: '1px solid rgba(134, 239, 172, 0.3)', background: 'rgba(6, 30, 18, 0.55)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '999px', marginBottom: '16px', animation: 'fadeDown 500ms ease' },
  titleKickerText: { fontSize: '11px', letterSpacing: '2.5px', textTransform: 'uppercase', color: '#a7f3d0', fontWeight: 700 },
  title: {
    fontFamily: 'Georgia, "Bebas Neue", serif',
    fontSize: 'clamp(28px, 5vw, 42px)',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #ecfdf5 0%, #86efac 60%, #facc15 100%)',
    WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
    letterSpacing: '0.5px', margin: 0, lineHeight: 1.15,
    animation: 'fadeUp 700ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
  subtitle: { marginTop: '12px', fontSize: '13px', color: 'rgba(209, 250, 229, 0.75)', lineHeight: 1.6, maxWidth: '560px', margin: '12px auto 0', animation: 'fadeUp 900ms ease' },
  stage: { position: 'relative', zIndex: 1, width: '100%', maxWidth: '640px', display: 'flex', justifyContent: 'center' },
  actionsRow: {
    position: 'relative', zIndex: 2, marginTop: '40px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px',
    animation: 'fadeUp 900ms ease',
  },
  homeBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '10px',
    padding: '12px 28px', borderRadius: '999px',
    background: 'linear-gradient(135deg, #166534 0%, #15803d 60%, #22c55e 100%)',
    color: '#fff', fontWeight: 700, fontSize: '14px', letterSpacing: '0.5px',
    textDecoration: 'none',
    boxShadow: '0 10px 30px -8px rgba(22, 163, 74, 0.5), 0 0 0 1px rgba(134, 239, 172, 0.2) inset',
    transition: 'transform 200ms ease, box-shadow 200ms ease',
  },
  securityChip: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    fontSize: '10.5px', color: 'rgba(167, 243, 208, 0.75)',
    letterSpacing: '1.5px', textTransform: 'uppercase',
  },
};

const certStyles = {
  outerWrap: { position: 'relative', width: '100%', padding: '6px', animation: 'certIn 700ms cubic-bezier(0.22, 1, 0.36, 1)' },
  sheet: {
    position: 'relative',
    background: 'linear-gradient(180deg, #ffffff 0%, #fafdf7 100%)',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 40px 80px -24px rgba(2, 44, 26, 0.7), 0 2px 0 rgba(22, 101, 52, 0.2) inset',
    border: '1px solid rgba(22, 101, 52, 0.2)',
  },
  band: {
    background: 'linear-gradient(135deg, #052e16 0%, #14532d 45%, #166534 100%)',
    color: '#ecfdf5', padding: '18px 22px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    borderBottom: '3px solid #facc15',
  },
  bandKicker: { fontSize: '10px', letterSpacing: '3px', color: '#bbf7d0', textTransform: 'uppercase', marginBottom: '3px', fontWeight: 600 },
  bandTitle: { fontFamily: 'Georgia, serif', fontSize: '20px', fontWeight: 800, letterSpacing: '0.5px' },
  serial: { textAlign: 'right' },
  serialLabel: { fontSize: '9px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#bbf7d0', fontWeight: 600 },
  serialValue: { fontFamily: '"Courier New", monospace', fontSize: '22px', fontWeight: 900, color: '#facc15', letterSpacing: '2px', lineHeight: 1, marginTop: '2px' },

  stampWrap: { position: 'absolute', top: '94px', right: '18px', zIndex: 5, animation: 'stampIn 700ms cubic-bezier(0.34, 1.56, 0.64, 1)' },
  stamp: { position: 'relative', width: '140px', height: '140px', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '3px double #14532d', color: '#14532d', transform: 'rotate(-12deg)', opacity: 0.9 },
  stampRing: { position: 'absolute', inset: '-10px', animation: 'spin 18s linear infinite' },
  stampCaption: { marginTop: '2px', fontSize: '13px', fontWeight: 900, letterSpacing: '3px' },

  amountRow: { padding: '40px 22px 20px', textAlign: 'center', borderBottom: '1px dashed rgba(22, 101, 52, 0.25)' },
  amountLabel: { fontSize: '10px', letterSpacing: '3px', textTransform: 'uppercase', color: '#047857', fontWeight: 700, marginBottom: '6px' },
  amountValue: { fontFamily: 'Georgia, serif', fontSize: '52px', fontWeight: 900, color: '#052e16', lineHeight: 1 },
  amountFoot: { marginTop: '8px', fontSize: '11px', color: '#6b7280', letterSpacing: '1.5px', textTransform: 'uppercase' },

  siteCard: {
    display: 'flex', alignItems: 'flex-start', gap: '14px',
    padding: '16px 20px',
    background: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)',
    borderBottom: '1px solid rgba(22, 101, 52, 0.12)',
  },
  siteIconWrap: {
    width: '44px', height: '44px', flexShrink: 0,
    borderRadius: '12px',
    background: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(22, 101, 52, 0.2)',
    boxShadow: '0 4px 12px -4px rgba(22, 101, 52, 0.2)',
  },
  siteKicker: { fontSize: '9px', letterSpacing: '2px', textTransform: 'uppercase', color: '#166534', fontWeight: 700, marginBottom: '3px' },
  siteName: { fontFamily: 'Georgia, serif', fontSize: '17px', fontWeight: 800, color: '#052e16', lineHeight: 1.3 },
  siteCode: { fontSize: '12px', color: '#6b7280', fontWeight: 500, marginLeft: '4px' },
  siteAddr: { marginTop: '4px', fontSize: '12px', color: '#4b5563', lineHeight: 1.5 },

  infoStrip: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1px', background: 'rgba(22, 101, 52, 0.12)' },
  tile: { background: '#fff', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '4px' },
  tileIcon: { width: '28px', height: '28px', borderRadius: '50%', background: '#ecfdf5', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2px' },
  tileLabel: { fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#6b7280', fontWeight: 600 },
  tileValue: { fontFamily: 'Georgia, serif', fontSize: '15px', fontWeight: 700, color: '#052e16', wordBreak: 'break-word' },

  metaRow: { padding: '14px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', background: '#f7fcf5' },
  metaBadge: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 700, color: '#14532d', textTransform: 'uppercase', letterSpacing: '1.2px' },
  metaDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 4px rgba(34, 197, 94, 0.25)', animation: 'pulseDot 1.8s ease-in-out infinite' },
  metaTime: { fontSize: '11px', color: '#4b5563', fontFamily: 'Georgia, serif' },

  guilloche: { position: 'relative', height: '14px', background: 'repeating-linear-gradient(135deg, #14532d 0 3px, transparent 3px 8px)', opacity: 0.9 },
  guillDot: { position: 'absolute', top: '50%', transform: 'translate(-50%, -50%)', width: '3px', height: '3px', borderRadius: '50%', background: '#facc15' },
};

const loadingStyles = {
  wrap: { textAlign: 'center', padding: '40px 16px', animation: 'fadeUp 500ms ease' },
  ringWrap: { position: 'relative', width: '140px', height: '140px', margin: '0 auto 28px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  ringA: { position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(134, 239, 172, 0.15)', borderTopColor: '#86efac', animation: 'spin 1.8s linear infinite' },
  ringB: { position: 'absolute', inset: '14px', borderRadius: '50%', border: '2px solid rgba(134, 239, 172, 0.15)', borderBottomColor: '#4ade80', animation: 'spin 2.6s linear infinite reverse' },
  ringC: { position: 'absolute', inset: '28px', borderRadius: '50%', border: '2px solid rgba(134, 239, 172, 0.12)', borderLeftColor: '#34d399', animation: 'spin 3.4s linear infinite' },
  label: { fontSize: '13px', color: '#d1fae5', letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 600 },
  sub: { fontSize: '11px', color: 'rgba(167, 243, 208, 0.6)', marginTop: '6px' },
  dots: { display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '16px' },
  dot: { width: '6px', height: '6px', borderRadius: '50%', background: '#86efac', animation: 'bounce 1.2s ease-in-out infinite' },
};

const invalidStyles = {
  outer: { position: 'relative', width: '100%', maxWidth: '560px', margin: '0 auto', background: '#fff7f7', border: '1.5px solid #dc2626', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 40px 80px -24px rgba(127, 29, 29, 0.55)', animation: 'certIn 700ms cubic-bezier(0.22, 1, 0.36, 1)' },
  stampWrap: { position: 'absolute', top: '22px', right: '22px', animation: 'stampIn 700ms cubic-bezier(0.34, 1.56, 0.64, 1)' },
  stamp: { width: '112px', height: '112px', borderRadius: '50%', border: '3px double #7f1d1d', color: '#7f1d1d', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: 'rotate(8deg)', opacity: 0.9 },
  stampCaption: { fontSize: '13px', fontWeight: 900, letterSpacing: '2px', marginTop: '4px' },
  body: { padding: '44px 26px 28px' },
  title: { fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 800, color: '#7f1d1d', marginBottom: '10px' },
  msg: { fontSize: '14px', color: '#4b5563', lineHeight: 1.6 },
  hint: { marginTop: '14px', fontSize: '11px', color: '#9ca3af', letterSpacing: '0.5px' },
};

const KEYFRAMES = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulseDot {
    0%, 100% { box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.25); }
    50% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0.05); }
  }
  @keyframes drift {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(30px, -20px) scale(1.08); }
  }
  @keyframes certIn {
    0% { transform: translateY(22px) scale(0.97); opacity: 0; }
    100% { transform: translateY(0) scale(1); opacity: 1; }
  }
  @keyframes stampIn {
    0% { transform: rotate(40deg) scale(2.2); opacity: 0; }
    60% { transform: rotate(-18deg) scale(0.92); opacity: 1; }
    100% { transform: rotate(-12deg) scale(1); opacity: 0.9; }
  }
  @keyframes beam {
    0%, 100% { transform: translateY(-20%); opacity: 0.3; }
    50% { transform: translateY(20%); opacity: 0.8; }
  }
  @keyframes fadeUp {
    0% { transform: translateY(12px); opacity: 0; }
    100% { transform: translateY(0); opacity: 1; }
  }
  @keyframes fadeDown {
    0% { transform: translateY(-8px); opacity: 0; }
    100% { transform: translateY(0); opacity: 1; }
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); opacity: 0.5; }
    50% { transform: translateY(-8px); opacity: 1; }
  }
`;
