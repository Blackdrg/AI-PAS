"use client";

import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminSidebar({ activeTab, setActiveTab }: AdminSidebarProps) {
  const { user } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const menuSections = [
    {
      title: 'Dashboard',
      items: [
        { id: 'overview', label: 'Overview', icon: '🏠' },
        { id: 'analytics', label: 'Analytics', icon: '📈' },
      ]
    },
    {
      title: 'Management',
      items: [
        { id: 'users', label: 'Users', icon: '👥' },
        { id: 'payments', label: 'Payments', icon: '💳' },
        { id: 'content', label: 'Content', icon: '📝' },
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'ml-models', label: 'ML Models', icon: '🤖' },
        { id: 'security', label: 'Security', icon: '🔒' },
        { id: 'settings', label: 'Settings', icon: '⚙️' },
        { id: 'logs', label: 'Activity Logs', icon: '📊' },
      ]
    }
  ];

  const exportData = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/export?format=csv', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `data-export-${Date.now()}.csv`;
        a.click();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  const systemBackup = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/backup', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Backup created: ${data.filename}`);
      }
    } catch (err) {
      alert('Backup failed');
    }
  };

  const viewLogs = () => {
    setActiveTab('settings');
  };

  return (
    <motion.div 
      className="bg-[#0F172A] text-[#F1F5F9] min-h-screen flex flex-col border-r border-[#334155] relative backdrop-blur-sm" 
      style={{ background: 'rgba(15, 23, 42, 0.95)' }}
      animate={{ width: collapsed ? 80 : 256 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Subtle Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
        }}
      />
      
      <div className="p-4 border-b border-[#334155] relative z-10 flex items-center justify-between">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-xl font-semibold text-[#3B82F6]">Admin Panel</h2>
              <p className="text-sm text-[#94A3B8] mt-1">{user?.name}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 hover:bg-[#334155] rounded-lg transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="text-xl">{collapsed ? '→' : '←'}</span>
        </motion.button>
      </div>

      <nav className="mt-4 flex-1 relative z-10 overflow-y-auto">
        {menuSections.map((section, sectionIdx) => (
          <div key={section.title}>
            {!collapsed && (
              <motion.div 
                className="px-4 py-2 text-xs font-semibold text-[#64748B] uppercase tracking-wider"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: sectionIdx * 0.1 }}
              >
                {section.title}
              </motion.div>
            )}
            <ul>
              {section.items.map((item, itemIdx) => (
                <motion.li 
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (sectionIdx * 0.1) + (itemIdx * 0.05) }}
                >
                  <motion.button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-all relative group ${
                      activeTab === item.id ? 'bg-[#1E293B]' : 'hover:bg-[#334155]'
                    }`}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Active Highlight Bar */}
                    {activeTab === item.id && (
                      <motion.div
                        className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#3B82F6] to-[#2563EB]"
                        layoutId="activeTab"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                    
                    {/* Hover Glow Effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-[#3B82F6]/0 to-[#3B82F6]/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      initial={false}
                    />
                    
                    <motion.span 
                      className="text-xl relative z-10"
                      animate={{ rotate: activeTab === item.id ? [0, -10, 10, 0] : 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      {item.icon}
                    </motion.span>
                    
                    <AnimatePresence mode="wait">
                      {!collapsed && (
                        <motion.span
                          className="relative z-10"
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </motion.li>
              ))}
            </ul>
            {sectionIdx < menuSections.length - 1 && (
              <motion.div 
                className="mx-4 my-2 h-px bg-[#334155]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: sectionIdx * 0.1 + 0.3 }}
              />
            )}
          </div>
        ))}
      </nav>

      {!collapsed && (
        <motion.div 
          className="p-4 relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="bg-[#1E293B] rounded-lg p-4 border border-[#334155] backdrop-blur-md" style={{ background: 'rgba(30, 41, 59, 0.8)' }}>
            <h3 className="text-sm font-semibold mb-2 text-[#3B82F6]">Quick Actions</h3>
            <div className="space-y-2">
              <motion.button 
                onClick={exportData}
                disabled={exporting}
                className="w-full text-left text-sm px-2 py-1 hover:bg-[#334155] rounded disabled:opacity-50 transition-colors"
                whileHover={{ x: 4, backgroundColor: 'rgba(51, 65, 85, 0.5)' }}
                whileTap={{ scale: 0.98 }}
              >
                {exporting ? '⏳ Exporting...' : '📥 Export Data'}
              </motion.button>
              <motion.button 
                onClick={systemBackup}
                className="w-full text-left text-sm px-2 py-1 hover:bg-[#334155] rounded transition-colors"
                whileHover={{ x: 4, backgroundColor: 'rgba(51, 65, 85, 0.5)' }}
                whileTap={{ scale: 0.98 }}
              >
                💾 System Backup
              </motion.button>
              <motion.button 
                onClick={viewLogs}
                className="w-full text-left text-sm px-2 py-1 hover:bg-[#334155] rounded transition-colors"
                whileHover={{ x: 4, backgroundColor: 'rgba(51, 65, 85, 0.5)' }}
                whileTap={{ scale: 0.98 }}
              >
                📋 View Logs
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
