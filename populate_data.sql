-- Populate Mock Data for ProjectAI
-- This script populates the database with sample data

-- Insert Vendors
INSERT INTO vendors (name, email, phone, address, status) VALUES
('TechCorp Solutions', 'contact@techcorp.com', '+1-555-0101', '123 Tech Street, San Francisco, CA 94102', 'active'),
('BuildRight Construction', 'info@buildright.com', '+1-555-0202', '456 Build Ave, New York, NY 10001', 'active'),
('DataFlow Analytics', 'hello@dataflow.com', '+1-555-0303', '789 Data Drive, Austin, TX 78701', 'active')
ON CONFLICT DO NOTHING;

-- Insert Task Templates
INSERT INTO task_templates (name, description, default_duration, default_priority, category) VALUES
('Initial Planning', 'Project kickoff and initial planning phase', 5, 'high', 'planning'),
('Requirements Gathering', 'Collect and document project requirements', 7, 'high', 'analysis'),
('Design Phase', 'Create design mockups and specifications', 10, 'medium', 'design'),
('Development Sprint', 'Implementation and coding', 14, 'high', 'development'),
('Quality Assurance', 'Testing and bug fixing', 7, 'high', 'testing'),
('Deployment', 'Deploy to production environment', 2, 'critical', 'deployment'),
('Documentation', 'Create user and technical documentation', 5, 'medium', 'documentation'),
('Client Review', 'Present deliverables to client', 3, 'medium', 'review')
ON CONFLICT DO NOTHING;

-- Note: Users and profiles must be created through the authentication system
-- You'll need to sign up users through the application or auth API
-- Then we can assign them to projects and tasks

-- For now, let's check if we have any profiles to work with
DO $$
DECLARE
    admin_id uuid;
    pm_id uuid;
    task_owner_id uuid;
    project1_id uuid;
    project2_id uuid;
    project3_id uuid;
