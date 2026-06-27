-- ============================================================
-- DealTicket - Flipkart & Amazon Discount Support Platform
-- Complete Database Schema
-- Database: PostgreSQL (Supabase)
-- ============================================================
-- HOW TO USE:
--   Option 1 (Supabase): Paste into Supabase SQL Editor and run.
--   Option 2 (Local PG): psql -U postgres -d your_db -f schema.sql
-- ============================================================


-- ============================================================
-- SEQUENCE: ticket_seq
-- Used to generate unique sequential ticket numbers.
-- ============================================================
CREATE SEQUENCE IF NOT EXISTS ticket_seq START 1;


-- ============================================================
-- TABLE: tickets
-- Stores all support tickets submitted by customers.
-- ============================================================
CREATE TABLE IF NOT EXISTS tickets (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number    text        UNIQUE NOT NULL DEFAULT '',
  name             text        NOT NULL,
  address          text        NOT NULL,
  mobile_number    text        NOT NULL,
  whatsapp_number  text        NOT NULL,
  product_link     text        NOT NULL,
  platform         text        NOT NULL DEFAULT 'other',
  -- platform values: 'flipkart' | 'amazon' | 'other'
  status           text        NOT NULL DEFAULT 'open',
  -- status values: 'open' | 'in_progress' | 'resolved' | 'closed'
  admin_reply      text,
  discount_amount  text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Index for fast ticket number lookups
CREATE INDEX IF NOT EXISTS idx_tickets_ticket_number ON tickets(ticket_number);
-- Index for status filtering in admin panel
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
-- Index for ordering by creation date
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets(created_at DESC);


-- ============================================================
-- FUNCTION: generate_ticket_number()
-- Auto-generates ticket numbers in format: TKT-YYYY-NNNNN
-- Example: TKT-2024-00001, TKT-2024-00002 ...
-- ============================================================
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


-- ============================================================
-- FUNCTION: update_updated_at()
-- Automatically sets updated_at to current timestamp on UPDATE.
-- ============================================================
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


-- ============================================================
-- TABLE: feedback
-- Stores customer/visitor feedback with star ratings.
-- Optionally linked to a ticket via ticket_id.
-- ============================================================
CREATE TABLE IF NOT EXISTS feedback (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id      uuid        REFERENCES tickets(id) ON DELETE SET NULL,
  customer_name  text        NOT NULL,
  rating         int2        NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message        text        NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- Index for joining feedback with tickets
CREATE INDEX IF NOT EXISTS idx_feedback_ticket_id ON feedback(ticket_id);
-- Index for ordering by creation date
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Required by Supabase. Allows the anon (public) key to
-- read/write tickets and feedback without authentication.
-- ============================================================

-- --- tickets ---
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_tickets" ON tickets;
CREATE POLICY "anon_insert_tickets" ON tickets
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_tickets" ON tickets;
CREATE POLICY "anon_select_tickets" ON tickets
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "anon_update_tickets" ON tickets;
CREATE POLICY "anon_update_tickets" ON tickets
  FOR UPDATE TO anon, authenticated
  USING (true) WITH CHECK (true);

-- --- feedback ---
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback
  FOR SELECT TO anon, authenticated
  USING (true);


-- ============================================================
-- SAMPLE DATA (optional — remove before production use)
-- ============================================================
/*
INSERT INTO tickets (name, address, mobile_number, whatsapp_number, product_link, platform, status, admin_reply, discount_amount)
VALUES
  ('Rahul Sharma',  '12 MG Road, Bangalore 560001', '9876543210', '9876543210', 'https://www.amazon.in/dp/B09G9HDQWL', 'amazon',   'resolved',    'Use code RAHUL200 at checkout for an extra ₹200 off!', '₹200 off'),
  ('Priya Menon',   '45 Anna Salai, Chennai 600002', '9123456780', '9123456780', 'https://www.flipkart.com/product/abc123',         'flipkart', 'in_progress', NULL, NULL),
  ('Ankit Kumar',   '7 Lajpat Nagar, New Delhi 110024', '9988776655', '9988776655', 'https://www.amazon.in/dp/B08N5WRWNW', 'amazon', 'open',        NULL, NULL);

INSERT INTO feedback (ticket_id, customer_name, rating, message)
VALUES
  (NULL, 'Rahul S.',  5, 'Got ₹800 off on my Amazon order within 2 hours! Amazing service.'),
  (NULL, 'Priya M.',  5, 'Flipkart deal was processed super fast. Highly recommend!'),
  (NULL, 'Ankit K.',  4, 'Team is very responsive. Saved ₹1200 on a phone purchase.');
*/
