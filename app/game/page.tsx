/**
 * Game Page
 * Main game interface with board, controls, and image upload
 */

'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/lib/gameContext';
import { supabase, getCurrentUser } from '@/lib/supabaseClient';
import GameBoard from '@/components/GameBoard';
import Controls from '@/components/Controls';
import UploadImages from '@/components/UploadImages';
import type { GridSize, ImageRecord } from '@/lib/types';

// Default seed images (these would be fetched from the API)
const DEFAULT_IMAGES = [
  'https://via.placeholder.com/512/FF6B6B/FFFFFF?text=1',
  'https://via.placeholder.com/512/4ECDC4/FFFFFF?text=2',
  'https://via.placeholder.com/512/45B7D1/FFFFFF?text=3',
  'https://via.placeholder.com/512/96CEB4/FFFFFF?text=4',
  'https://via.placeholder.com/512/FFEAA7/FFFFFF?text=5',
  'https://via.placeholder.com/512/DFE6E9/FFFFFF?text=6',
  'https://via.placeholder.com/512/74B9FF/FFFFFF?text=7',
  'https://via.placeholder.com/512/A29BFE/FFFFFF?text=8',
  'https://via.placeholder.com/512/FD79A8/FFFFFF?text=9',
  'https://via.placeholder.com/512/FDCB6E/FFFFFF?text=10',
  'https://via.placeholder.com/512/6C5CE7/FFFFFF?text=11',
  'https://via.placeholder.com/512/00B894/FFFFFF?text=12',
  'https://via.placeholder.com/512/E17055/FFFFFF?text=13',
  'https://via.placeholder.com/512/00CEC9/FFFFFF?text=14',
  'https://via.placeholder.com/512/0984E3/FFFFFF?text=15',
  'https://via.placeholder.com/512/B2BEC3/FFFFFF?text=16',
  'https://via.placeholder.com/512/FAB1A0/FFFFFF?text=17',
  'https://via.placeholder.com/512/FF7675/FFFFFF?text=18',
];

