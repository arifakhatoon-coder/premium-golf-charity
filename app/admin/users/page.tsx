'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Profile, Score } from '../../../lib/db';
import { 
  Users, Search, ShieldAlert, CheckCircle, Edit, Trash2, Calendar, ShieldCheck, AlertCircle
} from 'lucide-react';

export default function UserDirectory() {
  const { profile } = useAuth();
  
  const [users, setUsers] = useState<Profile[]>([]);
  const [search, setSearch] = useState('');
  
  // Selected user scores details
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [selectedUserScores, setSelectedUserScores] = useState<Score[]>([]);
  
  // Edit Score Form
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [editScoreVal, setEditScoreVal] = useState('');
  const [editScoreDate, setEditScoreDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const list = await db.getProfiles();
      setUsers(list.filter(u => u.id !== profile?.id)); // Exclude current admin
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [profile]);

  const handleInspectScores = async (user: Profile) => {
    setSelectedUser(user);
    setEditingScoreId(null);
    setError('');
    setSuccess('');
    try {
      const list = await db.getScores(user.id);
      setSelectedUserScores(list);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSuspend = async (user: Profile) => {
    if (!profile) return;
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    if (!confirm(`Are you sure you want to change status of ${user.name} to ${newStatus}?`)) return;

    setProcessing(true);
    try {
      await db.updateProfile(user.id, { status: newStatus as any });
      await db.logAdminAction(
        profile.id,
        'TOGGLE_USER_STATUS',
        `Admin toggled status of user ${user.id} (${user.email}) to ${newStatus}`
      );
      setSuccess(`User status successfully updated to ${newStatus}.`);
      loadData();
      if (selectedUser?.id === user.id) {
        setSelectedUser({ ...selectedUser, status: newStatus as any });
      }
    } catch (err: any) {
      setError(err.message || 'Status update failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleStartEditScore = (score: Score) => {
    setEditingScoreId(score.id);
    setEditScoreVal(score.score.toString());
    setEditScoreDate(score.score_date);
  };

  const handleUpdateScore = async (scoreId: string) => {
    if (!profile || !selectedUser) return;
    setError('');
    setSuccess('');

    const val = Number(editScoreVal);
    if (val < 1 || val > 45) {
      setError('Stableford score must be strictly between 1 and 45.');
      return;
    }

    try {
      await db.updateScore(scoreId, val, editScoreDate);
      await db.logAdminAction(
        profile.id,
        'ADMIN_EDIT_SCORE',
        `Admin modified score ID ${scoreId} for user ${selectedUser.id} to score: ${val}, date: ${editScoreDate}`
      );
      setSuccess('User score entry modified and audited in system logs.');
      setEditingScoreId(null);
      // Reload scores
      const list = await db.getScores(selectedUser.id);
      setSelectedUserScores(list);
    } catch (err: any) {
      setError(err.message || 'Failed to update score.');
    }
  };

  const handleDeleteScore = async (scoreId: string) => {
    if (!profile || !selectedUser) return;
    if (!confirm('Are you sure you want to delete this subscriber score? It will trigger system-wide audit entries.')) return;
    
    setError('');
    setSuccess('');

    try {
      await db.deleteScore(scoreId);
      await db.logAdminAction(
        profile.id,
        'ADMIN_DELETE_SCORE',
        `Admin deleted score ID ${scoreId} for user ${selectedUser.id}`
      );
      setSuccess('User score deleted and logged in system audits.');
      // Reload scores
      const list = await db.getScores(selectedUser.id);
      setSelectedUserScores(list);
    } catch (err: any) {
      setError(err.message || 'Failed to delete score.');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">User Directory</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Search subscriber profiles, override golf scores, and manage access parameters.</p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2.5 text-xs text-rose-400">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-400">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Users list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            {/* Search */}
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500"
              />
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            </div>

            {filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-zinc-600 text-xs italic">
                No users found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Supporter Details</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">Access status</th>
                      <th className="pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                        <td className="py-3">
                          <span className="font-bold text-zinc-200 block">{u.name}</span>
                          <span className="text-[9px] text-zinc-500">{u.email}</span>
                        </td>
                        <td className="py-3 capitalize text-zinc-300">
                          {u.role}
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                            u.status === 'active' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleInspectScores(u)}
                              className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              Inspect Scores
                            </button>
                            <button
                              onClick={() => handleToggleSuspend(u)}
                              disabled={processing}
                              className="px-2.5 py-1 rounded border border-rose-500/20 text-rose-400 hover:bg-rose-500/5 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              {u.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Score Inspector */}
        <div className="space-y-8">
          {selectedUser ? (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
              <div className="border-b border-zinc-800 pb-4 mb-4">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Inspecting Scores For:</span>
                <h3 className="font-bold text-white text-md mt-0.5">{selectedUser.name}</h3>
                <p className="text-[10px] text-zinc-500">{selectedUser.email}</p>
              </div>

              {selectedUserScores.length === 0 ? (
                <div className="text-center py-6 text-zinc-500 text-xs italic bg-zinc-950/40 rounded-xl">
                  No Stableford scores logged.
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedUserScores.map((score) => {
                    const isEditing = editingScoreId === score.id;
                    return (
                      <div key={score.id} className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-850">
                        {isEditing ? (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                Points (1-45)
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="45"
                                value={editScoreVal}
                                onChange={(e) => setEditScoreVal(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                                Date
                              </label>
                              <input
                                type="date"
                                value={editScoreDate}
                                onChange={(e) => setEditScoreDate(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2 text-xs text-white focus:outline-none"
                              />
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleUpdateScore(score.id)}
                                className="flex-1 py-1 rounded bg-amber-500 text-zinc-950 font-bold text-[10px] cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingScoreId(null)}
                                className="px-3 py-1 rounded bg-zinc-800 text-zinc-400 font-bold text-[10px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-center text-xs">
                            <div>
                              <span className="font-semibold text-zinc-300 block">{score.score} pts</span>
                              <span className="text-[9px] text-zinc-500 flex items-center gap-1 mt-1">
                                <Calendar className="w-3.5 h-3.5" /> {score.score_date}
                              </span>
                            </div>

                            <div className="flex gap-1.5">
                              <button
                                onClick={() => handleStartEditScore(score)}
                                className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteScore(score.id)}
                                className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-450 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-3xl border-zinc-850 text-center py-10">
              <Users className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
              <h4 className="font-bold text-white text-xs">No Supporter Selected</h4>
              <p className="text-[10px] text-zinc-500 max-w-xs mx-auto mt-1">
                Click the &ldquo;Inspect Scores&rdquo; button on any subscriber row to override golf Stableford values or dates.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
