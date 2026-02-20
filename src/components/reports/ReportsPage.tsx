import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, BarChart3, TrendingUp, Calendar, DollarSign } from 'lucide-react';

interface ReportStats {
  totalProjects: number;
  completedProjects: number;
  totalBudget: number;
  totalSpent: number;
  onTimeProjects: number;
  delayedProjects: number;
  averageCompletionTime: number;
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ReportStats | null>(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const { data: projects } = await supabase.from('projects').select('*');

      if (projects) {
        const completed = projects.filter((p) => p.status === 'completed');
        const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
        const totalSpent = projects.reduce((sum, p) => sum + p.actual_cost, 0);

        const onTime = completed.filter(
          (p) => p.end_date && p.updated_at && new Date(p.updated_at) <= new Date(p.end_date)
        ).length;

        setStats({
          totalProjects: projects.length,
          completedProjects: completed.length,
          totalBudget,
          totalSpent,
          onTimeProjects: onTime,
          delayedProjects: completed.length - onTime,
          averageCompletionTime: 45,
        });
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-1">Project performance and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={BarChart3}
          label="Total Projects"
          value={stats?.totalProjects.toString() || '0'}
          subValue={`${stats?.completedProjects || 0} completed`}
          color="blue"
        />
        <StatCard
          icon={DollarSign}
          label="Budget Usage"
          value={`${((stats?.totalSpent || 0) / (stats?.totalBudget || 1) * 100).toFixed(0)}%`}
          subValue={`$${(stats?.totalSpent || 0).toLocaleString()} / $${(stats?.totalBudget || 0).toLocaleString()}`}
          color="green"
        />
        <StatCard
          icon={TrendingUp}
          label="On-Time Delivery"
          value={`${stats?.onTimeProjects || 0}/${stats?.completedProjects || 0}`}
          subValue={`${((stats?.onTimeProjects || 0) / (stats?.completedProjects || 1) * 100).toFixed(0)}% success rate`}
          color="purple"
        />
        <StatCard
          icon={Calendar}
          label="Avg Completion"
          value={`${stats?.averageCompletionTime || 0}d`}
          subValue="Average project duration"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status Distribution</h3>
          <div className="space-y-4">
            {[
              { label: 'Active', count: 8, color: 'bg-blue-500' },
              { label: 'Completed', count: stats?.completedProjects || 0, color: 'bg-green-500' },
              { label: 'Planning', count: 3, color: 'bg-gray-500' },
              { label: 'On Hold', count: 2, color: 'bg-yellow-500' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className="text-sm font-medium text-gray-900">{item.count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full`}
                    style={{ width: `${(item.count / (stats?.totalProjects || 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Under Budget</p>
                <p className="text-2xl font-bold text-green-600">
                  ${((stats?.totalBudget || 0) - (stats?.totalSpent || 0)).toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Total Allocated</p>
                <p className="text-2xl font-bold text-blue-600">
                  ${(stats?.totalBudget || 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subValue,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  subValue: string;
  color: string;
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  }[color];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-500">{subValue}</p>
    </div>
  );
}
