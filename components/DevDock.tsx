'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/db';
import { Settings, User, Eye, ShieldAlert, LogOut } from 'lucide-react';

export default function DevDock() {
  const { profile, role, switchUser, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !db.isMock) return null;

  const accounts = [
    { name: 'John (Subscriber)', email: 'john@golf.com', role: 'subscriber', icon: User },
    { name: 'Sarah (Subscriber)', email: 'sarah@golf.com', role: 'subscriber', icon: User },
    { name: 'Admin (Control)', email: 'admin@platform.com', role: 'administrator', icon: ShieldAlert },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[9999] font-sans">
      {!expanded ? (
        <button
          onClick={() => setExpanded(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full glass-panel border border-emerald-500/30 hover:border-emerald-500/60 shadow-lg shadow-emerald-950/20 text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer text-sm font-semibold"
        >
          <Settings className="w-4 h-4 animate-spin-slow" />
          <span>Demo Settings</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
        </button>
      ) : (
        <div className="w-80 rounded-2xl glass-panel-glow p-4 shadow-2xl transition-all">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-zinc-100">Mock Environment Switcher</h3>
            </div>
            <button
              onClick={() => setExpanded(false)}
              className="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              Minimize
            </button>
          </div>

          <div className="mb-4">
            <p className="text-xs text-zinc-400 mb-1">Current Active Session:</p>
            {profile ? (
              <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-zinc-200">{profile.name}</h4>
                  <p className="text-[10px] text-zinc-400">{profile.email}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                  role === 'administrator' 
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {role}
                </span>
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-zinc-900/50 border border-zinc-800/50 text-center text-xs text-zinc-500 italic">
                No active session (Public Visitor)
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-xs text-zinc-400 mb-1 font-medium">Quick Sign-in Accounts:</p>
            {accounts.map((acc) => {
              const AccIcon = acc.icon;
              const isActive = profile?.email === acc.email;
              return (
                <button
                  key={acc.email}
                  onClick={async () => {
                    await switchUser(acc.email);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-medium' 
                      : 'bg-zinc-900/40 border border-zinc-800/40 hover:bg-zinc-800/50 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <AccIcon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span>{acc.name}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500">{acc.email}</span>
                </button>
              );
            })}
            
            {profile && (
              <button
                onClick={async () => {
                  await logout();
                }}
                className="w-full flex items-center justify-center gap-2 p-2 mt-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 text-xs font-semibold cursor-pointer transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out (Public Visitor)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
