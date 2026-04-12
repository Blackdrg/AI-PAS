'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiSettings, FiToggleLeft, FiToggleRight, FiSave, FiRefreshCw,
  FiShield, FiBell, FiMail, FiGlobe, FiDollarSign, FiUsers,
  FiServer, FiDatabase, FiCloud, FiLock, FiEye, FiEdit,
  FiCheck, FiX, FiAlertTriangle, FiInfo, FiCpu, FiHardDrive
} from 'react-icons/fi';

export default function SystemSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState('GENERAL');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'GENERAL', label: 'General', icon: FiSettings, color: 'blue' },
    { id: 'SECURITY', label: 'Security', icon: FiShield, color: 'red' },
    { id: 'NOTIFICATIONS', label: 'Notifications', icon: FiBell, color: 'yellow' },
    { id: 'FEATURES', label: 'Features', icon: FiCpu, color: 'green' },
    { id: 'INTEGRATIONS', label: 'Integrations', icon: FiGlobe, color: 'purple' },
    { id: 'BILLING', label: 'Billing', icon: FiDollarSign, color: 'orange' }
  ];

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/settings');
      const data = await response.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: { ...prev[category]?.[key], value }
      }
    }));
    setUnsavedChanges(true);
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const promises = [];
      
      Object.entries(settings).forEach(([category, categorySettings]) => {
        Object.entries(categorySettings).forEach(([key, setting]) => {
          promises.push(
            fetch('/api/admin/settings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                category,
                key,
                value: setting.value,
                type: setting.type
              })
            })
          );
        });
      });

      await Promise.all(promises);
      setUnsavedChanges(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = async () => {
    try {
      const response = await fetch('/api/admin/settings/reset', {
        method: 'POST'
      });
      if (response.ok) {
        fetchSettings();
        setUnsavedChanges(false);
      }
    } catch (error) {
      console.error('Failed to reset settings:', error);
    }
  };

  const filteredSettings = searchQuery
    ? Object.entries(settings).reduce((acc, [category, categorySettings]) => {
        const filtered = Object.entries(categorySettings).filter(([key, setting]) =>
          key.toLowerCase().includes(searchQuery.toLowerCase()) ||
          setting.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (filtered.length > 0) {
          acc[category] = Object.fromEntries(filtered);
        }
        return acc;
      }, {})
    : settings;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-500"></div>
        <span className="ml-2 text-white">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">System Settings</h2>
          <p className="text-gray-400 mt-1">Configure system behavior and preferences</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {unsavedChanges && (
            <div className="flex items-center space-x-2 px-3 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg">
              <FiAlertTriangle className="w-4 h-4" />
              <span className="text-sm">Unsaved changes</span>
            </div>
          )}
          
          <button
            onClick={resetToDefaults}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Reset to Defaults</span>
          </button>
          
          <button
            onClick={saveSettings}
            disabled={!unsavedChanges || saving}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              unsavedChanges && !saving
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-600 cursor-not-allowed'
            }`}
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <FiSave className="w-4 h-4" />
            )}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-4">
        <div className="relative">
          <FiSettings className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-4">
            <h3 className="text-lg font-semibold text-white mb-4">Categories</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                    activeCategory === category.id
                      ? `bg-${category.color}-500/20 text-${category.color}-400 border border-${category.color}-500/30`
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <category.icon className="w-5 h-5" />
                  <span className="font-medium">{category.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderCategorySettings(
                  activeCategory,
                  searchQuery ? filteredSettings : settings,
                  updateSetting
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// Render Category Settings
function renderCategorySettings(category, settings, updateSetting) {
  const categorySettings = settings[category] || {};
  const categoryConfig = {
    GENERAL: { title: 'General Settings', description: 'Basic system configuration' },
    SECURITY: { title: 'Security Settings', description: 'Authentication and security policies' },
    NOTIFICATIONS: { title: 'Notification Settings', description: 'Email and SMS notification preferences' },
    FEATURES: { title: 'Feature Settings', description: 'Enable or disable system features' },
    INTEGRATIONS: { title: 'Integration Settings', description: 'Third-party service configurations' },
    BILLING: { title: 'Billing Settings', description: 'Payment and billing configurations' }
  };

  const config = categoryConfig[category];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-white">{config.title}</h3>
        <p className="text-gray-400 mt-1">{config.description}</p>
      </div>

      <div className="space-y-4">
        {Object.entries(categorySettings).map(([key, setting]) => (
          <SettingItem
            key={key}
            settingKey={key}
            setting={setting}
            category={category}
            onChange={(value) => updateSetting(category, key, value)}
          />
        ))}
        
        {Object.keys(categorySettings).length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <FiInfo className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No settings found for this category</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Setting Item Component
function SettingItem({ settingKey, setting, category, onChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(setting.value);

  const handleSave = () => {
    onChange(tempValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(setting.value);
    setIsEditing(false);
  };

  const renderInput = () => {
    switch (setting.type) {
      case 'BOOLEAN':
        return (
          <button
            onClick={() => onChange(!setting.value)}
            className="flex items-center space-x-2"
          >
            {setting.value ? (
              <FiToggleRight className="w-6 h-6 text-green-400" />
            ) : (
              <FiToggleLeft className="w-6 h-6 text-gray-400" />
            )}
            <span className={setting.value ? 'text-green-400' : 'text-gray-400'}>
              {setting.value ? 'Enabled' : 'Disabled'}
            </span>
          </button>
        );

      case 'NUMBER':
        return isEditing ? (
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={tempValue}
              onChange={(e) => setTempValue(Number(e.target.value))}
              className="px-3 py-1 bg-white/10 border border-white/20 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={setting.validation?.min}
              max={setting.validation?.max}
            />
            <button onClick={handleSave} className="text-green-400 hover:text-green-300">
              <FiCheck className="w-4 h-4" />
            </button>
            <button onClick={handleCancel} className="text-red-400 hover:text-red-300">
              <FiX className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <span className="text-white font-mono">{setting.value}</span>
            <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-white">
              <FiEdit className="w-4 h-4" />
            </button>
          </div>
        );

      case 'STRING':
        return isEditing ? (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              className="px-3 py-1 bg-white/10 border border-white/20 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              pattern={setting.validation?.pattern}
            />
            <button onClick={handleSave} className="text-green-400 hover:text-green-300">
              <FiCheck className="w-4 h-4" />
            </button>
            <button onClick={handleCancel} className="text-red-400 hover:text-red-300">
              <FiX className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <span className="text-white">{setting.value}</span>
            <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-white">
              <FiEdit className="w-4 h-4" />
            </button>
          </div>
        );

      case 'OBJECT':
        return (
          <div className="text-white font-mono text-sm bg-white/5 rounded p-2">
            {JSON.stringify(setting.value, null, 2)}
          </div>
        );

      default:
        return <span className="text-white">{String(setting.value)}</span>;
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
      <div className="flex-1">
        <div className="flex items-center space-x-3">
          <h4 className="text-white font-medium">{formatSettingKey(settingKey)}</h4>
          <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded text-xs font-mono">
            {setting.type}
          </span>
        </div>
        {setting.description && (
          <p className="text-gray-400 text-sm mt-1">{setting.description}</p>
        )}
      </div>
      
      <div className="flex items-center space-x-4">
        {renderInput()}
      </div>
    </div>
  );
}

// Utility function to format setting keys
function formatSettingKey(key) {
  return key
    .split(/(?=[A-Z])/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}