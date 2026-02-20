/*
  # Intelligent Project Management System - Complete Schema

  ## Overview
  This migration creates a comprehensive project management system with financial tracking,
  task dependencies, vendor management, RBAC, and intelligent progress monitoring.

  ## New Tables

  ### 1. `profiles`
  Extended user information linked to auth.users
  - `id` (uuid, FK to auth.users)
  - `email` (text)
  - `full_name` (text)
  - `role_id` (uuid, FK to roles)
  - `avatar_url` (text, optional)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `roles`
  System roles for RBAC
  - `id` (uuid, PK)
  - `name` (text, unique) - e.g., 'admin', 'project_manager', 'task_owner', 'vendor', 'viewer'
  - `description` (text)
  - `permissions` (jsonb) - Stores permission flags
  - `created_at` (timestamptz)

  ### 3. `projects`
  Core project information with financial details
  - `id` (uuid, PK)
  - `name` (text)
  - `description` (text)
  - `project_code` (text, unique)
  - `status` (text) - 'planning', 'active', 'on_hold', 'completed', 'cancelled'
  - `start_date` (date)
  - `end_date` (date)
  - `budget` (numeric)
  - `actual_cost` (numeric)
  - `currency` (text)
  - `kickoff_meeting_date` (timestamptz)
  - `kickoff_meeting_notes` (text)
  - `owner_id` (uuid, FK to profiles)
  - `progress_percentage` (numeric, 0-100)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `project_documents`
  Document storage for projects
  - `id` (uuid, PK)
  - `project_id` (uuid, FK to projects)
  - `name` (text)
  - `file_path` (text)
  - `file_size` (bigint)
  - `file_type` (text)
  - `uploaded_by` (uuid, FK to profiles)
  - `uploaded_at` (timestamptz)

  ### 5. `task_templates`
  Reusable task templates
  - `id` (uuid, PK)
  - `name` (text)
  - `description` (text)
  - `tasks_data` (jsonb) - Array of template tasks with structure
  - `created_by` (uuid, FK to profiles)
  - `created_at` (timestamptz)

  ### 6. `tasks`
  Project tasks with dependencies
  - `id` (uuid, PK)
  - `project_id` (uuid, FK to projects)
  - `name` (text)
  - `description` (text)
  - `task_code` (text)
  - `status` (text) - 'not_started', 'in_progress', 'blocked', 'completed', 'cancelled'
  - `priority` (text) - 'low', 'medium', 'high', 'critical'
  - `start_date` (date)
  - `end_date` (date)
  - `original_duration` (integer) - in days
  - `actual_duration` (integer)
  - `estimated_cost` (numeric)
  - `actual_cost` (numeric)
  - `completion_percentage` (numeric, 0-100)
  - `owner_id` (uuid, FK to profiles)
  - `vendor_id` (uuid, FK to vendors, optional)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 7. `task_dependencies`
  Task predecessor relationships
  - `id` (uuid, PK)
  - `task_id` (uuid, FK to tasks) - The dependent task
  - `predecessor_id` (uuid, FK to tasks) - The task that must complete first
  - `dependency_type` (text) - 'finish_to_start', 'start_to_start', 'finish_to_finish', 'start_to_finish'
  - `lag_days` (integer) - Optional delay between tasks
  - `created_at` (timestamptz)

  ### 8. `vendors`
  Vendor/contractor information
  - `id` (uuid, PK)
  - `name` (text)
  - `contact_person` (text)
  - `email` (text)
  - `phone` (text)
  - `address` (text)
  - `status` (text) - 'active', 'inactive'
  - `created_at` (timestamptz)

  ### 9. `project_vendors`
  Many-to-many relationship between projects and vendors
  - `id` (uuid, PK)
  - `project_id` (uuid, FK to projects)
  - `vendor_id` (uuid, FK to vendors)
  - `assigned_at` (timestamptz)

  ### 10. `progress_reports`
  Task progress updates by owners
  - `id` (uuid, PK)
  - `task_id` (uuid, FK to tasks)
  - `reported_by` (uuid, FK to profiles)
  - `completion_percentage` (numeric)
  - `notes` (text)
  - `reported_at` (timestamptz)

  ### 11. `satellite_data`
  Satellite imagery analysis for progress verification
  - `id` (uuid, PK)
  - `project_id` (uuid, FK to projects)
  - `image_url` (text)
  - `capture_date` (timestamptz)
  - `analyzed_progress` (numeric) - AI-analyzed progress percentage
  - `analysis_notes` (jsonb)
  - `created_at` (timestamptz)

  ### 12. `notifications`
  System notifications for users
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to profiles)
  - `title` (text)
  - `message` (text)
  - `type` (text) - 'task_completed', 'dependency_met', 'deadline_approaching', 'progress_alert'
  - `related_entity_type` (text) - 'project', 'task'
  - `related_entity_id` (uuid)
  - `is_read` (boolean)
  - `created_at` (timestamptz)

  ### 13. `application_settings`
  System-wide settings
  - `id` (uuid, PK)
  - `setting_key` (text, unique)
  - `setting_value` (jsonb)
  - `updated_by` (uuid, FK to profiles)
  - `updated_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Policies for authenticated users based on roles
  - Restrictive policies checking ownership and permissions

  ## Important Notes
  1. All tables use UUID primary keys
  2. Timestamps track creation and updates
  3. Financial fields use numeric type for precision
  4. JSONB used for flexible data structures
  5. Task dependencies support MS Project-style relationships
  6. Progress calculation considers task weights and dependencies
*/

