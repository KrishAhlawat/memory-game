/**
 * Seed Demo Images Script
 * 
 * Uploads demo images to Supabase Storage and creates database records
 * Run with: npm run seed
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import sharp from 'sharp';

// Load environment variables from .env.local or .env
dotenv.config({ path: '.env.local' });
dotenv.config(); // fallback to .env

// Environment variables
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   - NEXT_PUBLIC_SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const STORAGE_BUCKET = 'game-images';

/**
 * Demo image configurations
 * 
 * NOTE: Replace these placeholder paths with actual image files
 * The design reference images mentioned in the prompt should be placed in:
 * - /mnt/data/d762bc5d-ab74-4239-840b-7e212652876f.png
 * - /mnt/data/00e90650-41bd-4e66-8322-cc199c30d75c.png
 * 
 * For this seed script, we'll create simple colored squares as placeholders
 */
const SEED_IMAGES = [
  { name: 'pattern-1.png', color: '#FF6B6B' },
  { name: 'pattern-2.png', color: '#4ECDC4' },
  { name: 'pattern-3.png', color: '#45B7D1' },
  { name: 'pattern-4.png', color: '#96CEB4' },
  { name: 'pattern-5.png', color: '#FFEAA7' },
  { name: 'pattern-6.png', color: '#DFE6E9' },
  { name: 'pattern-7.png', color: '#74B9FF' },
  { name: 'pattern-8.png', color: '#A29BFE' },
  { name: 'pattern-9.png', color: '#FD79A8' },
  { name: 'pattern-10.png', color: '#FDCB6E' },
  { name: 'pattern-11.png', color: '#6C5CE7' },
  { name: 'pattern-12.png', color: '#00B894' },
  { name: 'pattern-13.png', color: '#E17055' },
  { name: 'pattern-14.png', color: '#00CEC9' },
  { name: 'pattern-15.png', color: '#0984E3' },
  { name: 'pattern-16.png', color: '#B2BEC3' },
  { name: 'pattern-17.png', color: '#FAB1A0' },
  { name: 'pattern-18.png', color: '#FF7675' },
];

/**
 * Create PNG image using Sharp
 */
async function createPNGImage(color: string): Promise<Buffer> {
  // Parse hex color to RGB
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Create SVG that will be converted to PNG
  const svg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" fill="${color}"/>
      <circle cx="256" cy="256" r="100" fill="white" opacity="0.3"/>
    </svg>
  `;

  // Convert SVG to PNG using Sharp
  return sharp(Buffer.from(svg.trim()))
    .png()
    .toBuffer();
}

/**
 * Check if storage bucket exists, create if not
 */
async function ensureBucketExists() {
  console.log('🔍 Checking storage bucket...');

  const { data: buckets, error: listError } = await supabase.storage.listBuckets();

  if (listError) {
    console.error('❌ Failed to list buckets:', listError);
    throw listError;
  }

  const bucketExists = buckets?.some((b) => b.name === STORAGE_BUCKET);

  if (!bucketExists) {
    console.log('📦 Creating storage bucket...');
    const { error: createError } = await supabase.storage.createBucket(STORAGE_BUCKET, {
      public: true,
      fileSizeLimit: 5242880, // 5MB
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
    });

    if (createError) {
      console.error('❌ Failed to create bucket:', createError);
      throw createError;
    }

    console.log('✅ Storage bucket created');
  } else {
    console.log('✅ Storage bucket already exists');
  }
}

/**
 * Upload seed images
 */
async function uploadSeedImages() {
  console.log('\n📸 Uploading seed images...');

  const uploadedImages = [];

  for (const config of SEED_IMAGES) {
    console.log(`   Uploading ${config.name}...`);

    // Create PNG image
    const imageBuffer = await createPNGImage(config.color);

    // Upload to storage
    const storagePath = `seed/${config.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, imageBuffer, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      console.error(`   ❌ Failed to upload ${config.name}:`, uploadError);
      continue;
    }

    console.log(`   ✅ Uploaded ${config.name}`);

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

    uploadedImages.push({
      storage_path: storagePath,
      file_name: config.name,
      url: publicUrl,
      width: 512,
      height: 512,
      mime_type: 'image/png',
    });
  }

  return uploadedImages;
}

/**
 * Create database records for seed images
 */
async function createDatabaseRecords(images: Array<{ storage_path: string; file_name: string; width: number; height: number; mime_type: string }>) {
  console.log('\n💾 Creating database records...');

  // Check if seed images already exist
  const { data: existing, error: checkError } = await supabase
    .from('images')
    .select('id')
    .eq('is_seed', true)
    .limit(1);

  if (checkError) {
    console.error('❌ Failed to check existing records:', checkError);
    throw checkError;
  }

  if (existing && existing.length > 0) {
    console.log('⚠️  Seed images already exist in database. Skipping...');
    return;
  }

  // Insert records
  const records = images.map((img: { storage_path: string; file_name: string; width: number; height: number; mime_type: string }) => ({
    owner: null,
    storage_path: img.storage_path,
    file_name: img.file_name,
    width: img.width,
    height: img.height,
    mime_type: img.mime_type,
    is_seed: true,
  }));

  const { data, error } = await supabase.from('images').insert(records).select('*');

  if (error) {
    console.error('❌ Failed to create database records:', error);
    throw error;
  }

  console.log(`✅ Created ${data?.length || 0} database records`);
}

/**
 * Main seed function
 */
async function main() {
  console.log('🌱 Starting seed script...\n');

  try {
    await ensureBucketExists();
    const uploadedImages = await uploadSeedImages();
    await createDatabaseRecords(uploadedImages);

    console.log('\n✅ Seed script completed successfully!');
    console.log(`   Uploaded ${uploadedImages.length} images`);
  } catch (error) {
    console.error('\n❌ Seed script failed:', error);
    process.exit(1);
  }
}

// Run the script
main();