BEGIN
    -- Get the first admin user (if exists)
    SELECT id INTO admin_id FROM profiles
    WHERE role_id = (SELECT id FROM roles WHERE name = 'admin' LIMIT 1)
    LIMIT 1;

    -- Get the first project manager (if exists)
    SELECT id INTO pm_id FROM profiles
    WHERE role_id = (SELECT id FROM roles WHERE name = 'project_manager' LIMIT 1)
    LIMIT 1;

    -- Get the first task owner (if exists)
    SELECT id INTO task_owner_id FROM profiles
    WHERE role_id = (SELECT id FROM roles WHERE name = 'task_owner' LIMIT 1)
    LIMIT 1;

    -- Use admin as fallback for all if specific roles don't exist
    IF pm_id IS NULL THEN
        pm_id := admin_id;
    END IF;

    IF task_owner_id IS NULL THEN
        task_owner_id := admin_id;
    END IF;

    -- Only create sample data if we have at least one user
    IF admin_id IS NOT NULL THEN
        -- Insert sample projects
        INSERT INTO projects (name, project_code, description, owner_id, start_date, end_date, budget, actual_cost, status, progress_percentage) VALUES
        ('AI-Powered Analytics Platform', 'PROJ-2024-001', 'Develop an advanced analytics platform using machine learning', pm_id, '2024-01-15', '2024-06-30', 250000, 180000, 'active', 65),
        ('Mobile Banking Application', 'PROJ-2024-002', 'Build a secure mobile banking app for iOS and Android', pm_id, '2024-02-01', '2024-08-15', 350000, 220000, 'active', 55),
        ('E-Commerce Redesign', 'PROJ-2024-003', 'Complete overhaul of existing e-commerce platform', pm_id, '2023-10-01', '2024-02-28', 180000, 175000, 'completed', 100),
        ('Cloud Infrastructure Migration', 'PROJ-2024-004', 'Migrate on-premise infrastructure to AWS', pm_id, '2024-03-01', '2024-09-30', 420000, 150000, 'active', 35),
        ('IoT Sensor Network', 'PROJ-2024-005', 'Deploy IoT sensors for smart building management', pm_id, '2024-04-01', '2024-10-31', 280000, 85000, 'planning', 15)
        ON CONFLICT (project_code) DO NOTHING
        RETURNING id INTO project1_id;

        -- Get project IDs for tasks
        SELECT id INTO project1_id FROM projects WHERE project_code = 'PROJ-2024-001' LIMIT 1;
        SELECT id INTO project2_id FROM projects WHERE project_code = 'PROJ-2024-002' LIMIT 1;
        SELECT id INTO project3_id FROM projects WHERE project_code = 'PROJ-2024-003' LIMIT 1;

        -- Insert sample tasks if we have projects and task owners
        IF project1_id IS NOT NULL AND task_owner_id IS NOT NULL THEN
            INSERT INTO tasks (project_id, name, description, owner_id, start_date, end_date, status, priority, completion_percentage) VALUES
            (project1_id, 'Design ML Model Architecture', 'Design and document the machine learning model architecture', task_owner_id, '2024-01-15', '2024-01-29', 'completed', 'high', 100),
            (project1_id, 'Implement Data Pipeline', 'Build ETL pipeline for data ingestion', task_owner_id, '2024-02-01', '2024-02-21', 'in_progress', 'high', 75),
            (project1_id, 'Train Initial Models', 'Train and evaluate initial ML models', task_owner_id, '2024-02-15', '2024-03-15', 'in_progress', 'critical', 60),
            (project1_id, 'Build API Endpoints', 'Create RESTful API for model predictions', task_owner_id, '2024-03-01', '2024-03-21', 'not_started', 'high', 0),
            (project1_id, 'Frontend Dashboard', 'Develop analytics dashboard UI', task_owner_id, '2024-03-15', '2024-04-15', 'not_started', 'medium', 0)
            ON CONFLICT DO NOTHING;
        END IF;

        IF project2_id IS NOT NULL AND task_owner_id IS NOT NULL THEN
            INSERT INTO tasks (project_id, name, description, owner_id, start_date, end_date, status, priority, completion_percentage) VALUES
            (project2_id, 'Security Architecture Design', 'Design security and authentication architecture', task_owner_id, '2024-02-01', '2024-02-14', 'completed', 'critical', 100),
            (project2_id, 'iOS App Development', 'Develop iOS native application', task_owner_id, '2024-02-15', '2024-04-30', 'in_progress', 'high', 55),
            (project2_id, 'Android App Development', 'Develop Android native application', task_owner_id, '2024-02-15', '2024-04-30', 'in_progress', 'high', 50),
            (project2_id, 'Backend API Implementation', 'Build secure banking API', task_owner_id, '2024-02-20', '2024-04-15', 'in_progress', 'critical', 65),
            (project2_id, 'Security Testing', 'Comprehensive security audit and testing', task_owner_id, '2024-05-01', '2024-06-15', 'not_started', 'critical', 0)
            ON CONFLICT DO NOTHING;
        END IF;

        -- Insert satellite data if projects exist
        IF project1_id IS NOT NULL THEN
            INSERT INTO satellite_data (project_id, data_type, latitude, longitude, capture_date, metadata) VALUES
            (project1_id, 'imagery', 37.7749, -122.4194, NOW() - INTERVAL '7 days', '{"resolution": "10m", "cloudCover": 15, "sensor": "Sentinel-2"}'),
            (project1_id, 'elevation', 37.7849, -122.4094, NOW() - INTERVAL '14 days', '{"resolution": "12m", "cloudCover": 5, "sensor": "Sentinel-2"}')
            ON CONFLICT DO NOTHING;
        END IF;

        IF project2_id IS NOT NULL THEN
            INSERT INTO satellite_data (project_id, data_type, latitude, longitude, capture_date, metadata) VALUES
            (project2_id, 'terrain', 40.7128, -74.0060, NOW() - INTERVAL '21 days', '{"resolution": "15m", "cloudCover": 20, "sensor": "Sentinel-2"}')
            ON CONFLICT DO NOTHING;
        END IF;

        RAISE NOTICE 'Sample data populated successfully!';
    ELSE
        RAISE NOTICE 'No users found. Please create users first through the application.';
    END IF;
END $$;