-- Create roles table first (no dependencies)
CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  permissions jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role_id uuid REFERENCES roles(id),
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create vendors table
CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text,
  email text,
  phone text,
  address text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  project_code text UNIQUE NOT NULL,
  status text DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'on_hold', 'completed', 'cancelled')),
  start_date date,
  end_date date,
  budget numeric(15,2) DEFAULT 0,
  actual_cost numeric(15,2) DEFAULT 0,
  currency text DEFAULT 'USD',
  kickoff_meeting_date timestamptz,
  kickoff_meeting_notes text,
  owner_id uuid REFERENCES profiles(id),
  progress_percentage numeric(5,2) DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create project_documents table
CREATE TABLE IF NOT EXISTS project_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  file_type text,
  uploaded_by uuid REFERENCES profiles(id),
  uploaded_at timestamptz DEFAULT now()
);

ALTER TABLE project_documents ENABLE ROW LEVEL SECURITY;

-- Create task_templates table
CREATE TABLE IF NOT EXISTS task_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  tasks_data jsonb DEFAULT '[]',
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE task_templates ENABLE ROW LEVEL SECURITY;

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  task_code text,
  status text DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'blocked', 'completed', 'cancelled')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  start_date date,
  end_date date,
  original_duration integer,
  actual_duration integer,
  estimated_cost numeric(15,2) DEFAULT 0,
  actual_cost numeric(15,2) DEFAULT 0,
  completion_percentage numeric(5,2) DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  owner_id uuid REFERENCES profiles(id),
  vendor_id uuid REFERENCES vendors(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create task_dependencies table
CREATE TABLE IF NOT EXISTS task_dependencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  predecessor_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  dependency_type text DEFAULT 'finish_to_start' CHECK (dependency_type IN ('finish_to_start', 'start_to_start', 'finish_to_finish', 'start_to_finish')),
  lag_days integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT no_self_dependency CHECK (task_id != predecessor_id)
);

ALTER TABLE task_dependencies ENABLE ROW LEVEL SECURITY;

-- Create project_vendors table
CREATE TABLE IF NOT EXISTS project_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  vendor_id uuid REFERENCES vendors(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  UNIQUE(project_id, vendor_id)
);

ALTER TABLE project_vendors ENABLE ROW LEVEL SECURITY;

-- Create progress_reports table
CREATE TABLE IF NOT EXISTS progress_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  reported_by uuid REFERENCES profiles(id),
  completion_percentage numeric(5,2) CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  notes text,
  reported_at timestamptz DEFAULT now()
);

ALTER TABLE progress_reports ENABLE ROW LEVEL SECURITY;

-- Create satellite_data table
CREATE TABLE IF NOT EXISTS satellite_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  image_url text,
  capture_date timestamptz,
  analyzed_progress numeric(5,2) CHECK (analyzed_progress >= 0 AND analyzed_progress <= 100),
  analysis_notes jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE satellite_data ENABLE ROW LEVEL SECURITY;

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text CHECK (type IN ('task_completed', 'dependency_met', 'deadline_approaching', 'progress_alert', 'general')),
  related_entity_type text,
  related_entity_id uuid,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create application_settings table
CREATE TABLE IF NOT EXISTS application_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb DEFAULT '{}',
  updated_by uuid REFERENCES profiles(id),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE application_settings ENABLE ROW LEVEL SECURITY;

-- Insert default roles
INSERT INTO roles (name, description, permissions) VALUES
  ('admin', 'System Administrator', '{"all": true}'),
  ('project_manager', 'Project Manager', '{"projects": ["create", "read", "update", "delete"], "tasks": ["create", "read", "update", "delete"], "users": ["read"]}'),
  ('task_owner', 'Task Owner', '{"tasks": ["read", "update"], "progress": ["create"]}'),
  ('vendor', 'Vendor/Contractor', '{"tasks": ["read", "update"], "progress": ["create"]}'),
  ('viewer', 'Viewer', '{"projects": ["read"], "tasks": ["read"]}')
