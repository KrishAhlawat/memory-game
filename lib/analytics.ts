/**
 * Analytics Utilities
 * 
 * Functions for tracking game events and user interactions
 */

import { supabase } from './supabaseClient';
import type { TrackEventPayload } from './types';

/**
 * Generate a session ID for tracking multiple games in one session
 */
export function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Track a game event
 * 
 * @param payload - Event data to track
 * @returns Promise that resolves when event is tracked
 */
export async function trackEvent(payload: TrackEventPayload): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from('game_events').insert({
      user_id: user?.id || null,
      game_id: payload.gameId || null,
      event_type: payload.eventType,
      session_id: payload.sessionId || null,
      payload: payload.payload || null,
    });

    if (error) {
      console.error('Failed to track event:', error);
    }
  } catch (err) {
    console.error('Error tracking event:', err);
  }
}

/**
 * Track game start event
 */
export async function trackGameStarted(
  gameId: string,
  sessionId: string,
  gridSize: string
): Promise<void> {
  await trackEvent({
    eventType: 'game_started',
    gameId,
    sessionId,
    payload: { gridSize },
  });
}

/**
 * Track game completion event
 */
export async function trackGameCompleted(
  gameId: string,
  sessionId: string,
  moves: number,
  elapsedSeconds: number
): Promise<void> {
  await trackEvent({
    eventType: 'game_completed',
    gameId,
    sessionId,
    payload: { moves, elapsed_seconds: elapsedSeconds },
  });
}

/**
 * Track game save event
 */
export async function trackGameSaved(gameId: string, sessionId: string): Promise<void> {
  await trackEvent({
    eventType: 'game_saved',
    gameId,
    sessionId,
  });
}

/**
 * Track game resume event
 */
export async function trackGameResumed(gameId: string, sessionId: string): Promise<void> {
  await trackEvent({
    eventType: 'game_resumed',
    gameId,
    sessionId,
  });
}

/**
 * Track tile flip event (optional - can be noisy)
 */
export async function trackTileFlip(
  gameId: string,
  sessionId: string,
  tileId: string
): Promise<void> {
  await trackEvent({
    eventType: 'tile_flip',
    gameId,
    sessionId,
    payload: { tile_id: tileId },
  });
}

/**
 * Track match found event
 */
export async function trackMatchFound(
  gameId: string,
  sessionId: string,
  matchCount: number
): Promise<void> {
  await trackEvent({
    eventType: 'match_found',
    gameId,
    sessionId,
    payload: { match_count: matchCount },
  });
}

/**
 * Track image upload event
 */
export async function trackImageUploaded(imageId: string, fileSize: number): Promise<void> {
  await trackEvent({
    eventType: 'image_uploaded',
    payload: { image_id: imageId, file_size: fileSize },
  });
}

/**
 * Get user's game statistics
 */
export async function getUserStats(userId: string) {
  try {
    // Get total games played
    const { count: gamesPlayed } = await supabase
      .from('games')
      .select('*', { count: 'exact', head: true })
      .eq('owner', userId);

    // Get completed games
    const { count: gamesCompleted } = await supabase
      .from('games')
      .select('*', { count: 'exact', head: true })
      .eq('owner', userId)
      .eq('is_completed', true);

    // Get best score (least moves on completed game)
    const { data: bestGame } = await supabase
      .from('games')
      .select('moves, elapsed_seconds, size')
      .eq('owner', userId)
      .eq('is_completed', true)
      .order('moves', { ascending: true })
      .limit(1)
      .single();

    // Get average completion time
    const { data: completedGames } = await supabase
      .from('games')
      .select('elapsed_seconds')
      .eq('owner', userId)
      .eq('is_completed', true);

    const avgCompletionTime = completedGames?.length
      ? Math.round(
          completedGames.reduce(
            (sum: number, g: { elapsed_seconds: number }) => sum + g.elapsed_seconds,
            0
          ) / completedGames.length
        )
      : null;

    return {
      gamesPlayed: gamesPlayed || 0,
      gamesCompleted: gamesCompleted || 0,
      bestGame: bestGame
        ? {
            moves: bestGame.moves,
            time: bestGame.elapsed_seconds,
            size: bestGame.size,
          }
        : null,
      avgCompletionTime,
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }
}
