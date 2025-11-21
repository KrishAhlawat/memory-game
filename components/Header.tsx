/**
 * Header Component
 * 
 * Top navigation with logo, auth status, and user menu
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase, getCurrentUser, signOut } from '@/lib/supabaseClient';
import type { User } from '@supabase/supabase-js';

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Get initial user
    getCurrentUser().then((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setMenuOpen(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            </div>
            <span className="text-lg font-bold text-neutral-900">Memory Puzzle</span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-4">
            <Link
              href="/game"
              className="text-sm font-medium text-neutral-600 hover:text-accent transition-colors"
            >
              Play
            </Link>

            {user && (
              <Link
                href="/profile"
                className="text-sm font-medium text-neutral-600 hover:text-accent transition-colors"
              >
                Profile
              </Link>
            )}

            {/* Auth Section */}
            {loading ? (
              <div className="h-8 w-8 rounded-full bg-neutral-100 animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="
                    flex items-center gap-2 px-3 py-1.5 rounded-lg
                    bg-neutral-100 hover:bg-neutral-200 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                  "
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                >
                  <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {user.email?.[0].toUpperCase()}
                    </span>
                  </div>
                  <svg
                    className={`h-4 w-4 text-neutral-600 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 animate-slideDown">
                    <div className="p-3 border-b border-neutral-100">
                      <p className="text-sm font-medium text-neutral-900 truncate">{user.email}</p>
                    </div>
                    <div className="p-1">
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
                      >
                        Your Profile
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/signin"
                className="
                  px-4 py-1.5 bg-accent text-white rounded-lg text-sm font-medium
                  hover:bg-accent-hover transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                "
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </div>

      {/* Backdrop for mobile menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </header>
  );
}
