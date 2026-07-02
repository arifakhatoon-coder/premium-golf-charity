'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Winner } from '../../../lib/db';
import { 
  Trophy, Upload, CheckCircle, ShieldAlert, Clock, Check, HelpCircle, DollarSign, Image
} from 'lucide-react';

export default function ClaimWinnings() {
  const { profile } = useAuth();
  
  const [winnings, setWinnings] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Proof upload form state
  const [claimingWinner, setClaimingWinner] = useState<Winner | null>(null);
  const [mockScreenshotUrl, setMockScreenshotUrl] = useState('https://images.unsplash.com/photo-1535137838557-3f986839aa3e?w=800'); // Seed standard mock image
  const [submittingProof, setSubmittingProof] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    if (!profile) return;
    try {
      const userWins = await db.getWinnersByUserId(profile.id);
      setWinnings(userWins);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile]);

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !claimingWinner) return;
    setSubmittingProof(true);
    setSuccess('');
    setError('');

    if (!mockScreenshotUrl) {
      setError('Please provide a valid screenshot URL.');
      setSubmittingProof(false);
      return;
    }

    try {
      await db.uploadWinnerProof(claimingWinner.id, mockScreenshotUrl);
      setSuccess('Screenshot proof uploaded successfully! The status is updated to Pending, awaiting administrative verification.');
      setClaimingWinner(null);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to submit proof.');
    } finally {
      setSubmittingProof(false);
    }
  };

  const totalWon = winnings
    .filter(w => w.status === 'Approved' || w.status === 'Paid')
    .reduce((sum, w) => sum + w.prize_amount, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading winnings controller...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Claim Winnings</h1>
        <p className="text-xs sm:text-sm text-zinc-400">View your prizes, check verification statuses, and upload scorecard proofs.</p>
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

      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Lifetime Prizes Won</span>
            <span className="text-xl font-extrabold text-white">{formatCurrency(totalWon)}</span>
          </div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Pending Review Claims</span>
            <span className="text-xl font-extrabold text-amber-400">
              {winnings.filter(w => w.status === 'Pending' && w.proof_url).length} items
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: winnings listing */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Prizes Registry
            </h3>

            {winnings.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
                No prize wins recorded. Match at least 3 numbers in monthly draws to qualify!
              </div>
            ) : (
              <div className="space-y-4">
                {winnings.map((win) => (
                  <div
                    key={win.id}
                    className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-850 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-zinc-800 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-zinc-200">
                          {win.match_tier}-Match Pool Split
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          win.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          win.status === 'Approved' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                          win.status === 'Rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                        }`}>
                          {win.status === 'Pending' && !win.proof_url ? 'Action Required: Needs Proof' : win.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1">
                        Draw Date: {win.draw_date || 'June 30, 2026'} (Numbers: {win.winning_numbers?.join(', ') || '—'})
                      </p>
                    </div>

                    <div className="flex items-center gap-4 justify-between sm:justify-end">
                      <span className="text-md sm:text-lg font-extrabold text-white">
                        {formatCurrency(win.prize_amount)}
                      </span>

                      {win.status === 'Pending' && !win.proof_url ? (
                        <button
                          onClick={() => setClaimingWinner(win)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Submit Proof</span>
                        </button>
                      ) : win.proof_url ? (
                        <a
                          href={win.proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Image className="w-3.5 h-3.5" />
                          <span>Inspect Proof</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-zinc-500">No proof required</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: claim submission form */}
        <div className="space-y-8">
          {claimingWinner ? (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850 border-emerald-500/30">
              <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-400" />
                Submit Verification Proof
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                To claim your prize of <strong className="text-white">{formatCurrency(claimingWinner.prize_amount)}</strong>, please provide a screenshot image URL demonstrating your golf scores for this period.
              </p>

              <form onSubmit={handleSubmitProof} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Screenshot Image URL
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com/screenshot.jpg"
                    value={mockScreenshotUrl}
                    onChange={(e) => setMockScreenshotUrl(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submittingProof}
                    className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer text-center"
                  >
                    {submittingProof ? 'Uploading...' : 'Confirm Submission'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setClaimingWinner(null)}
                    className="px-4 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
              <h3 className="font-bold text-white text-md flex items-center gap-2">
                <HelpCircle className="w-4.5 h-4.5 text-zinc-400" />
                Verification Rules
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Prizes are allocated automatically based on matches, but to claim payouts you must provide evidence (e.g. screenshot showing Stableford scores logged in the golf platform on matching dates).
              </p>
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850 text-[10px] text-zinc-500 space-y-1.5">
                <p className="font-bold text-zinc-400">Status Cycles:</p>
                <p>1. Pending (needs proof or is under admin review)</p>
                <p>2. Approved (proof approved, payout is active)</p>
                <p>3. Paid (bank transfer generated)</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