ON CONFLICT (name) DO NOTHING;

-- Insert default application settings
INSERT INTO application_settings (setting_key, setting_value) VALUES
  ('theme', '{"primaryColor": "#3b82f6", "backgroundColor": "#ffffff", "darkMode": false}'),
  ('session', '{"timeout": 3600, "extendOnActivity": true}'),
  ('notifications', '{"email": true, "push": false, "deadlineWarningDays": 3}')
ON CONFLICT (setting_key) DO NOTHING;

-- RLS Policies

-- Roles: Admins can manage, all authenticated users can read
CREATE POLICY "Authenticated users can view roles"
  ON roles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage roles"
  ON roles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

-- Profiles: Users can view their own, admins and PMs can view all
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles p
    JOIN roles r ON p.role_id = r.id
    WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
  ));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "System can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- Vendors: Admins and PMs can manage, others can read
CREATE POLICY "Users can view vendors"
  ON vendors FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and PMs can manage vendors"
  ON vendors FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Projects: Users can view projects they're involved in
CREATE POLICY "Users can view accessible projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM tasks t
      WHERE t.project_id = projects.id AND t.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

CREATE POLICY "PMs and admins can create projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

CREATE POLICY "Project owners and admins can update projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  )
  WITH CHECK (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Project Documents: Users can view documents for accessible projects
CREATE POLICY "Users can view accessible project documents"
  ON project_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_documents.project_id AND (
        p.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM tasks t
          WHERE t.project_id = p.id AND t.owner_id = auth.uid()
        ) OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

CREATE POLICY "Users can upload documents to accessible projects"
  ON project_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_documents.project_id AND (
        p.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

-- Task Templates: Authenticated users can view, PMs and admins can manage
CREATE POLICY "Users can view task templates"
  ON task_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "PMs and admins can create templates"
  ON task_templates FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Tasks: Users can view tasks they own or from their projects
CREATE POLICY "Users can view accessible tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = tasks.project_id AND (
        p.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

CREATE POLICY "PMs can create tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

CREATE POLICY "Task owners and PMs can update tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = tasks.project_id AND p.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles pr
      JOIN roles r ON pr.role_id = r.id
      WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  )
  WITH CHECK (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = tasks.project_id AND p.owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles pr
      JOIN roles r ON pr.role_id = r.id
      WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Task Dependencies: Follows task permissions
CREATE POLICY "Users can view task dependencies"
  ON task_dependencies FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      WHERE t.id = task_dependencies.task_id AND (
        t.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM projects p
          WHERE p.id = t.project_id AND p.owner_id = auth.uid()
        ) OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

CREATE POLICY "PMs can manage task dependencies"
  ON task_dependencies FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Project Vendors
CREATE POLICY "Users can view project vendors"
  ON project_vendors FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "PMs can manage project vendors"
  ON project_vendors FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Progress Reports: Task owners can create, all can view
CREATE POLICY "Users can view progress reports"
  ON progress_reports FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tasks t
      WHERE t.id = progress_reports.task_id AND (
        t.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM projects p
          WHERE p.id = t.project_id AND p.owner_id = auth.uid()
        ) OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

CREATE POLICY "Task owners can create progress reports"
  ON progress_reports FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tasks t
      WHERE t.id = progress_reports.task_id AND t.owner_id = auth.uid()
    )
  );

-- Satellite Data: PMs and admins can manage
CREATE POLICY "Users can view satellite data"
  ON satellite_data FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = satellite_data.project_id AND (
        p.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles pr
          JOIN roles r ON pr.role_id = r.id
          WHERE pr.id = auth.uid() AND r.name IN ('admin', 'project_manager')
        )
      )
    )
  );

CREATE POLICY "Admins and PMs can manage satellite data"
  ON satellite_data FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name IN ('admin', 'project_manager')
    )
  );

-- Notifications: Users can view and update their own
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Application Settings: All can read, admins can manage
CREATE POLICY "Users can view settings"
  ON application_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage settings"
  ON application_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN roles r ON p.role_id = r.id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role_id ON profiles(role_id);
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_owner_id ON tasks(owner_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_task_dependencies_task_id ON task_dependencies(task_id);
CREATE INDEX IF NOT EXISTS idx_task_dependencies_predecessor_id ON task_dependencies(predecessor_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
