/**
 * Game Context
 * 
 * Global state management for the memory game using React Context
 * Manages game state, timer, and game actions
 */

'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  createShuffledBoard,
  processTileFlip,
  unflipTiles,
  isGameComplete,
  resetBoard,
} from '@/lib/gameUtils';
import { getElapsedSeconds, createTimer } from '@/lib/timeUtils';
import type { GameState, GameBoard, GridSize } from '@/lib/types';

interface GameContextValue {
  gameState: GameState;
  handleTileClick: (tileId: string) => void;
  startNewGame: (imageUrls: string[], size?: GridSize) => void;
  resetGame: () => void;
  updateGridSize: (size: GridSize) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

const UNFLIP_DELAY = 1000; // ms

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>({
    board: {
      tiles: [],
      gridSize: '4x4',
      rows: 4,
      cols: 4,
    },
    moves: 0,
    elapsedSeconds: 0,
    isComplete: false,
    startTime: null,
    revealedTiles: [],
    isProcessing: false,
  });

  // Timer effect
  useEffect(() => {
    if (!gameState.startTime || gameState.isComplete) {
      return;
    }

    const cleanup = createTimer(() => {
      const elapsed = getElapsedSeconds(gameState.startTime!);
      setGameState((prev) => ({ ...prev, elapsedSeconds: elapsed }));
    });

    return cleanup;
  }, [gameState.startTime, gameState.isComplete]);

  /**
   * Start a new game with given images and grid size
   */
  const startNewGame = useCallback((imageUrls: string[], size: GridSize = '4x4') => {
    const newBoard = createShuffledBoard({ imageUrls, gridSize: size });

    setGameState({
      board: newBoard,
      moves: 0,
      elapsedSeconds: 0,
      isComplete: false,
      startTime: Date.now(),
      revealedTiles: [],
      isProcessing: false,
    });
  }, []);

  /**
   * Reset current game (shuffle tiles but keep same images/size)
   */
  const resetGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      board: resetBoard(prev.board),
      moves: 0,
      elapsedSeconds: 0,
      isComplete: false,
      startTime: Date.now(),
      revealedTiles: [],
      isProcessing: false,
    }));
  }, []);

  /**
   * Update grid size (requires new game)
   */
  const updateGridSize = useCallback((size: GridSize) => {
    setGameState((prev) => ({
      ...prev,
      board: {
        ...prev.board,
        gridSize: size,
      },
    }));
  }, []);

  /**
   * Handle tile click
   */
  const handleTileClick = useCallback((tileId: string) => {
    setGameState((prev) => {
      // Prevent clicks during processing
      if (prev.isProcessing) {
        return prev;
      }

      // Process the flip
      const { newBoard, isMatch, shouldUnflip, matchedTiles } = processTileFlip(
        prev.board,
        tileId,
        prev.revealedTiles
      );

      // First tile reveal
      if (prev.revealedTiles.length === 0) {
        return {
          ...prev,
          board: newBoard,
          revealedTiles: [tileId],
        };
      }

      // Second tile reveal
      if (prev.revealedTiles.length === 1) {
        const newMoves = prev.moves + 1;

        if (isMatch) {
          // Match found!
          const complete = isGameComplete(newBoard);

          return {
            ...prev,
            board: newBoard,
            moves: newMoves,
            revealedTiles: [],
            isComplete: complete,
            isProcessing: false,
          };
        } else if (shouldUnflip) {
          // No match - need to unflip after delay
          const tilesToUnflip = [...prev.revealedTiles, tileId];

          // Set processing state immediately
          setTimeout(() => {
            setGameState((current) => ({
              ...current,
              board: unflipTiles(current.board, tilesToUnflip),
              revealedTiles: [],
              isProcessing: false,
            }));
          }, UNFLIP_DELAY);

          return {
            ...prev,
            board: newBoard,
            moves: newMoves,
            revealedTiles: tilesToUnflip,
            isProcessing: true,
          };
        }
      }

      return prev;
    });
  }, []);

  const value: GameContextValue = {
    gameState,
    handleTileClick,
    startNewGame,
    resetGame,
    updateGridSize,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

/**
 * Hook to use game context
 */
export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }

  return context;
}
