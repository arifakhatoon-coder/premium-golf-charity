import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../lib/AuthContext';
import DevDock from '../components/DevDock';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'FairWay Impact | Play, Give, Win',
  description: 'A premium fintech-style subscription platform combining golf score tracking, charity fundraising, and monthly prize draws.',
  keywords: ['golf', 'charity', 'subscription', 'prize draws', 'stableford'],
  authors: [{ name: 'Antigravity' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-400">
        <AuthProvider>
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          <DevDock />
        </AuthProvider>
      </body>
    </html>
  );
}
