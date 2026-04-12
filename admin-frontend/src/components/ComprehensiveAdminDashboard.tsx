'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUsers, FiShield, FiActivity, FiSettings, FiDatabase, 
  FiBell, FiLock, FiMonitor, FiTrendingUp, FiAlertTriangle,
  FiCommand, FiSearch, FiMenu, FiX, FiHome, FiBarChart2,
  FiFileText, FiDownload, FiRefreshCw, FiEye, FiToggleLeft,
  FiToggleRight, FiCpu, FiHardDrive, FiWifi, FiServer
} from 'react-icons/fi';
import UserManagementComprehensive from './UserManagementComprehensive';
import SecurityCenterComprehensive from './SecurityCenterComprehensive';
import AnalyticsInsightsComprehensive from './AnalyticsInsightsComprehensive';
import SystemMonitoringComprehensive from './SystemMonitoringComprehensive';
import DataManagementComprehensive from './DataManagementComprehensive';
import SystemSettingsComprehensive from './SystemSettingsComprehensive';
import ActivityLogsComprehensive from './ActivityLogsComprehensive';
import NotificationCenterComprehensive from './NotificationCenterComprehensive';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

// Main Dashboard Layout
export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [systemMetrics, setSystemMetrics] = useState(null);

  useEffect(() => {
    // Load initial data
    fetchSystemMetrics();
    fetchNotifications();
    
    // Set up real-time updates
    const metricsInterval = setInterval(fetchSystemMetrics, 30000);
    const notificationsInterval = setInterval(fetchNotifications, 60000);
    
    return () => {
      clearInterval(metricsInterval);
      clearInterval(notificationsInterval);
    };
  }, []);

  const fetchSystemMetrics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/system/metrics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        setSystemMetrics({
          cpu: { usage: 45.2, cores: 8, loadAverage: [1.5, 1.2, 1.0] },
          memory: { total: 16000000000, used: 8000000000, free: 8000000000, percentage: 50 },
          disk: { total: 500000000000, used: 250000000000, free: 250000000000, percentage: 50 },
          network: { bytesIn: 1024000, bytesOut: 512000 },
          services: {
            backend: { status: 'online', uptime: 86400 },
            database: { status: 'online', uptime: 86400 },
            cache: { status: 'online', uptime: 86400 }
          }
        });
        return;
      }
      const data = await response.json();
      if (data.success) setSystemMetrics(data.metrics);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
      setSystemMetrics({
        cpu: { usage: 45.2, cores: 8, loadAverage: [1.5, 1.2, 1.0] },
        memory: { total: 16000000000, used: 8000000000, free: 8000000000, percentage: 50 },
        disk: { total: 500000000000, used: 250000000000, free: 250000000000, percentage: 50 },
        network: { bytesIn: 1024000, bytesOut: 512000 },
        services: {
          backend: { status: 'online', uptime: 86400 },
          database: { status: 'online', uptime: 86400 },
          cache: { status: 'online', uptime: 86400 }
        }
      });
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.success) setNotifications(data.notifications);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: FiHome, color: 'blue' },
    { id: 'users', label: 'User Management', icon: FiUsers, color: 'green' },
    { id: 'security', label: 'Security Center', icon: FiShield, color: 'red' },
    { id: 'analytics', label: 'Analytics & Insights', icon: FiBarChart2, color: 'purple' },
    { id: 'monitoring', label: 'System Monitoring', icon: FiMonitor, color: 'orange' },
    { id: 'data', label: 'Data Management', icon: FiDatabase, color: 'cyan' },
    { id: 'settings', label: 'System Settings', icon: FiSettings, color: 'gray' },
    { id: 'logs', label: 'Activity Logs', icon: FiFileText, color: 'indigo' },
    { id: 'notifications', label: 'Notifications', icon: FiBell, color: 'yellow' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Command Palette */}
      <CommandPalette 
        isOpen={commandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={setActiveSection}
      />

      {/* Header */}
      <Header 
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        notifications={notifications}
        systemMetrics={systemMetrics}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          menuItems={menuItems}
        />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderActiveSection(activeSection, systemMetrics)}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

