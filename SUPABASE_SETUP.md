# 🗄️ Supabase Setup Guide for DealTicket

## Prerequisites
- Supabase account (create free at https://supabase.com)
- A new Supabase project

## Step 1: Get Your Credentials

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your project
3. Navigate to **Settings → API**
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Anon Key** → `VITE_SUPABASE_ANON_KEY`

## Step 2: Create Environment File

1. In the project root, create `.env.local`:
```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

2. Never commit `.env.local` to git (already in `.gitignore`)

## Step 3: Setup Database Schema

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New Query**
3. Copy the contents of `supabase/migrations/20260623175531_create_tickets_and_feedback.sql`
4. Paste into the SQL editor
5. Click **Run** (⌘+Enter)

The schema creates:
- `tickets` table with auto-incrementing ticket numbers
- `feedback` table for customer reviews
- RLS policies for public access

## Step 4: Test Connection

In your browser console, you should see:
```
✅ Supabase connection successful
```

If you see an error, check:
- [ ] Environment variables are set correctly
- [ ] Project is active in Supabase dashboard
- [ ] Database schema is created
- [ ] No typos in URL/Keys

## Step 5: Start Development

```bash
npm run dev
```

Try submitting a ticket - it should create a record in your Supabase database.

## Troubleshooting

### ❌ "Supabase credentials are missing"
- Check `.env.local` exists and has correct values
- Restart `npm run dev` after creating `.env.local`

### ❌ "Row level security" error
- Run the SQL schema again
- Ensure RLS policies are created

### ❌ Connection timeout
- Check internet connection
- Verify Supabase project is running
- Check if firewall blocks supabase.co

### ✅ Debug Mode
Check browser console for detailed error messages when operations fail.

## Database Schema Summary

**tickets table:**
- Auto-generates ticket numbers (TKT-2024-00001)
- Stores: name, address, mobile, WhatsApp, product link, platform, status, admin reply, discount

**feedback table:**
- Stores customer ratings and messages
- Optional link to ticket

## Security Notes

- ✅ RLS policies allow public insert (tickets & feedback)
- ✅ Public can only read own ticket via ticket_number
- ✅ Admin needs authentication to update tickets (not yet implemented)
- 🔐 Never share `.env.local` or anon keys
