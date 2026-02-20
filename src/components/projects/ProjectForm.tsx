import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, Loader2, Calendar, Users as UsersIcon } from 'lucide-react';
import type { Project, TaskTemplate, Profile } from '../../types';

interface ProjectFormProps {
  project: Project | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProjectForm({ project, onClose, onSuccess }: ProjectFormProps) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    project_code: '',
    status: 'planning',
    start_date: '',
    end_date: '',
    budget: '',
    currency: 'USD',
    kickoff_meeting_date: '',
    kickoff_meeting_notes: '',
    template_id: '',
    team_members: [] as string[],
    send_kickoff_notification: false,
  });

  useEffect(() => {
    loadTemplates();
    loadUsers();
    if (project) {
      setFormData({
        name: project.name,
        description: project.description || '',
        project_code: project.project_code,
        status: project.status,
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        budget: project.budget.toString(),
        currency: project.currency,
        kickoff_meeting_date: project.kickoff_meeting_date
          ? project.kickoff_meeting_date.slice(0, 16)
          : '',
        kickoff_meeting_notes: project.kickoff_meeting_notes || '',
        template_id: '',
        team_members: [],
        send_kickoff_notification: false,
      });
    }
  }, [project]);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('task_templates')
        .select('*')
        .order('name');
      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*, role:roles(*)')
        .order('full_name');
      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const projectData = {
        name: formData.name,
        description: formData.description || null,
        project_code: formData.project_code,
        status: formData.status,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        budget: parseFloat(formData.budget) || 0,
        currency: formData.currency,
        kickoff_meeting_date: formData.kickoff_meeting_date || null,
        kickoff_meeting_notes: formData.kickoff_meeting_notes || null,
        owner_id: profile?.id,
      };

      let projectId: string;

      if (project) {
        const { error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', project.id);

        if (error) throw error;
        projectId = project.id;
      } else {
        const { data: newProject, error } = await supabase
          .from('projects')
          .insert(projectData)
          .select()
          .single();

        if (error) throw error;
        projectId = newProject.id;

        if (formData.template_id) {
          const template = templates.find((t) => t.id === formData.template_id);
          if (template) {
            const tasks = [];
            const startDate = new Date(formData.start_date || Date.now());

            for (let i = 0; i < (template.tasks_data?.length || 0); i++) {
              const templateTask = template.tasks_data![i];
              const taskStartDate = new Date(startDate);
              taskStartDate.setDate(taskStartDate.getDate() + i * 7);
              const taskEndDate = new Date(taskStartDate);
              taskEndDate.setDate(taskEndDate.getDate() + templateTask.duration);

              tasks.push({
                project_id: projectId,
                name: templateTask.name,
                description: templateTask.description,
                start_date: taskStartDate.toISOString().split('T')[0],
                end_date: taskEndDate.toISOString().split('T')[0],
                priority: templateTask.priority,
                estimated_cost: templateTask.estimated_cost,
                status: 'not_started',
                owner_id: profile?.id,
              });
            }

            if (tasks.length > 0) {
              const { error: tasksError } = await supabase.from('tasks').insert(tasks);
              if (tasksError) console.error('Error creating tasks from template:', tasksError);
            }
          }
        }

        if (formData.send_kickoff_notification && formData.kickoff_meeting_date) {
          const notifications = formData.team_members.map((userId) => ({
            user_id: userId,
            title: `Project Kickoff: ${formData.name}`,
            message: `You've been invited to the kickoff meeting for ${formData.name} on ${new Date(
              formData.kickoff_meeting_date
            ).toLocaleString()}`,
            type: 'general',
            related_entity_type: 'project',
            related_entity_id: projectId,
          }));

          if (notifications.length > 0) {
            await supabase.from('notifications').insert(notifications);
          }
        }
      }

      alert(project ? 'Project updated successfully!' : 'Project created successfully!');
      onSuccess();
    } catch (error: any) {
      console.error('Error saving project:', error);
      alert(error.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {project ? 'Edit Project' : 'New Project'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Code
              </label>
              <input
                type="text"
                value={formData.project_code}
                onChange={(e) => setFormData({ ...formData, project_code: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., PROJ-2024-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Budget
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kickoff Meeting Date & Time
              </label>
              <input
                type="datetime-local"
                value={formData.kickoff_meeting_date}
                onChange={(e) =>
                  setFormData({ ...formData, kickoff_meeting_date: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kickoff Meeting Notes
              </label>
              <textarea
                value={formData.kickoff_meeting_notes}
                onChange={(e) =>
                  setFormData({ ...formData, kickoff_meeting_notes: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Meeting agenda, attendees, key points..."
              />
            </div>

            {!project && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Task Template (Optional)
                  </label>
                  <select
                    value={formData.template_id}
                    onChange={(e) => setFormData({ ...formData, template_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">No template - create tasks manually</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name} - {template.category}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Select a template to automatically create tasks from predefined templates
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Team Members (for kickoff notification)
                  </label>
                  <div className="border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {users.map((user) => (
                      <label key={user.id} className="flex items-center gap-2 py-1 hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={formData.team_members.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                team_members: [...formData.team_members, user.id],
                              });
                            } else {
                              setFormData({
                                ...formData,
                                team_members: formData.team_members.filter((id) => id !== user.id),
                              });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          {user.full_name} - {user.email}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {formData.kickoff_meeting_date && formData.team_members.length > 0 && (
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.send_kickoff_notification}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            send_kickoff_notification: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Send kickoff meeting notification to selected team members
                      </span>
                    </label>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Saving...
                </>
              ) : project ? (
                'Update Project'
              ) : (
                'Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
