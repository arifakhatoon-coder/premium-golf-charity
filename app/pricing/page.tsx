'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { db, Charity } from '../../lib/db';
import { Check, Heart, Trophy, Shield, HelpCircle, ArrowRight } from 'lucide-react';

export default function Pricing() {
  const [charityPercentage, setCharityPercentage] = useState<number>(20);
  const [selectedCharity, setSelectedCharity] = useState<string>('');
  const [charities, setCharities] = useState<Charity[]>([]);

  useEffect(() => {
    async function fetchCharities() {
      const list = await db.getCharities();
      setCharities(list);
      if (list.length > 0) {
        setSelectedCharity(list[0].id);
      }
    }
    fetchCharities();
  }, []);

  const getCharityContribution = (price: number) => {
    return ((price * charityPercentage) / 100).toFixed(2);
  };

  const getDrawContribution = (price: number) => {
    return (price * 0.50).toFixed(2);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">Choose Your Impact Plan</h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Every subscription enters you in monthly draws and funds global causes. Increase your giving slider anytime.
          </p>
        </div>

        {/* Charity Selector / Slider Widget */}
        <div className="max-w-3xl mx-auto glass-panel p-6 sm:p-8 rounded-2xl border-zinc-800 mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Direct Philanthropy Configuration</h2>
              <p className="text-xs text-zinc-400">Configure your initial allocation slice before picking a plan</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                1. Select Charity Recipient
              </label>
              <select
                value={selectedCharity}
                onChange={(e) => setSelectedCharity(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
              >
                {charities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.impact_text})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex justify-between">
                <span>2. Charity Allocation Slice</span>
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
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Plan 1: Monthly */}
          <div className="glass-panel rounded-3xl p-8 relative flex flex-col justify-between hover:border-zinc-700 transition-all">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-2">
                Standard Cadence
              </span>
              <h3 className="text-2xl font-extrabold text-white mb-4">Monthly Supporter</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl sm:text-5xl font-extrabold text-white">$19.99</span>
                <span className="text-zinc-500 text-sm font-medium ml-2">/ month</span>
              </div>

              {/* Impact Breakdown */}
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-850/60 text-xs mb-8 space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Direct Charity Slice ({charityPercentage}%):</span>
                  <span className="text-rose-400 font-bold">${getCharityContribution(19.99)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Lottery prize pool (50%):</span>
                  <span className="text-amber-400 font-bold">${getDrawContribution(19.99)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Platform operations:</span>
                  <span className="text-zinc-500">
                    ${(19.99 - Number(getCharityContribution(19.99)) - Number(getDrawContribution(19.99))).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Features List */}
              <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Enter up to 5 Stableford scores monthly</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Automatic monthly lottery pool entries</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Interactive subscriber scorecard dashboard</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Modify selected charity & allocation anytime</span>
                </li>
              </ul>
            </div>

            <Link
              href={`/register?plan=monthly&charity=${selectedCharity}&percentage=${charityPercentage}`}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm text-center shadow-lg shadow-emerald-500/10 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <span>Subscribe Monthly</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Plan 2: Yearly */}
          <div className="glass-panel-glow rounded-3xl p-8 relative flex flex-col justify-between hover:border-emerald-500/50 transition-all border-emerald-500/30">
            <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-widest shadow-md">
              Save 25%
            </span>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-2">
                Commitment to Impact
              </span>
              <h3 className="text-2xl font-extrabold text-white mb-4">Annual Champion</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl sm:text-5xl font-extrabold text-white">$179.99</span>
                <span className="text-zinc-500 text-sm font-medium ml-2">/ year</span>
              </div>

              {/* Impact Breakdown */}
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-emerald-500/15 text-xs mb-8 space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Direct Charity Slice ({charityPercentage}%):</span>
                  <span className="text-rose-400 font-bold">${getCharityContribution(179.99)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Lottery prize pool (50%):</span>
                  <span className="text-amber-400 font-bold">${getDrawContribution(179.99)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Platform operations:</span>
                  <span className="text-zinc-500">
                    ${(179.99 - Number(getCharityContribution(179.99)) - Number(getDrawContribution(179.99))).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Features List */}
              <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>All Monthly Supporter features included</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Equivalent to 3 months free ($40 discount)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Guaranteed entries into 12 consecutive draws</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Annual Certificate of Charitable Contribution</span>
                </li>
              </ul>
            </div>

            <Link
              href={`/register?plan=yearly&charity=${selectedCharity}&percentage=${charityPercentage}`}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-sm text-center shadow-lg shadow-emerald-500/20 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <span>Subscribe Annually</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Informative Footer Box */}
        <div className="max-w-2xl mx-auto text-center mt-16 text-xs text-zinc-500 space-y-2">
          <p className="flex items-center justify-center gap-1.5 text-zinc-400 font-semibold">
            <Shield className="w-4 h-4 text-emerald-400" />
            Payment security processed via abstract Stripe simulation. No real money charges requested during demo.
          </p>
          <p>
            Your charity slice is directed to partner bank accounts monthly. Payouts are generated and audited via administrative protocols.
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
