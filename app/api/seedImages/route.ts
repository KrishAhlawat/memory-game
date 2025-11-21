/**
 * API Route: Seed Images
 * POST /api/seedImages
 * 
 * Seeds demo images into the database for new users
 * Can be called by authenticated users or as an admin endpoint
 * 
 * NOTE: In production, you may want to restrict this to admin users only
 * or run it as a one-time migration script
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabaseClient';
import {
  withErrorHandling,
  errorResponse,
  successResponse,
  optionalAuth,
  getCorsHeaders,
  handleCors,
} from '@/lib/apiHelpers';
import { checkRateLimit, getClientIp } from '@/lib/validation';
import type { SeedImagesResponse, ImageRecord } from '@/lib/types';

const STORAGE_BUCKET = 'game-images';

// Demo image URLs (replace with actual seed images from design references)
// In production, these would be uploaded to Supabase Storage first
const SEED_IMAGES = [
  {
    name: 'pattern-1.png',
    description: 'Geometric pattern 1',
    // This would be the actual storage path after uploading the design reference images
    storagePath: 'seed/pattern-1.png',
  },
  {
    name: 'pattern-2.png',
    description: 'Geometric pattern 2',
    storagePath: 'seed/pattern-2.png',
  },
  {
    name: 'pattern-3.png',
    description: 'Geometric pattern 3',
    storagePath: 'seed/pattern-3.png',
  },
  {
    name: 'pattern-4.png',
    description: 'Geometric pattern 4',
    storagePath: 'seed/pattern-4.png',
  },
  {
    name: 'pattern-5.png',
    description: 'Geometric pattern 5',
    storagePath: 'seed/pattern-5.png',
  },
  {
    name: 'pattern-6.png',
    description: 'Geometric pattern 6',
    storagePath: 'seed/pattern-6.png',
  },
  {
    name: 'pattern-7.png',
    description: 'Geometric pattern 7',
    storagePath: 'seed/pattern-7.png',
  },
  {
    name: 'pattern-8.png',
    description: 'Geometric pattern 8',
    storagePath: 'seed/pattern-8.png',
  },
];

/**
 * Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

/**
 * Seed images handler
 */
export async function POST(request: NextRequest): Promise<NextResponse<SeedImagesResponse>> {
  return withErrorHandling(async (req: NextRequest) => {
    // Rate limiting (prevent abuse)
    const clientIp = getClientIp(req.headers);
    const rateLimit = checkRateLimit(`seed:${clientIp}`, 5, 3600000); // 5 requests per hour

    if (!rateLimit.allowed) {
      return errorResponse('Too many seed requests. Please try again later.', 429);
    }

    // Optional auth (can be run without auth for initial setup)
    const user = await optionalAuth(req);

    const supabase = getServiceSupabase();

    // Check if seed images already exist
    const { data: existingSeeds, error: checkError } = await supabase
      .from('images')
      .select('id')
      .eq('is_seed', true)
      .limit(1);

    if (checkError) {
      console.error('Error checking for existing seeds:', checkError);
      return errorResponse('Failed to check for existing seeds', 500, checkError.message);
    }

    if (existingSeeds && existingSeeds.length > 0) {
      // Seeds already exist, just return them
      const { data: seeds, error: fetchError } = await supabase
        .from('images')
        .select('*')
        .eq('is_seed', true);

      if (fetchError) {
        return errorResponse('Failed to fetch seed images', 500, fetchError.message);
      }

      const origin = req.headers.get('origin') || '';
      const response = successResponse(
        {
          count: seeds?.length || 0,
          images: seeds as ImageRecord[],
          message: 'Seed images already exist',
        },
        200
      );

      Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
        response.headers.set(key, value);
      });

      return response;
    }

    // Create seed image records
    // NOTE: The actual image files must be uploaded to storage first
    // This can be done via the seed script (scripts/seed-demo-images.ts)

    const seedRecords = SEED_IMAGES.map((img) => ({
      owner: user?.id || null,
      storage_path: img.storagePath,
      file_name: img.name,
      is_seed: true,
      width: 512, // Default dimensions
      height: 512,
    }));

    const { data: insertedSeeds, error: insertError } = await supabase
      .from('images')
      .insert(seedRecords)
      .select('*');

    if (insertError) {
      console.error('Error inserting seed images:', insertError);
      return errorResponse('Failed to create seed images', 500, insertError.message);
    }

    const origin = req.headers.get('origin') || '';
    const response = successResponse(
      {
        count: insertedSeeds?.length || 0,
        images: insertedSeeds as ImageRecord[],
        message: 'Seed images created successfully',
      },
      201
    );

    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  })(request);
}

/**
 * GET handler to retrieve seed images
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return withErrorHandling(async (req: NextRequest) => {
    const supabase = getServiceSupabase();

    const { data: seeds, error } = await supabase
      .from('images')
      .select('*')
      .eq('is_seed', true)
      .order('created_at', { ascending: true });

    if (error) {
      return errorResponse('Failed to fetch seed images', 500, error.message);
    }

    // Get public URLs for each image
    const imagesWithUrls = seeds?.map((img: ImageRecord) => {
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
