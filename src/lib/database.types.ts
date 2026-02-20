export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      roles: {
        Row: {
          id: string
          name: string
          description: string | null
          permissions: Json
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          permissions?: Json
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          permissions?: Json
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role_id: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          role_id?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role_id?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      vendors: {
        Row: {
          id: string
          name: string
          contact_person: string | null
          email: string | null
          phone: string | null
          address: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          contact_person?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact_person?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          status?: string
          created_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          name: string
          description: string | null
          project_code: string
          status: string
          start_date: string | null
          end_date: string | null
          budget: number
          actual_cost: number
          currency: string
          kickoff_meeting_date: string | null
          kickoff_meeting_notes: string | null
          owner_id: string | null
          progress_percentage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          project_code: string
          status?: string
          start_date?: string | null
          end_date?: string | null
          budget?: number
          actual_cost?: number
          currency?: string
          kickoff_meeting_date?: string | null
          kickoff_meeting_notes?: string | null
          owner_id?: string | null
          progress_percentage?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          project_code?: string
          status?: string
          start_date?: string | null
          end_date?: string | null
          budget?: number
          actual_cost?: number
          currency?: string
          kickoff_meeting_date?: string | null
          kickoff_meeting_notes?: string | null
          owner_id?: string | null
          progress_percentage?: number
          created_at?: string
          updated_at?: string
        }
      }
      project_documents: {
        Row: {
          id: string
          project_id: string
          name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          uploaded_by: string | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          uploaded_by?: string | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          uploaded_by?: string | null
          uploaded_at?: string
        }
      }
      task_templates: {
        Row: {
          id: string
          name: string
          description: string | null
          tasks_data: Json
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          tasks_data?: Json
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          tasks_data?: Json
          created_by?: string | null
          created_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          name: string
          description: string | null
          task_code: string | null
          status: string
          priority: string
          start_date: string | null
          end_date: string | null
          original_duration: number | null
          actual_duration: number | null
          estimated_cost: number
          actual_cost: number
          completion_percentage: number
          owner_id: string | null
          vendor_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          description?: string | null
          task_code?: string | null
          status?: string
          priority?: string
          start_date?: string | null
          end_date?: string | null
          original_duration?: number | null
          actual_duration?: number | null
          estimated_cost?: number
          actual_cost?: number
          completion_percentage?: number
          owner_id?: string | null
          vendor_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          description?: string | null
          task_code?: string | null
          status?: string
          priority?: string
          start_date?: string | null
          end_date?: string | null
          original_duration?: number | null
          actual_duration?: number | null
          estimated_cost?: number
          actual_cost?: number
          completion_percentage?: number
          owner_id?: string | null
          vendor_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      task_dependencies: {
        Row: {
          id: string
          task_id: string
          predecessor_id: string
          dependency_type: string
          lag_days: number
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          predecessor_id: string
          dependency_type?: string
          lag_days?: number
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          predecessor_id?: string
          dependency_type?: string
          lag_days?: number
          created_at?: string
        }
      }
      project_vendors: {
        Row: {
          id: string
          project_id: string
          vendor_id: string
          assigned_at: string
        }
        Insert: {
          id?: string
          project_id: string
          vendor_id: string
          assigned_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          vendor_id?: string
          assigned_at?: string
        }
      }
      progress_reports: {
        Row: {
          id: string
          task_id: string
          reported_by: string | null
          completion_percentage: number
          notes: string | null
          reported_at: string
        }
        Insert: {
          id?: string
          task_id: string
          reported_by?: string | null
          completion_percentage: number
          notes?: string | null
          reported_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          reported_by?: string | null
          completion_percentage?: number
          notes?: string | null
          reported_at?: string
        }
      }
      satellite_data: {
        Row: {
          id: string
          project_id: string
          image_url: string | null
          capture_date: string | null
          analyzed_progress: number | null
          analysis_notes: Json
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          image_url?: string | null
          capture_date?: string | null
          analyzed_progress?: number | null
          analysis_notes?: Json
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          image_url?: string | null
          capture_date?: string | null
          analyzed_progress?: number | null
          analysis_notes?: Json
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: string | null
          related_entity_type: string | null
          related_entity_id: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          type?: string | null
          related_entity_type?: string | null
          related_entity_id?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          type?: string | null
          related_entity_type?: string | null
          related_entity_id?: string | null
          is_read?: boolean
          created_at?: string
        }
      }
      application_settings: {
        Row: {
          id: string
          setting_key: string
          setting_value: Json
          updated_by: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          setting_key: string
          setting_value?: Json
          updated_by?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_by?: string | null
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