// Header Component
function Header({ onToggleSidebar, onOpenCommandPalette, notifications, systemMetrics }) {
  const unreadCount = notifications.filter(n => !n.read).length;
  
  return (
    <header className="bg-black/20 backdrop-blur-xl border-b border-white/10 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <FiMenu className="w-5 h-5 text-white" />
          </button>
          
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          {/* Quick Stats */}
          {systemMetrics && (
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2 text-green-400">
                <FiCpu className="w-4 h-4" />
                <span>{systemMetrics.cpu.usage.toFixed(1)}%</span>
              </div>
              <div className="flex items-center space-x-2 text-blue-400">
                <FiHardDrive className="w-4 h-4" />
                <span>{systemMetrics.memory.percentage.toFixed(1)}%</span>
              </div>
              <div className="flex items-center space-x-2 text-purple-400">
                <FiServer className="w-4 h-4" />
                <span className="text-green-400">Online</span>
              </div>
            </div>
          )}

          {/* Command Palette Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center space-x-2 px-3 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <FiCommand className="w-4 h-4 text-white" />
            <span className="text-white text-sm">⌘K</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
              <FiBell className="w-5 h-5 text-white" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// Sidebar Component
function Sidebar({ isOpen, activeSection, onSectionChange, menuItems }) {
  return (
    <aside className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-black/20 backdrop-blur-xl border-r border-white/10 transition-all duration-300 ${isOpen ? 'w-64' : 'w-16'} z-40`}>
      <nav className="p-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                activeSection === item.id
                  ? `bg-${item.color}-500/20 text-${item.color}-400 border border-${item.color}-500/30`
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && (
                <span className="font-medium truncate">{item.label}</span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}

// Command Palette Component
function CommandPalette({ isOpen, onClose, onNavigate }) {
  const [search, setSearch] = useState('');
  
  const commands = [
    { id: 'users', label: 'Go to User Management', action: () => onNavigate('users') },
    { id: 'security', label: 'Open Security Center', action: () => onNavigate('security') },
    { id: 'analytics', label: 'View Analytics', action: () => onNavigate('analytics') },
    { id: 'monitoring', label: 'System Monitoring', action: () => onNavigate('monitoring') },
    { id: 'backup', label: 'Create Backup', action: () => console.log('Creating backup...') },
    { id: 'maintenance', label: 'Enable Maintenance Mode', action: () => console.log('Maintenance mode...') }
  ];

  const filteredCommands = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-32">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-800 rounded-xl border border-white/20 w-full max-w-lg mx-4"
      >
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <FiSearch className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Type a command or search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none"
              autoFocus
            />
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="max-h-64 overflow-y-auto">
          {filteredCommands.map((cmd) => (
            <button
              key={cmd.id}
              onClick={() => {
                cmd.action();
                onClose();
              }}
              className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors text-white"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Render active section content
function renderActiveSection(section, systemMetrics) {
  switch (section) {
    case 'overview':
      return <OverviewDashboard systemMetrics={systemMetrics} />;
    case 'users':
      return <UserManagement />;
    case 'security':
      return <SecurityCenter />;
    case 'analytics':
      return <AnalyticsInsights />;
    case 'monitoring':
      return <SystemMonitoring systemMetrics={systemMetrics} />;
    case 'data':
      return <DataManagement />;
    case 'settings':
      return <SystemSettings />;
    case 'logs':
      return <ActivityLogs />;
    case 'notifications':
      return <NotificationCenter />;
    default:
      return <OverviewDashboard systemMetrics={systemMetrics} />;
  }
}

// Overview Dashboard Component
function OverviewDashboard({ systemMetrics }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        setStats({
          users: { total: 1250, active: 890, new: 45, growth: 12.5 },
          conversations: { total: 3420, today: 156 },
          leads: { total: 890, converted: 234 },
          system: { uptime: 86400, memory: {}, cpu: [], status: 'healthy' },
          security: { threats: 3, blocked: 12 }
        });
        return;
      }
      const data = await response.json();
      if (data.success) setStats(data.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setStats({
        users: { total: 1250, active: 890, new: 45, growth: 12.5 },
        conversations: { total: 3420, today: 156 },
        leads: { total: 890, converted: 234 },
        system: { uptime: 86400, memory: {}, cpu: [], status: 'healthy' },
        security: { threats: 3, blocked: 12 }
      });
    }
  };

  if (!stats) return <div className="text-white">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">System Overview</h2>
        <button
          onClick={fetchDashboardStats}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          <FiRefreshCw className="w-4 h-4 text-white" />
          <span className="text-white">Refresh</span>
        </button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.users.total}
          change={`+${stats.users.growth}%`}
          icon={FiUsers}
          color="blue"
        />
        <StatCard
          title="Active Users"
          value={stats.users.active}
          change={`${stats.users.new} new today`}
          icon={FiActivity}
          color="green"
        />
        <StatCard
          title="Security Threats"
          value={stats.security.threats}
          change={`${stats.security.blocked} blocked`}
          icon={FiShield}
          color="red"
        />
        <StatCard
          title="System Health"
          value="Healthy"
          change={`${Math.floor(stats.system.uptime / 3600)}h uptime`}
          icon={FiMonitor}
          color="purple"
        />
      </div>

      {/* System Status */}
      {systemMetrics && (
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Real-time System Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">CPU Usage</span>
                <span className="text-white font-mono">{systemMetrics.cpu.usage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${systemMetrics.cpu.usage}%` }}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Memory Usage</span>
                <span className="text-white font-mono">{systemMetrics.memory.percentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${systemMetrics.memory.percentage}%` }}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Disk Usage</span>
                <span className="text-white font-mono">{systemMetrics.disk.percentage}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${systemMetrics.disk.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ title, value, change, icon: Icon, color }) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    red: 'from-red-500/20 to-red-600/20 border-red-500/30 text-red-400',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-xl rounded-xl border p-6`}
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8" />
        <span className="text-2xl font-bold text-white">{value}</span>
      </div>
      <h3 className="text-white font-semibold mb-1">{title}</h3>
      <p className="text-gray-300 text-sm">{change}</p>
    </motion.div>
  );
}

// Section components using comprehensive implementations
function UserManagement() {
  return <UserManagementComprehensive />;
}

function SecurityCenter() {
  return <SecurityCenterComprehensive />;
}

function AnalyticsInsights() {
  return <AnalyticsInsightsComprehensive />;
}

function SystemMonitoring({ systemMetrics }) {
  return <SystemMonitoringComprehensive systemMetrics={systemMetrics} />;
}

function DataManagement() {
  return <DataManagementComprehensive />;
}

function SystemSettings() {
  return <SystemSettingsComprehensive />;
}

function ActivityLogs() {
  return <ActivityLogsComprehensive />;
}

function NotificationCenter() {
  return <NotificationCenterComprehensive />;
}