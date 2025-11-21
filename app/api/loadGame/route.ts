/**
 * API Route: Load Game
 * GET /api/loadGame?gameId=xxx
 * 
 * Loads a saved game from the database
 * Requires authentication and ownership
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import {
  withErrorHandling,
  errorResponse,
  successResponse,
  requireAuth,
  getCorsHeaders,
  handleCors,
} from '@/lib/apiHelpers';
import { loadGameQuerySchema } from '@/lib/validation';
import type { GameRecord } from '@/lib/types';

/**
 * Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

/**
 * Load game handler
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return withErrorHandling(async (req: NextRequest) => {
    // Auth required
    const user = await requireAuth(req);

    // Parse and validate query params
    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get('gameId');

    if (!gameId) {
      return errorResponse('Missing gameId parameter', 400);
    }

    const validation = loadGameQuerySchema.safeParse({ gameId });
    if (!validation.success) {
      return errorResponse('Invalid gameId format', 400, validation.error.message);
    }

    const supabase = getServiceSupabase();

    // Fetch game
    const { data: game, error } = await supabase
      .from('games')
      .select('*')
      .eq('id', gameId)
      .single<GameRecord>();

    if (error || !game) {
      return errorResponse('Game not found', 404, error?.message);
    }

    // Verify ownership
    if (game.owner !== user.id) {
      return errorResponse('Unauthorized to access this game', 403);
    }

    // Return game data
    const origin = req.headers.get('origin') || '';
    const response = successResponse<{ game: GameRecord }>({ game: game as GameRecord }, 200);
    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  })(request);
}
