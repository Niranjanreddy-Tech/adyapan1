/**
 * â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
 * SEO Utilities - Adyapan
 * Central helper for generating per-page Metadata objects, JSON-LD schemas,
 * breadcrumbs, and Open Graph / Twitter card data.
 * â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
 */

import type { Metadata } from 'next';

// â"€â"€ Base config â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export const BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || 'https://adyapan.com';

export const SITE_NAME = 'Adyapan';
export const SITE_TAGLINE = 'Learn, Earn & Get Placed';
// NOTE: Points to an existing asset. For best social cards, replace with a
// dedicated 1200x630 /og-image.png and update this constant.
export const DEFAULT_OG_IMAGE = `${BASE_URL}/icon-512x512.png`;
export const TWITTER_HANDLE = '@adyapan';
export const ORGANIZATION_NAME = 'Adyapan Edutech Pvt. Ltd.';

// â"€â"€ Types â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export interface PageSEOProps {
  title: string;
  description: string;
  keywords?: string[];
  /** Relative path, e.g. "/programs" or "/courses/data-science" */
  path?: string;
  /** Absolute URL to OG image (defaults to DEFAULT_OG_IMAGE) */
  ogImage?: string;
  /** Set to false to noindex (e.g. auth pages) */
  index?: boolean;
  /** Article publish date for blog/course pages */
  publishedTime?: string;
  /** Article modified date */
  modifiedTime?: string;
  /** "website" | "article" */
  ogType?: 'website' | 'article';
}

// â"€â"€ Core metadata builder â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export function buildMetadata({
  title,
  description,
  keywords = [],
  path = '',
  ogImage = DEFAULT_OG_IMAGE,
  index = true,
  publishedTime,
  modifiedTime,
  ogType = 'website' as const,
}: PageSEOProps): Metadata {
  const canonical = `${BASE_URL}${path}`;
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    keywords: [
      ...keywords,
      'adyapan', 'online courses india', 'internship program', 'placement support',
    ],
    authors: [{ name: ORGANIZATION_NAME, url: BASE_URL }],
    creator: ORGANIZATION_NAME,
    publisher: ORGANIZATION_NAME,

    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : { index: false, follow: false },

    alternates: { canonical },

    openGraph: {
      type: ogType,
      locale: 'en_IN',
      url: canonical,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [{ url: ogImage, alt: fullTitle }],
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },

    twitter: {
      card: 'summary_large_image',
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

// â"€â"€ JSON-LD helpers â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€

/** Organization schema (used in root layout) */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${BASE_URL}/#organization`,
    name: ORGANIZATION_NAME,
    url: BASE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/newadylogo.png`,
      width: 200,
      height: 60,
    },
    description:
      "India's leading EdTech platform offering 65+ industry-relevant courses with live classes, real internship experience, and placement support.",
    foundingDate: '2022',
    areaServed: 'IN',
    sameAs: [
      'https://www.linkedin.com/company/adyapan',
      'https://www.instagram.com/adyapan_?igsh=MWw1NGwwNTIwZXU2eQ==',
      'https://twitter.com/adyapan',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+91-6309338075, +91-9177702762, +91-9959015407, +91-9177702401, +91-8523082115',
        email: 'operations@adyapan.com',
        contactType: 'operations department',
        availableLanguage: ['English', 'Hindi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-7416700129',
        email: 'hr@adyapan.com',
        contactType: 'human resources',
        availableLanguage: ['English', 'Hindi'],
      },
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
  };
}

/** WebSite schema with SearchAction (enables Google Sitelinks Search Box) */
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE_URL}/#website`,
    url: BASE_URL,
    name: SITE_NAME,
    description: `${SITE_NAME} - ${SITE_TAGLINE}`,
    publisher: { '@id': `${BASE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/programs?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** BreadcrumbList schema */
export interface BreadcrumbItem {
  name: string;
  url: string;
}
export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Course schema for individual course pages */
export interface CourseSchemaProps {
  name: string;
  description: string;
  url: string;
  image: string;
  provider?: string;
  duration?: string;
  price?: string;
  category?: string;
}
export function courseSchema({
  name,
  description,
  url,
  image,
  provider = ORGANIZATION_NAME,
  duration = 'P2M',
  price = '3000',
  category = 'Technology',
}: CourseSchemaProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name,
    description,
    url,
    image,
    about: category,
    provider: {
      '@type': 'Organization',
      name: provider,
      sameAs: BASE_URL,
    },
    timeRequired: duration,
    courseMode: ['online', 'onsite'],
    educationalLevel: 'Beginner to Advanced',
    inLanguage: 'en-IN',
    // NOTE: No aggregateRating/review markup is emitted here on purpose.
    // Google requires rating markup to reflect genuine, verifiable user
    // reviews; fabricated ratings violate the structured-data guidelines.
    offers: {
      '@type': 'Offer',
      price,
      priceCurrency: 'INR',
      category: 'Paid',
      availability: 'https://schema.org/InStock',
      url,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: duration,
      instructor: {
        '@type': 'Organization',
        name: provider,
      },
    },
  };
}

/** ItemList schema - helps Google discover and list every course under the brand */
export interface ItemListEntry {
  name: string;
  url: string;
}
export function itemListSchema(name: string, items: ItemListEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

/** FAQ schema */
export interface FAQItem {
  question: string;
  answer: string;
}
export function faqSchema(items: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/** Article schema for blog posts */
export interface ArticleSchemaProps {
  title: string;
  description: string;
  url: string;
  image: string;
  publishedTime: string;
  modifiedTime?: string;
  authorName?: string;
  readingTime?: number;
}
export function articleSchema({
  title,
  description,
  url,
  image,
  publishedTime,
  modifiedTime,
  authorName = ORGANIZATION_NAME,
  readingTime,
}: ArticleSchemaProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url,
    image,
    datePublished: publishedTime,
    dateModified: modifiedTime || publishedTime,
    author: {
      '@type': 'Organization',
      name: authorName,
      url: BASE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: ORGANIZATION_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/newadylogo.png`,
      },
    },
    ...(readingTime && {
      timeRequired: `PT${readingTime}M`,
    }),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

/** Serialize any schema object to a safe JSON-LD string */
export function jsonLd(schema: object): string {
  return JSON.stringify(schema);
}

// â"€â"€ Reading time calculator (for blog posts) â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export function calculateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const wordCount = text.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}

// â"€â"€ Slug generator â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€â"€
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}
