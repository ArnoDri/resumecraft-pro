import Link from 'next/link';

interface CTASectionProps {
  headline?: string;
  subheadline?: string;
  ctaText: string;
  ctaHref: string;
}

export function CTASection({
  headline = 'Ready to Build Your Resume?',
  subheadline = 'Join thousands of professionals who have transformed their job search with AI.',
  ctaText,
  ctaHref,
}: CTASectionProps) {
  return (
    <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
      <div className="container mx-auto max-w-4xl text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">{headline}</h2>
        <p className="text-xl text-blue-100 mb-8 leading-relaxed">{subheadline}</p>
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          {ctaText}
        </Link>
        <div className="mt-8 text-blue-100 text-sm">
          ✓ Free forever for basic resumes ✓ 5 AI credits ✓ No credit card required
        </div>
      </div>
    </section>
  );
}