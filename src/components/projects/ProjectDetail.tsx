import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  X,
  Calendar,
  DollarSign,
  Users,
  FileText,
  Plus,
  ListTodo,
  TrendingUp,
  Upload,
  Download,
  Loader2,
} from 'lucide-react';
import type { Project, Task } from '../../types';
import TaskManager from '../tasks/TaskManager';

interface ProjectDetailProps {
  project: Project;
  onClose: () => void;
  onUpdate: () => void;
}

export default function ProjectDetail({ project, onClose, onUpdate }: ProjectDetailProps) {
  const { isProjectManager } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'documents'>('overview');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjectDetails();
  }, [project.id]);

  const loadProjectDetails = async () => {
    try {
      const [tasksRes, docsRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*, owner:profiles(full_name), vendor:vendors(name)')
          .eq('project_id', project.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('project_documents')
          .select('*')
          .eq('project_id', project.id)
          .order('uploaded_at', { ascending: false }),
      ]);

      setTasks(tasksRes.data || []);
      setDocuments(docsRes.data || []);
    } catch (error) {
      console.error('Error loading project details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${project.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from('project_documents').insert({
        project_id: project.id,
        name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type,
      });

      if (dbError) throw dbError;

      loadProjectDetails();
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    }
  };

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const progressPercentage = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{project.name}</h2>
              <p className="text-blue-100">{project.project_code}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-blue-500 rounded-lg transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-blue-100 text-sm mb-1">Status</p>
              <p className="font-semibold capitalize">{project.status.replace('_', ' ')}</p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-1">Budget</p>
              <p className="font-semibold">
                {project.currency} {project.budget.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-1">Spent</p>
              <p className="font-semibold">
                {project.currency} {project.actual_cost.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-sm mb-1">Progress</p>
              <p className="font-semibold">{Math.round(progressPercentage)}%</p>
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 border-b-2 font-medium transition ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`py-3 border-b-2 font-medium transition ${
                activeTab === 'tasks'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Tasks ({tasks.length})
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`py-3 border-b-2 font-medium transition ${
                activeTab === 'documents'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Documents ({documents.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : activeTab === 'overview' ? (
            <div className="space-y-6">
              {project.description && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{project.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Timeline</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Start:</span>
                      <span className="font-medium">
                        {project.start_date
                          ? new Date(project.start_date).toLocaleDateString()
                          : 'Not set'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">End:</span>
                      <span className="font-medium">
                        {project.end_date
                          ? new Date(project.end_date).toLocaleDateString()
                          : 'Not set'}
                      </span>
                    </div>
                  </div>
                </div>

                {project.kickoff_meeting_date && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Kickoff Meeting</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">
                          {new Date(project.kickoff_meeting_date).toLocaleString()}
                        </span>
                      </div>
                      {project.kickoff_meeting_notes && (
                        <p className="text-gray-600 text-sm mt-2">
                          {project.kickoff_meeting_notes}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Task Progress</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">
                      {completedTasks} of {tasks.length} tasks completed
                    </span>
                    <span className="text-sm font-medium">{Math.round(progressPercentage)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'tasks' ? (
            <TaskManager projectId={project.id} onUpdate={() => {
              loadProjectDetails();
              onUpdate();
            }} />
          ) : (
            <div className="space-y-4">
              {isProjectManager && (
                <div>
                  <label className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition cursor-pointer">
                    <Upload className="w-5 h-5" />
                    <span className="font-medium">Upload Document</span>
                    <input type="file" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              )}

              {documents.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No documents uploaded</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">{doc.name}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(doc.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
