# 🚀 DealTicket - Production Deployment Guide

## Pre-Deployment Checklist

### ✅ Database
- [ ] Supabase project created and active
- [ ] Schema migration executed in SQL Editor
- [ ] RLS policies enabled and verified
- [ ] Test data inserted successfully

### ✅ Environment
- [ ] `.env.local` created with production credentials
- [ ] No sensitive data in git history
- [ ] `.gitignore` includes `.env*`

### ✅ Application
- [ ] All components tested locally
- [ ] Forms submit and save to database
- [ ] Admin panel retrieves and updates tickets
- [ ] Feedback form saves correctly
- [ ] Error messages display properly

### ✅ Build
- [ ] `npm run build` completes without errors
- [ ] `npm run preview` works correctly
- [ ] No console errors or warnings

## Build & Test

```bash
# Install dependencies
npm install

# Type checking
npm run typecheck

# Build for production
npm run build

# Preview production build locally
npm run preview
```

Check build output in `dist/` folder.

## Deployment Options

### Option 1: Vercel (Recommended)
Easiest deployment for this project.

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
vercel
```

3. **Configure Environment Variables in Vercel Dashboard:**
   - Go to Project Settings → Environment Variables
   - Add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

4. **Domain Configuration:**
   - Vercel provides a `.vercel.app` domain
   - Or connect custom domain in Settings → Domains

### Option 2: Netlify
1. **Install Netlify CLI:**
```bash
npm install -g netlify-cli
```

2. **Deploy:**
```bash
netlify deploy --prod --dir=dist
```

3. **Environment Variables:**
   - Netlify UI → Site Settings → Build & Deploy → Environment
   - Add Supabase credentials

### Option 3: Docker (Self-hosted)
Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

Build and run:
```bash
docker build -t dealticket .
docker run -p 3000:3000 -e VITE_SUPABASE_URL=your_url dealticket
```

### Option 4: Traditional Web Host
1. Build the project: `npm run build`
2. Upload `dist/` folder to your web host
3. Configure environment variables in host's control panel
4. Set up SPA routing (rewrite all routes to index.html)

## Post-Deployment

### Verify Live Site
- [ ] Homepage loads without errors
- [ ] Submit a test ticket → verify in Supabase
- [ ] Check console (F12) for errors
- [ ] Test on mobile devices
- [ ] Test ticket tracking
- [ ] Test feedback submission

### Monitor Performance
- [ ] Check page load time
- [ ] Monitor Supabase query performance
- [ ] Set up error logging (Sentry, etc.)

### Database Backups
- Supabase automatically backs up data
- Configure backup schedule in Project Settings
- Regular exports: Settings → Backups → Download

## Environment Variables for Production

```env
# Production Supabase (must be different from development)
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key_here
```

**⚠️ Important:**
- Never expose service role key in frontend
- Use Anon Key only (what's used now is correct)
- Implement admin authentication for admin updates

## Security Best Practices

✅ **Already Implemented:**
- Environment variables protected
- RLS policies restrict public access
- Anon key used (not service key)

🔐 **Recommended for Production:**
- [ ] Add admin authentication (password/OAuth)
- [ ] Implement rate limiting
- [ ] Add CORS restrictions in Supabase
- [ ] Enable HTTPS (auto with Vercel/Netlify)
- [ ] Add email verification for admin login
- [ ] Set up SSL certificate

## Troubleshooting Live Issues

### Blank Page
- Check Network tab in DevTools
- Verify env vars are set in deployment platform
- Check browser console for errors

### Database Errors
- Verify Supabase project is running
- Check RLS policies are correct
- Verify anon key matches

### Slow Performance
- Check Supabase database performance
- Enable CDN in Supabase settings
- Optimize database queries

### CORS Errors
- Supabase CORS should be auto-configured
- If issues: Project Settings → API → Add your domain

## Rollback Plan

1. Keep previous working build
2. Store database backup before major changes
3. Have environment variables backed up separately
4. Vercel/Netlify have automatic rollback options

## Monitoring & Maintenance

- Check Supabase usage/limits
- Monitor error logs
- Set up alerts for downtime
- Regular security updates

---

**Status:** ✅ Ready for Deployment
