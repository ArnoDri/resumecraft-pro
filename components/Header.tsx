'use client';

import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/dashboard" className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            ResumeCraft Pro
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-8">
          <Link href="/dashboard" className="text-slate-700 hover:text-blue-600 font-medium transition-colors">
            Dashboard
          </Link>
          <Link href="/dashboard/resumes" className="text-slate-700 hover:text-blue-600 font-medium transition-colors">
            Resumes
          </Link>
          <Link href="/dashboard/cover-letters" className="text-slate-700 hover:text-blue-600 font-medium transition-colors">
            Cover Letters
          </Link>
          <Link href="/dashboard/ats-checker" className="text-slate-700 hover:text-blue-600 font-medium transition-colors">
            ATS Checker
          </Link>
          <Link href="/dashboard/templates" className="text-slate-700 hover:text-blue-600 font-medium transition-colors">
            Templates
          </Link>
        </nav>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-green-800">5 credits left</span>
          </div>
          <UserButton
            afterSignOutUrl="/"
            appearance={{
              elements: {
                avatarBox: "w-10 h-10",
                userButtonPopoverCard: "shadow-lg border-slate-200",
                userButtonPopoverActionButton: "text-slate-700 hover:bg-slate-50",
              },
            }}
          />
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden mt-4 pt-4 border-t border-slate-200">
          <nav className="flex flex-col space-y-3">
            <Link href="/dashboard" className="text-slate-700 hover:text-blue-600 font-medium transition-colors px-2 py-2">
              Dashboard
            </Link>
            <Link href="/dashboard/resumes" className="text-slate-700 hover:text-blue-600 font-medium transition-colors px-2 py-2">
              Resumes
            </Link>
            <Link href="/dashboard/cover-letters" className="text-slate-700 hover:text-blue-600 font-medium transition-colors px-2 py-2">
              Cover Letters
            </Link>
            <Link href="/dashboard/ats-checker" className="text-slate-700 hover:text-blue-600 font-medium transition-colors px-2 py-2">
              ATS Checker
            </Link>
            <Link href="/dashboard/templates" className="text-slate-700 hover:text-blue-600 font-medium transition-colors px-2 py-2">
              Templates
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}