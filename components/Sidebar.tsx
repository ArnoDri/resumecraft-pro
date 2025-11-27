'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileText,
  Briefcase,
  PenTool,
  TrendingUp,
  Layers,
  Settings,
  HelpCircle,
  Zap
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: FileText },
  { name: 'My Resumes', href: '/dashboard/resumes', icon: Briefcase },
  { name: 'Cover Letters', href: '/dashboard/cover-letters', icon: PenTool },
  { name: 'ATS Checker', href: '/dashboard/ats-checker', icon: TrendingUp },
  { name: 'Templates', href: '/dashboard/templates', icon: Layers },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

const quickActions = [
  { name: 'AI Assistant', href: '/dashboard/ai-assistant', icon: Zap },
  { name: 'Help Center', href: '/dashboard/help', icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-73px)] flex-col">
      <div className="flex-1 py-6 overflow-y-auto">
        {/* Main Navigation */}
        <nav className="px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${
                  isActive ? 'text-blue-700' : 'text-slate-400 group-hover:text-slate-600'
                }`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="px-4 mt-6 mb-4">
          <div className="border-t border-slate-200"></div>
        </div>

        {/* Quick Actions */}
        <div className="px-4">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick Actions</h3>
          <nav className="space-y-1">
            {quickActions.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                    isActive
                      ? 'bg-green-50 text-green-700 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${
                    isActive ? 'text-green-700' : 'text-slate-400 group-hover:text-slate-600'
                  }`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section - Credits */}
      <div className="border-t border-slate-200 p-4">
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border border-amber-200">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-slate-900">AI Credits</h4>
            <span className="text-2xl font-bold text-amber-600">5</span>
          </div>
          <p className="text-sm text-slate-600 mb-3">Monthly AI generations remaining</p>
          <Link
            href="/dashboard/upgrade"
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:from-amber-600 hover:to-orange-600 transition-all text-center block"
          >
            Upgrade Plan
          </Link>
        </div>
      </div>
    </aside>
  );
}