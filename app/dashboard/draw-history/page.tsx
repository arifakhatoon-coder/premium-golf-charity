'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Draw, Score } from '../../../lib/db';
import { 
  Trophy, CheckCircle, Calendar, Sparkles, HelpCircle, ArrowRight
} from 'lucide-react';

export default function DrawHistory() {
  const { profile } = useAuth();
  
  const [draws, setDraws] = useState<Draw[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!profile) return;
      try {
        const publishedDraws = await db.getDraws();
        setDraws(publishedDraws.filter(d => d.status === 'published'));

        const userScores = await db.getScores(profile.id);
        setScores(userScores);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [profile]);

  const getMatchedCount = (drawNumbers: number[]) => {
    const userNums = scores.map(s => s.score);
    return userNums.filter(n => drawNumbers.includes(n)).length;
  };

  const getMatchedNumbers = (drawNumbers: number[]) => {
    const userNums = scores.map(s => s.score);
    return userNums.filter(n => drawNumbers.includes(n));
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading draw archives...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Draw Ticket Verification</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Review monthly winning numbers and verify matches against your registered scorecard.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Draws list with match checks */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Published Monthly Draws
            </h3>

            {draws.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
                No draws have been officially published by the administration yet.
              </div>
            ) : (
              <div className="space-y-6">
                {draws.map((draw) => {
                  const matchesCount = getMatchedCount(draw.winning_numbers);
                  const matchedNums = getMatchedNumbers(draw.winning_numbers);
                  return (
                    <div
                      key={draw.id}
                      className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
                        <div>
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                            Draw Cadence Date
                          </span>
                          <span className="text-xs font-bold text-white">{draw.draw_date}</span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                            Rollover Jackpot (5-Match)
                          </span>
                          <span className="text-xs font-bold text-amber-400">
                            {formatCurrency(draw.jackpot_amount)}
                          </span>
                        </div>
                      </div>

                      {/* Numbers Row */}
                      <div className="mb-5">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">
                          Winning Numbers Drawn
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {draw.winning_numbers.map((num) => {
                            const isMatch = scores.some(s => s.score === num);
                            return (
                              <span
                                key={num}
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold border ${
                                  isMatch
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-500/10 shadow'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                                }`}
                              >
                                {num}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ticket checking results */}
                      <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-850 flex justify-between items-center text-xs">
                        <div>
                          <span className="text-zinc-400">Your logged scorecard: </span>
                          <span className="text-zinc-500">[{scores.map(s => s.score).join(', ') || 'no scores entered'}]</span>
                        </div>

                        <div>
                          {matchesCount >= 3 ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {matchesCount} Matches (Prize Qualified!)
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-500">
                              {matchesCount} Matches (No prize)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Tips */}
        <div className="space-y-8">
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <Trophy className="w-4.5 h-4.5 text-zinc-400" />
              Draw Rules
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Matching is verified in real-time. If you qualify for a prize tier (matching 3, 4, or 5 numbers), you will receive a notification in your dashboard to submit proof screenshot from your golf tracker to claim the payout.
            </p>
            <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-850 text-[10px] text-zinc-500 space-y-1">
              <p className="font-bold text-zinc-400">Match Divisions:</p>
              <p>• 5 Numbers matched → Splits 40% Tier + Rollover</p>
              <p>• 4 Numbers matched → Splits 35% Tier</p>
              <p>• 3 Numbers matched → Splits 25% Tier</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
