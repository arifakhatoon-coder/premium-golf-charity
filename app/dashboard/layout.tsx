'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import { db } from '../../lib/db';
import { 
  Sparkles, LayoutDashboard, Calendar, Heart, Trophy, User, Settings, LogOut, Menu, X, ArrowLeftRight
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !profile) {
      router.push('/login');
    }
  }, [profile, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 font-sans">
        Verifying security session...
      </div>
    );
  }

  if (!profile) return null;

  const menuItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Golf Scores', href: '/dashboard/scores', icon: Calendar },
    { name: 'Subscription', href: '/dashboard/subscription', icon: ArrowLeftRight },
    { name: 'Charity settings', href: '/dashboard/charity', icon: Heart },
    { name: 'Draw Ticket matches', href: '/dashboard/draw-history', icon: Trophy },
    { name: 'Claim Winnings', href: '/dashboard/winnings', icon: Trophy },
    { name: 'Account Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-zinc-900 border-b border-zinc-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">FAIRWAY IMPACT</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded bg-zinc-800 text-zinc-400 hover:text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar - Desktop */}
      <aside className={`w-full md:w-64 bg-zinc-900/60 backdrop-blur-md border-r border-zinc-850 flex-col justify-between shrink-0 p-5 ${
        mobileOpen ? 'flex' : 'hidden md:flex'
      }`}>
        <div className="space-y-6">
          {/* Logo */}
          <Link href="/" className="hidden md:flex items-center gap-2 group mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-white">FAIRWAY</span>
              <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest leading-none">
                SUBSCRIBER PANEL
              </span>
            </div>
          </Link>

          {/* User Info card */}
          <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-850 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold uppercase text-sm shrink-0">
              {profile.name.charAt(0)}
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
                      ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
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
          {profile.role === 'administrator' && (
            <Link
              href="/admin"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 text-xs font-bold transition-all"
            >
              Switch to Admin Panel
            </Link>
          )}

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
