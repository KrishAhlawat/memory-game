import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import { GameProvider } from '@/lib/gameContext';

export const metadata: Metadata = {
  title: 'Memory Puzzle Game',
  description: 'A modern, minimalist memory puzzle game built with Next.js and Supabase',
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#3b82f6',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 antialiased">
        <GameProvider>
          <Header />
          <main className="pb-12">{children}</main>
        </GameProvider>
      </body>
    </html>
  );
}
