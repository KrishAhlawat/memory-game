/**
 * Game Logic Utilities
 * 
 * Pure functions for game board creation, tile manipulation, and game state management.
 * All functions are deterministic and testable.
 */

import type { Tile, GameBoard, GridSize, CreateBoardConfig, FlipResult } from './types';

/**
 * Parse grid size string into rows and columns
 */
export function parseGridSize(size: GridSize): { rows: number; cols: number } {
  const [rows, cols] = size.split('x').map(Number);
  return { rows, cols };
}

/**
 * Calculate total number of tiles for a grid size
 */
export function getTileCount(size: GridSize): number {
  const { rows, cols } = parseGridSize(size);
  return rows * cols;
}

/**
 * Seeded random number generator for deterministic shuffles in tests
 * Uses a simple Linear Congruential Generator (LCG)
 */
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param array - Array to shuffle
 * @param seed - Optional seed for deterministic shuffle (for testing)
 */
export function shuffleArray<T>(array: T[], seed?: number): T[] {
  const shuffled = [...array];
  const rng = seed !== undefined ? new SeededRandom(seed) : null;
  const getRandom = () => (rng ? rng.next() : Math.random());

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(getRandom() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/**
 * Create pairs of images for the memory game
 * Each image appears exactly twice
 */
function createImagePairs(imageUrls: string[], count: number): string[] {
  if (imageUrls.length < count / 2) {
    throw new Error(
      `Not enough images: need ${count / 2} images for ${count} tiles, got ${imageUrls.length}`
    );
  }

  // Take first half of required images and duplicate them
  const selectedImages = imageUrls.slice(0, count / 2);
  return [...selectedImages, ...selectedImages];
}

/**
 * Generate unique ID for a tile
 */
function generateTileId(): string {
  return `tile-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a shuffled game board with paired tiles
 * 
 * @param config - Board configuration with images and grid size
 * @returns Initialized game board with shuffled tiles
 */
export function createShuffledBoard(config: CreateBoardConfig): GameBoard {
  const { imageUrls, gridSize, seed } = config;
  const { rows, cols } = parseGridSize(gridSize);
  const tileCount = rows * cols;

  // Ensure even number of tiles for pairing
  if (tileCount % 2 !== 0) {
    throw new Error(`Grid size ${gridSize} produces odd number of tiles (${tileCount})`);
  }

  // Create paired images
  const pairedImages = createImagePairs(imageUrls, tileCount);

  // Create tiles with pair IDs based on the image URL
  // Each unique image URL gets the same pairId
  const tiles: Tile[] = [];
  const imageUrlToPairId = new Map<string, string>();
  let pairIdCounter = 0;

  // Create tile objects
  for (let i = 0; i < tileCount; i++) {
    const imageUrl = pairedImages[i];
    
    // Get or create pairId for this image URL
    if (!imageUrlToPairId.has(imageUrl)) {
      imageUrlToPairId.set(imageUrl, `pair-${pairIdCounter++}`);
    }
    const pairId = imageUrlToPairId.get(imageUrl) || `pair-${i}`;

    tiles.push({
      id: generateTileId(),
      pairId: pairId,
      imageUrl: imageUrl,
      isMatched: false,
      isRevealed: false,
    });
  }

  // Shuffle tiles
  const shuffledTiles = shuffleArray(tiles, seed);

  return {
    tiles: shuffledTiles,
    gridSize,
    rows,
    cols,
  };
}

/**
 * Flip a tile (reveal it)
 * Returns a new board with the tile flipped
 */
export function flipTile(board: GameBoard, tileId: string): GameBoard {
  const tiles = board.tiles.map((tile) => {
    if (tile.id === tileId && !tile.isMatched && !tile.isRevealed) {
      return { ...tile, isRevealed: true };
    }
    return tile;
  });

  return { ...board, tiles };
}

/**
 * Unflip tiles (hide them again)
 * Used when tiles don't match
 */
export function unflipTiles(board: GameBoard, tileIds: string[]): GameBoard {
  const tileIdSet = new Set(tileIds);
  const tiles = board.tiles.map((tile) => {
    if (tileIdSet.has(tile.id) && !tile.isMatched) {
      return { ...tile, isRevealed: false };
    }
    return tile;
  });

  return { ...board, tiles };
}

/**
 * Mark tiles as matched
 */
export function markTilesAsMatched(board: GameBoard, tileIds: string[]): GameBoard {
  const tileIdSet = new Set(tileIds);
  const tiles = board.tiles.map((tile) => {
    if (tileIdSet.has(tile.id)) {
      return { ...tile, isMatched: true, isRevealed: true };
    }
    return tile;
  });

  return { ...board, tiles };
}

/**
 * Check if two tiles match (have the same pairId)
 */
export function checkTilesMatch(board: GameBoard, tileId1: string, tileId2: string): boolean {
  const tile1 = board.tiles.find((t) => t.id === tileId1);
  const tile2 = board.tiles.find((t) => t.id === tileId2);

  if (!tile1 || !tile2) {
    return false;
  }

  return tile1.pairId === tile2.pairId;
}

/**
 * Check if the game is complete (all tiles matched)
 */
export function isGameComplete(board: GameBoard): boolean {
  return board.tiles.every((tile) => tile.isMatched);
}

/**
 * Get currently revealed (but not matched) tiles
 */
export function getRevealedTiles(board: GameBoard): Tile[] {
  return board.tiles.filter((tile) => tile.isRevealed && !tile.isMatched);
}

/**
 * Get count of matched pairs
 */
export function getMatchedPairsCount(board: GameBoard): number {
  return board.tiles.filter((tile) => tile.isMatched).length / 2;
}

/**
 * Serialize board state to JSON (for storage)
 */
export function serializeBoard(board: GameBoard): string {
  return JSON.stringify(board);
}

/**
 * Deserialize board state from JSON
 */
export function deserializeBoard(json: string): GameBoard {
  try {
    const board = JSON.parse(json) as GameBoard;

    // Validate structure
    if (!board.tiles || !Array.isArray(board.tiles)) {
      throw new Error('Invalid board: missing tiles array');
    }

    if (!board.gridSize) {
      throw new Error('Invalid board: missing gridSize');
    }

    return board;
  } catch (error) {
    throw new Error(`Failed to deserialize board: ${error}`);
  }
}

/**
 * Reset the board (flip all tiles face-down, unmark matches)
 * Used for "New Game" from existing board structure
 */
export function resetBoard(board: GameBoard): GameBoard {
  const tiles = board.tiles.map((tile) => ({
    ...tile,
    isRevealed: false,
    isMatched: false,
  }));

  // Re-shuffle the reset tiles
  const shuffledTiles = shuffleArray(tiles);

  return { ...board, tiles: shuffledTiles };
}

/**
 * Process a tile flip and return result
 * This is the main game logic function
 * 
 * @param board - Current game board
 * @param tileId - ID of tile being flipped
 * @param currentlyRevealed - Currently revealed tile IDs
 * @returns Updated board and match result
 */
export function processTileFlip(
  board: GameBoard,
  tileId: string,
  currentlyRevealed: string[]
): {
  newBoard: GameBoard;
  isMatch: boolean;
  shouldUnflip: boolean;
  matchedTiles?: string[];
} {
  const tile = board.tiles.find((t) => t.id === tileId);

  // Validate flip
  if (!tile || tile.isMatched || tile.isRevealed) {
    return { newBoard: board, isMatch: false, shouldUnflip: false };
  }

  // Flip the tile
  let newBoard = flipTile(board, tileId);

  // Check if this is the first or second tile
  if (currentlyRevealed.length === 0) {
    // First tile, just reveal it
    return { newBoard, isMatch: false, shouldUnflip: false };
  } else if (currentlyRevealed.length === 1) {
    // Second tile, check for match
    const firstTileId = currentlyRevealed[0];
    const isMatch = checkTilesMatch(newBoard, firstTileId, tileId);

    if (isMatch) {
      // Mark both tiles as matched
      newBoard = markTilesAsMatched(newBoard, [firstTileId, tileId]);
      return {
        newBoard,
        isMatch: true,
        shouldUnflip: false,
        matchedTiles: [firstTileId, tileId],
      };
    } else {
      // Not a match, caller should unflip after delay
      return {
        newBoard,
        isMatch: false,
        shouldUnflip: true,
      };
    }
  }

  // Should not reach here (more than 2 tiles revealed)
  return { newBoard: board, isMatch: false, shouldUnflip: false };
}
