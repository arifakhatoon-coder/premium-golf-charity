'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../lib/AuthContext';
import { db, Score, Charity, Winner, Notification } from '../../lib/db';
import { 
  Trophy, Heart, Calendar, Activity, ShieldCheck, Mail, ArrowRight, Bell, CheckCircle, Clock
} from 'lucide-react';

export default function Dashboard() {
  const { profile, subscription, refreshAuth } = useAuth();
  const [scores, setScores] = useState<Score[]>([]);
  const [charity, setCharity] = useState<Charity | null>(null);
  const [winnings, setWinnings] = useState<Winner[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    if (!profile) return;
    try {
      const userScores = await db.getScores(profile.id);
      setScores(userScores);

      if (subscription) {
        const c = await db.getCharityById(subscription.charity_id);
        setCharity(c);
      }

      const wins = await db.getWinnersByUserId(profile.id);
      setWinnings(wins);

      const notifs = await db.getNotifications(profile.id);
      setNotifications(notifs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [profile, subscription]);

  const handleMarkRead = async (notifId: string) => {
    await db.markNotificationRead(notifId);
    if (profile) {
      const notifs = await db.getNotifications(profile.id);
      setNotifications(notifs);
    }
  };

  const totalPrizeAmount = winnings
    .filter(w => w.status === 'Approved' || w.status === 'Paid')
    .reduce((sum, w) => sum + w.prize_amount, 0);

  const activeWins = winnings.filter(w => w.status === 'Pending' || w.status === 'Approved');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading overview parameters...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header Greeting */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Welcome Back, {profile?.name}</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Here is a quick overview of your Stableford scores, contributions, and winnings.</p>
      </div>

      {/* KPI Ticker Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Subscription */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Billing Plan</span>
            <span className="text-sm font-bold text-white capitalize">{subscription?.plan_type || 'No Plan'}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ml-1.5 inline-block uppercase tracking-wider ${
              subscription?.status === 'active' 
                ? 'bg-emerald-500/15 text-emerald-400' 
                : 'bg-rose-500/15 text-rose-400'
            }`}>
              {subscription?.status || 'inactive'}
            </span>
          </div>
        </div>

        {/* Metric 2: Golf Scores count */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Logged Scores</span>
            <span className="text-sm font-extrabold text-white">{scores.length} / 5</span>
            <span className="text-[9px] text-zinc-500 block">Rolling History Limit</span>
          </div>
        </div>

        {/* Metric 3: Total Winnings */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Total Winnings</span>
            <span className="text-sm font-extrabold text-white">{formatCurrency(totalPrizeAmount)}</span>
            {activeWins.length > 0 && (
              <span className="text-[9px] text-amber-400 block animate-pulse">{activeWins.length} pending claims</span>
            )}
          </div>
        </div>

        {/* Metric 4: Charity Contribution percentage */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-850 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Charity Slice</span>
            <span className="text-sm font-extrabold text-white">{subscription?.charity_percentage || 10}%</span>
            <span className="text-[9px] text-zinc-500 block truncate max-w-[120px]">
              Supporting {charity?.name || 'Loading...'}
            </span>
          </div>
        </div>
      </div>

      {/* Main dashboard columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Scores & Charity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Golf Scores Widget */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-bold text-white text-md">Latest Golf Scores</h3>
                <p className="text-[10px] text-zinc-500">Your rolling history (maximum 5 stored)</p>
              </div>
              <Link
                href="/dashboard/scores"
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Scores</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {scores.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl">
                No Stableford scores logged yet. Add your first score to qualify for draws!
              </div>
            ) : (
              <div className="space-y-3">
                {scores.map((score, idx) => (
                  <div
                    key={score.id}
                    className="flex justify-between items-center p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-850 hover:bg-zinc-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-zinc-500 w-4">#{idx + 1}</span>
                      <div>
                        <span className="text-xs text-zinc-300 font-semibold">Stableford Performance</span>
                        <p className="text-[10px] text-zinc-500">{score.score_date}</p>
                      </div>
                    </div>
                    <span className="text-lg font-extrabold text-white bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-lg">
                      {score.score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Charity Spotlight Progress */}
          {charity && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-white text-md">Supporting Charity Campaign</h3>
                  <p className="text-[10px] text-zinc-500">A portion of your monthly billing is routed here</p>
                </div>
                <Link
                  href="/dashboard/charity"
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span>Adjust Allocation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-center">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-850 shrink-0">
                  <img
                    src={charity.logo_url}
                    alt={charity.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 w-full space-y-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">{charity.name}</h4>
                    <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
                      {charity.description}
                    </p>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                      <span>Goal: {formatCurrency(charity.target_amount)}</span>
                      <span>Raised: {formatCurrency(charity.raised_amount)}</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-1">
                      <div
                        className="bg-emerald-500 h-1 rounded-full"
                        style={{ width: `${Math.min(100, (charity.raised_amount / charity.target_amount) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Notifications & Info */}
        <div className="space-y-8">
          {/* Notifications Panel */}
          <div className="glass-panel p-6 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Bell className="w-4.5 h-4.5 text-emerald-400" />
              Notifications
            </h3>

            {notifications.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 text-xs italic">
                No recent system notifications.
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      notif.is_read 
                        ? 'bg-zinc-900/20 border-zinc-850/50 text-zinc-400' 
                        : 'bg-emerald-500/5 border-emerald-500/20 text-zinc-200'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-bold text-xs">{notif.title}</h4>
                      {!notif.is_read && (
                        <button
                          onClick={() => handleMarkRead(notif.id)}
                          className="text-[9px] text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] leading-relaxed">{notif.message}</p>
                    <span className="text-[8px] text-zinc-500 block mt-2">
                      {new Date(notif.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Next Draw Calendar widget */}
          <div className="glass-panel p-6 rounded-3xl border-zinc-850 space-y-4">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-emerald-400" />
              Draw Participation
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              If your logged scores match 3, 4, or 5 numbers in the next drawing, you will qualify to split the monthly pools! Draws occur automatically on the 30th of every month.
            </p>
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850 flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400" />
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Upcoming Draw Date</span>
                <span className="text-xs font-bold text-zinc-300">July 30, 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
