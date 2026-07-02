'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Score, ScoreAudit } from '../../../lib/db';
import { 
  Plus, Edit2, Trash2, Calendar, ShieldAlert, Award, FileText, CheckCircle, AlertTriangle
} from 'lucide-react';

export default function ManageScores() {
  const { profile, subscription } = useAuth();
  
  const [scores, setScores] = useState<Score[]>([]);
  const [auditLogs, setAuditLogs] = useState<ScoreAudit[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms
  const [newScoreVal, setNewScoreVal] = useState('');
  const [newScoreDate, setNewScoreDate] = useState('');
  const [editingScore, setEditingScore] = useState<Score | null>(null);
  const [editScoreVal, setEditScoreVal] = useState('');
  const [editScoreDate, setEditScoreDate] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    if (!profile) return;
    try {
      const userScores = await db.getScores(profile.id);
      setScores(userScores);

      const allAudits = await db.getScoreAuditLogs();
      setAuditLogs(allAudits.filter(a => a.user_id === profile.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile]);

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError('');
    setSuccess('');

    // Real-time subscription validation on every request
    const sub = await db.getSubscriptionByUserId(profile.id);
    if (!sub || (sub.status !== 'active' && sub.status !== 'grace_period')) {
      setError('Access denied: You must maintain an active subscription to log scores.');
      return;
    }

    const scoreNum = Number(newScoreVal);
    if (scoreNum < 1 || scoreNum > 45) {
      setError('Stableford score must be strictly between 1 and 45.');
      return;
    }

    if (!newScoreDate) {
      setError('Please select a valid date.');
      return;
    }

    // Check duplicate date
    if (scores.some(s => s.score_date === newScoreDate)) {
      setError('A score is already logged for this date. No duplicates allowed.');
      return;
    }

    try {
      await db.addScore(profile.id, scoreNum, newScoreDate);
      setSuccess('Golf score logged successfully. Oldest score removed if database exceeded 5.');
      setNewScoreVal('');
      setNewScoreDate('');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to add score.');
    }
  };

  const handleStartEdit = (score: Score) => {
    setEditingScore(score);
    setEditScoreVal(score.score.toString());
    setEditScoreDate(score.score_date);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingScore(null);
    setEditScoreVal('');
    setEditScoreDate('');
  };

  const handleUpdateScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !editingScore) return;
    setError('');
    setSuccess('');

    const scoreNum = Number(editScoreVal);
    if (scoreNum < 1 || scoreNum > 45) {
      setError('Stableford score must be strictly between 1 and 45.');
      return;
    }

    // Check duplicate date excluding itself
    const otherScores = scores.filter(s => s.id !== editingScore.id);
    if (otherScores.some(s => s.score_date === editScoreDate)) {
      setError('Another score is already recorded for that date.');
      return;
    }

    try {
      await db.updateScore(editingScore.id, scoreNum, editScoreDate);
      setSuccess('Golf score updated and logged in the audit ledger.');
      handleCancelEdit();
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update score.');
    }
  };

  const handleDeleteScore = async (scoreId: string) => {
    if (!confirm('Are you sure you want to delete this score? A record of this action will be saved in the audit ledger.')) return;
    setError('');
    setSuccess('');

    try {
      await db.deleteScore(scoreId);
      setSuccess('Score deleted and logged in the audit ledger.');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete score.');
    }
  };

  const isActiveSub = subscription && (subscription.status === 'active' || subscription.status === 'grace_period');

  if (loading) {
    return <div className="text-zinc-400">Loading scores controller...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Score Management</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Log and verify your Stableford scores (rolling 5 limit, range 1-45).</p>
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
        {/* Left Column: Form & Logs */}
        <div className="lg:col-span-2 space-y-8">
          {/* List rolling 5 scores */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" />
              Active Stableford Scorecard (Rolling 5)
            </h3>

            {scores.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-xs border border-dashed border-zinc-850 rounded-2xl">
                No scores recorded. Log scores below to enter the lottery pool.
              </div>
            ) : (
              <div className="space-y-3">
                {scores.map((score, idx) => (
                  <div
                    key={score.id}
                    className="flex justify-between items-center p-4 rounded-xl bg-zinc-900/50 border border-zinc-850 hover:bg-zinc-900 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-500">#{idx + 1}</span>
                        <span className="text-xs font-bold text-zinc-200">Stableford Points</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                        {score.score_date}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-lg font-extrabold text-white bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
                        {score.score} pts
                      </span>
                      <button
                        onClick={() => handleStartEdit(score)}
                        className="p-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white cursor-pointer"
                        title="Edit Score"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteScore(score.id)}
                        className="p-2 rounded bg-zinc-800 hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                        title="Delete Score"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Logs Widget */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-zinc-400" />
              Score Modification Ledger
            </h3>

            {auditLogs.length === 0 ? (
              <div className="text-center py-6 text-zinc-600 text-xs italic">
                No score edits or deletions have been audited yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Action</th>
                      <th className="pb-3">Old Value</th>
                      <th className="pb-3">New Value</th>
                      <th className="pb-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            log.action === 'UPDATE' ? 'bg-amber-500/15 text-amber-400' : 'bg-rose-500/15 text-rose-400'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3">
                          {log.old_score ? `${log.old_score} pts` : '—'}
                          <span className="text-[9px] text-zinc-500 block">{log.old_score_date}</span>
                        </td>
                        <td className="py-3">
                          {log.new_score ? `${log.new_score} pts` : '—'}
                          <span className="text-[9px] text-zinc-500 block">{log.new_score_date || 'deleted'}</span>
                        </td>
                        <td className="py-3 text-zinc-500">
                          {new Date(log.changed_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Add / Edit Panel */}
        <div className="space-y-8">
          {/* Add score form */}
          {!editingScore ? (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
              <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                Log Score
              </h3>

              {!isActiveSub ? (
                <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 flex gap-2.5 text-xs text-rose-400">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>An active subscription plan is required to submit score inputs.</span>
                </div>
              ) : (
                <form onSubmit={handleAddScore} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Stableford Points (1-45)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="45"
                      required
                      placeholder="e.g. 38"
                      value={newScoreVal}
                      onChange={(e) => setNewScoreVal(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Date of Score Entry
                    </label>
                    <input
                      type="date"
                      required
                      value={newScoreDate}
                      onChange={(e) => setNewScoreDate(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {scores.length >= 5 && (
                    <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 flex gap-2 text-[10px] text-amber-400">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Note: You have reached the 5 score limit. Inserting this score will delete your oldest score.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm shadow-lg shadow-emerald-500/15 transition-all cursor-pointer text-center"
                  >
                    Log Stableford Score
                  </button>
                </form>
              )}
            </div>
          ) : (
            // Edit score form
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850 border-amber-500/30">
              <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-amber-400" />
                Modify Score Entry
              </h3>

              <form onSubmit={handleUpdateScore} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Stableford Points (1-45)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="45"
                    required
                    value={editScoreVal}
                    onChange={(e) => setEditScoreVal(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Date of Score Entry
                  </label>
                  <input
                    type="date"
                    required
                    value={editScoreDate}
                    onChange={(e) => setEditScoreDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer text-center"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
