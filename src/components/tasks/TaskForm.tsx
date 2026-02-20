import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, Loader2, Plus, Trash2 } from 'lucide-react';
import type { Task } from '../../types';

interface TaskFormProps {
  projectId: string;
  task: Task | null;
  availableTasks: Task[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function TaskForm({ projectId, task, availableTasks, onClose, onSuccess }: TaskFormProps) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    task_code: '',
    status: 'not_started',
    priority: 'medium',
    start_date: '',
    end_date: '',
    original_duration: '',
    estimated_cost: '',
    owner_id: '',
    vendor_id: '',
  });
  const [dependencies, setDependencies] = useState<Array<{ predecessor_id: string; dependency_type: string; lag_days: number }>>([]);

  useEffect(() => {
    loadUsers();
    loadVendors();
    if (task) {
      setFormData({
        name: task.name,
        description: task.description || '',
        task_code: task.task_code || '',
        status: task.status,
        priority: task.priority,
        start_date: task.start_date || '',
        end_date: task.end_date || '',
        original_duration: task.original_duration?.toString() || '',
        estimated_cost: task.estimated_cost.toString(),
        owner_id: task.owner_id || '',
        vendor_id: task.vendor_id || '',
      });
      loadDependencies();
    }
  }, [task]);

  const loadUsers = async () => {
    const { data } = await supabase.from('profiles').select('id, full_name, email');
    setUsers(data || []);
  };

  const loadVendors = async () => {
    const { data } = await supabase.from('vendors').select('*').eq('status', 'active');
    setVendors(data || []);
  };

  const loadDependencies = async () => {
    if (!task) return;
    const { data } = await supabase
      .from('task_dependencies')
      .select('*')
      .eq('task_id', task.id);
    if (data) {
      setDependencies(data.map(d => ({
        predecessor_id: d.predecessor_id,
        dependency_type: d.dependency_type,
        lag_days: d.lag_days,
      })));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const taskData = {
        project_id: projectId,
        name: formData.name,
        description: formData.description || null,
        task_code: formData.task_code || null,
        status: formData.status,
        priority: formData.priority,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        original_duration: formData.original_duration ? parseInt(formData.original_duration) : null,
        estimated_cost: parseFloat(formData.estimated_cost) || 0,
        owner_id: formData.owner_id || null,
        vendor_id: formData.vendor_id || null,
      };

      let taskId = task?.id;

      if (task) {
        const { error } = await supabase.from('tasks').update(taskData).eq('id', task.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('tasks').insert(taskData).select().single();
        if (error) throw error;
        taskId = data.id;
      }

      if (taskId) {
        await supabase.from('task_dependencies').delete().eq('task_id', taskId);

        if (dependencies.length > 0) {
          const depsToInsert = dependencies
            .filter(d => d.predecessor_id)
            .map(d => ({
              task_id: taskId,
              predecessor_id: d.predecessor_id,
              dependency_type: d.dependency_type,
              lag_days: d.lag_days,
            }));

          if (depsToInsert.length > 0) {
            const { error } = await supabase.from('task_dependencies').insert(depsToInsert);
            if (error) throw error;
          }
        }
      }

      onSuccess();
    } catch (error: any) {
      console.error('Error saving task:', error);
      alert(error.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  const addDependency = () => {
    setDependencies([...dependencies, { predecessor_id: '', dependency_type: 'finish_to_start', lag_days: 0 }]);
  };

  const removeDependency = (index: number) => {
    setDependencies(dependencies.filter((_, i) => i !== index));
  };

  const updateDependency = (index: number, field: string, value: any) => {
    const updated = [...dependencies];
    updated[index] = { ...updated[index], [field]: value };
    setDependencies(updated);
  };

  const availablePredecessors = availableTasks.filter(t => t.id !== task?.id);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">{task ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Task Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Task Code</label>
              <input
                type="text"
                value={formData.task_code}
                onChange={(e) => setFormData({ ...formData, task_code: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., TASK-001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration (days)</label>
              <input
                type="number"
                value={formData.original_duration}
                onChange={(e) => setFormData({ ...formData, original_duration: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Cost</label>
              <input
                type="number"
                step="0.01"
                value={formData.estimated_cost}
                onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Task Owner</label>
              <select
                value={formData.owner_id}
                onChange={(e) => setFormData({ ...formData, owner_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select owner...</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name || user.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Vendor (Optional)</label>
              <select
                value={formData.vendor_id}
                onChange={(e) => setFormData({ ...formData, vendor_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">No vendor</option>
                {vendors.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Task Dependencies</h3>
              <button
                type="button"
                onClick={addDependency}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Dependency
              </button>
            </div>

            {dependencies.length === 0 ? (
              <p className="text-gray-500 text-sm">No dependencies added</p>
            ) : (
              <div className="space-y-3">
                {dependencies.map((dep, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <select
                      value={dep.predecessor_id}
                      onChange={(e) => updateDependency(index, 'predecessor_id', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      required
                    >
                      <option value="">Select prerequisite task...</option>
                      {availablePredecessors.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={dep.dependency_type}
                      onChange={(e) => updateDependency(index, 'dependency_type', e.target.value)}
                      className="w-48 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="finish_to_start">Finish to Start</option>
                      <option value="start_to_start">Start to Start</option>
                      <option value="finish_to_finish">Finish to Finish</option>
                      <option value="start_to_finish">Start to Finish</option>
                    </select>
                    <input
                      type="number"
                      value={dep.lag_days}
                      onChange={(e) => updateDependency(index, 'lag_days', parseInt(e.target.value))}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      placeholder="Lag (days)"
                    />
                    <button
                      type="button"
                      onClick={() => removeDependency(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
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
              ) : task ? (
                'Update Task'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
