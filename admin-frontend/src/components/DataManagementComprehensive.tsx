'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiDatabase, FiDownload, FiUpload, FiTrash2, FiRefreshCw, FiSave,
  FiArchive, FiHardDrive, FiCloud, FiShield, FiClock, FiFileText,
  FiSettings, FiAlertTriangle, FiCheckCircle, FiXCircle, FiEye,
  FiFilter, FiSearch, FiCalendar, FiBarChart2, FiPieChart
} from 'react-icons/fi';

export default function DataManagement() {
  const [backups, setBackups] = useState([]);
  const [databases, setDatabases] = useState([]);
  const [storageStats, setStorageStats] = useState(null);
  const [exportJobs, setExportJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    fetchBackups();
    fetchDatabases();
    fetchStorageStats();
    fetchExportJobs();
  }, []);

  const fetchBackups = async () => {
    try {
      const response = await fetch('/api/admin/data/backups');
      const data = await response.json();
      if (data.success) {
        setBackups(data.backups);
      }
    } catch (error) {
      console.error('Failed to fetch backups:', error);
    }
  };

  const fetchDatabases = async () => {
    try {
      const response = await fetch('/api/admin/data/databases');
      const data = await response.json();
      if (data.success) {
        setDatabases(data.databases);
      }
    } catch (error) {
      console.error('Failed to fetch databases:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStorageStats = async () => {
    try {
      const response = await fetch('/api/admin/data/storage-stats');
      const data = await response.json();
      if (data.success) {
        setStorageStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch storage stats:', error);
    }
  };

  const fetchExportJobs = async () => {
    try {
      const response = await fetch('/api/admin/data/export-jobs');
      const data = await response.json();
      if (data.success) {
        setExportJobs(data.jobs);
      }
    } catch (error) {
      console.error('Failed to fetch export jobs:', error);
    }
  };

  const createBackup = async (options) => {
    try {
      const response = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options)
      });
      
      if (response.ok) {
        fetchBackups();
        setShowBackupModal(false);
      }
    } catch (error) {
      console.error('Backup creation failed:', error);
    }
  };

  const restoreBackup = async (backupId) => {
    try {
      const response = await fetch(`/api/admin/data/restore/${backupId}`, {
        method: 'POST'
      });
      
      if (response.ok) {
        // Show success message
      }
    } catch (error) {
      console.error('Restore failed:', error);
    }
  };

  const exportData = async (collection, format) => {
    try {
      const response = await fetch(`/api/admin/export/${collection}?format=${format}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${collection}.${format}`;
      a.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Data Overview', icon: FiDatabase },
    { id: 'backups', label: 'Backup Management', icon: FiArchive },
    { id: 'exports', label: 'Data Export', icon: FiDownload },
    { id: 'storage', label: 'Storage Management', icon: FiHardDrive },
    { id: 'cleanup', label: 'Data Cleanup', icon: FiTrash2 }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        <span className="ml-2 text-white">Loading data management...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Data Management</h2>
          <p className="text-gray-400 mt-1">Backup, export, and manage your data</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowBackupModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <FiArchive className="w-4 h-4" />
            <span>Create Backup</span>
          </button>
          
          <button
            onClick={() => setShowExportModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            <span>Export Data</span>
          </button>
        </div>
      </div>

      {/* Storage Overview */}
      {storageStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StorageCard
            title="Total Storage"
            value={formatBytes(storageStats.totalStorage)}
            icon={FiHardDrive}
            color="blue"
            percentage={storageStats.usagePercentage}
          />
          <StorageCard
            title="Database Size"
            value={formatBytes(storageStats.databaseSize)}
            icon={FiDatabase}
            color="green"
            percentage={(storageStats.databaseSize / storageStats.totalStorage) * 100}
          />
          <StorageCard
            title="Backup Size"
            value={formatBytes(storageStats.backupSize)}
            icon={FiArchive}
            color="purple"
            percentage={(storageStats.backupSize / storageStats.totalStorage) * 100}
          />
          <StorageCard
            title="Free Space"
            value={formatBytes(storageStats.freeSpace)}
            icon={FiCloud}
            color="cyan"
            percentage={(storageStats.freeSpace / storageStats.totalStorage) * 100}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10">
        <div className="border-b border-white/10">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-cyan-500 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderTabContent(activeTab, {
                backups,
                databases,
                exportJobs,
                storageStats,
                createBackup,
                restoreBackup,
                exportData,
                selectedItems,
                setSelectedItems
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Backup Modal */}
      <AnimatePresence>
        {showBackupModal && (
          <BackupModal
            onClose={() => setShowBackupModal(false)}
            onBackup={createBackup}
            databases={databases}
          />
        )}
      </AnimatePresence>

      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <ExportModal
            onClose={() => setShowExportModal(false)}
            onExport={exportData}
            databases={databases}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Storage Card Component
function StorageCard({ title, value, icon: Icon, color, percentage }) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400',
    cyan: 'from-cyan-500/20 to-cyan-600/20 border-cyan-500/30 text-cyan-400'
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
      <div className="space-y-2">
        <h3 className="text-white font-semibold">{title}</h3>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              color === 'blue' ? 'bg-blue-500' :
              color === 'green' ? 'bg-green-500' :
              color === 'purple' ? 'bg-purple-500' :
              'bg-cyan-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <p className="text-gray-300 text-sm">{percentage.toFixed(1)}% of total</p>
      </div>
    </motion.div>
  );
}

// Tab Content Renderer
function renderTabContent(activeTab, props) {
  switch (activeTab) {
    case 'overview':
      return <DataOverview {...props} />;
    case 'backups':
      return <BackupManagement {...props} />;
    case 'exports':
      return <DataExport {...props} />;
    case 'storage':
      return <StorageManagement {...props} />;
    case 'cleanup':
      return <DataCleanup {...props} />;
    default:
      return <DataOverview {...props} />;
  }
}

// Data Overview Component
function DataOverview({ databases, storageStats }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Database Collections */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Database Collections</h3>
          <div className="space-y-3">
            {databases.map((db, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FiDatabase className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-white font-medium">{db.name}</div>
                    <div className="text-gray-400 text-sm">{db.documents} documents</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-mono">{formatBytes(db.size)}</div>
                  <div className="text-gray-400 text-sm">Size</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Recent Data Activity</h3>
          <div className="space-y-3">
            <ActivityItem
              type="backup"
              message="System backup completed successfully"
              timestamp="2 hours ago"
              status="success"
            />
            <ActivityItem
              type="export"
              message="User data exported to CSV"
              timestamp="4 hours ago"
              status="success"
            />
            <ActivityItem
              type="cleanup"
              message="Old logs cleaned up (500MB freed)"
              timestamp="1 day ago"
              status="success"
            />
            <ActivityItem
              type="backup"
              message="Scheduled backup failed"
              timestamp="2 days ago"
              status="error"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Backup Management Component
function BackupManagement({ backups, restoreBackup }) {
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-white/5">
            <tr>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Backup Name</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Created</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Size</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Type</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Status</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {backups.map((backup, index) => (
              <BackupRow
                key={backup.id || index}
                backup={backup}
                onRestore={() => restoreBackup(backup.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Backup Row Component
function BackupRow({ backup, onRestore }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'failed': return 'bg-red-500/20 text-red-400';
      case 'in_progress': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <tr className="hover:bg-white/5 transition-colors">
      <td className="px-4 py-3">
        <div className="text-white font-medium">{backup.name || backup.filename}</div>
        <div className="text-gray-400 text-sm">{backup.description}</div>
      </td>
      <td className="px-4 py-3 text-gray-300">
        {new Date(backup.timestamp || backup.createdAt).toLocaleString()}
      </td>
      <td className="px-4 py-3 text-white font-mono">
        {backup.size || '125MB'}
      </td>
      <td className="px-4 py-3">
        <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">
          {backup.type || 'Full'}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(backup.status || 'completed')}`}>
          {(backup.status || 'completed').toUpperCase()}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={onRestore}
            className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
          >
            Restore
          </button>
          <button className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors">
            Download
          </button>
          <button className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-xs transition-colors">
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

// Data Export Component
function DataExport({ databases, exportData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {databases.map((db, index) => (
          <div key={index} className="bg-white/5 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <FiDatabase className="w-6 h-6 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">{db.name}</h3>
            </div>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Documents:</span>
                <span className="text-white">{db.documents}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Size:</span>
                <span className="text-white">{formatBytes(db.size)}</span>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => exportData(db.name, 'csv')}
                className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
              >
                CSV
              </button>
              <button
                onClick={() => exportData(db.name, 'json')}
                className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
              >
                JSON
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Storage Management Component
function StorageManagement({ storageStats }) {
  return (
    <div className="space-y-6">
      <div className="text-center text-gray-400">
        <FiHardDrive className="w-16 h-16 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Storage Management</h3>
        <p>Advanced storage management tools will be implemented here</p>
      </div>
    </div>
  );
}

// Data Cleanup Component
function DataCleanup() {
  return (
    <div className="space-y-6">
      <div className="text-center text-gray-400">
        <FiTrash2 className="w-16 h-16 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Data Cleanup</h3>
        <p>Automated data cleanup and optimization tools will be implemented here</p>
      </div>
    </div>
  );
}

// Activity Item Component
function ActivityItem({ type, message, timestamp, status }) {
  const getIcon = (type) => {
    switch (type) {
      case 'backup': return FiArchive;
      case 'export': return FiDownload;
      case 'cleanup': return FiTrash2;
      default: return FiActivity;
    }
  };

  const Icon = getIcon(type);
  const statusColor = status === 'success' ? 'text-green-400' : 'text-red-400';

  return (
    <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
      <Icon className={`w-5 h-5 ${statusColor}`} />
      <div className="flex-1">
        <div className="text-white text-sm">{message}</div>
        <div className="text-gray-400 text-xs">{timestamp}</div>
      </div>
      {status === 'success' ? (
        <FiCheckCircle className="w-4 h-4 text-green-400" />
      ) : (
        <FiXCircle className="w-4 h-4 text-red-400" />
      )}
    </div>
  );
}

// Backup Modal Component
function BackupModal({ onClose, onBackup, databases }) {
  const [backupOptions, setBackupOptions] = useState({
    name: '',
    description: '',
    collections: [],
    type: 'full',
    compression: true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onBackup(backupOptions);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-800 rounded-xl border border-white/20 w-full max-w-md"
      >
        <div className="p-6 border-b border-white/10">
          <h3 className="text-xl font-semibold text-white">Create Backup</h3>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Backup Name
            </label>
            <input
              type="text"
              value={backupOptions.name}
              onChange={(e) => setBackupOptions({ ...backupOptions, name: e.target.value })}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Enter backup name"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={backupOptions.description}
              onChange={(e) => setBackupOptions({ ...backupOptions, description: e.target.value })}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Optional description"
              rows={3}
            />
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Backup Type
            </label>
            <select
              value={backupOptions.type}
              onChange={(e) => setBackupOptions({ ...backupOptions, type: e.target.value })}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="full">Full Backup</option>
              <option value="incremental">Incremental Backup</option>
              <option value="differential">Differential Backup</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="compression"
              checked={backupOptions.compression}
              onChange={(e) => setBackupOptions({ ...backupOptions, compression: e.target.checked })}
              className="rounded border-gray-300"
            />
            <label htmlFor="compression" className="text-gray-300 text-sm">
              Enable Compression
            </label>
          </div>
          
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg transition-colors"
            >
              Create Backup
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// Export Modal Component
function ExportModal({ onClose, onExport, databases }) {
  const [exportOptions, setExportOptions] = useState({
    collection: '',
    format: 'csv',
    filters: {}
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onExport(exportOptions.collection, exportOptions.format);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-800 rounded-xl border border-white/20 w-full max-w-md"
      >
        <div className="p-6 border-b border-white/10">
          <h3 className="text-xl font-semibold text-white">Export Data</h3>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Collection
            </label>
            <select
              value={exportOptions.collection}
              onChange={(e) => setExportOptions({ ...exportOptions, collection: e.target.value })}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            >
              <option value="">Select collection</option>
              {databases.map((db, index) => (
                <option key={index} value={db.name}>{db.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Format
            </label>
            <select
              value={exportOptions.format}
              onChange={(e) => setExportOptions({ ...exportOptions, format: e.target.value })}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="xlsx">Excel</option>
            </select>
          </div>
          
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
            >
              Export Data
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// Utility function to format bytes
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}