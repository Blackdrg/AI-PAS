'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiFileText, FiFilter, FiDownload, FiSearch, FiCalendar, FiUser,
  FiActivity, FiShield, FiSettings, FiDatabase, FiRefreshCw,
  FiEye, FiAlertTriangle, FiCheckCircle, FiXCircle, FiClock,
  FiMapPin, FiMonitor, FiLock, FiUnlock, FiTrash2, FiEdit
} from 'react-icons/fi';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: '',
    severity: '',
    adminId: '',
    startDate: '',
    endDate: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [filters, pagination.current]);

  useEffect(() => {
    let interval;
    if (realTimeEnabled) {
      interval = setInterval(fetchLogs, 5000); // Refresh every 5 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [realTimeEnabled, filters]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...filters,
        page: pagination.current,
        limit: 50
      });
      
      const response = await fetch(`/api/admin/logs?${queryParams}`);
      const data = await response.json();
      
      if (data.success) {
        setLogs(data.logs);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportLogs = async (format = 'csv') => {
    try {
      const queryParams = new URLSearchParams({ ...filters, format });
      const response = await fetch(`/api/admin/logs/export?${queryParams}`);
      
      if (format === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
      } else {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data.logs, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activity-logs-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const clearLogs = async () => {
    if (confirm('Are you sure you want to clear all logs? This action cannot be undone.')) {
      try {
        const response = await fetch('/api/admin/logs/clear', {
          method: 'DELETE'
        });
        if (response.ok) {
          fetchLogs();
        }
      } catch (error) {
        console.error('Failed to clear logs:', error);
      }
    }
  };

  const actionTypes = [
    'LOGIN', 'LOGOUT', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE', 'USER_SUSPEND',
    'SYSTEM_SETTINGS', 'BACKUP_CREATE', 'BACKUP_RESTORE', 'CACHE_CLEAR',
    'SERVICE_RESTART', 'MAINTENANCE_MODE', 'SECURITY_ALERT', 'DATA_EXPORT',
    'ROLE_CHANGE', 'PERMISSION_UPDATE', 'BULK_ACTION', 'REPORT_GENERATE'
  ];

  const severityLevels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Activity Logs</h2>
          <p className="text-gray-400 mt-1">Monitor and audit system activities</p>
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
            <FiActivity className={`w-4 h-4 ${realTimeEnabled ? 'animate-pulse' : ''}`} />
            <span>{realTimeEnabled ? 'Live' : 'Static'}</span>
          </button>
          
          <button
            onClick={() => exportLogs('csv')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            <span>Export</span>
          </button>
          
          <button
            onClick={clearLogs}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            <FiTrash2 className="w-4 h-4" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Filters</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            <FiFilter className="w-4 h-4" />
            <span>{showFilters ? 'Hide' : 'Show'} Filters</span>
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search logs..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Action Type
                  </label>
                  <select
                    value={filters.action}
                    onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Actions</option>
                    {actionTypes.map(action => (
                      <option key={action} value={action}>{action.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Severity
                  </label>
                  <select
                    value={filters.severity}
                    onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Severities</option>
                    {severityLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Date Range
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="date"
                      value={filters.startDate}
                      onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="date"
                      value={filters.endDate}
                      onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setFilters({
                    action: '',
                    severity: '',
                    adminId: '',
                    startDate: '',
                    endDate: '',
                    search: ''
                  })}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
                <button
                  onClick={fetchLogs}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Logs Table */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
            <p className="text-gray-400 mt-2">Loading activity logs...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedLogs(logs.map(log => log._id));
                          } else {
                            setSelectedLogs([]);
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Timestamp</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Admin</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Action</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Severity</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">IP Address</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Status</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {logs.map((log) => (
                    <LogRow
                      key={log._id}
                      log={log}
                      isSelected={selectedLogs.includes(log._id)}
                      onSelect={(selected) => {
                        if (selected) {
                          setSelectedLogs([...selectedLogs, log._id]);
                        } else {
                          setSelectedLogs(selectedLogs.filter(id => id !== log._id));
                        }
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
              <div className="text-gray-400 text-sm">
                Showing {((pagination.current - 1) * 50) + 1} to {Math.min(pagination.current * 50, pagination.total)} of {pagination.total} logs
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPagination({ ...pagination, current: pagination.current - 1 })}
                  disabled={pagination.current === 1}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-white">
                  Page {pagination.current} of {pagination.pages}
                </span>
                <button
                  onClick={() => setPagination({ ...pagination, current: pagination.current + 1 })}
                  disabled={pagination.current === pagination.pages}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Log Row Component
function LogRow({ log, isSelected, onSelect }) {
  const [showDetails, setShowDetails] = useState(false);

  const getActionIcon = (action) => {
    switch (action) {
      case 'LOGIN':
      case 'LOGOUT':
        return FiUser;
      case 'SYSTEM_SETTINGS':
        return FiSettings;
      case 'BACKUP_CREATE':
      case 'BACKUP_RESTORE':
        return FiDatabase;
      case 'SECURITY_ALERT':
        return FiShield;
      case 'SERVICE_RESTART':
        return FiRefreshCw;
      default:
        return FiActivity;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500/20 text-red-400';
      case 'HIGH': return 'bg-orange-500/20 text-orange-400';
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-400';
      case 'LOW': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'SUCCESS': return <FiCheckCircle className="w-4 h-4 text-green-400" />;
      case 'FAILED': return <FiXCircle className="w-4 h-4 text-red-400" />;
      case 'PENDING': return <FiClock className="w-4 h-4 text-yellow-400" />;
      default: return <FiActivity className="w-4 h-4 text-gray-400" />;
    }
  };

  const ActionIcon = getActionIcon(log.action);

  return (
    <>
      <tr className="hover:bg-white/5 transition-colors">
        <td className="px-6 py-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelect(e.target.checked)}
            className="rounded border-gray-300"
          />
        </td>
        <td className="px-6 py-4">
          <div className="text-white text-sm">
            {new Date(log.createdAt).toLocaleString()}
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-semibold">
                {log.adminId?.name?.charAt(0).toUpperCase() || 'S'}
              </span>
            </div>
            <div>
              <div className="text-white text-sm font-medium">
                {log.adminId?.name || 'System'}
              </div>
              <div className="text-gray-400 text-xs">
                {log.adminId?.email || 'system@platform.com'}
              </div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center space-x-2">
            <ActionIcon className="w-4 h-4 text-indigo-400" />
            <span className="text-white text-sm">{log.action.replace('_', ' ')}</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(log.severity)}`}>
            {log.severity}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center space-x-2">
            <FiMapPin className="w-4 h-4 text-gray-400" />
            <span className="text-white text-sm font-mono">{log.ipAddress}</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center space-x-2">
            {getStatusIcon(log.status)}
            <span className="text-white text-sm">{log.status}</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-1 px-2 py-1 bg-white/10 hover:bg-white/20 rounded transition-colors"
          >
            <FiEye className="w-4 h-4" />
            <span className="text-sm">Details</span>
          </button>
        </td>
      </tr>
      
      {/* Details Row */}
      <AnimatePresence>
        {showDetails && (
          <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white/5"
          >
            <td colSpan={8} className="px-6 py-4">
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-white font-medium mb-2">Request Details</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">User Agent:</span>
                        <span className="text-white truncate ml-2">{log.userAgent}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Location:</span>
                        <span className="text-white">
                          {log.location?.city}, {log.location?.country}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {log.details && (
                    <div>
                      <h4 className="text-white font-medium mb-2">Additional Details</h4>
                      <div className="bg-black/20 rounded p-3">
                        <pre className="text-gray-300 text-xs overflow-x-auto">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </>
  );
}