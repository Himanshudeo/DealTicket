# 🎟️ DealTicket - E-Commerce Discount Support Platform

A modern web platform connecting Flipkart/Amazon customers with discount deal finders. Customers submit product links, and admins negotiate exclusive discounts and deliver them via WhatsApp.

## Features

✅ **Customer Portal**
- Submit product links from Flipkart/Amazon
- Auto-detect platform (Flipkart vs Amazon)
- Real-time ticket tracking
- Share feedback and ratings

✅ **Admin Panel**
- View all customer tickets
- Filter by status (Open, In Progress, Resolved, Closed)
- Search tickets by customer name/ticket number
- Add discount details and admin replies
- View customer feedback analytics

✅ **Database**
- PostgreSQL (Supabase)
- Auto-generated ticket numbers (TKT-2024-00001)
- Feedback storage with ratings
- Row-Level Security (RLS) for access control

## Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS
- **Build:** Vite
- **Database:** Supabase (PostgreSQL)
- **Icons:** Lucide React
- **Package Manager:** npm

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase
Create `.env.local` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed setup instructions.

### 3. Start Development Server
```bash
npm run dev
```

Server runs at `http://localhost:5173`

### 4. Build for Production
```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── TicketForm.tsx         # Customer ticket submission
│   ├── TrackTicket.tsx        # Ticket status tracking
│   ├── FeedbackForm.tsx       # Customer feedback modal
│   ├── AdminPanel.tsx         # Admin dashboard
│   ├── AdminLogin.tsx         # Admin authentication
│   ├── Header.tsx             # Navigation
│   ├── Footer.tsx             # Footer
│   └── TicketSuccess.tsx      # Success confirmation
├── lib/
│   └── supabase.ts            # Supabase client config
├── types.ts                   # TypeScript interfaces
├── App.tsx                    # Main app component
└── main.tsx                   # Entry point

database/
├── schema.sql                 # Database schema
└── supabase/migrations/       # Migration files
```

## Database Schema

### Tickets Table
```sql
- id (uuid)              -- Unique ID
- ticket_number (text)   -- Auto-generated: TKT-2024-00001
- name (text)            -- Customer name
- address (text)         -- Delivery address
- mobile_number (text)   -- 10-digit mobile
- whatsapp_number (text) -- WhatsApp number
- product_link (text)    -- Product URL
- platform (text)        -- 'flipkart' | 'amazon' | 'other'
- status (text)          -- 'open' | 'in_progress' | 'resolved' | 'closed'
- admin_reply (text)     -- Admin's discount info
- discount_amount (text) -- Discount value
- created_at (datetime)
- updated_at (datetime)
```

### Feedback Table
```sql
- id (uuid)              -- Unique ID
- ticket_id (uuid)       -- Optional: linked ticket
- customer_name (text)   -- Feedback author
- rating (int)           -- 1-5 stars
- message (text)         -- Review text
- created_at (datetime)
```

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # Type check with TypeScript
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_SUPABASE_URL` | ✅ Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | ✅ Yes | Supabase anon API key |

## Troubleshooting

### Connection Issues
- Check `.env.local` has correct credentials
- Verify Supabase project is active
- Run database schema setup
- Check browser console for detailed errors

### Build Issues
```bash
rm -rf node_modules
npm install
npm run build
```

## Features Coming Soon

- 🔐 Admin authentication & password protection
- 📧 Email notifications
- 💬 In-app messaging between customers and admins
- 📊 Analytics dashboard
- 🔔 WhatsApp integration for direct messaging
- 📱 Mobile app

## License

MIT

## Support

For issues or questions, check:
1. [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) - Database setup guide
2. Browser console for error messages
3. GitHub issues (coming soon)

---

**Last Updated:** July 2024
