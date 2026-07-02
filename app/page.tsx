'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';
import { db, Charity } from '../lib/db';
import { Sparkles, Trophy, Heart, ShieldCheck, ArrowRight, Activity, Users, DollarSign, Calendar } from 'lucide-react';

export default function Home() {
  const [analytics, setAnalytics] = useState<Record<string, number>>({});
  const [featuredCharities, setFeaturedCharities] = useState<Charity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const stats = await db.getAnalytics();
        setAnalytics(stats);
        const charities = await db.getCharities();
        setFeaturedCharities(charities.filter(c => c.featured));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32 border-b border-zinc-900">
        <div className="absolute inset-0 bg-radial-gradient from-emerald-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6 animate-pulse-subtle">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The New Era of Philanthropic Sport</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 max-w-4xl mx-auto leading-tight">
            Play Golf. Support Global Change. <span className="text-gradient-emerald">Win Life-Changing Prizes.</span>
          </h1>
          
          <p className="text-base sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Turn your standard Stableford performance points into automatic entries for monthly lottery pools. 50% of subscriptions fund the draws, while a customizable slice funds registered global charities.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-md shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <span>Get Started & Subscribe</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/draw-info"
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/30 text-zinc-300 hover:text-white font-bold text-md cursor-pointer transition-colors"
            >
              Learn Draw Mechanics
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Ticker */}
      <section className="py-12 bg-zinc-900/40 backdrop-blur border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                Active Players
              </span>
              <span className="text-2xl sm:text-4xl font-extrabold text-white">
                {loading ? '...' : analytics.active_subscribers || 0}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                Monthly Prize Pool
              </span>
              <span className="text-2xl sm:text-4xl font-extrabold text-gradient-gold">
                {loading ? '...' : formatCurrency(analytics.total_prize_pool)}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                Charity Funds Raised
              </span>
              <span className="text-2xl sm:text-4xl font-extrabold text-rose-400">
                {loading ? '...' : formatCurrency(analytics.charity_contributions)}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Rollover Jackpot (5-Match)
              </span>
              <span className="text-2xl sm:text-4xl font-extrabold text-amber-400 animate-pulse">
                {loading ? '...' : formatCurrency(analytics.jackpot_rollover || 1000.00)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Workflow Features */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">How FairWay Impact Works</h2>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            No complex golf memberships, no athletic clichés. Just track your performance, support registered charities, and enter global draws.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Track */}
          <div className="glass-panel rounded-2xl p-8 hover:border-emerald-500/35 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">1. Track Your Scores</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Enter your latest 5 Stableford scores (range 1-45). Our database enforces a strict rolling 5 score limit per subscriber, keeping calculations clean, recent, and focused on current performance.
            </p>
          </div>

          {/* Card 2: Contribute */}
          <div className="glass-panel rounded-2xl p-8 hover:border-rose-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <Heart className="w-6 h-6 text-rose-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">2. Direct Philanthropy</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Select your preferred charity at signup. A minimum of 10% of your subscription fees is sent directly to them. You can voluntarily slide your contribution up to 100% anytime.
            </p>
          </div>

          {/* Card 3: Win */}
          <div className="glass-panel rounded-2xl p-8 hover:border-amber-500/30 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">3. Monthly Prize Pools</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Every month, 5 numbers are drawn. Match 3, 4, or 5 of your registered scores against the drawn numbers to split prize tiers (25%, 35%, 40% allocations). Unclaimed 5-match jackpots roll over!
            </p>
          </div>
        </div>
      </section>

      {/* Featured Spotlight Charities */}
      <section className="py-20 bg-zinc-900/25 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-white mb-2">Spotlight Charities</h2>
              <p className="text-zinc-400 text-sm">Empowering environmental recovery and global wellness campaigns.</p>
            </div>
            <Link
              href="/charities"
              className="text-emerald-400 hover:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-1 mt-4 sm:mt-0 cursor-pointer"
            >
              <span>Explore All Charities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {loading ? (
              <div className="col-span-2 text-center text-zinc-500 py-10">Loading spotlight charities...</div>
            ) : (
              featuredCharities.map((charity) => (
                <div
                  key={charity.id}
                  className="glass-panel rounded-2xl overflow-hidden flex flex-col sm:flex-row hover:border-zinc-700 transition-all"
                >
                  <div className="relative w-full sm:w-48 h-48 bg-zinc-900">
                    <img
                      src={charity.logo_url}
                      alt={charity.name}
                      className="object-cover w-full h-full"
                    />
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-extrabold uppercase tracking-wider shadow">
                      Spotlight
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{charity.name}</h3>
                      <p className="text-xs text-zinc-400 line-clamp-3 mb-4 leading-relaxed">
                        {charity.description}
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-medium text-zinc-400 mb-1">
                        <span>Target: {formatCurrency(charity.target_amount)}</span>
                        <span>Raised: {formatCurrency(charity.raised_amount)}</span>
                      </div>
                      <div className="w-full bg-zinc-800 rounded-full h-1.5 mb-4">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(100, (charity.raised_amount / charity.target_amount) * 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-md">
                          Every $1 {charity.impact_text}
                        </span>
                        <Link
                          href={`/charities/${charity.id}`}
                          className="text-xs text-white hover:text-emerald-400 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>View Campaign</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Security & Integrity Callout */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <div className="glass-panel p-12 rounded-3xl overflow-hidden border-zinc-800 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8 text-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-4">Fairness, Auditing, and Transparency</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed mb-8">
            Our platform operations are backed by a normalized database architecture, strict rule validation (Stableford 1-45 ranges, rolling 5 score history limits), and an immutable transaction log. Draw winners are manually checked and approved by administration based on proof criteria.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-zinc-500 text-xs">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Next Draw: Monthly cadence (30th)
            </span>
            <span className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" /> Split Prize Model: 40% / 35% / 25%
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4" /> Charity contributions audited on blockchain
            </span>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
