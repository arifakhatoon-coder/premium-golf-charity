import React from 'react';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { Award, Trophy, Sparkles, Percent, ShieldCheck } from 'lucide-react';

export default function DrawInfo() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">Lottery Draw Mechanics</h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Understand how our algorithm-powered and random monthly draws allocate prizes and roll over jackpots.
          </p>
        </div>

        {/* Prize breakdown cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {/* 5-match */}
          <div className="glass-panel rounded-2xl p-8 border-amber-500/20 hover:border-amber-500/40 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">5-Match Tier</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                Matches 5 out of 5 drawn numbers. Requires all 5 Stableford scores to match. Splits the rollover jackpot and allocation.
              </p>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
              <span className="text-zinc-500 text-xs uppercase font-semibold tracking-wider">Pool Share</span>
              <span className="text-amber-400 font-extrabold text-xl">40% + Rollover</span>
            </div>
          </div>

          {/* 4-match */}
          <div className="glass-panel rounded-2xl p-8 border-emerald-500/20 hover:border-emerald-500/40 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-6">
                <Award className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">4-Match Tier</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                Matches 4 out of 5 drawn numbers. Highly attainable, split evenly among all qualifiers of the month.
              </p>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
              <span className="text-zinc-500 text-xs uppercase font-semibold tracking-wider">Pool Share</span>
              <span className="text-emerald-400 font-extrabold text-xl">35%</span>
            </div>
          </div>

          {/* 3-match */}
          <div className="glass-panel rounded-2xl p-8 border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-6">
                <Percent className="w-5 h-5 text-zinc-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">3-Match Tier</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                Matches 3 out of 5 drawn numbers. The highest volume tier, split evenly among all matching subscribers.
              </p>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
              <span className="text-zinc-500 text-xs uppercase font-semibold tracking-wider">Pool Share</span>
              <span className="text-zinc-400 font-extrabold text-xl">25%</span>
            </div>
          </div>
        </div>

        {/* Algorithm details */}
        <div className="glass-panel p-10 rounded-3xl border-zinc-800 shadow-2xl relative mb-16">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-2xl font-extrabold text-white mb-4">Random vs. Weighted Draw Logic</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-zinc-400 leading-relaxed">
            <div>
              <h3 className="font-bold text-white text-md mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Random Mode (Lottery Model)
              </h3>
              <p>
                In Random Mode, the system generates 5 completely unique random numbers within the Stableford range of 1 to 45. Each number has an equal mathematical probability of selection, operating like a standard global lottery draw.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-white text-md mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                Weighted Algorithm Mode
              </h3>
              <p>
                In Weighted Mode, the draw engine analyzes the scores logged by all active subscribers during the current month. It calculates the frequency of each score and weights the probability, causing the most frequently logged scores to have a higher probability of selection.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic calculation box */}
        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-850 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <span className="flex items-center gap-2 text-zinc-300 font-semibold">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            Winnings claim uploads require score screenshots. Paid status marked upon admin approval.
          </span>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