export default function GamePage() {
  const { gameState, handleTileClick, startNewGame, resetGame, updateGridSize } = useGame();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [availableImages, setAvailableImages] = useState<string[]>(DEFAULT_IMAGES);
  const [seedImages, setSeedImages] = useState<string[]>(DEFAULT_IMAGES);
  const [userImages, setUserImages] = useState<string[]>([]);
  const [useCustomImages, setUseCustomImages] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completionMessage, setCompletionMessage] = useState(false);

  // Check authentication and load seed images
  useEffect(() => {
    const initialize = async () => {
      const user = await getCurrentUser();
      setIsAuthenticated(!!user);

      // Try to load seed images from API
      try {
        const response = await fetch('/api/seedImages');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data.images) {
            const imageUrls = data.data.images.map((img: ImageRecord & { url: string }) => img.url);
            if (imageUrls.length > 0) {
              setSeedImages(imageUrls);
              setAvailableImages(imageUrls);
            }
          }
        }
      } catch (error) {
        console.error('Failed to load seed images:', error);
      }

      // Load user's uploaded images if authenticated
      if (user) {
        try {
          const response = await fetch('/api/userImages', {
            credentials: 'same-origin',
          });
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data.images) {
              const imageUrls = data.data.images.map((img: ImageRecord & { url: string }) => img.url);
              setUserImages(imageUrls);
            }
          }
        } catch (error) {
          console.error('Failed to load user images:', error);
        }
      }

      // Check for saved game
      if (user) {
        // TODO: Check for saved game via API
        setHasSavedGame(false);
      }

      setLoading(false);
    };

    initialize();
  }, []);

  // Start game when images are loaded
  useEffect(() => {
    if (!loading && gameState.board.tiles.length === 0) {
      startNewGame(availableImages, gameState.board.gridSize);
    }
  }, [loading, availableImages, gameState.board.tiles.length, startNewGame, gameState.board.gridSize]);

  // Show completion message
  useEffect(() => {
    if (gameState.isComplete && !completionMessage) {
      setCompletionMessage(true);
      setTimeout(() => setCompletionMessage(false), 5000);
    }
  }, [gameState.isComplete, completionMessage]);

  const handleNewGame = () => {
    startNewGame(availableImages, gameState.board.gridSize);
    setCompletionMessage(false);
  };

  const handleGridSizeChange = (size: GridSize) => {
    updateGridSize(size);
    startNewGame(availableImages, size);
  };

  const handleSaveGame = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to save your game');
      return;
    }

    try {
      const response = await fetch('/api/saveGame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          board: gameState.board,
          moves: gameState.moves,
          elapsed_seconds: gameState.elapsedSeconds,
          size: gameState.board.gridSize,
          is_completed: gameState.isComplete,
        }),
      });

      if (response.ok) {
        alert('Game saved successfully!');
        setHasSavedGame(true);
      } else {
        const error = await response.json();
        alert(`Failed to save game: ${error.error}`);
      }
    } catch (error) {
      console.error('Save game error:', error);
      alert('Failed to save game');
    }
  };

  const handleResumeGame = async () => {
    // TODO: Implement resume game logic
    alert('Resume game feature coming soon!');
  };

  const handleUploadComplete = (imageUrls: string[]) => {
    if (imageUrls.length > 0) {
      const updatedUserImages = [...userImages, ...imageUrls];
      setUserImages(updatedUserImages);
      
      // If using custom images, update available images
      if (useCustomImages) {
        const imagesToUse = getImagesToUse(updatedUserImages, seedImages);
        setAvailableImages(imagesToUse);
        startNewGame(imagesToUse, gameState.board.gridSize);
      }
      
      alert(`Successfully uploaded ${imageUrls.length} image(s)!`);
    }
  };

  // Helper function to determine which images to use
  const getImagesToUse = (customImages: string[], fallbackImages: string[]) => {
    const requiredCount = gameState.board.gridSize === '4x4' ? 8 : gameState.board.gridSize === '6x6' ? 18 : 8;
    
    if (customImages.length >= requiredCount) {
      return customImages;
    } else if (customImages.length > 0) {
      // Mix custom images with seed images if not enough custom images
      const combined = [...customImages, ...fallbackImages];
      return combined.slice(0, Math.max(requiredCount, combined.length));
    }
    return fallbackImages;
  };

  const handleToggleCustomImages = () => {
    const newUseCustom = !useCustomImages;
    setUseCustomImages(newUseCustom);
    
    const imagesToUse = newUseCustom ? getImagesToUse(userImages, seedImages) : seedImages;
    setAvailableImages(imagesToUse);
    startNewGame(imagesToUse, gameState.board.gridSize);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-4 border-accent border-t-transparent animate-spin mx-auto" />
          <p className="text-neutral-600">Loading game...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 space-y-6">
      {/* Completion Message */}
      {completionMessage && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-slideDown">
          <div className="px-6 py-4 bg-accent text-white rounded-lg shadow-xl flex items-center gap-3">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-semibold">Congratulations!</p>
              <p className="text-sm">
                Completed in {gameState.moves} moves and {gameState.elapsedSeconds} seconds
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <Controls
        moves={gameState.moves}
        elapsedSeconds={gameState.elapsedSeconds}
        onNewGame={handleNewGame}
        onSaveGame={handleSaveGame}
        onResumeGame={handleResumeGame}
        hasSavedGame={hasSavedGame}
        isAuthenticated={isAuthenticated}
        gridSize={gameState.board.gridSize}
        onGridSizeChange={handleGridSizeChange}
      />

      {/* Game Board */}
      <GameBoard
        board={gameState.board}
        onTileClick={handleTileClick}
        isProcessing={gameState.isProcessing}
      />

      {/* Image Source Toggle (only when authenticated and has uploaded images) */}
      {isAuthenticated && userImages.length > 0 && (
        <div className="w-full max-w-4xl mx-auto px-4 mb-6">
          <div className="p-4 bg-white rounded-lg shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">Image Source</h3>
                <p className="text-xs text-neutral-600 mt-1">
                  {useCustomImages
                    ? `Using your ${userImages.length} uploaded image${userImages.length !== 1 ? 's' : ''}`
                    : 'Using default game images'}
                  {useCustomImages && userImages.length < 18 && ' (mixed with defaults if needed)'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleCustomImages}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                  ${useCustomImages ? 'bg-accent' : 'bg-neutral-300'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${useCustomImages ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Images (only when authenticated) */}
      {isAuthenticated && <UploadImages onUploadComplete={handleUploadComplete} />}
    </div>
  );
}
