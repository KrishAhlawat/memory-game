/**
 * Profile Page
 * User profile with game history and statistics
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentUser, supabase } from '@/lib/supabaseClient';
import { getUserStats } from '@/lib/analytics';
import { formatTime, formatDate, getRelativeTime } from '@/lib/timeUtils';
import type { GameRecord, UserProfile } from '@/lib/types';

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [games, setGames] = useState<GameRecord[]>([]);
  const [stats, setStats] = useState<{
    gamesPlayed: number;
    gamesCompleted: number;
    bestGame: { moves: number; time: number; size: string } | null;
    avgCompletionTime: number | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        setLoading(false);
        return;
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single();

      if (profile) {
        setUser(profile as UserProfile);
      }

      // Fetch user's games
      const { data: userGames } = await supabase
        .from('games')
        .select('*')
        .eq('owner', currentUser.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (userGames) {
        setGames(userGames as GameRecord[]);
      }

      // Fetch stats
      const userStats = await getUserStats(currentUser.id);
      if (userStats) {
        setStats(userStats);
      }

      setLoading(false);
    };

    loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-4 border-accent border-t-transparent animate-spin mx-auto" />
          <p className="text-neutral-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-6">
          <div className="h-16 w-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto">
            <svg className="h-8 w-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Sign in to view your profile</h2>
            <p className="text-neutral-600">Track your game history, statistics, and saved games</p>
          </div>
          <Link
            href="/auth/signin"
            className="
              inline-block px-6 py-3 bg-accent text-white rounded-lg font-medium
              hover:bg-accent-hover transition-all duration-200 shadow-sm hover:shadow-md
            "
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-card p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-accent flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {user.display_name?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase() || '?'}
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-neutral-900">{user.display_name || user.username}</h1>
                <p className="text-sm text-neutral-600">Member since {formatDate(user.created_at)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-card p-6">
              <p className="text-sm text-neutral-600 font-medium mb-1">Games Played</p>
              <p className="text-3xl font-bold text-neutral-900">{stats.gamesPlayed}</p>
            </div>
            <div className="bg-white rounded-lg shadow-card p-6">
              <p className="text-sm text-neutral-600 font-medium mb-1">Completed</p>
              <p className="text-3xl font-bold text-accent">{stats.gamesCompleted}</p>
            </div>
            <div className="bg-white rounded-lg shadow-card p-6">
              <p className="text-sm text-neutral-600 font-medium mb-1">Best Score</p>
              <p className="text-3xl font-bold text-neutral-900">
                {stats.bestGame ? `${stats.bestGame.moves}` : '—'}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {stats.bestGame ? `in ${formatTime(stats.bestGame.time)}` : 'No completed games yet'}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-card p-6">
              <p className="text-sm text-neutral-600 font-medium mb-1">Avg Time</p>
              <p className="text-3xl font-bold text-neutral-900">
                {stats.avgCompletionTime ? formatTime(stats.avgCompletionTime) : '—'}
              </p>
            </div>
          </div>
        )}

        {/* Game History */}
        <div className="bg-white rounded-lg shadow-card p-6">
          <h2 className="text-xl font-bold text-neutral-900 mb-4">Recent Games</h2>

          {games.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-neutral-600 mb-4">No games yet</p>
              <Link
                href="/game"
                className="inline-block px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent-hover transition-colors"
              >
                Start Playing
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {games.map((game) => (
                <div
                  key={game.id}
                  className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:border-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-neutral-900">{game.name || 'Untitled Game'}</h3>
                      <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 text-xs rounded font-medium">
                        {game.size}
                      </span>
                      {game.is_completed && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded font-medium">
                          Completed
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-neutral-600">
                      {game.moves} moves · {formatTime(game.elapsed_seconds)} · {getRelativeTime(game.created_at)}
                    </p>
                  </div>

                  {!game.is_completed && (
                    <Link
                      href="/game"
                      className="px-4 py-2 text-sm bg-accent/10 text-accent rounded-lg font-medium hover:bg-accent hover:text-white transition-colors"
                    >
                      Resume
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
