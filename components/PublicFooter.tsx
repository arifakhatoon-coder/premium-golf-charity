import React from 'react';
import Link from 'next/link';
import { Sparkles, Heart, Shield, Mail, Globe } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-16 pb-8 text-zinc-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand details */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-md tracking-tight text-white">
                FAIRWAY IMPACT
              </span>
            </Link>
            <p className="text-xs leading-relaxed">
              We leverage the sport of golf to run a modern, transparent subscription model that directs funds straight to high-impact charities, rewarding performance and benevolence.
            </p>
            <div className="flex items-center gap-2 text-[10px] bg-zinc-900/60 border border-zinc-800 p-2 rounded-lg text-emerald-400 font-semibold w-fit">
              <Shield className="w-3.5 h-3.5" />
              <span>100% Audited Payouts & Contributions</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/charities" className="hover:text-emerald-400 transition-colors">
                  Charities Directory
                </Link>
              </li>
              <li>
                <Link href="/draw-info" className="hover:text-emerald-400 transition-colors">
                  Lottery & Draw Info
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-emerald-400 transition-colors">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-emerald-400 transition-colors">
                  About the Mission
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Info */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Trust & Legal</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/faq" className="hover:text-emerald-400 transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-400 transition-colors">
                  Support & Contact
                </Link>
              </li>
              <li>
                <span className="text-zinc-500">Terms of Service</span>
              </li>
              <li>
                <span className="text-zinc-500">Privacy Policy</span>
              </li>
            </ul>
          </div>

          {/* Newsletter / Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Stay Connected</h4>
            <p className="text-xs mb-3">Subscribe to updates on charity campaigns and draw dates.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                className="bg-zinc-900 border border-zinc-850 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/80 flex-1"
              />
              <button className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer transition-colors">
                Join
              </button>
            </div>
            <div className="flex gap-3 mt-4 text-zinc-500">
              <Mail className="w-4 h-4 hover:text-white cursor-pointer" />
              <Globe className="w-4 h-4 hover:text-white cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Bottom footer */}
        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
          <p>© 2026 FairWay Impact. All rights reserved. Registered Charity Partner Platform.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for global ecological & social recovery.
          </p>
        </div>
      </div>
    </footer>
  );
}
