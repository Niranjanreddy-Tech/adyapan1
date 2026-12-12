import type { Metadata } from 'next';
import { Suspense } from 'react';
import { buildMetadata, breadcrumbSchema, BASE_URL } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import ContactPageClient from './ContactPageClient';

export const metadata: Metadata = buildMetadata({
  title: 'Contact Adyapan - Get in Touch with Our Team',
  description:
    'Have questions about our courses, custom software development, or corporate solutions? Contact Adyapan Edutech - we\'re here to help.',
  keywords: [
    'contact adyapan', 'adyapan support', 'adyapan helpline',
    'edtech customer support', 'software development inquiry hyderabad',
  ],
  path: '/contact',
});

export default function ContactPage() {
  const breadcrumb = breadcrumbSchema([
    { name: 'Home', url: BASE_URL },
    { name: 'Contact', url: `${BASE_URL}/contact` },
  ]);

  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Adyapan Edutech Pvt. Ltd.',
    url: BASE_URL,
    telephone: '+91-6309338075, +91-9177702762, +91-9959015407, +91-9177702401, +91-8523082115, +91-7416700129',
    email: 'operations@adyapan.com',
    image: `${BASE_URL}/newadylogo.png`,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '11:00',
      closes: '20:00',
    },
    sameAs: [
      'https://www.linkedin.com/company/adyapan-edutech-pvt-ltd/posts/?feedView=all',
      'https://www.instagram.com/adyapan_?igsh=MWw1NGwwNTIwZXU2eQ==',
    ],
  };

  return (
    <>
      <JsonLd schema={breadcrumb} />
      <JsonLd schema={localBusiness} />
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-gray-500">Loading form...</div>}>
        <ContactPageClient />
      </Suspense>
    </>
  );
}
