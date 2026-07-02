import React from 'react';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { Shield, Sparkles, Heart, Activity, Globe } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">About Our Mission</h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Bridging sports performance and direct global philanthropy using audited subscription technology.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-6">Redefining Philanthropy through Play</h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-4">
              FairWay Impact was conceived out of a simple problem: traditional sports platforms lack emotional connection, and charitable giving lacks interactivity. By creating a premium, SaaS-grade platform, we allow users to direct portions of their subscription fee straight to global environmental and recovery campaigns.
            </p>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              We tie this giving model with competitive golf scoring. Subscribers enter their Stableford scores to play in monthly prize draws. The results are transparent, audited, and completely secure.
            </p>
          </div>

          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-zinc-905 glass-panel flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm mb-1">Global Scale impact</h3>
                <p className="text-xs text-zinc-400">Our charities restore forests, deploy clean water systems, and feed children globally.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-905 glass-panel flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm mb-1">Voluntary Percentage Slide</h3>
                <p className="text-xs text-zinc-400">Increase your monthly contribution portion up to 100% to maximize tax deductions and philanthropic outreach.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-905 glass-panel flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm mb-1">Audited Financial Safety</h3>
                <p className="text-xs text-zinc-400">Monthly ticket payouts and charity disbursements are checked under administrative oversight to guarantee compliance.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
