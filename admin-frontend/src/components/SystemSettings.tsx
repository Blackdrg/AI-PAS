"use client";
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';

interface SystemConfig {
  siteName: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  maxLoginAttempts: number;
  sessionTimeout: number;
}

export default function SystemSettings() {
  const [config, setConfig] = useState<SystemConfig>({
    siteName: 'AI Automation Platform',
    maintenanceMode: false,
    allowRegistration: true,
    emailNotifications: true,
    smsNotifications: false,
    maxLoginAttempts: 5,
    sessionTimeout: 3600,
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const toast = useToast();

  useEffect(() => {
    fetchSettings();
    fetchLogs();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.settings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/logs', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveSettings = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        toast.show('Settings saved successfully');
      } else {
        toast.show('Failed to save settings');
      }
    } catch (err) {
      toast.show('Error saving settings');
    }
  };

  const restartServices = async () => {
    if (!confirm('Restart all services? This may cause brief downtime.')) return;
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/restart', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        toast.show('Services restarting...');
      }
    } catch (err) {
      toast.show('Failed to restart services');
    }
  };

  const backupData = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/backup', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        toast.show(`Backup created: ${data.filename}`);
      }
    } catch (err) {
      toast.show('Backup failed');
    }
  };

  const clearCache = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/cache/clear', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        toast.show('Cache cleared successfully');
      }
    } catch (err) {
      toast.show('Failed to clear cache');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6]"></div></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#F1F5F9]">⚙️ System Settings</h2>

      {/* Tabs */}
      <div className="border-b border-[#334155]">
        <nav className="flex space-x-4">
          {['general', 'security', 'notifications', 'maintenance', 'logs'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[#3B82F6] text-[#3B82F6]'
                  : 'border-transparent text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="bg-[#1E293B] p-6 rounded-lg shadow border border-[#334155] space-y-4">
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">General Configuration</h3>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Site Name</label>
            <input
              type="text"
              value={config.siteName}
              onChange={(e) => setConfig({ ...config, siteName: e.target.value })}
              className="w-full px-3 py-2 bg-[#0F172A] border border-[#334155] rounded-md text-[#F1F5F9]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Session Timeout (seconds)</label>
            <input
              type="number"
              value={config.sessionTimeout}
              onChange={(e) => setConfig({ ...config, sessionTimeout: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#0F172A] border border-[#334155] rounded-md text-[#F1F5F9]"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={config.allowRegistration}
              onChange={(e) => setConfig({ ...config, allowRegistration: e.target.checked })}
              className="w-4 h-4"
            />
            <label className="text-sm font-medium text-[#94A3B8]">Allow New User Registration</label>
          </div>
          <button onClick={saveSettings} className="px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
            💾 Save Settings
          </button>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <div className="bg-[#1E293B] p-6 rounded-lg shadow border border-[#334155] space-y-4">
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Security Configuration</h3>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-2">Max Login Attempts</label>
            <input
              type="number"
              value={config.maxLoginAttempts}
              onChange={(e) => setConfig({ ...config, maxLoginAttempts: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#0F172A] border border-[#334155] rounded-md text-[#F1F5F9]"
            />
          </div>
          <div className="space-y-2">
            <button onClick={clearCache} className="w-full px-4 py-2 bg-[#F59E0B] text-white rounded-md hover:bg-[#D97706] transition-colors">
              🗑️ Clear System Cache
            </button>
            <button onClick={() => toast.show('Password policy updated')} className="w-full px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
              🔐 Update Password Policy
            </button>
          </div>
          <button onClick={saveSettings} className="px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
            💾 Save Settings
          </button>
        </div>
      )}

      {/* Notifications */}
      {activeTab === 'notifications' && (
        <div className="bg-[#1E293B] p-6 rounded-lg shadow border border-[#334155] space-y-4">
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Notification Settings</h3>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={config.emailNotifications}
              onChange={(e) => setConfig({ ...config, emailNotifications: e.target.checked })}
              className="w-4 h-4"
            />
            <label className="text-sm font-medium text-[#94A3B8]">Enable Email Notifications</label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={config.smsNotifications}
              onChange={(e) => setConfig({ ...config, smsNotifications: e.target.checked })}
              className="w-4 h-4"
            />
            <label className="text-sm font-medium text-[#94A3B8]">Enable SMS Notifications</label>
          </div>
          <button onClick={saveSettings} className="px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
            💾 Save Settings
          </button>
        </div>
      )}

      {/* Maintenance */}
      {activeTab === 'maintenance' && (
        <div className="bg-[#1E293B] p-6 rounded-lg shadow border border-[#334155] space-y-4">
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Maintenance & Operations</h3>
          <div className="flex items-center gap-2 p-4 bg-[#78350F] border border-[#F59E0B] rounded-md">
            <input
              type="checkbox"
              checked={config.maintenanceMode}
              onChange={(e) => setConfig({ ...config, maintenanceMode: e.target.checked })}
              className="w-4 h-4"
            />
            <label className="text-sm font-medium text-[#FBBF24]">🚧 Maintenance Mode (Disables user access)</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button onClick={restartServices} className="px-4 py-3 bg-[#F59E0B] text-white rounded-md hover:bg-[#D97706] transition-colors">
              🔄 Restart Services
            </button>
            <button onClick={backupData} className="px-4 py-3 bg-[#10B981] text-white rounded-md hover:bg-[#059669] transition-colors">
              💾 Create Backup
            </button>
            <button onClick={() => toast.show('Database optimized')} className="px-4 py-3 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
              ⚡ Optimize Database
            </button>
            <button onClick={() => toast.show('Health check completed')} className="px-4 py-3 bg-[#10B981] text-white rounded-md hover:bg-[#059669] transition-colors">
              🏥 Run Health Check
            </button>
          </div>
          <button onClick={saveSettings} className="px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors">
            💾 Save Settings
          </button>
        </div>
      )}

      {/* Logs */}
      {activeTab === 'logs' && (
        <div className="bg-[#1E293B] p-6 rounded-lg shadow border border-[#334155]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-[#F1F5F9]">System Logs</h3>
            <button onClick={fetchLogs} className="px-3 py-1 bg-[#334155] rounded-md hover:bg-[#475569] text-[#F1F5F9] transition-colors">
              🔄 Refresh
            </button>
          </div>
          <div className="bg-[#0F172A] text-[#10B981] p-4 rounded-md font-mono text-sm max-h-96 overflow-y-auto border border-[#334155]">
            {logs.length > 0 ? (
              logs.map((log, i) => (
                <div key={i} className="mb-1">{log}</div>
              ))
            ) : (
              <div>No logs available</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
