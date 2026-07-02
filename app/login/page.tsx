'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { useAuth } from '../../lib/AuthContext';
import { Mail, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const { login, profile, role } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already logged in, redirect
  useEffect(() => {
    if (profile) {
      if (role === 'administrator') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  }, [profile, role, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');
    
    try {
      const success = await login(email);
      if (success) {
        // Will be redirected by useEffect
      } else {
        setError('Login failed. Please verify the email and try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (mockEmail: string) => {
    setLoading(true);
    try {
      await login(mockEmail);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border-zinc-800 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Logo Title */}
          <div className="text-center">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Sign In to FairWay</h2>
            <p className="text-xs text-zinc-400 mt-2">Access your scorecards, claims, and charity tracking</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5 text-xs text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <Mail className="w-4.5 h-4.5 text-zinc-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-sm transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Processing...' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Switcher info */}
          <div className="border-t border-zinc-900 pt-6">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center mb-3">
              Quick Sign-In (Demo Fallback)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickLogin('john@golf.com')}
                className="py-2 px-1 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-800 text-[10px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                John (Subscriber)
              </button>
              <button
                onClick={() => handleQuickLogin('sarah@golf.com')}
                className="py-2 px-1 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-800 text-[10px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Sarah (Subscriber)
              </button>
              <button
                onClick={() => handleQuickLogin('admin@platform.com')}
                className="py-2 px-1 rounded-lg bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-800 text-[10px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                System Admin
              </button>
            </div>
          </div>

          <div className="text-center text-xs">
            <span className="text-zinc-500">Don&apos;t have an active subscription? </span>
            <Link href="/pricing" className="text-emerald-400 hover:underline font-semibold">
              Explore Plans
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
