import Link from 'next/link';
import { Target, Users, Zap, Award, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const stats = [
    { value: '50,000+', label: 'Resumes Created' },
    { value: '92%', label: 'ATS Pass Rate' },
    { value: '4.9/5', label: 'User Rating' },
    { value: '3x', label: 'More Interviews' },
  ];

  const values = [
    {
      icon: Target,
      title: 'Career-Focused',
      description: 'We prioritize what recruiters and ATS systems actually look for in resumes.',
    },
    {
      icon: Zap,
      title: 'AI-Powered',
      description: 'Leveraging cutting-edge AI to help you create professional content that stands out.',
    },
    {
      icon: Users,
      title: 'User-First',
      description: 'Every feature is designed with job seekers like you in mind.',
    },
    {
      icon: Award,
      title: 'Quality Assured',
      description: 'Our templates and optimization are tested against real-world ATS systems.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex justify-between items-center">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-lg font-bold text-slate-900">ResumeCraft Pro</span>
            </Link>
            <Link href="/sign-up" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all">
              Get Started Free
            </Link>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            We're building the future of career advancement
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            ResumeCraft Pro combines cutting-edge AI technology with deep understanding of what recruiters and hiring managers actually want. We're helping thousands of professionals land their dream jobs.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            <Zap className="w-5 h-5" />
            Start Your Journey
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="container mx-auto px-4 -mt-10">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-6">
              Our mission is simple: Help you land your dream job
            </h2>
            <div className="space-y-4 text-slate-600 leading-relaxed">
              <p>
                We started ResumeCraft Pro because we saw too many talented professionals struggling with outdated resume advice and ineffective templates. The job market has changed, and so should the tools we use to succeed.
              </p>
              <p>
                Our AI-powered platform analyzes millions of successful resumes and job descriptions to understand exactly what works in today's competitive landscape. We don't just give you templates – we help you craft compelling, ATS-optimized content that gets you interviews.
              </p>
              <p>
                Every feature we build is focused on one thing: helping you stand out from the crowd and showcase your true potential to employers.
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-8 border border-blue-200">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Target className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">Results-Driven</h3>
                  <p className="text-slate-600 text-sm">Our success is measured by your success in landing interviews.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Zap className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">Innovative Technology</h3>
                  <p className="text-slate-600 text-sm">Using the latest AI to provide insights traditional tools can't.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">Community-Focused</h3>
                  <p className="text-slate-600 text-sm">Building tools that genuinely help job seekers like you.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-slate-100 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-900">
            Our Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{value.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-6">
            Ready to transform your job search?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of professionals who have already landed their dream jobs with ResumeCraft Pro.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            <ArrowRight className="w-5 h-5" />
            Start Building Your Resume
          </Link>
          <div className="mt-8 text-blue-100 text-sm">
            ✓ No credit card required ✓ 5 free AI generations ✓ Cancel anytime
          </div>
        </div>
      </div>
    </div>
  );
}