'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { db, Charity } from '../../lib/db';
import { Search, Heart, Globe, ArrowRight, Filter } from 'lucide-react';

export default function CharitiesDirectory() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'featured'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const list = await db.getCharities();
        setCharities(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredCharities = charities.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterType === 'all' || (filterType === 'featured' && c.featured);
    return matchesSearch && matchesFilter;
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">Charity Directory</h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Explore our verified global charity partners. Search, check their targets, and view project updates.
          </p>
        </div>

        {/* Search and Filters Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10 max-w-3xl mx-auto">
          {/* Search */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search charities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 pl-10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <Search className="w-4.5 h-4.5 text-zinc-500 absolute left-3.5 top-3.5" />
          </div>

          {/* Filters */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                filterType === 'all'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white'
              }`}
            >
              All Partners
            </button>
            <button
              onClick={() => setFilterType('featured')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                filterType === 'featured'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white'
              }`}
            >
              Featured Only
            </button>
          </div>
        </div>

        {/* Grid List */}
        {loading ? (
          <div className="text-center text-zinc-500 py-20">Loading directory...</div>
        ) : filteredCharities.length === 0 ? (
          <div className="text-center text-zinc-500 py-20">No charity matches found. Try modifying your search filter.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredCharities.map((charity) => {
              const progressPct = Math.min(100, (charity.raised_amount / charity.target_amount) * 100);
              return (
                <div
                  key={charity.id}
                  className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between hover:border-zinc-700 transition-all group"
                >
                  <div>
                    {/* Header Image */}
                    <div className="h-44 bg-zinc-900 relative">
                      <img
                        src={charity.logo_url}
                        alt={charity.name}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      {charity.featured && (
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-extrabold uppercase tracking-wider">
                          Featured
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-white mb-2">{charity.name}</h3>
                      <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed mb-6">
                        {charity.description}
                      </p>
                    </div>
                  </div>

                  {/* Meter and CTA */}
                  <div className="p-6 border-t border-zinc-900 bg-zinc-900/10">
                    <div className="flex justify-between text-[10px] text-zinc-400 mb-1.5">
                      <span>Progress</span>
                      <span className="font-semibold text-emerald-400">{progressPct.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-1 mb-4">
                      <div
                        className="bg-emerald-500 h-1 rounded-full"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[10px] mb-4 text-zinc-500">
                      <span>Goal: {formatCurrency(charity.target_amount)}</span>
                      <span>Raised: {formatCurrency(charity.raised_amount)}</span>
                    </div>

                    <Link
                      href={`/charities/${charity.id}`}
                      className="w-full py-2.5 rounded-xl border border-zinc-800 hover:border-emerald-500/35 hover:bg-emerald-500/5 text-zinc-300 hover:text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span>View Full Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
