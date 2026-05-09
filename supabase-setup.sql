-- Supabase Setup Script
-- Run this in your Supabase SQL Editor

-- Create expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  amount NUMERIC NOT NULL,
  category TEXT NOT NULL,
  note TEXT,
  user_id TEXT
);

-- Enable Row Level Security (optional - remove if you don't need auth)
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Create policy for anonymous access (for demo purposes)
-- NOTE: In production, you'd want proper authentication
CREATE POLICY "Allow public access" ON expenses
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert" ON expenses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public delete" ON expenses
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses(created_at DESC);