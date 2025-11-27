import { MetadataRoute } from 'next';
import { getAllLandingPages } from '@/lib/landing-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://resumecraft.pro';
  const landingPages = getAllLandingPages();

  const staticPages = [
    { url: baseUrl, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/sign-in`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/sign-up`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/pricing`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: new Date(), priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), priority: 0.7 },
  ];

  const featurePageUrls = landingPages
    .filter(page => page.pageType === 'feature')
    .map((page) => ({
      url: `${baseUrl}/features/${page.slug}`,
      lastModified: new Date(),
      priority: 0.8,
    }));

  const useCasePageUrls = landingPages
    .filter(page => page.pageType === 'useCase')
    .map((page) => ({
      url: `${baseUrl}/use-cases/${page.slug}`,
      lastModified: new Date(),
      priority: 0.8,
    }));

  const comparisonPageUrls = landingPages
    .filter(page => page.pageType === 'comparison')
    .map((page) => ({
      url: `${baseUrl}/vs/${page.slug}`,
      lastModified: new Date(),
      priority: 0.8,
    }));

  const solutionPageUrls = landingPages
    .filter(page => page.pageType === 'problemSolution')
    .map((page) => ({
      url: `${baseUrl}/solutions/${page.slug}`,
      lastModified: new Date(),
      priority: 0.8,
    }));

  return [
    ...staticPages,
    ...featurePageUrls,
    ...useCasePageUrls,
    ...comparisonPageUrls,
    ...solutionPageUrls,
  ];
}