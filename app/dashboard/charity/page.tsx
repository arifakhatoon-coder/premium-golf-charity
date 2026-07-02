'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Charity, Donation } from '../../../lib/db';
import { 
  Heart, Sliders, RefreshCw, CheckCircle, ShieldAlert, DollarSign, Gift, Trophy, ArrowRight
} from 'lucide-react';

export default function CharitySettings() {
  const { profile, subscription, refreshAuth } = useAuth();
  
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedCharityId, setSelectedCharityId] = useState('');
  const [charityPercentage, setCharityPercentage] = useState(10);
  const [donations, setDonations] = useState<Donation[]>([]);
  
  const [donationAmount, setDonationAmount] = useState('25');
  const [loading, setLoading] = useState(true);
  const [savingPercentage, setSavingPercentage] = useState(false);
  const [submittingDonation, setSubmittingDonation] = useState(false);
  const [success, setSuccess] = useState('');
  const [donationSuccess, setDonationSuccess] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    if (!profile) return;
    try {
      const list = await db.getCharities();
      setCharities(list);

      const allDonations = await db.getDonations();
      setDonations(allDonations.filter(d => d.user_id === profile.id));

      if (subscription) {
        setSelectedCharityId(subscription.charity_id);
        setCharityPercentage(Number(subscription.charity_percentage));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile, subscription]);

  const handleUpdatePercentage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscription || !profile) return;
    setSavingPercentage(true);
    setSuccess('');
    setError('');

    if (charityPercentage < 10 || charityPercentage > 100) {
      setError('Charity allocation slice must be strictly between 10% and 100%.');
      setSavingPercentage(false);
      return;
    }

    try {
      // API or db direct wrapper
      await db.updateSubscriptionStatus(subscription.id, subscription.status, {
        charity_percentage: Number(charityPercentage),
        charity_id: selectedCharityId
      });
      await refreshAuth();
      setSuccess('Giving settings saved successfully. Future billings will reflect this allocation.');
    } catch (err: any) {
      setError(err.message || 'Failed to update settings.');
    } finally {
      setSavingPercentage(false);
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !selectedCharityId) return;
    setSubmittingDonation(true);
    setDonationSuccess(false);
    setError('');

    const amt = Number(donationAmount);
    if (!donationAmount || amt <= 0) {
      setError('Please enter a valid donation amount.');
      setSubmittingDonation(false);
      return;
    }

    try {
      await db.createDonation({
        user_id: profile.id,
        charity_id: selectedCharityId,
        amount: amt,
        status: 'completed'
      });
      setDonationSuccess(true);
      setDonationAmount('25');
      loadData();
      await refreshAuth();
    } catch (err: any) {
      setError(err.message || 'Donation failed.');
    } finally {
      setSubmittingDonation(false);
    }
  };

  const selectedCharity = charities.find(c => c.id === selectedCharityId);

  // Calculate lifetime giving
  const totalOneTimeDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  
  // Estimate subscription contributions: total paid * charity percentage
  const subscriptionPayments = subscription 
    ? donations.length // Using mock payments estimation or direct payments query
    : 0; 
  // Let's query payments directly from db for accurate total
  const [lifetimeSubscriptionGiving, setLifetimeSubscriptionGiving] = useState(0);

  useEffect(() => {
    async function loadPayments() {
      if (!profile) return;
      const paymentsList = await db.getPayments();
      let totalSubGiving = 0;
      paymentsList.forEach(p => {
        if (p.user_id === profile.id && p.status === 'completed' && p.type === 'subscription') {
          const subPercentage = subscription ? subscription.charity_percentage : 10;
          totalSubGiving += (p.amount * subPercentage) / 100;
        }
      });
      setLifetimeSubscriptionGiving(Number(totalSubGiving.toFixed(2)));
    }
    loadPayments();
  }, [profile, subscription, donations]);

  const totalLifetimeGiving = lifetimeSubscriptionGiving + totalOneTimeDonations;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading giving controller...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Charity Settings</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Manage your philanthropy target, voluntary percentage slice, and one-time giving options.</p>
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

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Lifetime Contributions</span>
          <span className="text-xl font-extrabold text-rose-400">{formatCurrency(totalLifetimeGiving)}</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Subscription Slices</span>
          <span className="text-xl font-bold text-zinc-300">{formatCurrency(lifetimeSubscriptionGiving)}</span>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-zinc-850">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">One-Time Donations</span>
          <span className="text-xl font-bold text-zinc-300">{formatCurrency(totalOneTimeDonations)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: allocation settings & campaigns */}
        <div className="lg:col-span-2 space-y-8">
          {/* Slider and selector settings */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-400" />
              Adjust Subscription Giving
            </h3>

            {!subscription ? (
              <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 text-xs text-rose-400">
                You must possess an active subscription plan to adjust allocation percentages.
              </div>
            ) : (
              <form onSubmit={handleUpdatePercentage} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Charity Partner
                    </label>
                    <select
                      value={selectedCharityId}
                      onChange={(e) => setSelectedCharityId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                    >
                      {charities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex justify-between">
                      <span>Allocation Slice</span>
                      <span className="text-emerald-400 font-bold">{charityPercentage}%</span>
                    </label>
                    <div className="flex items-center gap-3 mt-3">
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={charityPercentage}
                        onChange={(e) => setCharityPercentage(Number(e.target.value))}
                        className="w-full accent-emerald-500 bg-zinc-800 rounded-lg appearance-none h-1.5 cursor-pointer"
                      />
                    </div>
                    <span className="text-[10px] text-zinc-500 block mt-2">
                      10% minimum is mandated by platform rules.
                    </span>
                  </div>
                </div>

                {selectedCharity && (
                  <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-850 flex gap-4 items-center">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-zinc-950 border border-zinc-800">
                      <img src={selectedCharity.logo_url} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-white">{selectedCharity.name}</h4>
                      <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1">{selectedCharity.description}</p>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingPercentage}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-sm transition-all cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  {savingPercentage ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                  <span>Save Giving Allocation</span>
                </button>
              </form>
            )}
          </div>

          {/* Donation History table */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Gift className="w-5 h-5 text-zinc-400" />
              One-Time Donation History
            </h3>

            {donations.length === 0 ? (
              <div className="text-center py-8 text-zinc-600 text-xs italic">
                No direct donations recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Charity Recipient</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((d) => {
                      const ch = charities.find(c => c.id === d.charity_id);
                      return (
                        <tr key={d.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                          <td className="py-3 font-semibold text-zinc-200">
                            {ch ? ch.name : 'Unknown Campaign'}
                          </td>
                          <td className="py-3 text-rose-400 font-bold">
                            {formatCurrency(d.amount)}
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 uppercase tracking-wider">
                              {d.status}
                            </span>
                          </td>
                          <td className="py-3 text-zinc-500">
                            {new Date(d.created_at).toLocaleDateString()}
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

        {/* Right column: Direct Donation form */}
        <div className="space-y-8">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Gift className="w-5 h-5 text-rose-500" />
              Direct Support
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-6">
              Make an independent one-time donation to your currently active charity campaign. This contribution is completely outside standard draws.
            </p>

            {donationSuccess ? (
              <div className="text-center py-6 space-y-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 p-4">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-white text-xs">Donation Completed!</h4>
                <p className="text-[10px] text-zinc-500">
                  Thank you. Your one-time donation has been successfully logged.
                </p>
                <button
                  onClick={() => setDonationSuccess(false)}
                  className="text-[10px] text-emerald-400 hover:underline cursor-pointer font-bold"
                >
                  Make Another Contribution
                </button>
              </div>
            ) : (
              <form onSubmit={handleDonate} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Contribution Amount (USD)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      required
                      value={donationAmount}
                      onChange={(e) => setDonationAmount(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-8 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                    <DollarSign className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingDonation}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-sm shadow transition-all cursor-pointer text-center"
                >
                  {submittingDonation ? 'Processing...' : 'Donate Now'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
