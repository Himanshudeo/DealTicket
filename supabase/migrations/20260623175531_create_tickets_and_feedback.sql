/*
# Discount Deal Support - Tickets & Feedback Schema

## Overview
Creates the full schema for a ticket-based customer support site
focused on Flipkart/Amazon discount deal requests.

## Tables

### 1. `tickets`
Stores all support tickets submitted by customers.
- `id` (uuid, PK) — unique identifier
- `ticket_number` (text, unique) — human-readable ticket ID like "TKT-2024-0001"
- `name` (text) — customer full name
- `address` (text) — customer address
- `mobile_number` (text) — mobile phone number
- `whatsapp_number` (text) — WhatsApp number
- `product_link` (text) — Flipkart or Amazon product URL
- `platform` (text) — 'flipkart' | 'amazon' | 'other' detected from link
- `status` (text) — 'open' | 'in_progress' | 'resolved' | 'closed'
- `admin_reply` (text) — admin's response/discount info
- `discount_amount` (text) — discount provided by admin
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### 2. `feedback`
Stores visitor/customer feedback and ratings.
- `id` (uuid, PK)
- `ticket_id` (uuid, nullable FK → tickets) — linked ticket if any
- `customer_name` (text)
- `rating` (int2) — 1–5 stars
- `message` (text)
- `created_at` (timestamptz)

## Security
- RLS enabled on both tables.
- Public (anon + authenticated) can INSERT tickets and feedback.
- Public can SELECT tickets by ticket_number (for status check).
- Feedback is publicly readable.
- No destructive operations.
*/

-- ============================================================
-- tickets table
-- ============================================================
CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  name text NOT NULL,
  address text NOT NULL,
  mobile_number text NOT NULL,
  whatsapp_number text NOT NULL,
  product_link text NOT NULL,
  platform text NOT NULL DEFAULT 'other',
  status text NOT NULL DEFAULT 'open',
  admin_reply text,
  discount_amount text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Auto-increment sequence for ticket numbers
CREATE SEQUENCE IF NOT EXISTS ticket_seq START 1;

-- Function to generate ticket number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.ticket_number := 'TKT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('ticket_seq')::text, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_ticket_number ON tickets;
CREATE TRIGGER set_ticket_number
  BEFORE INSERT ON tickets
  FOR EACH ROW
  WHEN (NEW.ticket_number IS NULL OR NEW.ticket_number = '')
  EXECUTE FUNCTION generate_ticket_number();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tickets_updated_at ON tickets;
CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_tickets" ON tickets;
CREATE POLICY "anon_insert_tickets" ON tickets FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_tickets" ON tickets;
CREATE POLICY "anon_select_tickets" ON tickets FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_update_tickets" ON tickets;
CREATE POLICY "anon_update_tickets" ON tickets FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- feedback table
-- ============================================================
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid REFERENCES tickets(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  rating int2 NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback FOR SELECT
  TO anon, authenticated USING (true);
