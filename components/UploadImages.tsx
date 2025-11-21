/**
 * UploadImages Component
 * 
 * Allows users to upload custom images for the game
 * Validates file type, size, and dimensions
 */

'use client';

import { useState, useRef } from 'react';
import { validateImageFile, validateImageDimensions } from '@/lib/validation';
import type { UploadImagesProps } from '@/lib/types';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function UploadImages({ onUploadComplete, maxImages = 18 }: UploadImagesProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    if (files.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed`);
      return;
    }

    // Check if user is authenticated before uploading
    const { supabase } = await import('@/lib/supabaseClient');
    const { data: { session } } = await supabase.auth.getSession();
    
    // console.log('Upload - Session exists:', !!session);
    
    if (!session) {
      setError('Please sign in to upload images');
      return;
    }

    setError(null);
    setUploading(true);
    setUploadedCount(0);
    setTotalFiles(files.length);

    try {
      const uploadedUrls: string[] = [];

      for (const file of files) {
        // Validate file type and size
        const fileValidation = validateImageFile(file, MAX_FILE_SIZE, ALLOWED_TYPES);
        if (!fileValidation.valid) {
          throw new Error(fileValidation.error);
        }

        // Validate dimensions (only check max size, not aspect ratio)
        const dimensionValidation = await validateImageDimensions(file);
        if (!dimensionValidation.valid) {
          throw new Error(dimensionValidation.error);
        }

        // Upload to API - cookies handle auth automatically
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/uploadImage', {
          method: 'POST',
          body: formData,
          credentials: 'same-origin', // Include cookies for same-origin requests
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Upload error:', errorData);
          throw new Error(errorData.error || 'Upload failed');
        }

        const data = await response.json();
        if (data.success && data.data.url) {
          uploadedUrls.push(data.data.url);
          setUploadedCount((prev) => prev + 1);
        }
      }

      onUploadComplete(uploadedUrls);
      setError(null);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-6">
      <div className="p-6 bg-white rounded-lg shadow-card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-1">Custom Images</h3>
            <p className="text-sm text-neutral-600">
              Upload square images (max {maxImages}) to customize your game
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            multiple
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload images"
          />

          <button
            type="button"
            onClick={handleButtonClick}
            disabled={uploading}
            className="
              w-full px-4 py-3 border-2 border-dashed border-neutral-300
              rounded-lg text-neutral-600 hover:border-accent hover:text-accent
              hover:bg-accent/5 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed
              font-medium
            "
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Uploading... ({uploadedCount} / {totalFiles})
              </span>
            ) : (
              <span>Click to upload images or drag and drop</span>
            )}
          </button>

          {error && (
            <div
              className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="text-xs text-neutral-500 space-y-1">
            <p>• Images must be square (1:1 aspect ratio)</p>
            <p>• Max file size: 5MB per image</p>
            <p>• Supported formats: JPEG, PNG, WebP, GIF</p>
          </div>
        </div>
      </div>
    </div>
  );
}
