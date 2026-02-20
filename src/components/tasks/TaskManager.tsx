import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Plus,
  Edit,
  Trash2,
  GitBranch,
  DollarSign,
  User,
  Calendar,
  Percent,
  AlertCircle,
} from 'lucide-react';
import type { Task, TaskDependency } from '../../types';
import TaskForm from './TaskForm';

interface TaskManagerProps {
  projectId: string;
  onUpdate: () => void;
}

export default function TaskManager({ projectId, onUpdate }: TaskManagerProps) {
  const { profile, isProjectManager } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dependencies, setDependencies] = useState<TaskDependency[]>([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  const loadTasks = async () => {
    try {
      const [tasksRes, depsRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*, owner:profiles(full_name), vendor:vendors(name)')
          .eq('project_id', projectId)
          .order('created_at', { ascending: true }),
        supabase
          .from('task_dependencies')
          .select('*, predecessor:tasks!task_dependencies_predecessor_id_fkey(name)')
          .in(
            'task_id',
            (
              await supabase.from('tasks').select('id').eq('project_id', projectId)
            ).data?.map((t) => t.id) || []
          ),
      ]);

      setTasks(tasksRes.data || []);
      setDependencies(depsRes.data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
      loadTasks();
      onUpdate();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task');
    }
  };

  const handleUpdateProgress = async (taskId: string, percentage: number) => {
    try {
      const { error: taskError } = await supabase
        .from('tasks')
        .update({
          completion_percentage: percentage,
          status: percentage === 100 ? 'completed' : percentage > 0 ? 'in_progress' : 'not_started',
        })
        .eq('id', taskId);

      if (taskError) throw taskError;

      const { error: reportError } = await supabase.from('progress_reports').insert({
        task_id: taskId,
        completion_percentage: percentage,
        notes: `Progress updated to ${percentage}%`,
      });

      if (reportError) throw reportError;

      loadTasks();
      onUpdate();

      const task = tasks.find((t) => t.id === taskId);
      if (task && percentage === 100) {
        await notifyDependentTasks(taskId);
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      alert('Failed to update progress');
    }
  };

  const notifyDependentTasks = async (completedTaskId: string) => {
    const dependentTasks = await supabase
      .from('task_dependencies')
      .select('task_id, task:tasks!task_dependencies_task_id_fkey(name, owner_id)')
      .eq('predecessor_id', completedTaskId);

    if (dependentTasks.data) {
      for (const dep of dependentTasks.data) {
        const task = (dep as any).task;
        if (task?.owner_id) {
          await supabase.from('notifications').insert({
            user_id: task.owner_id,
            title: 'Dependency Task Completed',
            message: `The prerequisite task has been completed. You can now start working on "${task.name}".`,
            type: 'dependency_met',
            related_entity_type: 'task',
            related_entity_id: dep.task_id,
          });
        }
      }
    }
  };

  const getTaskDependencies = (taskId: string) => {
    return dependencies.filter((d) => d.task_id === taskId);
  };

  const canStartTask = (task: Task): boolean => {
    const deps = getTaskDependencies(task.id);
    if (deps.length === 0) return true;

    return deps.every((dep) => {
      const predecessor = tasks.find((t) => t.id === dep.predecessor_id);
      return predecessor?.status === 'completed';
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      not_started: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-blue-100 text-blue-700',
      blocked: 'bg-red-100 text-red-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-gray-100 text-gray-500',
    };
    return colors[status] || colors.not_started;
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'text-gray-600',
      medium: 'text-blue-600',
      high: 'text-orange-600',
      critical: 'text-red-600',
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="space-y-4">
      {isProjectManager && (
        <button
          onClick={() => {
            setSelectedTask(null);
            setShowTaskForm(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          Add Task
        </button>
      )}

      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No tasks yet. Add your first task to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const taskDeps = getTaskDependencies(task.id);
            const isBlocked = !canStartTask(task) && task.status !== 'completed';

            return (
              <div
                key={task.id}
                className={`border rounded-lg p-4 ${
                  isBlocked ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{task.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className={`text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                    )}
                    {isBlocked && (
                      <div className="flex items-center gap-2 text-sm text-red-600 mb-2">
                        <AlertCircle className="w-4 h-4" />
                        <span>Blocked: Waiting for prerequisite tasks to complete</span>
                      </div>
                    )}
                  </div>

                  {(isProjectManager || task.owner_id === profile?.id) && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedTask(task);
                          setShowTaskForm(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {isProjectManager && (
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  {task.owner && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{(task.owner as any).full_name}</span>
                    </div>
                  )}
                  {task.end_date && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(task.end_date).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>${task.estimated_cost.toLocaleString()}</span>
                  </div>
                  {taskDeps.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <GitBranch className="w-4 h-4" />
                      <span>{taskDeps.length} dependencies</span>
                    </div>
                  )}
                </div>

                {taskDeps.length > 0 && (
                  <div className="mb-3 p-2 bg-gray-50 rounded text-sm">
                    <p className="text-gray-600 mb-1">Depends on:</p>
                    <div className="flex flex-wrap gap-2">
                      {taskDeps.map((dep) => (
                        <span
                          key={dep.id}
                          className="px-2 py-1 bg-white border border-gray-200 rounded text-xs"
                        >
                          {(dep.predecessor as any)?.name || 'Unknown task'}
                          <span className="text-gray-500 ml-1">
                            ({dep.dependency_type.replace('_', ' ')})
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(task.owner_id === profile?.id || isProjectManager) && (
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{task.completion_percentage}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={task.completion_percentage}
                        onChange={(e) => handleUpdateProgress(task.id, parseInt(e.target.value))}
                        className="flex-1"
                        disabled={isBlocked}
                      />
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${task.completion_percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showTaskForm && (
        <TaskForm
          projectId={projectId}
          task={selectedTask}
          availableTasks={tasks}
          onClose={() => {
            setShowTaskForm(false);
            setSelectedTask(null);
          }}
          onSuccess={() => {
            setShowTaskForm(false);
            setSelectedTask(null);
            loadTasks();
            onUpdate();
          }}
        />
      )}
    </div>
  );
}
