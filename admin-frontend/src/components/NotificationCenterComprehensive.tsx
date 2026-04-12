'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiBell, FiAlertTriangle, FiInfo, FiCheckCircle, FiXCircle,
  FiSettings, FiMail, FiSmartphone, FiGlobe, FiUsers, FiShield,
  FiActivity, FiDatabase, FiServer, FiRefreshCw, FiTrash2,
  FiEye, FiEyeOff, FiFilter, FiSearch, FiCalendar, FiClock
} from 'react-icons/fi';

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [notificationSettings, setNotificationSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState({
    type: '',
    severity: '',
    read: '',
    search: ''
  });
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);

  const tabs = [
    { id: 'all', label: 'All Notifications', count: notifications.length },
    { id: 'unread', label: 'Unread', count: notifications.filter(n => !n.read).length },
    { id: 'security', label: 'Security', count: notifications.filter(n => n.type === 'security').length },
    { id: 'system', label: 'System', count: notifications.filter(n => n.type === 'system').length },
    { id: 'user', label: 'User Activity', count: notifications.filter(n => n.type === 'user').length }
  ];

  useEffect(() => {
    fetchNotifications();
    fetchNotificationSettings();
  }, []);

  useEffect(() => {
    let interval;
    if (realTimeEnabled) {
      interval = setInterval(fetchNotifications, 10000); // Check every 10 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [realTimeEnabled]);

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/admin/notifications');
      const data = await response.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch('/api/admin/notification-settings');
      const data = await response.json();
      if (data.success) {
        setNotificationSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to fetch notification settings:', error);
    }
  };

  const markAsRead = async (notificationIds) => {
    try {
      const promises = notificationIds.map(id =>
        fetch(`/api/admin/notifications/${id}/read`, { method: 'PATCH' })
      );
      await Promise.all(promises);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  const deleteNotifications = async (notificationIds) => {
    try {
      const promises = notificationIds.map(id =>
        fetch(`/api/admin/notifications/${id}`, { method: 'DELETE' })
      );
      await Promise.all(promises);
      fetchNotifications();
      setSelectedNotifications([]);
    } catch (error) {
      console.error('Failed to delete notifications:', error);
    }
  };

  const updateNotificationSettings = async (settings) => {
    try {
      const response = await fetch('/api/admin/notification-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (response.ok) {
        setNotificationSettings(settings);
      }
    } catch (error) {
      console.error('Failed to update notification settings:', error);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab !== 'all' && activeTab !== notification.type && activeTab !== 'unread') return false;
    if (activeTab === 'unread' && notification.read) return false;
    if (filters.type && notification.type !== filters.type) return false;
    if (filters.severity && notification.severity !== filters.severity) return false;
    if (filters.read === 'read' && !notification.read) return false;
    if (filters.read === 'unread' && notification.read) return false;
    if (filters.search && !notification.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !notification.message.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
        <span className="ml-2 text-white">Loading notifications...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Notification Center</h2>
          <p className="text-gray-400 mt-1">Manage system alerts and notifications</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setRealTimeEnabled(!realTimeEnabled)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              realTimeEnabled 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
          >
            <FiBell className={`w-4 h-4 ${realTimeEnabled ? 'animate-pulse' : ''}`} />
            <span>{realTimeEnabled ? 'Live Updates' : 'Manual Refresh'}</span>
          </button>
          
          <button
            onClick={fetchNotifications}
            className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <NotificationStatCard
          title="Total Notifications"
          value={notifications.length}
          icon={FiBell}
          color="blue"
        />
        <NotificationStatCard
          title="Unread"
          value={notifications.filter(n => !n.read).length}
          icon={FiEye}
          color="yellow"
        />
        <NotificationStatCard
          title="Critical Alerts"
          value={notifications.filter(n => n.severity === 'critical').length}
          icon={FiAlertTriangle}
          color="red"
        />
        <NotificationStatCard
          title="Security Alerts"
          value={notifications.filter(n => n.type === 'security').length}
          icon={FiShield}
          color="purple"
        />
      </div>

      {/* Tabs and Filters */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10">
        {/* Tabs */}
        <div className="border-b border-white/10">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-yellow-500 text-yellow-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>
            
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              <option value="">All Types</option>
              <option value="security">Security</option>
              <option value="system">System</option>
              <option value="user">User Activity</option>
              <option value="billing">Billing</option>
            </select>
            
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              <option value="">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            
            <select
              value={filters.read}
              onChange={(e) => setFilters({ ...filters, read: e.target.value })}
              className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              <option value="">All Status</option>
              <option value="read">Read</option>
              <option value="unread">Unread</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedNotifications.length > 0 && (
          <div className="px-6 py-4 bg-white/5 border-b border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-white">
                {selectedNotifications.length} notification(s) selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => markAsRead(selectedNotifications)}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                >
                  Mark as Read
                </button>
                <button
                  onClick={() => deleteNotifications(selectedNotifications)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredNotifications.length > 0 ? (
            <div className="divide-y divide-white/10">
              {filteredNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  isSelected={selectedNotifications.includes(notification.id)}
                  onSelect={(selected) => {
                    if (selected) {
                      setSelectedNotifications([...selectedNotifications, notification.id]);
                    } else {
                      setSelectedNotifications(selectedNotifications.filter(id => id !== notification.id));
                    }
                  }}
                  onMarkAsRead={() => markAsRead([notification.id])}
                  onDelete={() => deleteNotifications([notification.id])}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <FiBell className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-50" />
              <h3 className="text-lg font-semibold text-white mb-2">No notifications found</h3>
              <p className="text-gray-400">No notifications match your current filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Notification Settings */}
      <NotificationSettings
        settings={notificationSettings}
        onUpdate={updateNotificationSettings}
      />
    </div>
  );
}

// Notification Stat Card Component
function NotificationStatCard({ title, value, icon: Icon, color }) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    yellow: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 text-yellow-400',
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
      <h3 className="text-white font-semibold">{title}</h3>
    </motion.div>
  );
}

// Notification Item Component
function NotificationItem({ notification, isSelected, onSelect, onMarkAsRead, onDelete }) {
  const getTypeIcon = (type) => {
    switch (type) {
      case 'security': return FiShield;
      case 'system': return FiServer;
      case 'user': return FiUsers;
      case 'billing': return FiDatabase;
      default: return FiInfo;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-400';
      case 'high': return 'text-orange-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const TypeIcon = getTypeIcon(notification.type);

  return (
    <div className={`p-4 hover:bg-white/5 transition-colors ${!notification.read ? 'bg-white/5' : ''}`}>
      <div className="flex items-start space-x-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(e.target.checked)}
          className="mt-1 rounded border-gray-300"
        />
        
        <div className={`p-2 rounded-lg ${
          notification.severity === 'critical' ? 'bg-red-500/20' :
          notification.severity === 'high' ? 'bg-orange-500/20' :
          notification.severity === 'medium' ? 'bg-yellow-500/20' :
          'bg-blue-500/20'
        }`}>
          <TypeIcon className={`w-5 h-5 ${getSeverityColor(notification.severity)}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className={`font-medium ${notification.read ? 'text-gray-300' : 'text-white'}`}>
              {notification.title}
            </h4>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                notification.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                notification.severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                notification.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-blue-500/20 text-blue-400'
              }`}>
                {notification.severity}
              </span>
              <span className="text-gray-400 text-xs">
                {new Date(notification.timestamp).toLocaleString()}
              </span>
            </div>
          </div>
          
          <p className={`text-sm mb-2 ${notification.read ? 'text-gray-400' : 'text-gray-300'}`}>
            {notification.message}
          </p>
          
          <div className="flex items-center space-x-3">
            {!notification.read && (
              <button
                onClick={onMarkAsRead}
                className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-xs"
              >
                <FiEye className="w-3 h-3" />
                <span>Mark as read</span>
              </button>
            )}
            <button
              onClick={onDelete}
              className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-xs"
            >
              <FiTrash2 className="w-3 h-3" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Notification Settings Component
function NotificationSettings({ settings, onUpdate }) {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleToggle = (key) => {
    const newSettings = { ...localSettings, [key]: !localSettings[key] };
    setLocalSettings(newSettings);
    onUpdate(newSettings);
  };

  return (
    <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <FiSettings className="w-6 h-6 text-yellow-400" />
        <h3 className="text-xl font-semibold text-white">Notification Settings</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-white">Email Notifications</h4>
          <div className="space-y-3">
            <SettingToggle
              label="Security Alerts"
              description="Receive email alerts for security events"
              checked={localSettings.emailSecurity}
              onChange={() => handleToggle('emailSecurity')}
            />
            <SettingToggle
              label="System Updates"
              description="Get notified about system maintenance and updates"
              checked={localSettings.emailSystem}
              onChange={() => handleToggle('emailSystem')}
            />
            <SettingToggle
              label="User Activity"
              description="Receive notifications about user registrations and activities"
              checked={localSettings.emailUser}
              onChange={() => handleToggle('emailUser')}
            />
          </div>
        </div>
        
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-white">Push Notifications</h4>
          <div className="space-y-3">
            <SettingToggle
              label="Critical Alerts"
              description="Immediate notifications for critical system events"
              checked={localSettings.pushCritical}
              onChange={() => handleToggle('pushCritical')}
            />
            <SettingToggle
              label="Daily Summary"
              description="Daily digest of system activities and metrics"
              checked={localSettings.pushSummary}
              onChange={() => handleToggle('pushSummary')}
            />
            <SettingToggle
              label="Maintenance Reminders"
              description="Reminders for scheduled maintenance tasks"
              checked={localSettings.pushMaintenance}
              onChange={() => handleToggle('pushMaintenance')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Setting Toggle Component
function SettingToggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
      <div className="flex-1">
        <div className="text-white font-medium">{label}</div>
        <div className="text-gray-400 text-sm">{description}</div>
      </div>
      <button
        onClick={onChange}
        className="flex items-center space-x-2"
      >
        {checked ? (
          <FiCheckCircle className="w-5 h-5 text-green-400" />
        ) : (
          <FiXCircle className="w-5 h-5 text-gray-400" />
        )}
      </button>
    </div>
  );
}