'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PublicHeader from '../../../components/PublicHeader';
import PublicFooter from '../../../components/PublicFooter';
import { db, Charity } from '../../../lib/db';
import { useAuth } from '../../../lib/AuthContext';
import { ArrowLeft, Calendar, MapPin, DollarSign, ShieldAlert, Heart, CheckCircle } from 'lucide-react';

interface Params {
  id: string;
}

export default function CharityDetails({ params }: { params: Promise<Params> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const { profile } = useAuth();
  const [charity, setCharity] = useState<Charity | null>(null);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('25');
  const [donationSuccess, setDonationSuccess] = useState(false);
  const [submittingDonation, setSubmittingDonation] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      const c = await db.getCharityById(id);
      setCharity(c);
      setLoading(false);
    }
    loadData();
  }, [id]);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      // Redirect to login if user not logged in
      router.push(`/login?redirect=/charities/${id}`);
      return;
    }
    if (!donationAmount || Number(donationAmount) <= 0 || !charity) return;

    setSubmittingDonation(true);
    try {
      await db.createDonation({
        user_id: profile.id,
        charity_id: charity.id,
        amount: Number(donationAmount),
        status: 'completed'
      });
      // Refresh charity details raised amount
      const updated = await db.getCharityById(charity.id);
      setCharity(updated);
      setDonationSuccess(true);
      setDonationAmount('25');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingDonation(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
        <PublicHeader />
        <div className="flex-1 flex items-center justify-center text-zinc-400">Loading campaign details...</div>
        <PublicFooter />
      </div>
    );
  }

  if (!charity) {
    return (
      <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
        <PublicHeader />
        <div className="flex-1 flex items-center justify-center text-zinc-400">Charity campaign not found.</div>
        <PublicFooter />
      </div>
    );
  }

  const progressPct = Math.min(100, (charity.raised_amount / charity.target_amount) * 100);
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* Back Link */}
        <Link
          href="/charities"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>

        {/* Hero banner detail */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 relative">
                <img
                  src={charity.logo_url}
                  alt={charity.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{charity.name}</h1>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                  Partner Profile
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white mb-3">About the Organization</h2>
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                {charity.description}
              </p>
            </div>

            {/* Gallery */}
            {charity.gallery_images && charity.gallery_images.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-white mb-4">Project Gallery</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {charity.gallery_images.map((img, idx) => (
                    <div key={idx} className="h-44 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-850">
                      <img
                        src={img}
                        alt="Gallery showcase"
                        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Events */}
            {charity.events && charity.events.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-white mb-4">Upcoming Fundraising Events</h2>
                <div className="space-y-3.5">
                  {charity.events.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-850 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                    >
                      <div>
                        <h4 className="font-bold text-white text-sm">{ev.title}</h4>
                        <span className="text-zinc-400 text-xs flex items-center gap-1.5 mt-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          {ev.location}
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded bg-zinc-800 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        {ev.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar widget: target, raised, donate form */}
          <div className="space-y-6">
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-800 shadow-2xl relative">
              <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
                <Heart className="w-4.5 h-4.5 text-rose-500 fill-rose-500" />
                Campaign Target
              </h3>

              <div className="space-y-4 mb-6">
                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>Fundraising Progress</span>
                    <span className="font-semibold text-emerald-400">{progressPct.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-1.5">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block mb-0.5">Raised So Far</span>
                    <span className="text-lg font-extrabold text-white">
                      {formatCurrency(charity.raised_amount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block mb-0.5">Campaign Goal</span>
                    <span className="text-lg font-bold text-zinc-300">
                      {formatCurrency(charity.target_amount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-semibold text-center mb-6">
                Philanthropic Impact: Every $1 contribution {charity.impact_text}.
              </div>

              {/* Direct Donation Form */}
              <div className="border-t border-zinc-900 pt-6">
                {donationSuccess ? (
                  <div className="text-center py-4 space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="font-bold text-white text-xs">Thank You for Giving!</h4>
                    <p className="text-[10px] text-zinc-500">
                      Your one-time donation of ${donationAmount} has been registered and transferred.
                    </p>
                    <button
                      onClick={() => setDonationSuccess(false)}
                      className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                    >
                      Make Another Contribution
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleDonate} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
                        One-Time Contribution
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          required
                          value={donationAmount}
                          onChange={(e) => setDonationAmount(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-2.5 pl-8 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                        <DollarSign className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingDonation}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-xs shadow transition-all cursor-pointer text-center"
                    >
                      {!profile ? 'Sign In to Donate' : submittingDonation ? 'Processing...' : 'Donate Now'}
                    </button>
                  </form>
                )}
              </div>
            </div>
            
            {!profile && (
              <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 flex gap-2.5 text-[10px] text-rose-400">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>You must be logged in to contribute donations or associate score entries.</span>
              </div>
            )}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
