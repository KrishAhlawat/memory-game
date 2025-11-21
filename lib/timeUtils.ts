/**
 * Time Utilities
 * 
 * Helper functions for formatting and calculating time
 */

/**
 * Format seconds into MM:SS format
 * @param seconds - Total seconds
 * @returns Formatted time string (e.g., "03:45")
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format seconds into human-readable format
 * @param seconds - Total seconds
 * @returns Human-readable string (e.g., "3 minutes 45 seconds")
 */
export function formatTimeHuman(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  if (mins === 0) {
    return `${secs} second${secs !== 1 ? 's' : ''}`;
  }

  if (secs === 0) {
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  }

  return `${mins} minute${mins !== 1 ? 's' : ''} ${secs} second${secs !== 1 ? 's' : ''}`;
}

/**
 * Calculate elapsed time from start timestamp
 * @param startTime - Start time in milliseconds (Date.now())
 * @returns Elapsed seconds
 */
export function getElapsedSeconds(startTime: number): number {
  return Math.floor((Date.now() - startTime) / 1000);
}

/**
 * Parse time string (MM:SS) into total seconds
 * @param timeString - Time in MM:SS format
 * @returns Total seconds
 */
export function parseTime(timeString: string): number {
  const [mins, secs] = timeString.split(':').map(Number);
  return mins * 60 + secs;
}

/**
 * Get current timestamp in ISO format
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Format a date string for display
 * @param dateString - ISO date string
 * @param includeTime - Whether to include time
 */
export function formatDate(dateString: string, includeTime = false): string {
  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  if (includeTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }

  return date.toLocaleDateString('en-US', options);
}

/**
 * Get relative time description (e.g., "2 hours ago")
 * @param dateString - ISO date string
 */
export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else {
    return formatDate(dateString);
  }
}

/**
 * Create a simple timer that calls callback every second
 * @returns Cleanup function to stop the timer
 */
export function createTimer(callback: () => void): () => void {
  const intervalId = setInterval(callback, 1000);
  return () => clearInterval(intervalId);
}
