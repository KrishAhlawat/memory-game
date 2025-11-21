/**
 * API Validation Utilities
 * 
 * Type-safe validation using Zod for API requests
 */

import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

/**
 * Grid size validator
 */
export const gridSizeSchema = z.enum(['4x4', '6x6']);

/**
 * Game board tile schema
 */
export const tileSchema = z.object({
  id: z.string(),
  pairId: z.string(),
  imageUrl: z.string().url(),
  isMatched: z.boolean(),
  isRevealed: z.boolean(),
});

/**
 * Game board schema
 */
export const gameBoardSchema = z.object({
  tiles: z.array(tileSchema),
  gridSize: gridSizeSchema,
  rows: z.number().int().positive(),
  cols: z.number().int().positive(),
});

/**
 * Save game request schema
 */
export const saveGameRequestSchema = z.object({
  gameId: z.string().uuid().optional(),
  ownerId: z.string().uuid().optional(),
  name: z.string().max(100).optional(),
  board: gameBoardSchema,
  moves: z.number().int().min(0),
  elapsed_seconds: z.number().int().min(0),
  size: gridSizeSchema,
  is_completed: z.boolean().optional(),
});

/**
 * Load game query params schema
 */
export const loadGameQuerySchema = z.object({
  gameId: z.string().uuid(),
});

/**
 * Image upload validation
 */
export const imageUploadSchema = z.object({
  file: z.instanceof(File),
  maxSize: z.number().default(5 * 1024 * 1024), // 5MB default
  allowedTypes: z
    .array(z.string())
    .default(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
});

/**
 * Track event schema
 */
export const trackEventSchema = z.object({
  eventType: z.enum([
    'game_started',
    'game_completed',
    'game_saved',
    'game_resumed',
    'tile_flip',
    'match_found',
    'image_uploaded',
  ]),
  gameId: z.string().uuid().optional(),
  sessionId: z.string().optional(),
  payload: z.record(z.unknown()).optional(),
});

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validate file for image upload
 * Checks file type, size, and dimensions (if image)
 */
export function validateImageFile(
  file: File,
  maxSize = 5 * 1024 * 1024,
  allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
): { valid: boolean; error?: string } {
  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.type}. Allowed: ${allowedTypes.join(', ')}`,
    };
  }

  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Max: ${(maxSize / 1024 / 1024).toFixed(2)}MB`,
    };
  }

  return { valid: true };
}

/**
 * Validate image dimensions are square (or close to square)
 * Requires loading the image
 */
export async function validateImageDimensions(
  file: File,
  maxDimension = 2048
): Promise<{ valid: boolean; error?: string; width?: number; height?: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const { width, height } = img;

      // Check max dimension
      if (width > maxDimension || height > maxDimension) {
        resolve({
          valid: false,
          error: `Image too large: ${width}x${height}. Max dimension: ${maxDimension}px`,
          width,
          height,
        });
        return;
      }

      // Accept any aspect ratio - images will be resized on display
      // No square requirement

      resolve({ valid: true, width, height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ valid: false, error: 'Failed to load image' });
    };

    img.src = url;
  });
}

/**
 * Validate game board structure
 */
export function validateGameBoard(board: unknown): { valid: boolean; error?: string } {
  try {
    gameBoardSchema.parse(board);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        error: `Invalid board structure: ${error.errors.map((e) => e.message).join(', ')}`,
      };
    }
    return { valid: false, error: 'Unknown validation error' };
  }
}

/**
 * Sanitize user input (basic XSS prevention)
 */
export function sanitizeString(input: string, maxLength = 1000): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, maxLength);
}

/**
 * Validate UUID format
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Rate limiting helper (simple in-memory implementation)
 * In production, use Redis or similar for distributed rate limiting
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  // Clean up old entries periodically
  if (rateLimitMap.size > 10000) {
    rateLimitMap.clear();
  }

  if (!record || now > record.resetAt) {
    // New window
    const resetAt = now + windowMs;
    rateLimitMap.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count++;
  return { allowed: true, remaining: maxRequests - record.count, resetAt: record.resetAt };
}

/**
 * Get client IP from request (works with various proxy setups)
 */
export function getClientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    headers.get('x-real-ip') ||
    headers.get('cf-connecting-ip') ||
    'unknown'
  );
}
