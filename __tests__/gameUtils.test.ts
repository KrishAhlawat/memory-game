/**
 * Game Utils Tests
 * Unit tests for core game logic functions
 */

import { describe, it, expect } from 'vitest';
import {
  parseGridSize,
  getTileCount,
  shuffleArray,
  createShuffledBoard,
  flipTile,
  unflipTiles,
  markTilesAsMatched,
  checkTilesMatch,
  isGameComplete,
  getRevealedTiles,
  getMatchedPairsCount,
  serializeBoard,
  deserializeBoard,
  resetBoard,
  processTileFlip,
} from '@/lib/gameUtils';
import type { GameBoard, Tile } from '@/lib/types';

describe('parseGridSize', () => {
  it('should parse 4x4 grid size', () => {
    const result = parseGridSize('4x4');
    expect(result).toEqual({ rows: 4, cols: 4 });
  });

  it('should parse 6x6 grid size', () => {
    const result = parseGridSize('6x6');
    expect(result).toEqual({ rows: 6, cols: 6 });
  });
});

describe('getTileCount', () => {
  it('should calculate correct tile count for 4x4', () => {
    expect(getTileCount('4x4')).toBe(16);
  });

  it('should calculate correct tile count for 6x6', () => {
    expect(getTileCount('6x6')).toBe(36);
  });
});

describe('shuffleArray', () => {
  it('should shuffle array', () => {
    const original = [1, 2, 3, 4, 5];
    const shuffled = shuffleArray(original);

    expect(shuffled).toHaveLength(original.length);
    expect(shuffled).toContain(1);
    expect(shuffled).toContain(2);
    expect(shuffled).toContain(3);
  });

  it('should produce deterministic shuffle with seed', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled1 = shuffleArray(original, 12345);
    const shuffled2 = shuffleArray(original, 12345);

    expect(shuffled1).toEqual(shuffled2);
  });

  it('should produce different shuffles with different seeds', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled1 = shuffleArray(original, 11111);
    const shuffled2 = shuffleArray(original, 22222);

    expect(shuffled1).not.toEqual(shuffled2);
  });
});

describe('createShuffledBoard', () => {
  it('should create valid 4x4 board', () => {
    const images = ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4' });

    expect(board.tiles).toHaveLength(16);
    expect(board.gridSize).toBe('4x4');
    expect(board.rows).toBe(4);
    expect(board.cols).toBe(4);
  });

  it('should create tiles with all required properties', () => {
    const images = ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4' });

    board.tiles.forEach((tile) => {
      expect(tile).toHaveProperty('id');
      expect(tile).toHaveProperty('pairId');
      expect(tile).toHaveProperty('imageUrl');
      expect(tile.isMatched).toBe(false);
      expect(tile.isRevealed).toBe(false);
    });
  });

  it('should create exactly 2 tiles for each pairId', () => {
    const images = ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 123 });

    const pairCounts = new Map<string, number>();
    board.tiles.forEach((tile) => {
      pairCounts.set(tile.pairId, (pairCounts.get(tile.pairId) || 0) + 1);
    });

    pairCounts.forEach((count) => {
      expect(count).toBe(2);
    });
  });

  it('should throw error if not enough images', () => {
    const images = ['img1', 'img2'];
    expect(() => createShuffledBoard({ imageUrls: images, gridSize: '4x4' })).toThrow();
  });
});

describe('flipTile', () => {
  let board: GameBoard;

  beforeEach(() => {
    const images = ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8'];
    board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 999 });
  });

  it('should flip an unrevealed tile', () => {
    const tileId = board.tiles[0].id;
    const newBoard = flipTile(board, tileId);

    const flippedTile = newBoard.tiles.find((t) => t.id === tileId);
    expect(flippedTile?.isRevealed).toBe(true);
  });

  it('should not change other tiles', () => {
    const tileId = board.tiles[0].id;
    const newBoard = flipTile(board, tileId);

    const otherTiles = newBoard.tiles.filter((t) => t.id !== tileId);
    otherTiles.forEach((tile) => {
      expect(tile.isRevealed).toBe(false);
    });
  });
});

describe('checkTilesMatch', () => {
  it('should return true for matching tiles', () => {
    const images = ['img1', 'img2'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 123 });

    // Find two tiles with the same pairId
    const firstTile = board.tiles[0];
    const matchingTile = board.tiles.find((t) => t.pairId === firstTile.pairId && t.id !== firstTile.id);

    expect(matchingTile).toBeDefined();
    const isMatch = checkTilesMatch(board, firstTile.id, matchingTile!.id);
    expect(isMatch).toBe(true);
  });

  it('should return false for non-matching tiles', () => {
    const images = ['img1', 'img2', 'img3', 'img4'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 123 });

    const tile1 = board.tiles[0];
    const tile2 = board.tiles.find((t) => t.pairId !== tile1.pairId);

    expect(tile2).toBeDefined();
    const isMatch = checkTilesMatch(board, tile1.id, tile2!.id);
    expect(isMatch).toBe(false);
  });
});

describe('isGameComplete', () => {
  it('should return false for new board', () => {
    const images = ['img1', 'img2'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4' });
    expect(isGameComplete(board)).toBe(false);
  });

  it('should return true when all tiles are matched', () => {
    const images = ['img1', 'img2'];
    let board = createShuffledBoard({ imageUrls: images, gridSize: '4x4' });

    // Mark all tiles as matched
    const allTileIds = board.tiles.map((t) => t.id);
    board = markTilesAsMatched(board, allTileIds);

    expect(isGameComplete(board)).toBe(true);
  });
});

describe('serializeBoard and deserializeBoard', () => {
  it('should serialize and deserialize board correctly', () => {
    const images = ['img1', 'img2'];
    const board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 456 });

    const serialized = serializeBoard(board);
    const deserialized = deserializeBoard(serialized);

    expect(deserialized).toEqual(board);
  });

  it('should throw error for invalid JSON', () => {
    expect(() => deserializeBoard('invalid json')).toThrow();
  });
});

describe('processTileFlip', () => {
  let board: GameBoard;

  beforeEach(() => {
    const images = ['img1', 'img2', 'img3', 'img4'];
    board = createShuffledBoard({ imageUrls: images, gridSize: '4x4', seed: 789 });
  });

  it('should handle first tile flip', () => {
    const tileId = board.tiles[0].id;
    const result = processTileFlip(board, tileId, []);

    expect(result.newBoard.tiles.find((t) => t.id === tileId)?.isRevealed).toBe(true);
    expect(result.isMatch).toBe(false);
    expect(result.shouldUnflip).toBe(false);
  });

  it('should detect matching tiles', () => {
    const firstTile = board.tiles[0];
    const matchingTile = board.tiles.find((t) => t.pairId === firstTile.pairId && t.id !== firstTile.id)!;

    const result = processTileFlip(board, matchingTile.id, [firstTile.id]);

    expect(result.isMatch).toBe(true);
    expect(result.matchedTiles).toContain(firstTile.id);
    expect(result.matchedTiles).toContain(matchingTile.id);
  });
});
