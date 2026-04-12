import React from 'react';

// Progress Ring Component
export const ProgressRing = ({ percentage, size = 80, strokeWidth = 8, color = '#3B82F6' }: { percentage: number; size?: number; strokeWidth?: number; color?: string }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#334155" strokeWidth={strokeWidth} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
      </svg>
      <span className="absolute text-sm font-bold text-[#F1F5F9]">{percentage}%</span>
    </div>
  );
};

// Mini Sparkline Component
export const MiniSparkline = ({ data, color = '#3B82F6', height = 40 }: { data: number[]; color?: string; height?: number }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = data.length * 8;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="inline-block">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Animated Status Dot
export const StatusDot = ({ status = 'online', size = 'md' }: { status?: 'online' | 'offline' | 'warning'; size?: 'sm' | 'md' | 'lg' }) => {
  const colors = {
    online: 'bg-[#10B981]',
    offline: 'bg-[#EF4444]',
    warning: 'bg-[#F59E0B]',
  };
  
  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <span className="relative inline-flex">
      <span className={`${sizes[size]} ${colors[status]} rounded-full`}></span>
      <span className={`absolute inline-flex ${sizes[size]} ${colors[status]} rounded-full opacity-75 animate-ping`}></span>
    </span>
  );
};

// User Avatar
export const UserAvatar = ({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) => {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
  const colorIndex = name.charCodeAt(0) % colors.length;
  
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div className={`${sizes[size]} rounded-full flex items-center justify-center font-semibold text-white`} style={{ backgroundColor: colors[colorIndex] }}>
      {initials}
    </div>
  );
};

// Mini Bar Chart
export const MiniBarChart = ({ data, color = '#3B82F6', height = 60 }: { data: number[]; color?: string; height?: number }) => {
  const max = Math.max(...data);
  
  return (
    <div className="flex items-end gap-1" style={{ height }}>
      {data.map((value, i) => (
        <div key={i} className="flex-1 rounded-t transition-all duration-500" style={{ height: `${(value / max) * 100}%`, backgroundColor: color, minHeight: '4px' }}></div>
      ))}
    </div>
  );
};

// Heatmap Cell
export const HeatmapCell = ({ value, max }: { value: number; max: number }) => {
  const intensity = Math.min((value / max) * 100, 100);
  const opacity = 0.2 + (intensity / 100) * 0.8;
  
  return (
    <div className="w-3 h-3 rounded-sm transition-all duration-300" style={{ backgroundColor: '#3B82F6', opacity }} title={`${value} activities`}></div>
  );
};
