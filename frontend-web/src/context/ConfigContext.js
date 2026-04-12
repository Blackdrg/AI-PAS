'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const ConfigContext = createContext();

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState({
    // Branding
    companyName: process.env.NEXT_PUBLIC_COMPANY_NAME || 'SmartBiz AI',
    tagline: process.env.NEXT_PUBLIC_TAGLINE || 'Intelligent Automation for Modern Businesses',
    theme: process.env.NEXT_PUBLIC_THEME || 'modern',
    
    // Colors
    colors: {
      primary: process.env.NEXT_PUBLIC_COLOR_PRIMARY || '#3B82F6',
      secondary: process.env.NEXT_PUBLIC_COLOR_SECONDARY || '#10B981',
      accent: process.env.NEXT_PUBLIC_COLOR_ACCENT || '#F59E0B',
      danger: process.env.NEXT_PUBLIC_COLOR_DANGER || '#EF4444',
      dark: process.env.NEXT_PUBLIC_COLOR_DARK || '#1F2937'
    },
    
    // Features
    features: {
      ai: process.env.NEXT_PUBLIC_AI_ENABLED === 'true',
      chat: process.env.NEXT_PUBLIC_CHAT_ENABLED === 'true',
      notifications: process.env.NEXT_PUBLIC_NOTIFICATIONS_ENABLED === 'true',
      analytics: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true'
    },
    
    // API
    apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000',
    wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000',
    
    // Debug
    debug: process.env.NEXT_PUBLIC_DEBUG === 'true'
  });

  useEffect(() => {
    // Apply CSS custom properties for theming
    const root = document.documentElement;
    Object.entries(config.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    
    // Apply theme class
    document.body.className = `theme-${config.theme}`;
    
    // Set page title
    document.title = config.companyName;
  }, [config]);

  const updateConfig = (updates) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

// Theme configurations
export const themes = {
  modern: {
    borderRadius: '8px',
    shadows: true,
    animations: true,
    layout: 'sidebar'
  },
  classic: {
    borderRadius: '4px',
    shadows: false,
    animations: false,
    layout: 'topbar'
  },
  minimal: {
    borderRadius: '0px',
    shadows: false,
    animations: true,
    layout: 'clean'
  }
};

// Dashboard layouts
export const dashboardLayouts = {
  executive: [
    { id: 'revenue', title: 'Revenue', type: 'metric', size: 'large' },
    { id: 'leads', title: 'Leads', type: 'chart', size: 'medium' },
    { id: 'conversion', title: 'Conversion Rate', type: 'gauge', size: 'medium' },
    { id: 'alerts', title: 'Recent Alerts', type: 'list', size: 'small' }
  ],
  sales: [
    { id: 'pipeline', title: 'Sales Pipeline', type: 'funnel', size: 'large' },
    { id: 'leadScore', title: 'Lead Scores', type: 'table', size: 'medium' },
    { id: 'activities', title: 'Recent Activities', type: 'timeline', size: 'medium' },
    { id: 'targets', title: 'Targets', type: 'progress', size: 'small' }
  ],
  operations: [
    { id: 'performance', title: 'System Performance', type: 'line', size: 'large' },
    { id: 'anomalies', title: 'Anomaly Detection', type: 'heatmap', size: 'medium' },
    { id: 'logs', title: 'System Logs', type: 'log', size: 'medium' },
    { id: 'health', title: 'Health Status', type: 'status', size: 'small' }
  ],
  analytics: [
    { id: 'insights', title: 'AI Insights', type: 'cards', size: 'large' },
    { id: 'trends', title: 'Trends Analysis', type: 'multi-line', size: 'medium' },
    { id: 'predictions', title: 'Predictions', type: 'forecast', size: 'medium' },
    { id: 'recommendations', title: 'Recommendations', type: 'list', size: 'small' }
  ]
};