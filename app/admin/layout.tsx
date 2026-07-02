'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import { 
  Sparkles, ShieldAlert, Users, CreditCard, Calendar, Trophy, Heart, FileText, Menu, X, LogOut
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, role, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!profile) {
        router.push('/login');
      } else if (role !== 'administrator') {
        router.push('/dashboard'); // Non-admins redirected to user dashboard
      }
    }
  }, [profile, role, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 font-sans">
        Verifying administrative authorization...
      </div>
    );
  }

  if (!profile || role !== 'administrator') return null;

  const menuItems = [
    { name: 'Command Center', href: '/admin', icon: Sparkles },
    { name: 'User Directory', href: '/admin/users', icon: Users },
    { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
    { name: 'Draw Console', href: '/admin/draws', icon: Calendar },
    { name: 'Winner Claims', href: '/admin/winners', icon: Trophy },
    { name: 'Manage Charities', href: '/admin/charities', icon: Heart },
    { name: 'System Logs', href: '/admin/analytics', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-rose-950/20 border-b border-rose-900/30">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">FAIRWAY CONTROL</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded bg-zinc-800 text-zinc-400 hover:text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar - Desktop */}
      <aside className={`w-full md:w-64 bg-zinc-900/70 backdrop-blur-md border-r border-rose-950/25 flex-col justify-between shrink-0 p-5 ${
        mobileOpen ? 'flex' : 'hidden md:flex'
      }`}>
        <div className="space-y-6">
          {/* Logo */}
          <Link href="/" className="hidden md:flex items-center gap-2 group mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-450 to-rose-600 bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/10">
              <ShieldAlert className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-white">FAIRWAY</span>
              <span className="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none">
                ADMIN PANEL CONTROL
              </span>
            </div>
          </Link>

          {/* User Info card */}
          <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-850 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 font-bold uppercase text-sm shrink-0">
              A
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-white truncate">{profile.name}</h4>
              <p className="text-[10px] text-zinc-500 truncate">{profile.email}</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-rose-500/10 text-rose-400 border-l-4 border-rose-500'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom actions */}
        <div className="border-t border-zinc-850 pt-4 mt-6 space-y-2">
          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 text-xs font-bold transition-all"
          >
            Switch to Subscriber Panel
          </Link>

          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-10">
        {children}
      </main>
    </div>
  );
}
