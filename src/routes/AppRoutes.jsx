import { Routes, Route, Navigate } from 'react-router-dom';
import React, { Suspense } from 'react';
import MainLayout from '@/layouts/MainLayout';

const Home = React.lazy(() => import('@/pages/Home'));
const About = React.lazy(() => import('@/pages/About'));
const Courses = React.lazy(() => import('@/pages/Courses'));
const Contact = React.lazy(() => import('@/pages/Contact'));
const NotFound = React.lazy(() => import('@/pages/NotFound'));
const Ourprojects = React.lazy(() => import('@/pages/Ourprojects'));
const Investment = React.lazy(() => import('@/pages/Investment'));
const ProjectDetails = React.lazy(() => import('@/pages/ProjectDetails'));
const BookingTrack = React.lazy(() => import('@/pages/BookingTrack'));
const Gallery = React.lazy(() => import('@/pages/Gallery'));
const Legal = React.lazy(() => import('@/pages/Legal'));
const VerifyReceipt = React.lazy(() => import('@/pages/VerifyReceipt'));

/**
 * AppRoutes Component
 * 
 * Centralized route configuration for the entire application.
 * Defines all page routes and uses MainLayout as a wrapper
 * to provide consistent layout (Navbar, Footer, etc.) across pages.
 */
export default function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="courses" element={<Courses />} />
          <Route path="contact" element={<Contact />} />
          <Route path="ourproject" element={<Ourprojects />} />
          {/* Old/printed URLs — keep them working */}
          <Route path="projects" element={<Navigate to="/ourproject" replace />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="project/:id" element={<ProjectDetails />} />
          <Route path="investment" element={<Investment />} />
          <Route path="booking/track/:id" element={<BookingTrack />} />
          <Route path="verify-receipt" element={<VerifyReceipt />} />
          {/* Legal / Play Console policy pages */}
          <Route path="privacy-policy" element={<Legal page="privacy-policy" />} />
          <Route path="terms" element={<Legal page="terms" />} />
          <Route path="data-deletion" element={<Legal page="data-deletion" />} />
          <Route path="refund-policy" element={<Legal page="refund-policy" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
