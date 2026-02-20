import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import type { Project, Task, DashboardStats } from '../../types';

interface DashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { profile, isProjectManager } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [profile]);

  const loadDashboardData = async () => {
    if (!profile) return;

    try {
      const myProjectIds = isProjectManager ? [] : await getMyProjectIds();

      const [projectsRes, tasksRes, myTasksRes] = await Promise.all([
        isProjectManager
          ? supabase.from('projects').select('*')
          : myProjectIds.length > 0
          ? supabase
              .from('projects')
              .select('*')
              .or(`owner_id.eq.${profile.id},id.in.(${myProjectIds.join(',')})`)
          : supabase.from('projects').select('*').eq('owner_id', profile.id),
        isProjectManager
          ? supabase.from('tasks').select('*')
          : supabase.from('tasks').select('*').eq('owner_id', profile.id),
        supabase
          .from('tasks')
          .select('*, project:projects(name)')
          .eq('owner_id', profile.id)
          .neq('status', 'completed')
          .order('end_date', { ascending: true })
          .limit(5),
      ]);

      const projects = projectsRes.data || [];
      const tasks = tasksRes.data || [];

      const statsData: DashboardStats = {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status === 'active').length,
        completedProjects: projects.filter((p) => p.status === 'completed').length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === 'completed').length,
        overdueTasks: tasks.filter(
          (t) => t.end_date && new Date(t.end_date) < new Date() && t.status !== 'completed'
        ).length,
        averageProgress:
          projects.length > 0
            ? projects.reduce((sum, p) => sum + p.progress_percentage, 0) / projects.length
            : 0,
        totalBudget: projects.reduce((sum, p) => sum + p.budget, 0),
        totalSpent: projects.reduce((sum, p) => sum + p.actual_cost, 0),
      };

      setStats(statsData);
      setRecentProjects(
        projects
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
          .slice(0, 5)
      );
      setMyTasks(myTasksRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMyProjectIds = async (): Promise<string[]> => {
    const { data } = await supabase
      .from('tasks')
      .select('project_id')
      .eq('owner_id', profile!.id);
    return data?.map((t) => t.project_id) || [];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {profile?.full_name || 'User'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={FolderKanban}
          label="Active Projects"
          value={stats?.activeProjects || 0}
          total={stats?.totalProjects}
          color="blue"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Tasks"
          value={stats?.completedTasks || 0}
          total={stats?.totalTasks}
          color="green"
        />
        <StatCard
          icon={AlertCircle}
          label="Overdue Tasks"
          value={stats?.overdueTasks || 0}
          color="red"
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Progress"
          value={`${Math.round(stats?.averageProgress || 0)}%`}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Projects</h2>
            <button
              onClick={() => onNavigate('projects')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {recentProjects.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No projects yet</p>
            ) : (
              recentProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onNavigate('projects', project.id)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{project.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {project.project_code}
                      </p>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{project.progress_percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${project.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">My Tasks</h2>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {myTasks.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active tasks</p>
            ) : (
              myTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{task.name}</h3>
                    <TaskStatusBadge status={task.status} />
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {(task as any).project?.name}
                  </p>
                  {task.end_date && (
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      Due: {new Date(task.end_date).toLocaleDateString()}
                    </div>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-green-600 h-1.5 rounded-full"
                        style={{ width: `${task.completion_percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-600">
                      {task.completion_percentage}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {isProjectManager && stats && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-6 text-white">
          <h2 className="text-xl font-bold mb-4">Financial Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5" />
                <span className="text-blue-100">Total Budget</span>
              </div>
              <p className="text-3xl font-bold">
                ${stats.totalBudget.toLocaleString()}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5" />
                <span className="text-blue-100">Total Spent</span>
              </div>
              <p className="text-3xl font-bold">
                ${stats.totalSpent.toLocaleString()}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5" />
                <span className="text-blue-100">Remaining</span>
              </div>
              <p className="text-3xl font-bold">
                ${(stats.totalBudget - stats.totalSpent).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  total,
  color,
}: {
  icon: any;
  label: string;
  value: number | string;
  total?: number;
  color: string;
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-gray-600 text-sm">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">
          {value}
          {total !== undefined && <span className="text-lg text-gray-500">/{total}</span>}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    planning: 'bg-gray-100 text-gray-700',
    active: 'bg-blue-100 text-blue-700',
    on_hold: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.planning}`}
    >
      {status.replace('_', ' ')}
    </span>
  );
}

function TaskStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    not_started: 'bg-gray-100 text-gray-700',
    in_progress: 'bg-blue-100 text-blue-700',
    blocked: 'bg-red-100 text-red-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-500',
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.not_started}`}
    >
      {status.replace('_', ' ')}
    </span>
  );
}
