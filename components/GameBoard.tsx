/**
 * GameBoard Component
 * 
 * Grid layout of memory game tiles
 * Handles responsive grid sizing and tile interactions
 */

'use client';

import { memo } from 'react';
import Tile from './Tile';
import type { GameBoardProps } from '@/lib/types';

const GameBoard = memo(({ board, onTileClick, isProcessing }: GameBoardProps) => {
  const { tiles, rows, cols } = board;

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div
        className="grid gap-2 sm:gap-3 md:gap-4 animate-fadeIn"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
        role="grid"
        aria-label="Memory game board"
      >
        {tiles.map((tile) => (
          <div key={tile.id} role="gridcell">
            <Tile tile={tile} onClick={onTileClick} disabled={isProcessing} />
          </div>
        ))}
      </div>
    </div>
  );
});

GameBoard.displayName = 'GameBoard';

export default GameBoard;
