'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../lib/AuthContext';
import { db, Charity } from '../../../lib/db';
import { 
  Heart, Plus, Edit2, Trash2, CheckCircle, ShieldAlert, Sparkles, Target
} from 'lucide-react';

export default function AdminCharities() {
  const { profile } = useAuth();
  
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create / Edit Form States
  const [editingCharity, setEditingCharity] = useState<Charity | null>(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [impactText, setImpactText] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [featured, setFeatured] = useState(false);

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    try {
      const list = await db.getCharities();
      setCharities(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartEdit = (c: Charity) => {
    setEditingCharity(c);
    setName(c.name);
    setDescription(c.description);
    setLogoUrl(c.logo_url || '');
    setImpactText(c.impact_text);
    setTargetAmount(c.target_amount.toString());
    setFeatured(c.featured || false);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setEditingCharity(null);
    setName('');
    setDescription('');
    setLogoUrl('');
    setImpactText('');
    setTargetAmount('');
    setFeatured(false);
  };

  const handleSaveCharity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setProcessing(true);
    setError('');
    setSuccess('');

    if (!name || !description || !impactText || !targetAmount) {
      setError('Please fill in all required fields.');
      setProcessing(false);
      return;
    }

    try {
      if (editingCharity) {
        // Edit flow
        await db.updateCharity(editingCharity.id, {
          name,
          description,
          logo_url: logoUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=200&h=200&fit=crop',
          impact_text: impactText,
          target_amount: Number(targetAmount),
          featured: !!featured
        });
        await db.logAdminAction(profile.id, 'EDIT_CHARITY', `Admin edited charity ID ${editingCharity.id} (${name})`);
        setSuccess('Charity campaign updated successfully!');
      } else {
        // Create flow
        await db.createCharity({
          name,
          description,
          logo_url: logoUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=200&h=200&fit=crop',
          featured: !!featured,
          impact_text: impactText,
          impact_value_per_dollar: 1.0,
          target_amount: Number(targetAmount),
          raised_amount: 0.00,
          events: [],
          gallery_images: []
        });
        await db.logAdminAction(profile.id, 'CREATE_CHARITY', `Admin created charity campaign (${name})`);
        setSuccess('New charity partner registered successfully!');
      }
      handleCancelEdit();
      loadData();
    } catch (err: any) {
      setError(err.message || 'Operation failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async (charityId: string, charityName: string) => {
    if (!profile) return;
    if (!confirm(`Are you sure you want to delete charity partner: ${charityName}? This cannot be undone.`)) return;

    try {
      await db.deleteCharity(charityId);
      await db.logAdminAction(profile.id, 'DELETE_CHARITY', `Admin deleted charity ID ${charityId} (${charityName})`);
      setSuccess('Charity partner removed successfully.');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Deletion failed.');
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
  };

  if (loading) {
    return <div className="text-zinc-400">Loading campaign configs...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-outfit">Charity Partnerships</h1>
        <p className="text-xs sm:text-sm text-zinc-400">Register new charity campaigns, allocate spotlights, and verify goals.</p>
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
        {/* Left Column: campaigns directory listings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" />
              Charity Partners List
            </h3>

            <div className="space-y-4">
              {charities.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-850 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-zinc-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-zinc-950 border border-zinc-800">
                      <img src={c.logo_url} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-zinc-200 text-sm">{c.name}</span>
                        {c.featured && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 uppercase tracking-wider">
                            Spotlight
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1 line-clamp-1 max-w-[320px]">
                        {c.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between sm:justify-end">
                    <div className="text-left sm:text-right">
                      <span className="text-[9px] text-zinc-550 block">Target: {formatCurrency(c.target_amount)}</span>
                      <span className="text-[9px] text-rose-400 block font-semibold">Raised: {formatCurrency(c.raised_amount)}</span>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleStartEdit(c)}
                        className="p-2 rounded bg-zinc-900 border border-zinc-800 hover:text-white cursor-pointer"
                        title="Edit Campaign"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        className="p-2 rounded bg-zinc-900 border border-zinc-850 hover:text-rose-400 cursor-pointer"
                        title="Delete Partner"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Add / edit form */}
        <div className="space-y-8">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border-zinc-850">
            <h3 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              {editingCharity ? <Edit2 className="w-5 h-5 text-amber-400" /> : <Plus className="w-5 h-5 text-emerald-400" />}
              {editingCharity ? 'Modify Partner Campaign' : 'Register New Partner'}
            </h3>

            <form onSubmit={handleSaveCharity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Campaign Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SaveThePlanet"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Logo / Profile Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Description / Pitch
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain the charitable campaign mission..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Target Amount Goal (USD)
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 50000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Giving Metric Impact Copy (per $1)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. provides 3 hot meals"
                  value={impactText}
                  onChange={(e) => setImpactText(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center gap-2 p-1">
                <input
                  id="featured-check"
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="featured-check" className="text-xs text-zinc-300 font-semibold cursor-pointer">
                  Feature / Spotlight on Landing Page
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={processing}
                  className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-extrabold text-xs cursor-pointer text-center"
                >
                  {editingCharity ? 'Save Campaign' : 'Register Partner'}
                </button>
                {editingCharity && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-white font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
