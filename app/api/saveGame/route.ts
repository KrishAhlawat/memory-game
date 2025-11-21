/**
 * API Route: Save Game
 * POST /api/saveGame
 * 
 * Saves or updates a game state to the database
 * Requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import {
  withErrorHandling,
  errorResponse,
  successResponse,
  requireAuth,
  parseJsonBody,
  getCorsHeaders,
  handleCors,
} from '@/lib/apiHelpers';
import { saveGameRequestSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/validation';
import type { SaveGameRequest } from '@/lib/types';

/**
 * Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

/**
 * Save game handler
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  return withErrorHandling(async (req: NextRequest) => {
    // Rate limiting
    const clientIp = getClientIp(req.headers);
    const rateLimit = checkRateLimit(`save-game:${clientIp}`, 20, 60000); // 20 requests per minute

    if (!rateLimit.allowed) {
      return errorResponse('Too many requests. Please try again later.', 429);
    }

    // Auth required
    const user = await requireAuth(req);

    // Parse and validate body
    const body = await parseJsonBody<SaveGameRequest>(req);

    const validation = saveGameRequestSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse('Invalid request data', 400, validation.error.message);
    }

    const { gameId, name, board, moves, elapsed_seconds, size, is_completed } = validation.data;

    const supabase = getServiceSupabase();

    // If gameId provided, update existing game
    if (gameId) {
      // Verify ownership
      const { data: existingGame, error: fetchError } = await supabase
        .from('games')
        .select('owner')
        .eq('id', gameId)
        .single<{ owner: string | null }>();

      if (fetchError || !existingGame) {
        return errorResponse('Game not found', 404);
      }

      if (existingGame.owner !== user.id) {
        return errorResponse('Unauthorized to update this game', 403);
      }

      // Update game
      const updateData = {
        board,
        moves,
        elapsed_seconds,
        is_completed: is_completed || false,
        completed_at: is_completed ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };
      
      const updateResult = await supabase.from('games').update(updateData).eq('id', gameId);
      
      const { error: updateError } = updateResult;

      if (updateError) {
        console.error('Error updating game:', updateError);
        return errorResponse('Failed to update game', 500, updateError.message);
      }

      const origin = req.headers.get('origin') || '';
      const response = successResponse({ gameId }, 200);
      Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
        response.headers.set(key, value);
      });

      return response;
    }

    // Create new game
    const insertQuery = supabase.from('games').insert({
      owner: user.id,
      name: name || `Game ${new Date().toLocaleDateString()}`,
      board,
      moves,
      elapsed_seconds,
      size,
      is_completed: is_completed || false,
      completed_at: is_completed ? new Date().toISOString() : null,
    });
    
    const { data: newGame, error: insertError } = await insertQuery
      .select('id')
      .single<{ id: string }>();

    if (insertError || !newGame) {
      console.error('Error creating game:', insertError);
      return errorResponse('Failed to create game', 500, insertError?.message);
    }

    const origin = req.headers.get('origin') || '';
    const response = successResponse({ gameId: newGame.id }, 201);
    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  })(request);
}
