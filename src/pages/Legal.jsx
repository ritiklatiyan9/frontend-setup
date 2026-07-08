import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Trash2, ReceiptText, Mail, Phone } from 'lucide-react';

// Legal / policy pages required for the Google Play Console listing and the
// website. One component renders all of them from the CONTENT map so the
// pages stay consistent and easy to update. Each page has a stable URL:
//   /privacy-policy  /terms  /data-deletion  /refund-policy

const EFFECTIVE_DATE = 'July 8, 2026';
const COMPANY = 'Defence Garden';
const EMAIL = 'defencegarden009@gmail.com';
const PHONE = '+91 99276 69955';
const ADDRESS = 'VADHEH, Shamli Rd, Shamli, Mundetkalan, Uttar Pradesh 247776, India';

const CONTENT = {
  'privacy-policy': {
    icon: ShieldCheck,
    title: 'Privacy Policy',
    intro: `This Privacy Policy describes how ${COMPANY} ("we", "us", "our") collects, uses, and protects your information when you use our website and our mobile application (together, the "Services"). By using the Services you agree to the practices described here.`,
    sections: [
      {
        h: '1. Information We Collect',
        p: [
          'Information you provide directly: your name, phone number, email address, and any message you send us through our contact or inquiry forms, site-visit bookings, or WhatsApp.',
          'Booking and transaction information: if you book a plot or make a payment, we collect the details needed to process and record that booking — such as the plot selected, booking amount, payment reference, and the receipts we issue.',
          'Automatically collected information: basic device information (device model, operating system version, app version), approximate usage data such as pages or screens viewed, and a push-notification token if you enable notifications in our app.',
          'We do NOT collect your precise location, contacts, photos, microphone, or camera data.',
        ],
      },
      {
        h: '2. How We Use Your Information',
        p: [
          'To respond to your inquiries and arrange site visits (including free pickup where offered).',
          'To process, record, and service plot bookings, payments, and receipts.',
          'To send you booking updates and, if you opt in, notifications about project launches and offers. You can disable notifications at any time in your device settings.',
          'To improve our Services, maintain security, and prevent fraud or misuse.',
          'We do not sell, rent, or trade your personal information to any third party for marketing purposes.',
        ],
      },
      {
        h: '3. Third-Party Services',
        p: [
          'Our Services use a small number of third-party providers that may process limited data on our behalf: Google Maps (to show project locations), WhatsApp (if you choose to contact us through it), and Firebase Cloud Messaging (to deliver push notifications). Each provider handles data under its own privacy policy.',
          'Payment records for bookings are maintained by our sales office; where an online payment provider is used, your payment is processed by that provider and we store only the transaction reference.',
        ],
      },
      {
        h: '4. Data Retention',
        p: [
          'Inquiry messages are kept only as long as needed to respond to and follow up on your inquiry.',
          'Booking and transaction records are retained for as long as required by Indian tax, accounting, and property-registration laws, even after an account or inquiry is deleted.',
        ],
      },
      {
        h: '5. Data Security',
        p: [
          'We use reasonable technical and organisational safeguards — including encrypted connections (HTTPS), access controls, and restricted staff access — to protect your information. No method of transmission or storage is 100% secure, but we work to protect your data in line with industry practice.',
        ],
      },
      {
        h: '6. Your Rights',
        p: [
          'You may request a copy of the personal information we hold about you, ask us to correct inaccurate information, or ask us to delete your information (see our Data Deletion page for the exact steps).',
          `To exercise any of these rights, contact us at ${EMAIL} or ${PHONE}. We respond to verified requests within 30 days.`,
        ],
      },
      {
        h: "7. Children's Privacy",
        p: [
          'Our Services are intended for adults purchasing or inquiring about residential plots. We do not knowingly collect personal information from children under 18. If you believe a child has provided us information, contact us and we will delete it.',
        ],
      },
      {
        h: '8. Changes to This Policy',
        p: [
          'We may update this Privacy Policy from time to time. The "Effective date" at the top of this page shows when it was last revised. Material changes will be announced on this page.',
        ],
      },
    ],
  },

  terms: {
    icon: FileText,
    title: 'Terms & Conditions',
    intro: `These Terms & Conditions ("Terms") govern your use of the ${COMPANY} website and mobile application (the "Services"). By accessing or using the Services you agree to these Terms.`,
    sections: [
      {
        h: '1. Use of the Services',
        p: [
          'The Services provide information about our plotted township projects, photo galleries, interactive plot maps, and ways to contact our sales team or book a site visit.',
          'You agree to use the Services only for lawful purposes and to provide accurate information when you submit an inquiry or booking request.',
        ],
      },
      {
        h: '2. Project Information',
        p: [
          'Project details shown in the Services — including layouts, plot sizes, prices, availability, amenities, and imagery — are indicative and for general information only. They do not constitute a legal offer.',
          'Plot availability and pricing change frequently. The status shown on interactive booking maps is updated periodically and is subject to confirmation by our sales office.',
          'The final terms of any purchase are exclusively those set out in the signed booking agreement, allotment letter, and registered sale deed for the specific plot.',
        ],
      },
      {
        h: '3. Bookings and Payments',
        p: [
          'A plot is considered booked only after our sales office confirms the booking and issues an official receipt.',
          'All payments must be made to official company accounts or at our registered office. We are not responsible for payments made to unauthorised persons.',
          'Cancellations and refunds are handled per our Refund & Cancellation Policy and the terms of your signed booking agreement.',
        ],
      },
      {
        h: '4. Intellectual Property',
        p: [
          `All content in the Services — logos, project names, photographs, layout drawings, and text — belongs to ${COMPANY} and may not be copied, reproduced, or used commercially without our written permission.`,
        ],
      },
      {
        h: '5. Limitation of Liability',
        p: [
          'The Services are provided "as is". While we keep information as accurate as we can, we do not warrant that the Services will be uninterrupted or error-free.',
          `To the maximum extent permitted by law, ${COMPANY} is not liable for indirect or consequential losses arising from use of the Services. Nothing in these Terms limits rights you have under applicable consumer-protection law.`,
        ],
      },
      {
        h: '6. Governing Law',
        p: [
          'These Terms are governed by the laws of India. Any dispute arising from the Services or these Terms is subject to the exclusive jurisdiction of the courts at Shamli, Uttar Pradesh.',
        ],
      },
      {
        h: '7. Contact',
        p: [
          `Questions about these Terms can be sent to ${EMAIL} or ${PHONE}, or to our office at ${ADDRESS}.`,
        ],
      },
    ],
  },

  'data-deletion': {
    icon: Trash2,
    title: 'Account & Data Deletion',
    intro: `This page explains how to request deletion of your account and personal data from the ${COMPANY} app and website, as required by Google Play's data-safety policies.`,
    sections: [
      {
        h: '1. What You Can Request',
        p: [
          'Deletion of your account (if you created one in our app).',
          'Deletion of personal information linked to you — your name, phone number, email address, inquiry messages, and push-notification token.',
        ],
      },
      {
        h: '2. How to Request Deletion',
        p: [
          `Email us at ${EMAIL} with the subject line "Data Deletion Request", from the email address (or mentioning the phone number) you used with our Services.`,
          `Or call / WhatsApp us at ${PHONE} and ask for your data to be deleted.`,
          'We will verify the request belongs to you, then delete the data. Verified requests are completed within 30 days, and we will confirm once done.',
        ],
      },
      {
        h: '3. What We Keep (and Why)',
        p: [
          'If you have booked a plot or made a payment, we must retain the booking and transaction records (receipts, agreements, registry documents) for the periods required by Indian tax, accounting, and property laws. These records are kept secure and are not used for marketing.',
          'All other personal data — inquiry history, account profile, notification tokens — is permanently deleted.',
        ],
      },
      {
        h: '4. Uninstalling the App',
        p: [
          'Uninstalling the app stops all data collection by the app but does not by itself delete data already collected. Use the request process above for deletion.',
        ],
      },
    ],
  },

  'refund-policy': {
    icon: ReceiptText,
    title: 'Refund & Cancellation Policy',
    intro: `This policy explains how cancellations and refunds work for plot bookings made with ${COMPANY}, whether through our sales office, website, or app.`,
    sections: [
      {
        h: '1. Booking Cancellation',
        p: [
          'To cancel a booking, submit a written request — by email, WhatsApp, or in person at our office — quoting your booking/receipt number.',
          'Cancellation requests are acknowledged within 7 working days.',
        ],
      },
      {
        h: '2. Refunds',
        p: [
          'Refund eligibility, deductions (if any), and timelines are governed by the terms printed in your signed booking agreement / allotment letter for the specific plot. Those signed terms always prevail over this page.',
          'Eligible refunds are paid to the same account or instrument used for the original payment, against return of the original receipt.',
          'Government charges actually incurred (such as stamp duty or registration fees already paid to authorities) are not refundable.',
        ],
      },
      {
        h: '3. Site-Visit Bookings',
        p: [
          'Free site visits can be rescheduled or cancelled at any time by calling or messaging our team — no charges apply.',
        ],
      },
      {
        h: '4. Contact for Refunds',
        p: [
          `For any refund or cancellation query, contact ${EMAIL} or ${PHONE}, or visit our office at ${ADDRESS}.`,
        ],
      },
    ],
  },
};

