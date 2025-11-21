# Deployment Guide

This guide walks you through deploying the Memory Puzzle Game to production.

## Prerequisites

- ✅ Supabase project set up with migrations applied
- ✅ GitHub repository with code pushed
- ✅ Vercel account (free tier works)

## Step 1: Prepare Supabase for Production

### 1.1 Verify Database

1. Go to **SQL Editor** in Supabase Dashboard
2. Run this query to verify tables exist:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see: `profiles`, `games`, `images`, `game_events`

### 1.2 Verify Storage Bucket

1. Go to **Storage** in Supabase Dashboard
2. Verify `game-images` bucket exists
3. Check bucket settings:
   - Public: ✅ Yes
   - File size limit: 5MB
   - Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`, `image/gif`

### 1.3 Configure Storage Policies (if needed)

If your bucket is private, add these RLS policies in **Storage > Policies**:

**SELECT Policy:**
```sql
CREATE POLICY "Public images are viewable"
ON storage.objects FOR SELECT
USING (bucket_id = 'game-images');
```

**INSERT Policy:**
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'game-images' 
  AND auth.role() = 'authenticated'
);
```

### 1.4 Seed Production Images

```powershell
# Set production environment
$env:NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Run seed script
npm run seed
```

## Step 2: Deploy to Vercel

### 2.1 Via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New... > Project**
3. Import your GitHub repository
4. Configure project:
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
   - **Install Command:** `npm ci`

5. Add environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

6. Click **Deploy**

### 2.2 Via Vercel CLI

```powershell
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### 2.3 Configure Vercel Settings

After deployment:

1. Go to **Project Settings > General**
2. Set **Node.js Version:** 18.x
3. Go to **Settings > Environment Variables**
4. Verify all environment variables are set
5. Set different values for **Preview** and **Production** if needed

## Step 3: Configure GitHub Actions (Optional)

To enable automatic deployments on push:

### 3.1 Get Vercel Tokens

```powershell
# Get Vercel token
vercel whoami
# Note your team/org ID

# Get project ID from .vercel/project.json after first deploy
```

### 3.2 Add GitHub Secrets

Go to **Repository Settings > Secrets and variables > Actions** and add:

- `VERCEL_TOKEN` - Your Vercel API token
- `VERCEL_ORG_ID` - Your Vercel organization ID
- `VERCEL_PROJECT_ID` - Your Vercel project ID
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `NEXT_PUBLIC_APP_URL` - Production URL

### 3.3 Verify CI Workflow

Push to `main` branch and check **Actions** tab. The workflow should:
1. ✅ Lint
2. ✅ Type check
3. ✅ Test
4. ✅ Build
5. ✅ Deploy to Vercel

## Step 4: Post-Deployment Verification

### 4.1 Check Core Features

- [ ] Home page loads correctly
- [ ] Game page starts a new game
- [ ] Tiles flip and match correctly
- [ ] Timer counts up
- [ ] Move counter increments

### 4.2 Check Authentication

- [ ] Sign-in page loads
- [ ] Email/password sign-in works
- [ ] Magic link sign-in sends email
- [ ] Profile page shows user data
- [ ] Sign-out works

### 4.3 Check Database Operations

- [ ] Save game works
- [ ] Load game retrieves saved state
- [ ] Game history appears in profile
- [ ] Statistics update correctly

### 4.4 Check Image Upload

- [ ] Upload page appears for authenticated users
- [ ] Image validation works (size, type, dimensions)
- [ ] Images upload to Supabase Storage
- [ ] Uploaded images appear in game

### 4.5 Check Performance

Use [PageSpeed Insights](https://pagespeed.web.dev/):

```
https://pagespeed.web.dev/report?url=https://your-app.vercel.app
```

Target metrics:
- **Performance:** > 90
- **Accessibility:** > 95
- **Best Practices:** > 95
- **SEO:** > 90

## Step 5: Set Up Custom Domain (Optional)

### 5.1 Add Domain in Vercel

1. Go to **Project Settings > Domains**
2. Click **Add**
3. Enter your domain (e.g., `memorygame.com`)
4. Follow DNS configuration instructions

### 5.2 Update Environment Variables

Update `NEXT_PUBLIC_APP_URL` to your custom domain:

```
NEXT_PUBLIC_APP_URL=https://memorygame.com
```

### 5.3 Update Supabase Redirect URLs

1. Go to **Authentication > URL Configuration** in Supabase
2. Add your domain to **Site URL** and **Redirect URLs**:
   - `https://memorygame.com`
   - `https://memorygame.com/auth/callback`

## Step 6: Monitor and Maintain

### 6.1 Set Up Error Tracking (Optional)

Add Sentry integration:

```powershell
npm install @sentry/nextjs
```

Follow [Sentry Next.js guide](https://docs.sentry.io/platforms/javascript/guides/nextjs/).

### 6.2 Monitor Supabase Usage

Check **Project Settings > Usage** in Supabase Dashboard:
- Database size
- Storage usage
- API requests
- Active users

### 6.3 Monitor Vercel Analytics

Enable **Analytics** in Vercel Dashboard for:
- Page views
- User sessions
- Core Web Vitals

### 6.4 Set Up Uptime Monitoring

Use services like:
- [UptimeRobot](https://uptimerobot.com/) (free)
- [Pingdom](https://www.pingdom.com/)
- [StatusCake](https://www.statuscake.com/)

## Troubleshooting

### Build Fails on Vercel

**Error:** `Module not found: Can't resolve '@supabase/supabase-js'`

**Fix:** Ensure `package.json` has all dependencies:
```powershell
npm install --save @supabase/supabase-js
git add package.json package-lock.json
git commit -m "Add missing dependencies"
git push
```

### Environment Variables Not Working

**Fix:** 
1. Verify variables are set in **Project Settings > Environment Variables**
2. Ensure they're set for **Production** environment
3. Redeploy: **Deployments > [latest] > ... > Redeploy**

### Database Connection Fails

**Fix:**
1. Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. Check Supabase project is not paused
3. Verify RLS policies allow access

### Images Not Uploading

**Fix:**
1. Verify storage bucket exists and is public
2. Check `SUPABASE_SERVICE_ROLE_KEY` is set (server-side only)
3. Verify file size limits in bucket settings

### Authentication Not Working

**Fix:**
1. Add production URL to Supabase **Redirect URLs**
2. Verify email templates are configured
3. Check authentication providers are enabled

## Rollback

If deployment fails, rollback to previous version:

1. Go to **Deployments** in Vercel Dashboard
2. Find last working deployment
3. Click **... > Promote to Production**

Or via CLI:

```powershell
vercel rollback
```

## Support

For deployment issues:
- 📖 [Vercel Documentation](https://vercel.com/docs)
- 📖 [Supabase Documentation](https://supabase.com/docs)
- 💬 [Vercel Discord](https://vercel.com/discord)
- 💬 [Supabase Discord](https://discord.supabase.com/)

---

**Congratulations! Your Memory Puzzle Game is now live! 🎉**
