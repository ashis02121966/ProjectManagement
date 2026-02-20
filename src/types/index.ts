export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
export type TaskStatus = 'not_started' | 'in_progress' | 'blocked' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type DependencyType = 'finish_to_start' | 'start_to_start' | 'finish_to_finish' | 'start_to_finish';
export type NotificationType = 'task_completed' | 'dependency_met' | 'deadline_approaching' | 'progress_alert' | 'general';
export type RoleName = 'admin' | 'project_manager' | 'task_owner' | 'vendor' | 'viewer';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role_id: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  role?: Role;
}

export interface Role {
  id: string;
  name: RoleName;
  description: string | null;
  permissions: Record<string, any>;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  project_code: string;
  status: ProjectStatus;
  start_date: string | null;
  end_date: string | null;
  budget: number;
  actual_cost: number;
  currency: string;
  kickoff_meeting_date: string | null;
  kickoff_meeting_notes: string | null;
  owner_id: string | null;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
  owner?: Profile;
  tasks?: Task[];
}

export interface Task {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  task_code: string | null;
  status: TaskStatus | 'pending';
  priority: TaskPriority;
  start_date: string | null;
  end_date: string | null;
  original_duration: number | null;
  actual_duration: number | null;
  estimated_cost: number;
  actual_cost: number;
  completion_percentage?: number;
  progress_percentage?: number;
  owner_id: string | null;
  vendor_id: string | null;
  created_at: string;
  updated_at: string;
  owner?: Profile;
  vendor?: Vendor;
  project?: {
    name: string;
  };
  dependencies?: TaskDependency[];
  predecessors?: TaskDependency[];
}

export interface TaskDependency {
  id: string;
  task_id: string;
  predecessor_id: string;
  dependency_type: DependencyType;
  lag_days: number;
  created_at: string;
  predecessor?: Task;
  task?: Task;
}

export interface Vendor {
  id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  status: string;
  created_at: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  description: string | null;
  default_duration: number;
  default_priority: TaskPriority;
  category: string | null;
  tasks_data?: TemplateTask[];
  created_by?: string | null;
  created_at: string;
}

export interface TemplateTask {
  name: string;
  description: string;
  duration: number;
  estimated_cost: number;
  priority: TaskPriority;
  dependencies: number[];
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType | null;
  related_entity_type: string | null;
  related_entity_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface SatelliteData {
  id: string;
  project_id: string;
  data_type: 'imagery' | 'elevation' | 'terrain';
  latitude: number | null;
  longitude: number | null;
  image_url?: string | null;
  capture_date: string | null;
  analyzed_progress?: number | null;
  analysis_notes?: Record<string, any>;
  metadata?: Record<string, any>;
  created_at: string;
  project?: {
    name: string;
    project_code: string;
  };
}

export interface ApplicationSettings {
  id: string;
  setting_key: string;
  setting_value: Record<string, any>;
  updated_by: string | null;
  updated_at: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  averageProgress: number;
  totalBudget: number;
  totalSpent: number;
}
