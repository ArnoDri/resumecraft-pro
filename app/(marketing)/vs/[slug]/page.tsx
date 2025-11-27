import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Hero } from '@/components/landing/Hero';
import { Benefits } from '@/components/landing/Benefits';
import { SocialProof } from '@/components/landing/SocialProof';
import { FAQ } from '@/components/landing/FAQ';
import { CTASection } from '@/components/landing/CTASection';
import { getComparisonPage, getAllComparisonPages } from '@/lib/landing-pages';

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const pages = getAllComparisonPages();
  return pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = getComparisonPage(params.slug);
  if (!page) return {};

  return {
    title: page.title,
    description: page.metaDescription,
    keywords: page.keywords?.join(', '),
    openGraph: {
      title: page.title,
      description: page.metaDescription,
      type: 'website',
    },
  };
}

export default function ComparisonPage({ params }: PageProps) {
  const page = getComparisonPage(params.slug);
  if (!page) notFound();

  return (
    <>
      <Hero
        headline={page.heroHeadline}
        subheadline={page.heroSubheadline}
        primaryCTA={page.primaryCTA}
        secondaryCTA={page.secondaryCTA}
      />
      {page.benefits && <Benefits benefits={page.benefits} />}
      {page.socialProof && (
        <SocialProof
          stats={page.socialProof.stats}
          testimonial={page.socialProof.testimonial}
        />
      )}
      {page.faq && <FAQ items={page.faq} />}
      <CTASection
        ctaText={page.primaryCTA.text}
        ctaHref={page.primaryCTA.href}
      />
    </>
  );
}