'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/context/AuthContext';

// Dynamically import non-critical components so they don't block initial render
const AnimatedBackground = dynamic(() => import('@/components/AnimatedBackground'), { ssr: false });
const CookieConsent      = dynamic(() => import('@/components/CookieConsent'),      { ssr: false });
// Mascot is now mounted only on the landing/home page (see HomeSections.tsx),
// not globally across every student page, to reduce bandwidth.
const WhatsAppButton     = dynamic(() => import('@/components/WhatappButton'),      { ssr: false });

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  return (
    <AuthProvider>
      <AnimatedBackground />
      <Navbar />
      <main className="flex-grow w-full">{children}</main>
      {!isDashboard && <Footer />}
      <CookieConsent />
      <WhatsAppButton />
    </AuthProvider>
  );
}
