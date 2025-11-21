/**
 * Home Page
 * Landing page with game introduction and call-to-action
 */

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="max-w-4xl mx-auto text-center space-y-8 animate-fadeIn">
        {/* Hero Section */}
        <div className="space-y-4">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-neutral-900">
            Memory
            <span className="text-accent"> Puzzle</span>
          </h1>
          <p className="text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto">
            Test your memory with this minimalist, modern puzzle game. Match pairs of tiles, track
            your progress, and compete for the best score.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/game"
            className="
              w-full sm:w-auto px-8 py-4 bg-accent text-white rounded-lg
              text-lg font-semibold shadow-lg hover:bg-accent-hover
              hover:shadow-xl hover:scale-105 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
            "
          >
            Start Playing
          </Link>

          <Link
            href="/profile"
            className="
              w-full sm:w-auto px-8 py-4 bg-white text-neutral-700 rounded-lg
              text-lg font-semibold shadow-md border border-neutral-200
              hover:border-neutral-300 hover:bg-neutral-50 hover:scale-105
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
            "
          >
            View Profile
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 max-w-3xl mx-auto">
          <div className="p-6 bg-white rounded-lg shadow-card space-y-2">
            <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mx-auto">
              <svg
                className="h-6 w-6 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-neutral-900">Multiple Sizes</h3>
            <p className="text-sm text-neutral-600">Choose between 4×4 or 6×6 grids</p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-card space-y-2">
            <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mx-auto">
              <svg
                className="h-6 w-6 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-neutral-900">Custom Images</h3>
            <p className="text-sm text-neutral-600">Upload your own images for tiles</p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-card space-y-2">
            <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mx-auto">
              <svg
                className="h-6 w-6 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-neutral-900">Save Progress</h3>
            <p className="text-sm text-neutral-600">Resume games anytime with your account</p>
          </div>
        </div>
      </div>
    </div>
  );
}
