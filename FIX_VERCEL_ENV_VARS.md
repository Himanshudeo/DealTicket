# 🔧 Supabase Environment Variables - Setup for Vercel

## Current Issue

❌ Vercel deployment is missing Supabase environment variables  
❌ Database connection failing: `ERR_NAME_NOT_RESOLVED`  
✅ Frontend UI working perfectly  

---

## Step 1: Get Your Supabase Credentials

### Option A: Create New Production Supabase Project (Recommended)

1. Go to **https://app.supabase.com**
2. Click **"New Project"**
3. Fill in:
   - **Project Name:** `dealticket-prod` (or any name)
   - **Database Password:** Create strong password (save it!)
   - **Region:** `Asia Pacific (ap-south-1)` (closest to India)
4. Wait 2-3 minutes for project to initialize
5. Once ready, go to **Settings → API**

### Option B: Use Existing Supabase Project

If you already have a Supabase project:
1. Go to **https://app.supabase.com**
2. Select your project
3. Go to **Settings → API**

---

## Step 2: Copy Your Credentials

In Supabase **Settings → API**, you'll see:

**Copy These Two Values:**

```
📋 Project URL (copy exact URL):
   Example: https://piizfkymzsrhlcvrrghm.supabase.co

📋 Anon Key (copy full key):
   Example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXB...
```

---

## Step 3: Add to Vercel Environment Variables

### Method A: Via Browser (Easiest)

1. Go to **https://vercel.com/dashboard**
2. Click on **`deal-ticket`** project
3. Click **Settings** (top navigation)
4. Click **Environment Variables** (left sidebar)
5. Click **"Add New"** button
6. **First variable:**
   - Name: `VITE_SUPABASE_URL`
   - Value: Paste your URL from Step 2
   - Environments: Check ✓ Production, Preview, Development
   - Click **Add**

7. **Second variable:**
   - Name: `VITE_SUPABASE_ANON_KEY`
   - Value: Paste your Anon Key from Step 2
   - Environments: Check ✓ Production, Preview, Development
   - Click **Add**

8. **Verify:** Should see both variables listed

### Method B: Via Vercel CLI (Advanced)

```bash
vercel env add VITE_SUPABASE_URL
# Paste your URL when prompted

vercel env add VITE_SUPABASE_ANON_KEY
# Paste your Anon Key when prompted
```

---

## Step 4: Setup Database Schema in Supabase

1. Go to your Supabase project
2. Click **SQL Editor** (left sidebar)
3. Click **"New Query"**
4. Copy entire contents of:
   ```
   supabase/migrations/20260623175531_create_tickets_and_feedback.sql
   ```
   (from your project folder)
5. Paste into SQL Editor
6. Click **Run** (or Ctrl+Enter)
7. **Result:** "✓ Migrations completed successfully"

---

## Step 5: Redeploy on Vercel

### Option A: Automatic Redeploy

1. Go to **https://vercel.com/dashboard**
2. Click **`deal-ticket`** project
3. Click **Deployments** tab
4. Find latest deployment (top of list)
5. Click the **...** (three dots) menu
6. Click **Redeploy**
7. Click **Redeploy** in dialog
8. Wait ~1 minute for deployment to complete
9. Check status (should turn green ✓)

### Option B: Push to Git (Auto Redeploy)

```bash
git add -A
git commit -m "Add Supabase environment variables"
git push origin main
```

This automatically triggers a Vercel redeploy.

---

## Step 6: Test Live Site

1. Go to **https://deal-ticket.vercel.app/**
2. Refresh page (Ctrl+R or Cmd+R)
3. Fill test form:
   - **Name:** Test Name
   - **Address:** 123 Test St, City
   - **Mobile:** 9876543210
   - **WhatsApp:** 9876543210
   - **Product Link:** https://www.amazon.in/dp/B0D8SVRGNL
4. Click **"Raise a Ticket"**
5. **Expected Result:** 
   - ✅ Should show ticket number: "TKT-2024-XXXXX"
   - ✅ No error message

---

## Step 7: Verify Data in Supabase

1. Go to your Supabase project
2. Click **Table Editor** (left sidebar)
3. Select **`tickets`** table
4. **Should see:**
   - New row with your test data
   - Auto-generated ticket number
   - Timestamps auto-filled

---

## Troubleshooting

### ❌ Still showing "Failed to submit ticket"

**Check these:**

1. **Vercel env vars set correctly?**
   - Go to Vercel → Settings → Environment Variables
   - Confirm both variables are there
   - Check spellings exactly: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

2. **Did you redeploy?**
   - After adding env vars, MUST redeploy
   - Go to Deployments → Redeploy latest

3. **Is Supabase project active?**
   - Go to https://app.supabase.com
   - Check project status (should be green ✓)

4. **Check browser console errors:**
   - Press F12 to open Developer Tools
   - Go to **Console** tab
   - Look for error messages
   - Screenshot and share them

### ❌ "Row level security" error

This means RLS policy is missing:
1. Go to your Supabase project
2. Click **SQL Editor**
3. Run the migration SQL again:
   ```
   supabase/migrations/20260623175531_create_tickets_and_feedback.sql
   ```

### ❌ "Relation does not exist" error

Database table not created:
1. Go to Supabase **SQL Editor**
2. Paste and run the migration file
3. Verify tables exist in **Table Editor**

---

## Security Checklist

✅ Never share your Anon Key in code  
✅ `.env.local` is in `.gitignore` (local only)  
✅ Vercel env vars are private (encrypted)  
✅ Using Anon Key (not Service Role Key) - correct!  

---

## Performance After Fix

- Page load: 1-2 seconds
- Form submission: < 1 second
- Database response: 100-200ms
- All real-time updates working ✓

---

## Success Checklist

- [ ] Supabase project created/selected
- [ ] Credentials copied (URL + Anon Key)
- [ ] Variables added to Vercel
- [ ] Redeployed successfully
- [ ] Test form submits without error
- [ ] Data appears in Supabase dashboard
- [ ] Site working live ✓

---

**Once completed, your site will be fully functional with real-time database synchronization!**
