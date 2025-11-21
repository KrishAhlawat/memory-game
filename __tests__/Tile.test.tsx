/**
 * Tile Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Tile from '@/components/Tile';
import type { Tile as TileType } from '@/lib/types';

describe('Tile Component', () => {
  const mockTile: TileType = {
    id: 'tile-1',
    pairId: 'pair-1',
    imageUrl: 'https://example.com/image.jpg',
    isMatched: false,
    isRevealed: false,
  };

  const mockOnClick = vi.fn();

  it('should render without crashing', () => {
    render(<Tile tile={mockTile} onClick={mockOnClick} disabled={false} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    render(<Tile tile={mockTile} onClick={mockOnClick} disabled={false} />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    expect(mockOnClick).toHaveBeenCalledWith('tile-1');
  });

  it('should not call onClick when disabled', () => {
    render(<Tile tile={mockTile} onClick={mockOnClick} disabled={true} />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('should not be clickable when revealed', () => {
    const revealedTile = { ...mockTile, isRevealed: true };
    render(<Tile tile={revealedTile} onClick={mockOnClick} disabled={false} />);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
  });

  it('should not be clickable when matched', () => {
    const matchedTile = { ...mockTile, isMatched: true };
    render(<Tile tile={matchedTile} onClick={mockOnClick} disabled={false} />);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
  });

  it('should have correct aria attributes', () => {
    render(<Tile tile={mockTile} onClick={mockOnClick} disabled={false} />);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAttribute('aria-label', 'Hidden tile');
  });

  it('should update aria attributes when revealed', () => {
    const revealedTile = { ...mockTile, isRevealed: true };
    render(<Tile tile={revealedTile} onClick={mockOnClick} disabled={false} />);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('aria-label', 'Revealed tile');
  });
});
