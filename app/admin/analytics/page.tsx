'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, AuditLog, ScoreAudit } from '../../../lib/db';
import { 
  FileText, Activity, ShieldCheck, AlertCircle, Eye, Settings, ShieldAlert
} from 'lucide-react';

export default function AdminAnalyticsLogs() {
  const { profile } = useAuth();
  
  const [adminLogs, setAdminLogs] = useState<AuditLog[]>([]);
  const [scoreLogs, setScoreLogs] = useState<ScoreAudit[]>([]);
  const [activeTab, setActiveTab] = useState<'admin' | 'scores'>('admin');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const audits = await db.getAuditLogs();
      setAdminLogs(audits);

      const scoresAudits = await db.getScoreAuditLogs();
      setScoreLogs(scoresAudits);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <div className="text-zinc-400">Loading audit ledger archives...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">Security & Audit Logs</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Review system audit records, score override trails, and admin operational commands.</p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex gap-2 border-b border-zinc-900 pb-3">
        <button
          onClick={() => setActiveTab('admin')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
            activeTab === 'admin'
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              : 'bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white'
          }`}
        >
          Admin Operations Ledger ({adminLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('scores')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
            activeTab === 'scores'
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              : 'bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white'
          }`}
        >
          Score Modification Audits ({scoreLogs.length})
        </button>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
        {activeTab === 'admin' ? (
          /* Admin operations ledger */
          <div className="space-y-6">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              Administrative Actions Audit Trail
            </h3>

            {adminLogs.length === 0 ? (
              <div className="text-center py-10 text-zinc-600 text-xs italic">
                No administrative actions logged yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Action Command</th>
                      <th className="pb-3">Administrative ID</th>
                      <th className="pb-3">Action Details</th>
                      <th className="pb-3">IP Address</th>
                      <th className="pb-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminLogs.map((log) => (
                      <tr key={log.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                        <td className="py-4 font-bold text-zinc-300">
                          {log.action}
                        </td>
                        <td className="py-4 font-mono text-[10px] text-zinc-550">
                          {log.user_id ? log.user_id.substring(0, 8) + '...' : 'System'}
                        </td>
                        <td className="py-4 text-zinc-400">
                          {log.details}
                        </td>
                        <td className="py-4 font-mono text-[10px] text-zinc-550">
                          {log.ip_address || '127.0.0.1'}
                        </td>
                        <td className="py-4 text-zinc-500">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Score adjustments audits table */
          <div className="space-y-6">
            <h3 className="font-bold text-white text-md flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              Subscriber Score Changes Trail
            </h3>

            {scoreLogs.length === 0 ? (
              <div className="text-center py-10 text-zinc-650 text-xs italic">
                No subscriber scores edited or deleted yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="pb-3">Action</th>
                      <th className="pb-3">User ID</th>
                      <th className="pb-3">Old Value</th>
                      <th className="pb-3">New Value</th>
                      <th className="pb-3">Audited At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scoreLogs.map((log) => (
                      <tr key={log.id} className="border-b border-zinc-850 text-zinc-400 hover:bg-zinc-900/20">
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                            log.action === 'UPDATE' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-4 font-mono text-[10px] text-zinc-550">
                          {log.user_id.substring(0, 8)}...
                        </td>
                        <td className="py-4 text-zinc-400">
                          {log.old_score ? `${log.old_score} pts` : '—'}
                          <span className="text-[9px] text-zinc-550 block">{log.old_score_date}</span>
                        </td>
                        <td className="py-4 text-zinc-200">
                          {log.new_score ? `${log.new_score} pts` : '—'}
                          <span className="text-[9px] text-zinc-550 block">{log.new_score_date || 'deleted'}</span>
                        </td>
                        <td className="py-4 text-zinc-550">
                          {new Date(log.changed_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
