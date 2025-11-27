'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';

export function MarketingHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <nav className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center group-hover:from-blue-700 group-hover:to-blue-800 transition-colors">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              ResumeCraft Pro
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link href="/features/ai-resume-builder" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
              Features
            </Link>
            <Link href="/use-cases/tech-industry-resume-builder" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
              Use Cases
            </Link>
            <Link href="/pricing" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
              Pricing
            </Link>
            <Link href="/about" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
              About
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link href="/sign-in" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Start Free
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 py-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/features/ai-resume-builder" className="text-slate-600 hover:text-blue-600 font-medium transition-colors px-2 py-2">
                Features
              </Link>
              <Link href="/use-cases/tech-industry-resume-builder" className="text-slate-600 hover:text-blue-600 font-medium transition-colors px-2 py-2">
                Use Cases
              </Link>
              <Link href="/pricing" className="text-slate-600 hover:text-blue-600 font-medium transition-colors px-2 py-2">
                Pricing
              </Link>
              <Link href="/about" className="text-slate-600 hover:text-blue-600 font-medium transition-colors px-2 py-2">
                About
              </Link>
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <Link href="/sign-in" className="block text-slate-600 hover:text-blue-600 font-medium transition-colors px-2 py-2">
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all inline-flex items-center gap-2 mx-2"
                >
                  <Zap className="w-4 h-4" />
                  Start Free
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}