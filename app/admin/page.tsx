'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { db, Charity, Winner, Payment } from '../../lib/db';
import { useAuth } from '../../lib/AuthContext';
import { 
  Users, DollarSign, Heart, Trophy, Activity, ArrowRight, ShieldCheck, Clock, CheckCircle
} from 'lucide-react';

export default function AdminOverview() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Record<string, number>>({});
  const [charities, setCharities] = useState<Charity[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const kpis = await db.getAnalytics();
      setStats(kpis);

      const list = await db.getCharities();
      setCharities(list);

      const winList = await db.getWinners();
      setWinners(winList);

      const payList = await db.getPayments();
      setPayments(payList.slice(0, 5)); // Latest 5 payments
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  const pendingClaims = winners.filter(w => w.status === 'Pending');

  if (loading) {
    return <div className="text-zinc-400">Loading admin variables...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Greeting banner */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">System Command Desk</h1>
          <p className="text-xs sm:text-sm text-zinc-400">Welcome, Admin. Access and execute platform drawing engines, claims, and campaigns.</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-rose-500/10 border border-rose-500/25 p-2 rounded-xl text-rose-400 font-semibold w-fit">
          <ShieldCheck className="w-4 h-4" />
          <span>Security Level: root_admin</span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Total Gross Revenue</span>
          <span className="text-xl font-extrabold text-white">{formatCurrency(stats.total_revenue)}</span>
          <span className="text-[9px] text-emerald-400 block mt-1">+12.5% this month</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Active Subscribers</span>
          <span className="text-xl font-extrabold text-white">{stats.active_subscribers || 0} supporters</span>
          <span className="text-[9px] text-zinc-500 block mt-1">Participating in draw ticker</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Charity Contributions</span>
          <span className="text-xl font-extrabold text-rose-400">{formatCurrency(stats.charity_contributions)}</span>
          <span className="text-[9px] text-zinc-500 block mt-1">Disbursed to partner campaign pools</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-rose-950/40 border-l-4">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Rollover Jackpot</span>
          <span className="text-xl font-extrabold text-amber-400">{formatCurrency(stats.jackpot_rollover || 1000.00)}</span>
          <span className="text-[9px] text-zinc-500 block mt-1">Rolled over 5-match jackpot</span>
        </div>
      </div>

      {/* Overview sections layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Campaigns progress & Payout verification */}
        <div className="lg:col-span-2 space-y-8">
          {/* Campaign details raised progress */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6">Charity Campaigns Allocation Pools</h3>
            <div className="space-y-4">
              {charities.map((charity) => {
                const progress = Math.min(100, (charity.raised_amount / charity.target_amount) * 100);
                return (
                  <div key={charity.id} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-zinc-300">{charity.name}</span>
                      <span className="text-rose-400">{formatCurrency(charity.raised_amount)} raised ({progress.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-1.5">
                      <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending claim verifications shortcuts */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-bold text-white text-md">Winner Claim Verification Queue</h3>
                <p className="text-[10px] text-zinc-500">Submissions awaiting screenshot proof reviews</p>
              </div>
              <Link
                href="/admin/winners"
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Full Claim Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingClaims.length === 0 ? (
              <div className="text-center py-8 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
                All winner claims verified and paid out. Queue clear!
              </div>
            ) : (
              <div className="space-y-3">
                {pendingClaims.slice(0, 3).map((claim) => (
                  <div
                    key={claim.id}
                    className="flex justify-between items-center p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-850 text-xs"
                  >
                    <div>
                      <span className="font-bold text-zinc-300 block">{claim.profile_name || 'Subscriber'}</span>
                      <span className="text-[10px] text-zinc-500">Tier {claim.match_tier}-Match Win | Payout: {formatCurrency(claim.prize_amount)}</span>
                    </div>

                    <Link
                      href="/admin/winners"
                      className="px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] cursor-pointer"
                    >
                      Verify Proof
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Actions & Log list */}
        <div className="space-y-8">
          {/* Quick links */}
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md">Administrator Control Actions</h3>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/admin/draws"
                className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-900 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Execute Lottery Draw</span>
                <ArrowRight className="w-4 h-4 text-zinc-500" />
              </Link>
              <Link
                href="/admin/charities"
                className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-900 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Configure Charities</span>
                <ArrowRight className="w-4 h-4 text-zinc-500" />
              </Link>
              <Link
                href="/admin/users"
                className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-850 hover:bg-zinc-900 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Subscriber Override Logs</span>
                <ArrowRight className="w-4 h-4 text-zinc-500" />
              </Link>
            </div>
          </div>

          {/* Latest Billings Ticker */}
          <div className="glass-panel p-6 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-4">Latest Billing Invoices</h3>
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-semibold text-zinc-300 block">{p.stripe_charge_id}</span>
                    <span className="text-[9px] text-zinc-500">{new Date(p.created_at).toLocaleDateString()}</span>
                  </div>
                  <span className="font-extrabold text-white">{formatCurrency(p.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