const Legal = ({ page }) => {
  const content = CONTENT[page];
  const Icon = content.icon;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${content.title} | ${COMPANY}`;
  }, [content.title]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0906] text-white selection:bg-[#B49A5A] selection:text-black">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/10 px-6 pt-32 pb-12 md:px-10 md:pt-40 md:pb-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(180,154,90,0.12)_0%,transparent_55%)]" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-3xl"
        >
          <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B49A5A]/30 bg-[#B49A5A]/10 text-[#E8D08E]">
            <Icon size={22} strokeWidth={1.5} />
          </span>
          <h1 className="font-serif leading-[1.05]" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
            {content.title}
          </h1>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#B49A5A]">
            Effective date: {EFFECTIVE_DATE}
          </p>
          <p className="mt-5 text-sm leading-relaxed text-white/60 md:text-[15px]">{content.intro}</p>
        </motion.div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-3xl px-6 py-12 md:px-10 md:py-16">
        <div className="space-y-10">
          {content.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-serif text-xl text-[#E8D08E] md:text-2xl">{s.h}</h2>
              <div className="mt-3 space-y-3">
                {s.p.map((para, i) => (
                  <p key={i} className="text-sm leading-relaxed text-white/65 md:text-[15px]">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Contact block */}
        <div className="mt-14 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B49A5A]">Contact Us</p>
          <p className="mt-2 text-sm leading-relaxed text-white/65">
            {COMPANY} · {ADDRESS}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-6">
            <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 text-sm text-[#E8D08E] transition-colors hover:text-white">
              <Mail size={14} /> {EMAIL}
            </a>
            <a href="tel:+919927669955" className="inline-flex items-center gap-2 text-sm text-[#E8D08E] transition-colors hover:text-white">
              <Phone size={14} /> {PHONE}
            </a>
          </div>
        </div>

        {/* Cross links */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          {Object.entries(CONTENT)
            .filter(([slug]) => slug !== page)
            .map(([slug, c]) => (
              <Link
                key={slug}
                to={`/${slug}`}
                className="rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55 transition-all hover:border-[#B49A5A]/50 hover:text-white"
              >
                {c.title}
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Legal;
