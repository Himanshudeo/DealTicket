# ✅ QUICK FIX CHECKLIST

## 🚀 To Fix Database Connection - Follow These 3 Steps

### STEP 1️⃣: Get Supabase URL & Key (2 minutes)

Go to: https://app.supabase.com → Your Project → Settings → API

**Copy:**
- 📋 **Project URL** (looks like: `https://xxxxx.supabase.co`)
- 📋 **Anon Key** (long string starting with `eyJh...`)

---

### STEP 2️⃣: Add to Vercel (2 minutes)

Go to: https://vercel.com → deal-ticket → Settings → Environment Variables

**Add 2 variables:**

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | Your Project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Anon Key |

For each:
- Select all 3 checkboxes: ✓ Production ✓ Preview ✓ Development
- Click **Add**

---

### STEP 3️⃣: Redeploy (1 minute)

Go to: https://vercel.com → deal-ticket → Deployments

Click **...** on latest → Click **Redeploy** → Wait for ✓

---

### STEP 4️⃣: Setup Database (1 minute)

Go to: https://app.supabase.com → Your Project → SQL Editor

1. Click **New Query**
2. Open file: `supabase/migrations/20260623175531_create_tickets_and_feedback.sql`
3. Copy all content
4. Paste into SQL Editor
5. Click **Run**
6. Done! ✓

---

## ✅ TEST IT

Go to: https://deal-ticket.vercel.app/

Fill form + Submit → Should show ticket number ✓

---

**That's it! 4 simple steps = Database connected ✅**
