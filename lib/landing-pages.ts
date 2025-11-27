import fs from 'fs';
import path from 'path';

const LANDING_PAGES_DIR = path.join(process.cwd(), 'landing-pages');

export interface LandingPage {
  pageType: string;
  slug: string;
  title: string;
  metaDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCTA: {
    text: string;
    href: string;
  };
  secondaryCTA?: {
    text: string;
    href: string;
  };
  benefits?: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  socialProof?: {
    stats: Array<{ value: string; label: string }>;
    testimonial?: {
      quote: string;
      author: string;
      role: string;
    };
  };
  howItWorks?: Array<{
    step: number;
    title: string;
    description: string;
  }>;
  faq?: Array<{
    question: string;
    answer: string;
  }>;
  keywords?: string[];
  targetAudience?: string;
  painPoints?: string[];
  solutions?: Array<{
    pain: string;
    solution: string;
  }>;
  features?: string[];
  targetKeywords?: string[];
}

export function getAllFeaturePages(): LandingPage[] {
  const dir = path.join(LANDING_PAGES_DIR, 'features');
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
}

export function getFeaturePage(slug: string): LandingPage | null {
  const filePath = path.join(LANDING_PAGES_DIR, 'features', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getAllUseCasePages(): LandingPage[] {
  const dir = path.join(LANDING_PAGES_DIR, 'use-cases');
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
}

export function getUseCasePage(slug: string): LandingPage | null {
  const filePath = path.join(LANDING_PAGES_DIR, 'use-cases', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getAllIndustryPages(): LandingPage[] {
  const dir = path.join(LANDING_PAGES_DIR, 'industries');
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
}

export function getIndustryPage(slug: string): LandingPage | null {
  const filePath = path.join(LANDING_PAGES_DIR, 'industries', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getAllComparisonPages(): LandingPage[] {
  const dir = path.join(LANDING_PAGES_DIR, 'vs');
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
}

export function getComparisonPage(slug: string): LandingPage | null {
  const filePath = path.join(LANDING_PAGES_DIR, 'vs', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getAllProblemPages(): LandingPage[] {
  const dir = path.join(LANDING_PAGES_DIR, 'solutions');
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')));
}

export function getProblemPage(slug: string): LandingPage | null {
  const filePath = path.join(LANDING_PAGES_DIR, 'solutions', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

// Get ALL pages for sitemap
export function getAllLandingPages(): LandingPage[] {
  return [
    ...getAllFeaturePages(),
    ...getAllUseCasePages(),
    ...getAllIndustryPages(),
    ...getAllComparisonPages(),
    ...getAllProblemPages(),
  ];
}