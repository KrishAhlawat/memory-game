/**
 * Controls Component
 * 
 * Game controls including score display, timer, and action buttons
 */

'use client';

import { memo } from 'react';
import { formatTime } from '@/lib/timeUtils';
import type { ControlsProps } from '@/lib/types';

const Controls = memo(
  ({
    moves,
    elapsedSeconds,
    onNewGame,
    onSaveGame,
    onResumeGame,
    hasSavedGame,
    isAuthenticated,
    gridSize,
    onGridSizeChange,
  }: ControlsProps) => {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 mb-6 space-y-4">
        {/* Score Display */}
        <div className="flex items-center justify-between gap-4 p-4 bg-white rounded-lg shadow-card">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-sm text-neutral-500 font-medium">Moves</span>
              <span className="text-2xl font-bold text-neutral-900">{moves}</span>
            </div>
            <div className="h-12 w-px bg-neutral-200" />
            <div className="flex flex-col">
              <span className="text-sm text-neutral-500 font-medium">Time</span>
              <span className="text-2xl font-bold text-neutral-900">
                {formatTime(elapsedSeconds)}
              </span>
            </div>
          </div>

          {/* Grid Size Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-600 hidden sm:inline">Size:</span>
            <div className="flex gap-1 p-1 bg-neutral-100 rounded-lg">
              <button
                type="button"
                onClick={() => onGridSizeChange('4x4')}
                className={`
                  px-3 py-1.5 rounded text-sm font-medium transition-all
                  ${
                    gridSize === '4x4'
                      ? 'bg-white text-accent shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }
                `}
                aria-pressed={gridSize === '4x4'}
              >
                4×4
              </button>
              <button
                type="button"
                onClick={() => onGridSizeChange('6x6')}
                className={`
                  px-3 py-1.5 rounded text-sm font-medium transition-all
                  ${
                    gridSize === '6x6'
                      ? 'bg-white text-accent shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }
                `}
                aria-pressed={gridSize === '6x6'}
              >
                6×6
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onNewGame}
            className="
              flex-1 sm:flex-none px-6 py-2.5 bg-accent text-white rounded-lg
              font-medium shadow-sm hover:bg-accent-hover
              transition-all duration-200 hover:shadow-md
              focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
              active:scale-95
            "
          >
            New Game
          </button>

          {isAuthenticated && (
            <>
              <button
                type="button"
                onClick={onSaveGame}
                className="
                  flex-1 sm:flex-none px-6 py-2.5 bg-white text-neutral-700 rounded-lg
                  font-medium shadow-sm border border-neutral-200
                  hover:border-neutral-300 hover:bg-neutral-50
                  transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                  active:scale-95
                "
              >
                Save Game
              </button>

              {hasSavedGame && (
                <button
                  type="button"
                  onClick={onResumeGame}
                  className="
                    flex-1 sm:flex-none px-6 py-2.5 bg-white text-accent rounded-lg
                    font-medium shadow-sm border border-accent/20
                    hover:border-accent hover:bg-accent/5
                    transition-all duration-200
                    focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                    active:scale-95
                  "
                >
                  Resume Saved
                </button>
              )}
            </>
          )}

          {!isAuthenticated && (
            <p className="flex-1 text-sm text-neutral-500 flex items-center">
              Sign in to save your progress
            </p>
          )}
        </div>
      </div>
    );
  }
);

Controls.displayName = 'Controls';

export default Controls;
