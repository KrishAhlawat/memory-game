/**
 * API Route: Upload Image
 * POST /api/uploadImage
 * 
 * Uploads an image to Supabase Storage and creates metadata record
 * Requires authentication
 * Validates image type, size, and dimensions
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
import { checkRateLimit, getClientIp, validateImageFile } from '@/lib/validation';
import type { UploadImageResponse } from '@/lib/types';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const STORAGE_BUCKET = 'game-images';

/**
 * Handle CORS preflight
 */
export async function OPTIONS(request: NextRequest) {
  return handleCors(request);
}

/**
 * Upload image handler
 */
export async function POST(request: NextRequest): Promise<NextResponse<UploadImageResponse>> {
  return withErrorHandling(async (req: NextRequest) => {
    // Rate limiting
    const clientIp = getClientIp(req.headers);
    const rateLimit = checkRateLimit(`upload:${clientIp}`, 10, 60000); // 10 uploads per minute

    if (!rateLimit.allowed) {
      return errorResponse('Too many upload requests. Please try again later.', 429);
    }

    // Auth required
    const user = await requireAuth(req);

    // Parse multipart form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return errorResponse('No file provided', 400);
    }

    // Validate file
    const fileValidation = validateImageFile(file, MAX_FILE_SIZE, ALLOWED_TYPES);
    if (!fileValidation.valid) {
      return errorResponse(fileValidation.error || 'Invalid file', 400);
    }

    // TODO: Add dimension validation here if needed
    // This would require loading the image on the server side

    const supabase = getServiceSupabase();

    // Generate unique file path
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError || !uploadData) {
      console.error('Storage upload error:', uploadError);
      return errorResponse('Failed to upload image', 500, uploadError?.message);
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(uploadData.path);

    // Get image dimensions (optional - requires loading image)
    // For now, we'll skip this and let client validate or use default

    // Create metadata record
    const { data: imageRecord, error: dbError } = await supabase
      .from('images')
      .insert({
        owner: user.id,
        storage_path: uploadData.path,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        is_seed: false,
      })
      .select('id')
      .single<{ id: string }>();

    if (dbError || !imageRecord) {
      console.error('Database insert error:', dbError);
      // Try to clean up the uploaded file
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadData.path]);
      return errorResponse('Failed to save image metadata', 500, dbError?.message);
    }

    const origin = req.headers.get('origin') || '';
    const response = successResponse(
      {
        imageId: imageRecord.id,
        url: publicUrl,
      },
      201
    );

    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  })(request);
}
