import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>
        <h1 className="text-center text-3xl font-bold text-slate-900 mb-2">
          ResumeCraft Pro
        </h1>
        <p className="text-center text-slate-600 mb-8">
          Sign in to continue building your professional resume
        </p>
        <div className="bg-white py-8 px-4 shadow-lg rounded-xl border border-slate-200">
          <SignIn
            appearance={{
              elements: {
                rootBox: 'mx-auto',
                card: 'shadow-none border-none p-0',
                headerTitle: 'text-2xl font-semibold text-slate-900',
                headerSubtitle: 'text-slate-600',
                socialButtonsBlockButton: 'border-slate-300 hover:bg-slate-50',
                formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-sm normal-case',
                footerAction: 'text-slate-600 hover:text-blue-600',
              },
            }}
            redirectUrl="/dashboard"
          />
        </div>
        <p className="text-center text-slate-600 mt-6">
          Don't have an account?{' '}
          <Link href="/sign-up" className="font-medium text-blue-600 hover:text-blue-700">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  );
}