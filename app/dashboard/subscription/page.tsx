'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Payment } from '../../../lib/db';
import { 
  CheckCircle, ShieldAlert, CreditCard, Calendar, RefreshCw, AlertTriangle, History
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SubscriptionBilling() {
  const { profile, subscription, refreshAuth } = useAuth();
  const router = useRouter();
  
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    if (!profile) return;
    try {
      const allPayments = await db.getPayments();
      setPayments(allPayments.filter(p => p.user_id === profile.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile]);

  const handleCancelSub = async () => {
    if (!subscription) return;
    if (!confirm('Are you sure you want to cancel your monthly subscription? You will lose entry into drawings once your current cycle ends.')) return;
    
    setProcessing(true);
    setError('');
    setSuccess('');

    try {
      await db.updateSubscriptionStatus(subscription.id, 'cancelled', { cancelled_at: new Date().toISOString() });
      await refreshAuth();
      setSuccess('Subscription cancelled successfully. You will remain in grace period until the end of your billing cycle.');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel subscription.');
    } finally {
      setProcessing(false);
    }
  };

  const handleRenewSub = async () => {
    if (!subscription) return;
    setProcessing(true);
    setError('');
    setSuccess('');

    try {
      await db.updateSubscriptionStatus(subscription.id, 'active', { cancelled_at: undefined });
      await refreshAuth();
      setSuccess('Subscription plan renewed! Your billing cycle is active.');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to renew subscription.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading billing controller...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Subscription & Billing</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Manage your active plans, payment history, and cycle renewals.</p>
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
        {/* Left Column: Plan Control */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active plan status */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              Active Plan Status
            </h3>

            {!subscription ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 text-xs text-rose-400">
                  You do not possess an active subscription.
                </div>
                <button
                  onClick={() => router.push('/pricing')}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs text-center"
                >
                  Explore Premium Plans
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Billing Cycle Plan</span>
                    <span className="text-xl font-extrabold text-white capitalize">{subscription.plan_type} Supporter</span>
                    <span className="text-zinc-400 text-xs block mt-1">{formatCurrency(subscription.amount)} / period</span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Status Code</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                        subscription.status === 'active' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {subscription.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-t border-zinc-900 pt-6">
                  <div>
                    <span className="text-zinc-500 block">Cycle Start Date</span>
                    <span className="font-semibold text-zinc-300">
                      {new Date(subscription.starts_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Cycle Renewal Date</span>
                    <span className="font-semibold text-zinc-300">
                      {new Date(subscription.ends_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {subscription.cancelled_at && (
                  <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/15 flex gap-2 text-xs text-amber-400">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <span>Your plan is set to cancel at the end of the billing cycle on {new Date(subscription.ends_at).toLocaleDateString()}. Renew now to avoid losing lottery draw entries.</span>
                  </div>
                )}

                {/* Cancel/Renew simulation trigger */}
                <div className="border-t border-zinc-900 pt-6 flex justify-end gap-3">
                  {subscription.status === 'cancelled' ? (
                    <button
                      onClick={handleRenewSub}
                      disabled={processing}
                      className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-xs cursor-pointer shadow transition-colors"
                    >
                      {processing ? 'Processing...' : 'Reactivate Subscription'}
                    </button>
                  ) : (
                    <button
                      onClick={handleCancelSub}
                      disabled={processing}
                      className="px-6 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 text-xs font-bold cursor-pointer transition-colors"
                    >
                      {processing ? 'Processing...' : 'Cancel Subscription'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payment history */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <History className="w-5 h-5 text-zinc-400" />
              Simulated Payments History
            </h3>

            {payments.length === 0 ? (
              <div className="text-center py-6 text-zinc-600 text-xs italic">
                No billing transactions recorded.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Charge ID</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                        <td className="py-3 font-semibold text-zinc-500">
                          {p.stripe_charge_id}
                        </td>
                        <td className="py-3 capitalize text-zinc-300">
                          {p.type}
                        </td>
                        <td className="py-3 font-bold text-white">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="py-3 text-zinc-500">
                          {new Date(p.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-emerald-500/10 text-emerald-400 uppercase tracking-wider">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Cards info */}
        <div className="space-y-8">
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-zinc-400" />
              Simulated Card info
            </h3>
            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-850 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-zinc-300 block">Stripe Test Card</span>
                <span className="text-zinc-500 text-[10px]">•••• •••• •••• 4242</span>
              </div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase">Visa</span>
            </div>
            <p className="text-[10px] text-zinc-500 leading-relaxed">
              Stripe billing integration uses mock data mappings. Your test account is assigned a simulated Stripe customer ID for payment triggers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
