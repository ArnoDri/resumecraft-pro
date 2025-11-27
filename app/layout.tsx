import { Providers } from './providers';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'ResumeCraft Pro - AI-Powered Resume Builder',
  description: 'Create professional resumes with AI in minutes. ATS-optimized, industry-specific templates, and smart content generation that gets you hired.',
  keywords: ['resume builder', 'AI resume', 'ATS optimization', 'professional resume', 'cover letter', 'job search'],
  openGraph: {
    title: 'ResumeCraft Pro - AI-Powered Resume Builder',
    description: 'Create professional resumes with AI in minutes. ATS-optimized, industry-specific templates, and smart content generation that gets you hired.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased">
      <body className={`${inter.className} bg-slate-50 text-slate-900 min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}