import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Settings, Save, Loader2, Users, Sliders } from 'lucide-react';
import UserManagement from '../admin/UserManagement';

export default function SettingsPage() {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'users'>('general');
  const [settings, setSettings] = useState({
    primaryColor: '#3b82f6',
    backgroundColor: '#ffffff',
    darkMode: false,
    sessionTimeout: 3600,
    emailNotifications: true,
    deadlineWarningDays: 3,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data } = await supabase
        .from('application_settings')
        .select('*')
        .in('setting_key', ['theme', 'session', 'notifications']);

      if (data) {
        const themeSettings = data.find((s) => s.setting_key === 'theme')?.setting_value as any;
        const sessionSettings = data.find((s) => s.setting_key === 'session')?.setting_value as any;
        const notifSettings = data.find((s) => s.setting_key === 'notifications')?.setting_value as any;

        setSettings({
          primaryColor: themeSettings?.primaryColor || '#3b82f6',
          backgroundColor: themeSettings?.backgroundColor || '#ffffff',
          darkMode: themeSettings?.darkMode || false,
          sessionTimeout: sessionSettings?.timeout || 3600,
          emailNotifications: notifSettings?.email || true,
          deadlineWarningDays: notifSettings?.deadlineWarningDays || 3,
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      alert('Only administrators can modify settings');
      return;
    }

    setSaving(true);
    try {
      await Promise.all([
        supabase
          .from('application_settings')
          .update({
            setting_value: {
              primaryColor: settings.primaryColor,
              backgroundColor: settings.backgroundColor,
              darkMode: settings.darkMode,
            },
          })
          .eq('setting_key', 'theme'),
        supabase
          .from('application_settings')
          .update({
            setting_value: {
              timeout: settings.sessionTimeout,
              extendOnActivity: true,
            },
          })
          .eq('setting_key', 'session'),
        supabase
          .from('application_settings')
          .update({
            setting_value: {
              email: settings.emailNotifications,
              push: false,
              deadlineWarningDays: settings.deadlineWarningDays,
            },
          })
          .eq('setting_key', 'notifications'),
      ]);

      alert('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4">
          Only administrators can access application settings.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Configure system settings and manage users</p>
      </div>

      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 font-medium transition flex items-center gap-2 ${
            activeTab === 'general'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Sliders className="w-5 h-5" />
          General Settings
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 font-medium transition flex items-center gap-2 ${
            activeTab === 'users'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Users className="w-5 h-5" />
          User Management
        </button>
      </div>

      {activeTab === 'users' ? (
        <UserManagement />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Theme Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Color
              </label>
              <input
                type="color"
                value={settings.primaryColor}
                onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                className="w-full h-10 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) => setSettings({ ...settings, backgroundColor: e.target.value })}
                className="w-full h-10 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => setSettings({ ...settings, darkMode: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Enable Dark Mode</span>
            </label>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Session Settings</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Timeout (seconds)
            </label>
            <input
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Notification Settings</h2>
          <div className="space-y-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Enable Email Notifications</span>
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deadline Warning (days before)
              </label>
              <input
                type="number"
                value={settings.deadlineWarningDays}
                onChange={(e) => setSettings({ ...settings, deadlineWarningDays: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="1"
                max="30"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>
      )}
    </div>
  );
}
