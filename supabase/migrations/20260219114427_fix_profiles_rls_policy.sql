/*
  # Fix Profiles RLS Policy - Remove Infinite Recursion

  1. Changes
    - Drop all existing policies on profiles table
    - Create new, non-recursive policies
    - Allow authenticated users to view all profiles (needed for app functionality)
    - Allow users to update only their own profile
    - Allow users to insert their own profile during signup

  2. Security
    - Maintains proper access control
    - Prevents infinite recursion by avoiding self-referential queries
    - Uses simple auth.uid() checks instead of complex subqueries
*/

-- Drop existing policies that cause recursion
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "System can insert profiles" ON profiles;

-- Create new, simple policies without recursion

-- Allow authenticated users to read all profiles (needed for assigning users to projects/tasks)
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow users to insert their own profile during signup
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow admins to update any profile (we'll check role in application code)
CREATE POLICY "Service role can update profiles"
  ON profiles
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow service role to insert profiles
CREATE POLICY "Service role can insert profiles"
  ON profiles
  FOR INSERT
  TO service_role
  WITH CHECK (true);
