'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Subscription } from '../../../lib/db';
import { 
  CreditCard, Search, ShieldAlert, CheckCircle, RefreshCw, AlertTriangle
} from 'lucide-react';

export default function AdminSubscriptions() {
  const { profile } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const list = await db.getSubscriptions();
      setSubscriptions(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChangeStatus = async (subId: string, newStatus: Subscription['status']) => {
    if (!profile) return;
    setProcessingId(subId);
    setError('');
    setSuccess('');

    try {
      await db.updateSubscriptionStatus(subId, newStatus);
      
      // Log admin action
      await db.logAdminAction(
        profile.id,
        'ADMIN_UPDATE_SUBSCRIPTION',
        `Admin changed subscription ID ${subId} status to ${newStatus}`
      );

      setSuccess(`Subscription status updated successfully to ${newStatus}!`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Status update failed.');
    } finally {
      setProcessingId(null);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  const filteredSubs = subscriptions.filter(s => 
    s.user_id.toLowerCase().includes(search.toLowerCase()) || 
    s.status.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="text-zinc-400">Loading subscriptions registry...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">Subscriber Registry</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Audit support allocations, cycle renewals, and override subscription access statuses.</p>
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
          <CreditCard className="w-5 h-5 text-emerald-400" />
          Subscription Life Cycles
        </h3>

        {filteredSubs.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
            No subscription records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500">
                  <th className="pb-3">Subscriber ID</th>
                  <th className="pb-3">Plan Details</th>
                  <th className="pb-3">Giving allocation</th>
                  <th className="pb-3">Billing Cycle</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Overrides</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubs.map((sub) => {
                  const isProcessing = processingId === sub.id;
                  return (
                    <tr key={sub.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                      <td className="py-4 font-mono font-semibold text-zinc-500">
                        {sub.user_id.substring(0, 8)}...
                      </td>

                      <td className="py-4">
                        <span className="font-bold text-zinc-200 block capitalize">{sub.plan_type} Plan</span>
                        <span className="text-[9px] text-zinc-500">{formatCurrency(sub.amount)} / period</span>
                      </td>

                      <td className="py-4 font-semibold text-rose-400">
                        {sub.charity_percentage}% Slice
                      </td>

                      <td className="py-4">
                        <span className="text-[9px] text-zinc-550 block">Starts: {new Date(sub.starts_at).toLocaleDateString()}</span>
                        <span className="text-[9px] text-zinc-500 block">Ends: {new Date(sub.ends_at).toLocaleDateString()}</span>
                      </td>

                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          sub.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          sub.status === 'grace_period' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {sub.status}
                        </span>
                      </td>

                      <td className="py-4">
                        {isProcessing ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-zinc-500" />
                        ) : (
                          <select
                            value={sub.status}
                            onChange={(e) => handleChangeStatus(sub.id, e.target.value as any)}
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-[10px] text-zinc-300 focus:outline-none"
                          >
                            <option value="active">Active</option>
                            <option value="grace_period">Grace Period</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="expired">Expired</option>
                          </select>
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
