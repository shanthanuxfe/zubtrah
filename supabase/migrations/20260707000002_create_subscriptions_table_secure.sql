/*
# Create subscriptions table with user isolation

## Summary
Creates the subscriptions table with proper user isolation and secure RLS policies.
This is a single migration for fresh Supabase project setup.

## 1. Schema Changes

### Create subscriptions table
- `id` (uuid, primary key, default gen_random_uuid())
- `user_id` (uuid, not null) - references auth.users(id) for user isolation
- `name` (text, not null) - subscription name
- `price` (numeric, not null) - subscription price
- `currency` (text, not null) - currency code
- `billing_cycle` (text, not null) - 'monthly' or 'yearly'
- `renewal_date` (date, not null) - next renewal date
- `category` (text, not null, default 'Other') - subscription category
- `notes` (text, nullable) - additional notes
- `active` (boolean, not null, default true) - subscription status
- `created_at` (timestamptz, not null, default now()) - creation timestamp
- `updated_at` (timestamptz, not null, default now()) - last update timestamp

## 2. Indexes
- Index on `user_id` for efficient user-specific queries
- Index on `renewal_date` for sorting and filtering

## 3. Security
- Enable Row Level Security (RLS)
- Create secure user-scoped policies:
  - Users can only SELECT their own subscriptions
  - Users can only INSERT subscriptions for themselves
  - Users can only UPDATE their own subscriptions
  - Users can only DELETE their own subscriptions
- Unauthenticated users cannot access subscriptions
*/

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  name text NOT NULL,
  price numeric NOT NULL,
  currency text NOT NULL,
  billing_cycle text NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  renewal_date date NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  notes text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id 
  ON subscriptions(user_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_renewal_date 
  ON subscriptions(renewal_date);

-- Enable Row Level Security
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Create secure user-scoped policies
-- SELECT: Users can only read their own subscriptions
CREATE POLICY "users_select_own_subscriptions" ON subscriptions 
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = user_id);

-- INSERT: Users can only create subscriptions for themselves
CREATE POLICY "users_insert_own_subscriptions" ON subscriptions 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own subscriptions
CREATE POLICY "users_update_own_subscriptions" ON subscriptions 
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own subscriptions
CREATE POLICY "users_delete_own_subscriptions" ON subscriptions 
  FOR DELETE 
  TO authenticated 
  USING (auth.uid() = user_id);