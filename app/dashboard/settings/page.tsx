'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { 
  Settings, User, Bell, Shield, ShieldCheck, RefreshCw, Trash2
} from 'lucide-react';

export default function AccountSettings() {
  const { profile, refreshAuth } = useAuth();
  
  const [success, setSuccess] = useState('');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [systemAlerts, setSystemAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setTimeout(() => {
      setSaving(false);
      setSuccess('Profile notification configurations updated successfully.');
    }, 500);
  };

  const handleResetDemoData = () => {
    if (!confirm('Are you sure you want to restore default seed configurations? This will reset mock variables in memory.')) return;
    localStorage.clear();
    window.location.reload();
  };

  if (!profile) return null;

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Account Settings</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Manage your profile, system notification toggles, and data controls.</p>
      </div>

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-400">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Forms */}
        <div className="md:col-span-2 space-y-8">
          {/* Profile details */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-400" />
              General Profile Information
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-zinc-500 block mb-1.5">Registered Name</span>
                  <input
                    type="text"
                    disabled
                    value={profile.name}
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-xl p-3 text-zinc-400 cursor-not-allowed focus:outline-none"
                  />
                </div>
                <div>
                  <span className="text-zinc-500 block mb-1.5">Email Address</span>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full bg-zinc-950 border border-zinc-900 rounded-xl p-3 text-zinc-400 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="text-zinc-500 block mb-1">Registration Date</span>
                <span className="text-zinc-300 font-semibold">{new Date(profile.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Notifications config */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-zinc-400" />
              Notification Settings
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-850">
                <div>
                  <span className="text-xs font-bold text-zinc-200 block">Email Alerts</span>
                  <p className="text-[10px] text-zinc-500">Dispatch winning tickets notifications and monthly reports via email.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-850">
                <div>
                  <span className="text-xs font-bold text-zinc-200 block">Draw Ticker Reminders</span>
                  <p className="text-[10px] text-zinc-500">Notify me 24 hours before monthly draw execution starts.</p>
                </div>
                <input
                  type="checkbox"
                  checked={systemAlerts}
                  onChange={(e) => setSystemAlerts(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-850">
                <div>
                  <span className="text-xs font-bold text-zinc-200 block">SMS Alerts</span>
                  <p className="text-[10px] text-zinc-500">Enable cell SMS message prompts for approved claims.</p>
                </div>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4 cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-xs transition-all cursor-pointer text-center"
              >
                {saving ? 'Saving...' : 'Save Notification Preferences'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Demo controls */}
        <div className="space-y-8">
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <Shield className="w-4.5 h-4.5 text-zinc-400" />
              Demo Data Controls
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Running in self-contained mock database environment. You can purge local storage and restore default seeded data records instantly.
            </p>
            <button
              onClick={handleResetDemoData}
              className="w-full py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Reset Demo Seeds
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
