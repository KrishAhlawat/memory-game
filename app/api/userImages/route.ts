/**
 * API Route: User Images
 * GET /api/userImages
 * 
 * Fetches images uploaded by the authenticated user
 * Requires authentication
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
import type { ImageRecord } from '@/lib/types';

const STORAGE_BUCKET = 'game-images';

/**
 * Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

/**
 * GET handler to retrieve user's uploaded images
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return withErrorHandling(async (req: NextRequest) => {
    // Require authentication
    const user = await requireAuth(req);

    const supabase = getServiceSupabase();

    // Fetch user's images
    const { data: userImages, error } = await supabase
      .from('images')
      .select('*')
      .eq('uploaded_by', user.id)
      .eq('is_seed', false)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse('Failed to fetch user images', 500, error.message);
    }

    // Get public URLs for each image
    const imagesWithUrls = userImages?.map((img: ImageRecord) => {
      const {
        data: { publicUrl },
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(img.storage_path);

      return {
        ...img,
        url: publicUrl,
      };
    });

    const origin = req.headers.get('origin') || '';
    const response = successResponse(
      {
        count: imagesWithUrls?.length || 0,
        images: imagesWithUrls,
      },
      200
    );

    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  })(request);
}
