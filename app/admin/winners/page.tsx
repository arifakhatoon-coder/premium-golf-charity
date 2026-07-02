'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Winner } from '../../../lib/db';
import { 
  Trophy, CheckCircle, ShieldAlert, Clock, Image, ExternalLink, RefreshCw, XCircle
} from 'lucide-react';

export default function AdminWinners() {
  const { profile } = useAuth();
  
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const list = await db.getWinners();
      setWinners(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerify = async (winnerId: string, status: 'Approved' | 'Rejected') => {
    if (!profile) return;
    setProcessingId(winnerId);
    setError('');
    setSuccess('');

    try {
      await db.verifyWinner(winnerId, status);
      
      // Log admin action
      await db.logAdminAction(
        profile.id,
        'VERIFY_WINNER',
        `Admin verified winner ID ${winnerId}. Status: ${status}`
      );

      setSuccess(`Winner claim successfully ${status.toLowerCase()}!`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Verification update failed.');
    } finally {
      setProcessingId(null);
    }
  };

  const handlePay = async (winnerId: string) => {
    if (!profile) return;
    if (!confirm('Are you sure you want to mark this claim as Paid? This will trigger bank transfer ledger record and finalize payout transaction.')) return;
    
    setProcessingId(winnerId);
    setError('');
    setSuccess('');

    try {
      await db.payWinner(winnerId);
      
      // Log admin action
      await db.logAdminAction(
        profile.id,
        'PAY_WINNER',
        `Admin marked winner ID ${winnerId} as Paid`
      );

      setSuccess('Winner claim successfully marked as Paid. Payout payment record added.');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Payout completion failed.');
    } finally {
      setProcessingId(null);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading claims desk...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Winner Verification Desk</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Audit user screenshot uploads, verify Stableford score validations, and issue payouts.</p>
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

      {/* Main verifications list */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
        <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          Submissions Queue
        </h3>

        {winners.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
            No winners recorded. Queue clear.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500">
                  <th className="pb-3">Subscriber</th>
                  <th className="pb-3">Draw details</th>
                  <th className="pb-3">Prize amount</th>
                  <th className="pb-3">Proof status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {winners.map((win) => {
                  const isProcessing = processingId === win.id;
                  return (
                    <tr key={win.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                      <td className="py-4">
                        <span className="font-bold text-zinc-200 block">{win.profile_name || 'Subscriber'}</span>
                        <span className="text-[9px] text-zinc-500">{win.profile_email}</span>
                      </td>

                      <td className="py-4">
                        <span className="font-semibold text-zinc-300 block">Tier {win.match_tier}-Match Win</span>
                        <span className="text-[9px] text-zinc-500">Draw Date: {win.draw_date} | Num: {win.winning_numbers?.join(', ')}</span>
                      </td>

                      <td className="py-4 font-bold text-white">
                        {formatCurrency(win.prize_amount)}
                      </td>

                      <td className="py-4">
                        {win.proof_url ? (
                          <div className="flex flex-col gap-1">
                            <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-indigo-500/10 text-indigo-400 uppercase tracking-wider w-fit">
                              Uploaded
                            </span>
                            <a
                              href={win.proof_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[9px] text-emerald-400 hover:underline flex items-center gap-0.5"
                            >
                              <ExternalLink className="w-3 h-3" /> Inspect proof screenshot
                            </a>
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-rose-500/10 text-rose-400 uppercase tracking-wider">
                            No Proof Uploaded
                          </span>
                        )}
                      </td>

                      <td className="py-4">
                        {isProcessing ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-zinc-500" />
                        ) : win.status === 'Pending' && win.proof_url ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleVerify(win.id, 'Approved')}
                              className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleVerify(win.id, 'Rejected')}
                              className="px-3 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold text-[10px] cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : win.status === 'Approved' ? (
                          <button
                            onClick={() => handlePay(win.id)}
                            className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-zinc-950 font-extrabold text-[10px] cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Mark Paid</span>
                          </button>
                        ) : win.status === 'Paid' ? (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Paid Out
                          </span>
                        ) : win.status === 'Rejected' ? (
                          <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-500">Awaiting user proof upload</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
