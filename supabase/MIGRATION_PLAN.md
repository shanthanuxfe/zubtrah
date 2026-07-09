# Supabase Database Migration Plan
## For Fresh Supabase Project Setup

This document provides step-by-step instructions to set up a new Supabase project for the Zubtrah application.

---

## Prerequisites

1. A new Supabase project has been created at https://supabase.com
2. You have your project credentials:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon Key** (found in Project Settings → API)
3. Supabase CLI is installed (optional, for local development)

---

## Database Schema Overview

The Zubtrah app requires:
- **Authentication**: Built-in Supabase Auth (enabled by default)
- **subscriptions table**: Stores user subscription data with user isolation
- **RLS Policies**: Ensures users can only access their own subscriptions

---

## Migration Execution

### Option A: Using Supabase Dashboard (Recommended)

Execute the following SQL file via the Supabase Dashboard SQL Editor:

#### Single Migration File
**File**: `supabase/migrations/20260707000002_create_subscriptions_table_secure.sql`

**What it does**:
- Creates the `subscriptions` table with all required columns including `user_id`
- Sets up indexes for performance (user_id, renewal_date)
- Enables Row Level Security (RLS)
- Creates 4 secure user-scoped RLS policies (no permissive policies)
- Ensures users can only access their own subscriptions

**How to execute**:
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy the entire contents of `20260707000002_create_subscriptions_table_secure.sql`
4. Paste into the SQL Editor
5. Click **Run** (or press Ctrl+Enter)

---

### Option B: Using Supabase CLI (For Local Development)

If you have Supabase CLI installed and linked to your project:

```bash
# Navigate to your project directory
cd "c:\Users\shant\Downloads\mobile Zubtrah\ZUB -1 Copy"

# Apply all migrations in order
supabase db push
```

The CLI will automatically:
1. Detect migration files in `supabase/migrations/`
2. Apply them in timestamp order
3. Track which migrations have been applied

---

## Verification Steps

After executing the migration, verify the setup:

### 1. Check Table Structure
```sql
-- Run this in SQL Editor to verify table exists
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'subscriptions'
ORDER BY ordinal_position;
```

**Expected columns**:
- `id` (uuid)
- `user_id` (uuid, not null, references auth.users)
- `name` (text, not null)
- `price` (numeric, not null)
- `currency` (text, not null)
- `billing_cycle` (text, not null)
- `renewal_date` (date, not null)
- `category` (text, not null)
- `notes` (text, nullable)
- `active` (boolean, not null)
- `created_at` (timestamptz, not null)
- `updated_at` (timestamptz, not null)

### 2. Check RLS Policies
```sql
-- Run this to verify policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'subscriptions';
```

**Expected policies** (4 policies):
- `users_select_own_subscriptions` (SELECT, authenticated only)
- `users_insert_own_subscriptions` (INSERT, authenticated only)
- `users_update_own_subscriptions` (UPDATE, authenticated only)
- `users_delete_own_subscriptions` (DELETE, authenticated only)

**Important**: There should be NO policies for `anon` role. Only `authenticated` users can access the table.

### 3. Check Indexes
```sql
-- Run this to verify indexes
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'subscriptions';
```

**Expected indexes**:
- `idx_subscriptions_user_id`
- `idx_subscriptions_renewal_date`
- `subscriptions_pkey` (auto-created for primary key)

### 4. Check Foreign Key Constraint
```sql
-- Run this to verify foreign key
SELECT conname, conrelid::regclass, confrelid::regclass
FROM pg_constraint
WHERE conrelid = 'subscriptions'::regclass
  AND contype = 'f';
```

**Expected**: One foreign key constraint on `user_id` referencing `auth.users(id)`

---

## Final Configuration

### Update Environment Variables

Once migration is complete, update your `.env` file with your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these**:
1. Go to your Supabase Dashboard
2. Click on your project
3. Go to **Project Settings** (gear icon)
4. Navigate to **API** section
5. Copy:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
   - **anon public** key → `EXPO_PUBLIC_SUPABASE_ANON_KEY`

---

## Application Readiness

### ✅ Ready to Use When:

1. **Migration executed successfully** (no errors in SQL Editor)
2. **Table structure verified** (all 12 columns present with correct types)
3. **RLS policies verified** (4 user-scoped policies, no anon policies)
4. **Foreign key verified** (user_id references auth.users)
5. **Indexes verified** (user_id and renewal_date indexes exist)
6. **Environment variables updated** in `.env` file
7. **App restarted** (to pick up new environment variables)

### After completing the above:

```bash
# Start the development server
npm start

# Or for specific platform
npm run ios
npm run android
npm run web
```

The application will be **fully functional** with:
- ✅ User authentication (signup/login)
- ✅ Subscription CRUD operations
- ✅ User data isolation (each user sees only their subscriptions)
- ✅ Secure RLS enforcement at database level
- ✅ Optimized queries with indexes
- ✅ Production-ready security

---

## Important Notes

### Authentication
- Supabase Auth is **enabled by default** in all new projects
- No additional migration needed for auth
- Users can sign up via the app's signup screen
- Email confirmation can be configured in Supabase Dashboard → Authentication

### Data Isolation
- The `user_id` column is **required** and **not nullable**
- All queries in the app automatically filter by `user_id = auth.uid()`
- RLS policies enforce this at the database level
- Users cannot access other users' subscriptions (even if they guess the ID)

### Security
- **Never** disable RLS in production
- Only authenticated users can access subscriptions
- All operations are scoped to the authenticated user
- No permissive policies exist - only secure user-scoped policies

### Why This Approach is Better

**Single Migration Benefits**:
1. **No duplicates**: Table, columns, and indexes are created exactly once
2. **No conflicts**: No ALTER TABLE statements needed after CREATE TABLE
3. **Cleaner**: One migration instead of two
4. **Production-ready**: Secure policies from the start, no permissive window
5. **Easier to maintain**: Single source of truth for schema
6. **Faster**: One execution instead of two

**Why the old two-migration approach was unnecessary**:
1. Migration 1 created the table WITH user_id already included
2. Migration 2 tried to ADD user_id again (redundant)
3. Migration 2 was designed for upgrading existing databases, not fresh setup
4. The permissive policies in Migration 1 created a security vulnerability window
5. Duplicate index creation was wasteful

---

## Troubleshooting

**Issue**: "relation 'subscriptions' does not exist"
- **Solution**: Execute the migration file

**Issue**: "new row violates row-level security policy"
- **Solution**: Ensure user is authenticated (logged in) before adding subscriptions

**Issue**: "permission denied for table subscriptions"
- **Solution**: Verify RLS policies are created (check that migration completed successfully)

**Issue**: "insert or update on table violates foreign key constraint"
- **Solution**: Ensure user is authenticated (user_id must exist in auth.users)

---

## Migration File Reference

| File | Purpose |
|------|---------|
| `20260707000002_create_subscriptions_table_secure.sql` | Creates subscriptions table with secure RLS policies (single migration) |

**Note**: Only ONE migration file is needed for a fresh Supabase project.

---

## Support

For issues with:
- **Supabase setup**: Check [Supabase Docs](https://supabase.com/docs)
- **App functionality**: Check app logs in console
- **Database errors**: Check SQL Editor error messages

---

**Last Updated**: 2026-07-07  
**App Version**: Zubtrah Subscription Reminder  
**Database**: Supabase PostgreSQL  
**Migration Count**: 1 (single, production-ready migration)