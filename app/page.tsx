import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { CheckCircle, Star, TrendingUp, Zap } from 'lucide-react';

export default async function HomePage() {
  const { userId } = await auth();

  // If logged in, redirect to dashboard
  if (userId) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">ResumeCraft Pro</h1>
          </div>
          <div className="flex items-center space-x-6">
            <Link
              href="/features/ai-resume-builder"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="/sign-in"
              className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Start Free
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2 rounded-full border border-blue-200 mb-8">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <span className="text-sm font-medium text-slate-700">4.9/5 user rating • 50,000+ resumes created</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight text-balance">
            Build Your{' '}
            <span className="text-transparent bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text">
              Perfect Resume
            </span>{' '}
            with AI
          </h1>

          <p className="text-xl md:text-2xl text-slate-600 mb-8 max-w-3xl mx-auto text-balance">
            Professional resumes in minutes, not hours. AI-powered content that impresses recruiters and passes ATS systems.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/sign-up"
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 inline-flex items-center gap-2"
            >
              <Zap className="w-5 h-5" />
              Build Your Resume Free
            </Link>
            <Link
              href="/features/ai-resume-builder"
              className="bg-white text-slate-700 border border-slate-300 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-slate-50 transition-all inline-flex items-center gap-2"
            >
              <Star className="w-5 h-5" />
              See AI Examples
            </Link>
          </div>

          <div className="text-center text-slate-500 mb-8">
            No credit card required • Free forever for basic resumes • Cancel anytime
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-20">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">50K+</div>
            <div className="text-slate-600">Resumes Created</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">92%</div>
            <div className="text-slate-600">ATS Pass Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-amber-600 mb-2">4.9/5</div>
            <div className="text-slate-600">User Rating</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">3x</div>
            <div className="text-slate-600">More Interviews</div>
          </div>
        </div>

        {/* Features Preview */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">AI-Powered Content</h3>
            <p className="text-slate-600">GPT-5-nano generates professional bullet points and summaries tailored to your industry.</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">ATS Optimization</h3>
            <p className="text-slate-600">Every resume is optimized to pass through Applicant Tracking Systems and reach human eyes.</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">5-Minute Creation</h3>
            <p className="text-slate-600">Go from blank page to polished resume in just 5 minutes with our smart AI assistant.</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Join thousands of professionals who have transformed their job search with AI.
          </p>
          <Link
            href="/sign-up"
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 inline-flex items-center gap-2"
          >
            <Zap className="w-5 h-5" />
            Start Building Your Resume
          </Link>
        </div>
      </main>
    </div>
  );
}