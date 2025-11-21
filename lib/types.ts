/**
 * Core TypeScript types for the Memory Puzzle Game
 */

// =============================================================================
// GAME TYPES
// =============================================================================

/**
 * Grid size options for the game board
 */
export type GridSize = '4x4' | '6x6';

/**
 * Individual tile in the game board
 */
export interface Tile {
  /** Unique identifier for the tile */
  id: string;
  /** ID linking matching tiles together */
  pairId: string;
  /** URL of the image displayed on the tile */
  imageUrl: string;
  /** Whether the tile has been matched */
  isMatched: boolean;
  /** Whether the tile is currently face-up */
  isRevealed: boolean;
}

/**
 * Complete game board state
 */
export interface GameBoard {
  tiles: Tile[];
  gridSize: GridSize;
  rows: number;
  cols: number;
}

/**
 * Game statistics and state
 */
export interface GameState {
  board: GameBoard;
  moves: number;
  elapsedSeconds: number;
  isComplete: boolean;
  startTime: number | null;
  revealedTiles: string[]; // IDs of currently revealed tiles (max 2)
  isProcessing: boolean; // Prevents clicks during match check
}

/**
 * Saved game record from database
 */
export interface GameRecord {
  id: string;
  owner: string | null;
  name: string | null;
  board: GameBoard;
  moves: number;
  elapsed_seconds: number;
  size: GridSize;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// USER & PROFILE TYPES
// =============================================================================

export interface UserProfile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// IMAGE TYPES
// =============================================================================

export interface ImageRecord {
  id: string;
  owner: string | null;
  storage_path: string;
  file_name: string;
  width: number | null;
  height: number | null;
  file_size: number | null;
  mime_type: string | null;
  is_seed: boolean;
  created_at: string;
}

export interface ImageUploadRequest {
  file: File;
  userId?: string;
}

export interface ImageUploadResponse {
  success: boolean;
  imageId?: string;
  publicUrl?: string;
  error?: string;
}

// =============================================================================
// API REQUEST/RESPONSE TYPES
// =============================================================================

export interface SaveGameRequest {
  gameId?: string;
  ownerId?: string;
  name?: string;
  board: GameBoard;
  moves: number;
  elapsed_seconds: number;
  size: GridSize;
  is_completed?: boolean;
}

export interface SaveGameResponse {
  success: boolean;
  gameId?: string;
  error?: string;
}

export interface LoadGameResponse {
  success: boolean;
  game?: GameRecord;
  error?: string;
}

export interface UploadImageResponse {
  success: boolean;
  imageId?: string;
  url?: string;
  error?: string;
}

export interface SeedImagesResponse {
  success: boolean;
  count?: number;
  images?: ImageRecord[];
  error?: string;
}

// =============================================================================
// ANALYTICS EVENT TYPES
// =============================================================================

export type GameEventType =
  | 'game_started'
  | 'game_completed'
  | 'game_saved'
  | 'game_resumed'
  | 'tile_flip'
  | 'match_found'
  | 'image_uploaded';

export interface GameEvent {
  id: string;
  user_id: string | null;
  game_id: string | null;
  event_type: GameEventType;
  payload: Record<string, unknown> | null;
  session_id: string | null;
  created_at: string;
}

export interface TrackEventPayload {
  eventType: GameEventType;
  gameId?: string;
  sessionId?: string;
  payload?: Record<string, unknown>;
}

// =============================================================================
// COMPONENT PROP TYPES
// =============================================================================

export interface TileProps {
  tile: Tile;
  onClick: (tileId: string) => void;
  disabled: boolean;
}

export interface GameBoardProps {
  board: GameBoard;
  onTileClick: (tileId: string) => void;
  isProcessing: boolean;
}

export interface ControlsProps {
  moves: number;
  elapsedSeconds: number;
  onNewGame: () => void;
  onSaveGame: () => void;
  onResumeGame: () => void;
  hasSavedGame: boolean;
  isAuthenticated: boolean;
  gridSize: GridSize;
  onGridSizeChange: (size: GridSize) => void;
}

export interface UploadImagesProps {
  onUploadComplete: (imageUrls: string[]) => void;
  maxImages?: number;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * Configuration for creating a new game board
 */
export interface CreateBoardConfig {
  imageUrls: string[];
  gridSize: GridSize;
  seed?: number; // Optional seed for deterministic shuffle in tests
}

/**
 * Result of a tile flip action
 */
export interface FlipResult {
  isMatch: boolean;
  completedBoard: boolean;
}

/**
 * Supabase error response
 */
export interface SupabaseError {
  message: string;
  details: string;
  hint: string;
  code: string;
}
