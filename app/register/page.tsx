'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { useAuth } from '../../lib/AuthContext';
import { db, Charity } from '../../lib/db';
import { Mail, User, Heart, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, profile } = useAuth();
  
  const [charities, setCharities] = useState<Charity[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedCharity, setSelectedCharity] = useState('');
  const [charityPercentage, setCharityPercentage] = useState(20);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill from query parameters
  useEffect(() => {
    async function loadData() {
      const list = await db.getCharities();
      setCharities(list);

      const qPlan = searchParams.get('plan');
      if (qPlan === 'monthly' || qPlan === 'yearly') {
        setSelectedPlan(qPlan);
      }

      const qCharity = searchParams.get('charity');
      if (qCharity && list.some(c => c.id === qCharity)) {
        setSelectedCharity(qCharity);
      } else if (list.length > 0) {
        setSelectedCharity(list[0].id);
      }

      const qPct = searchParams.get('percentage');
      if (qPct) {
        const parsed = Number(qPct);
        if (parsed >= 10 && parsed <= 100) {
          setCharityPercentage(parsed);
        }
      }
    }
    loadData();
  }, [searchParams]);

  // Redirect if logged in
  useEffect(() => {
    if (profile) {
      router.push('/dashboard');
    }
  }, [profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !selectedCharity) return;

    setLoading(true);
    setError('');

    try {
      const success = await register(
        name,
        email,
        selectedCharity,
        charityPercentage,
        selectedPlan
      );
      if (success) {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg space-y-8 glass-panel p-8 sm:p-10 rounded-3xl border-zinc-800 shadow-2xl relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Logo Title */}
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/10">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Create Your Account</h2>
        <p className="text-xs text-zinc-400 mt-2">Subscribe, support global change, and enter monthly draws</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5 text-xs text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <User className="w-4.5 h-4.5 text-zinc-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <Mail className="w-4.5 h-4.5 text-zinc-500 absolute left-3.5 top-3.5" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Billing Plan
            </label>
            <select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value as any)}
              className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="monthly">Monthly Supporter ($19.99/mo)</option>
              <option value="yearly">Annual Champion ($179.99/yr)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Charity Partner
            </label>
            <select
              value={selectedCharity}
              onChange={(e) => setSelectedCharity(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
            >
              {charities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex justify-between">
            <span>Direct Charity Allocation Slice</span>
            <span className="text-emerald-400 font-bold">{charityPercentage}%</span>
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="10"
              max="100"
              value={charityPercentage}
              onChange={(e) => setCharityPercentage(Number(e.target.value))}
              className="w-full accent-emerald-500 bg-zinc-800 rounded-lg appearance-none h-1.5 cursor-pointer"
            />
          </div>
          <span className="text-[10px] text-zinc-500 block mt-1.5">
            Minimum contribution is strictly enforced at 10%
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 mt-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-sm transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{loading ? 'Processing Payment...' : 'Subscribe & Register'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center text-xs">
        <span className="text-zinc-500">Already have an active subscription? </span>
        <Link href="/login" className="text-emerald-400 hover:underline font-semibold">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function Register() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center text-zinc-400">Loading signup parameters...</div>}>
          <RegisterForm />
        </Suspense>
      </main>

      <PublicFooter />
    </div>
  );
}
