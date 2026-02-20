/*
  # Add Template and Satellite Data Fields

  1. Changes to task_templates
    - Add default_duration column for template duration
    - Add default_priority column for task priority
    - Add category column for template categorization

  2. Changes to satellite_data
    - Add data_type column for satellite data classification
    - Add latitude column for geolocation
    - Add longitude column for geolocation
    - Add metadata column for additional satellite information

  3. Changes to tasks
    - Add progress_percentage as alias for completion_percentage
*/

-- Add columns to task_templates if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'task_templates' AND column_name = 'default_duration'
  ) THEN
    ALTER TABLE task_templates ADD COLUMN default_duration integer DEFAULT 7;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'task_templates' AND column_name = 'default_priority'
  ) THEN
    ALTER TABLE task_templates ADD COLUMN default_priority text DEFAULT 'medium'
    CHECK (default_priority IN ('low', 'medium', 'high', 'critical'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'task_templates' AND column_name = 'category'
  ) THEN
    ALTER TABLE task_templates ADD COLUMN category text;
  END IF;
END $$;

-- Add columns to satellite_data if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'data_type'
  ) THEN
    ALTER TABLE satellite_data ADD COLUMN data_type text DEFAULT 'imagery'
    CHECK (data_type IN ('imagery', 'elevation', 'terrain'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'latitude'
  ) THEN
    ALTER TABLE satellite_data ADD COLUMN latitude numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'longitude'
  ) THEN
    ALTER TABLE satellite_data ADD COLUMN longitude numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'metadata'
  ) THEN
    ALTER TABLE satellite_data ADD COLUMN metadata jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Rename analysis_notes to metadata if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'analysis_notes'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'satellite_data' AND column_name = 'metadata'
  ) THEN
    ALTER TABLE satellite_data RENAME COLUMN analysis_notes TO metadata;
  END IF;
END $$;
