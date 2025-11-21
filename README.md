# Memory Puzzle Game 🎮

A production-ready, minimalist memory puzzle game built with modern web technologies. Match pairs of tiles, track your progress, and compete for the best score.

[![CI/CD](https://github.com/KrishAhlawat/memory-game/actions/workflows/ci.yml/badge.svg)](https://github.com/KrishAhlawat/memory-game/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

![Memory Puzzle Game Screenshot](docs/screenshot.png)

## ✨ Features

- 🎯 **Classic Memory Game** - Match pairs of tiles with smooth flip animations
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- 🎨 **Custom Images** - Upload your own square images for personalized gameplay
- 💾 **Save & Resume** - Authenticate to save your progress and resume anytime
- 📊 **Statistics** - Track your games played, best scores, and average completion time
- 🎮 **Multiple Grid Sizes** - Choose between 4×4 (16 tiles) or 6×6 (36 tiles)
- ⌨️ **Keyboard Navigation** - Full accessibility support with keyboard controls
- 🔒 **Secure Authentication** - Email/password and magic link sign-in via Supabase
- 🚀 **Production Ready** - TypeScript, tests, CI/CD, and deployment-ready

## 🛠️ Tech Stack

### Frontend
- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Animations:** CSS transitions + [Framer Motion](https://www.framer.com/motion/) (optional)
- **State Management:** React Context API

### Backend
- **Runtime:** Node.js (Next.js API Routes)
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL)
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage
- **Validation:** [Zod](https://zod.dev/)

### Development
- **Testing:** [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/react)
- **Linting:** [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/)
- **CI/CD:** GitHub Actions
- **Deployment:** [Vercel](https://vercel.com/)

## 📁 Project Structure

```
memory-game/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── saveGame/             # Save game state
│   │   ├── loadGame/             # Load saved game
│   │   ├── uploadImage/          # Upload custom images
│   │   └── seedImages/           # Seed demo images
│   ├── auth/                     # Authentication pages
│   │   └── signin/               # Sign-in page
│   ├── game/                     # Game page
│   ├── profile/                  # User profile page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── GameBoard.tsx             # Game board grid
│   ├── Tile.tsx                  # Individual tile
│   ├── Controls.tsx              # Game controls
│   ├── UploadImages.tsx          # Image upload
│   └── Header.tsx                # Navigation header
├── lib/                          # Utility libraries
│   ├── supabaseClient.ts         # Supabase client config
│   ├── gameUtils.ts              # Game logic
│   ├── timeUtils.ts              # Time formatting
│   ├── validation.ts             # Input validation
│   ├── analytics.ts              # Event tracking
│   ├── apiHelpers.ts             # API utilities
│   ├── gameContext.tsx           # Game state context
│   ├── types.ts                  # TypeScript types
│   └── database.types.ts         # Database types
├── migrations/                   # Database migrations
│   └── 001_initial_schema.sql    # Initial schema
├── scripts/                      # Utility scripts
│   └── seed-demo-images.ts       # Seed demo images
├── __tests__/                    # Test files
│   ├── gameUtils.test.ts         # Game logic tests
│   ├── timeUtils.test.ts         # Time utils tests
│   └── Tile.test.tsx             # Component tests
├── .github/workflows/            # CI/CD workflows
│   └── ci.yml                    # Main CI pipeline
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── tailwind.config.js            # Tailwind config
├── next.config.js                # Next.js config
├── vitest.config.ts              # Vitest config
├── .env.example                  # Environment variables template
└── README.md                     # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.17.0 or higher
- **npm** 9.0.0 or higher
- **Supabase Account** - [Sign up for free](https://supabase.com/)

### 1. Clone the Repository

```powershell
git clone https://github.com/KrishAhlawat/memory-game.git
cd memory-game
```

### 2. Install Dependencies

```powershell
npm install
```

### 3. Set Up Supabase

1. Create a new project at [app.supabase.com](https://app.supabase.com/)
2. Go to **Settings > API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key (⚠️ Never expose this!)

3. Create a `.env.local` file:

```powershell
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Database Migrations

1. Go to **SQL Editor** in Supabase Dashboard
2. Copy the contents of `migrations/001_initial_schema.sql`
3. Paste and run the SQL script

This creates:
- `profiles` table (user profiles)
- `games` table (saved games)
- `images` table (uploaded images)
- `game_events` table (analytics)
- Row Level Security (RLS) policies
- Triggers and functions

### 5. Create Storage Bucket

1. Go to **Storage** in Supabase Dashboard
2. Click **New bucket**
3. Name: `game-images`
4. Set to **Public** bucket
5. Configure:
   - Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`, `image/gif`
   - Max file size: 5MB

### 6. Seed Demo Images

```powershell
npm run seed
```

This uploads placeholder images to Supabase Storage and creates database records.

### 7. Run Development Server

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Available Scripts

```powershell
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run format       # Format code with Prettier
npm run format:check # Check formatting
npm run typecheck    # Run TypeScript type checking

# Testing
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:ui      # Open Vitest UI

# Database
npm run seed         # Seed demo images
```

## 🧪 Testing

This project includes comprehensive tests using Vitest and React Testing Library.

```powershell
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch

# Open Vitest UI
npm run test:ui
```

### Test Coverage

- ✅ Unit tests for game logic (`gameUtils.ts`)
- ✅ Unit tests for time utilities (`timeUtils.ts`)
- ✅ Component tests for `Tile` component
- ✅ Type-safe mocks and fixtures

## 🔒 Security

### Environment Variables

**Never commit sensitive keys!** The `.gitignore` file excludes:
- `.env`
- `.env.local`
- `.env.*.local`

### Row Level Security (RLS)

All database tables have RLS policies:
- Users can only read/write their own data
- Seed images are publicly readable
- Service role key bypasses RLS (use only in API routes)

### API Authentication

API routes use JWT tokens from Supabase:

```typescript
const user = await requireAuth(request);
```

### Rate Limiting

Basic in-memory rate limiting is implemented for:
- Image uploads: 10 per minute
- Game saves: 20 per minute
- Seed requests: 5 per hour

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project at [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (your production URL)

4. Deploy!

### Automatic Deployments

GitHub Actions workflow (`.github/workflows/ci.yml`) automatically:
1. ✅ Lints code
2. ✅ Runs type checks
3. ✅ Runs tests
4. ✅ Builds application
5. 🚀 Deploys to Vercel (on `main` branch)

Add these secrets to your GitHub repository:
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL`

## 📊 Database Schema

### Tables

**profiles**
- User profile information (extends Supabase `auth.users`)

**games**
- Saved game states with board configuration

**images**
- Metadata for uploaded and seed images

**game_events**
- Analytics events for tracking user interactions

See `migrations/001_initial_schema.sql` for complete schema definition.

## 🎨 Design

The UI is minimalist and accessible:
- **Colors:** Neutral palette with blue accent
- **Typography:** System fonts (Inter preferred)
- **Animations:** Subtle CSS transitions for flip/match effects
- **Accessibility:** ARIA labels, keyboard navigation, focus states

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow ESLint and Prettier rules
- Write tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Design inspiration from the provided reference images
- Built with [Next.js](https://nextjs.org/), [Supabase](https://supabase.com/), and [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Heroicons](https://heroicons.com/)

## 📞 Support

For issues and questions:
- 🐛 [Report a bug](https://github.com/KrishAhlawat/memory-game/issues)
- 💡 [Request a feature](https://github.com/KrishAhlawat/memory-game/issues)
- 📧 Contact: [your-email@example.com](mailto:your-email@example.com)

---

**Built with ❤️ by [Krish Ahlawat](https://github.com/KrishAhlawat)**
