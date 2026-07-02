'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Draw, Winner } from '../../../lib/db';
import { 
  Calendar, Play, CheckCircle, ShieldAlert, Sparkles, Trophy, Settings, HelpCircle, ArrowRight
} from 'lucide-react';

export default function AdminDraws() {
  const { profile } = useAuth();
  
  const [draws, setDraws] = useState<Draw[]>([]);
  const [drawMode, setDrawMode] = useState<'random' | 'weighted'>('random');
  const [drawDate, setDrawDate] = useState(() => new Date().toISOString().split('T')[0]);
  
  // Simulation results
  const [simResults, setSimResults] = useState<{
    winningNumbers: number[];
    prizePool: number;
    jackpot: number;
    winners: Omit<Winner, 'id' | 'created_at' | 'updated_at'>[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const allDraws = await db.getDraws();
      setDraws(allDraws);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSimulateDraw = async () => {
    if (!profile) return;
    setProcessing(true);
    setError('');
    setSuccess('');
    setSimResults(null);

    try {
      const res = await db.runDrawSimulation(drawMode, drawDate);
      setSimResults(res);
      setSuccess('Lottery draw simulation completed. Review expected splits below before publishing.');
    } catch (err: any) {
      setError(err.message || 'Simulation failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handlePublishDraw = async () => {
    if (!profile || !simResults) return;
    if (!confirm('Are you sure you want to officially publish this draw? This will commit winning numbers, record winners, and dispatch notifications.')) return;
    
    setProcessing(true);
    setError('');
    setSuccess('');

    try {
      await db.publishDraw(drawMode, drawDate);
      setSuccess('Lottery draw officially published, winners recorded, and notifications dispatched!');
      setSimResults(null);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Draw publication failed.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading draw console...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">Lottery Draw Engine</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Configure draw modes, run serverless calculations, and officially publish results.</p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5 text-xs text-rose-400">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-400">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Draw Controls */}
        <div className="lg:col-span-2 space-y-8">
          {/* Configure Panel */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-400" />
              Configure Draw Options
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Draw Date
                </label>
                <input
                  type="date"
                  value={drawDate}
                  onChange={(e) => setDrawDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Matching Algorithm
                </label>
                <select
                  value={drawMode}
                  onChange={(e) => setDrawMode(e.target.value as any)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="random">Random Mode (Lottery)</option>
                  <option value="weighted">Weighted Mode (Performance Linked)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSimulateDraw}
              disabled={processing}
              className="w-full py-3.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-extrabold text-sm transition-all cursor-pointer text-center flex items-center justify-center gap-2 shadow shadow-rose-950/20"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{processing ? 'Processing...' : 'Run Draw Simulation'}</span>
            </button>
          </div>

          {/* Simulation Results Widget */}
          {simResults && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-rose-500/30 border">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-white text-md">Simulation Payout Projections</h3>
                  <p className="text-[10px] text-zinc-500">Calculated metrics before committing to database</p>
                </div>
                <button
                  onClick={handlePublishDraw}
                  disabled={processing}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs cursor-pointer shadow transition-colors"
                >
                  Approve & Publish Draw
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">
                    Projected Winning Numbers
                  </span>
                  <div className="flex gap-2">
                    {simResults.winningNumbers.map(n => (
                      <span key={n} className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold flex items-center justify-center text-xs">
                        {n}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block mb-0.5">Prize Pool Size</span>
                    <span className="font-bold text-white">{formatCurrency(simResults.prizePool)}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block mb-0.5">Rollover Jackpot</span>
                    <span className="font-bold text-amber-400">{formatCurrency(simResults.jackpot)}</span>
                  </div>
                </div>
              </div>

              {/* Simulated winners listing */}
              <div className="border-t border-zinc-900 pt-6">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-3">
                  Estimated Winners ({simResults.winners.length} users qualified)
                </span>
                {simResults.winners.length === 0 ? (
                  <div className="text-center py-4 text-zinc-500 text-xs italic bg-zinc-950/60 rounded-xl">
                    No winners simulated for this configuration. Jackpot rollover is active.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                    {simResults.winners.map((win, idx) => {
                      // Fetch name from db for presentation
                      return (
                        <div key={idx} className="flex justify-between items-center text-xs p-3 rounded-lg bg-zinc-950/80 border border-zinc-850">
                          <div>
                            <span className="font-semibold text-zinc-300">Subscriber ID: {win.user_id.substring(0, 8)}...</span>
                            <span className="text-[9px] text-zinc-500 block">Tier {win.match_tier}-Match Qualifier</span>
                          </div>
                          <span className="font-bold text-white">{formatCurrency(win.prize_amount)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Draw Archives */}
        <div className="space-y-8">
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md">Draw Archives</h3>
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 text-xs">
              {draws.map(d => (
                <div key={d.id} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-850">
                  <div className="flex justify-between mb-2">
                    <span className="font-bold text-zinc-300">{d.draw_date}</span>
                    <span className="text-zinc-500 capitalize">{d.mode} mode</span>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {d.winning_numbers.map(n => (
                      <span key={n} className="w-6 h-6 rounded-full bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400 font-bold flex items-center justify-center">
                        {n}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>Pool: {formatCurrency(d.total_prize_pool)}</span>
                    <span>Jackpot: {formatCurrency(d.jackpot_amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
