/**
 * Tile Component
 * 
 * Individual memory game tile with flip animation
 * Displays image when revealed, blank/pattern when face-down
 */

'use client';

import { memo } from 'react';
import Image from 'next/image';
import type { TileProps } from '@/lib/types';

const Tile = memo(({ tile, onClick, disabled }: TileProps) => {
  const handleClick = () => {
    if (!disabled && !tile.isRevealed && !tile.isMatched) {
      onClick(tile.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !disabled && !tile.isRevealed && !tile.isMatched) {
      e.preventDefault();
      onClick(tile.id);
    }
  };

  const isInteractive = !tile.isRevealed && !tile.isMatched && !disabled;

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={!isInteractive}
      aria-pressed={tile.isRevealed}
      aria-label={tile.isRevealed ? 'Revealed tile' : 'Hidden tile'}
      className={`
        group relative aspect-square w-full overflow-hidden rounded-lg
        bg-neutral-100 shadow-tile transition-all duration-300
        focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
        ${
          isInteractive
            ? 'cursor-pointer hover:shadow-tile-hover hover:scale-105 active:scale-95'
            : 'cursor-default'
        }
        ${tile.isMatched ? 'opacity-60 scale-95' : ''}
        ${tile.isRevealed && !tile.isMatched ? 'animate-flip' : ''}
        ${tile.isMatched ? 'animate-match' : ''}
      `}
    >
      {/* Card Back (face-down) */}
      <div
        className={`
          absolute inset-0 flex items-center justify-center
          bg-gradient-to-br from-neutral-100 to-neutral-200
          transition-opacity duration-300
          ${tile.isRevealed || tile.isMatched ? 'opacity-0' : 'opacity-100'}
        `}
      >
        <div className="h-12 w-12 rounded-full bg-neutral-300/50" />
      </div>

      {/* Card Front (revealed image) */}
      <div
        className={`
          absolute inset-0 flex items-center justify-center
          bg-white p-2 transition-opacity duration-300
          ${tile.isRevealed || tile.isMatched ? 'opacity-100' : 'opacity-0'}
        `}
      >
        {tile.imageUrl && (
          <div className="relative h-full w-full">
            <Image
              src={tile.imageUrl}
              alt="Memory tile"
              fill
              sizes="(max-width: 768px) 20vw, 10vw"
              className="object-contain"
              priority={false}
            />
          </div>
        )}
      </div>

      {/* Matched overlay */}
      {tile.isMatched && (
        <div className="absolute inset-0 bg-accent/10 backdrop-blur-[1px]" />
      )}
    </button>
  );
});

Tile.displayName = 'Tile';

export default Tile;
