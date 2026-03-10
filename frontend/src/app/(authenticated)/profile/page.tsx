'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { User, Mail, ShieldCheck, KeyRound, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // In a real application, we would handle updates via an API call here.
  // For the purpose of this demonstration, we'll just mock the saving state.
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4" />
      </div>
    );
  }

  const inputClass = "w-full pl-12 pr-4 py-2.5 bg-white border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm";
  const labelClass = "block text-sm font-medium text-foreground mb-1.5";

  return (
    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight mb-1">Profile Settings</h1>
        <p className="text-secondary font-medium">Manage your personal information and application preferences.</p>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm p-6 md:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8 pb-8 border-b border-border">
          <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-3xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="inline-flex items-center gap-1.5 text-sm text-secondary">
                <Mail className="size-4" />
                {user.email}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary/10 rounded-md text-xs font-medium text-primary capitalize">
                <ShieldCheck className="size-3.5" />
                {user.role}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-secondary" />
                <input
                  type="text"
                  defaultValue={user.name}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-secondary" />
                <input
                  type="email"
                  defaultValue={user.email}
                  className={inputClass}
                  readOnly
                />
              </div>
              <p className="text-xs text-secondary mt-2 pl-2 font-medium">Email address cannot be changed.</p>
            </div>
          </div>

          <div className="pt-6">
            <label className={labelClass}>New Password</label>
            <div className="relative max-w-md">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-secondary" />
              <input
                type="password"
                placeholder="Leave blank to keep current"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end pt-6 mt-6 border-t border-border">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
