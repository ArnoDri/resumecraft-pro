'use client';

import { UserProfile } from '@clerk/nextjs';

export default function SettingsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Settings</h1>
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <UserProfile
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "shadow-none border-none p-0",
              formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-sm",
              formButtonReset: "text-slate-600 hover:text-slate-700 text-sm",
              profilePage: "w-full",
              profilePage__main: "w-full",
            },
          }}
        />
      </div>
    </div>
  );
}