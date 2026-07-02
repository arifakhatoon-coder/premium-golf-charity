'use client';

import React, { useState } from 'react';
import PublicHeader from '../../components/PublicHeader';
import PublicFooter from '../../components/PublicFooter';
import { HelpCircle, ChevronDown, ChevronUp, ShieldCheck, Trophy, Sparkles } from 'lucide-react';

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How do my golf scores get entered into the lottery draws?',
      a: 'We track your latest 5 Stableford scores. Every month, 5 numbers are selected. We compare your scores with the drawn numbers. If you match 3, 4, or 5 numbers, you win the corresponding prize pool tier.'
    },
    {
      q: 'Why is there a limit of exactly 5 scores?',
      a: 'To keep the competition fair and focused on current performance, we maintain a rolling history of your last 5 scores. When you insert a 6th score, our database automatically discards the oldest entry. Only unique dates are permitted.'
    },
    {
      q: 'What is the Stableford score range?',
      a: 'The allowed Stableford score range is between 1 and 45. Validation is checked in real-time, and any input outside this range is rejected.'
    },
    {
      q: 'How is the prize pool funded?',
      a: 'Exactly 50% of subscriber fees go directly to funding the monthly draws. The prize pool is split: 40% for matching 5 numbers, 35% for matching 4 numbers, and 25% for matching 3 numbers.'
    },
    {
      q: 'What is a jackpot rollover?',
      a: 'If no subscriber matches all 5 numbers in a given month, the 40% jackpot pool rolls over to the next month, increasing the potential winnings for future draws.'
    },
    {
      q: 'What are the random vs. weighted draw modes?',
      a: 'Administrators can configure the draw engine. Random mode is a standard lottery. Weighted mode calculates the frequency of all logged scores from active subscribers and gives higher weights to the most frequent scores, making your golf performance history mathematically linked to the selection pool.'
    },
    {
      q: 'What portion of my fee goes to charity?',
      a: 'When you sign up, you select a charity partner. A minimum of 10% of your subscription goes to them. You can increase this up to 100% at any time inside your dashboard. One-time donations are also supported.'
    },
    {
      q: 'How do I claim a prize if I win?',
      a: 'If you win, you receive an automated dashboard notification. Go to the Winnings panel, upload a screenshot proof of your scores from your golf tracker, and submit it. An administrator will verify the proof and mark it as Paid.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">Frequently Asked Questions</h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Everything you need to know about golf tracking, prize divisions, and charitable contributions.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl overflow-hidden border-zinc-850 hover:border-zinc-800 transition-all"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left text-white hover:text-emerald-400 font-bold transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    {faq.q}
                  </span>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-zinc-400 text-xs sm:text-sm leading-relaxed border-t border-zinc-900 pt-4 bg-zinc-900/20">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
