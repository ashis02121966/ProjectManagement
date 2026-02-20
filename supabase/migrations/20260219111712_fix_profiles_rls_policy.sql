/*
  # Fix Profiles RLS Policy

  ## Changes
  - Drop existing profiles SELECT policy
  - Create a simpler policy that allows users to read their own profile and any profile
  - This prevents circular dependency issues during authentication
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Users can view own and team profiles" ON profiles;

-- Create simpler policy: users can view their own profile and all profiles if authenticated
CREATE POLICY "Authenticated users can view profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);
