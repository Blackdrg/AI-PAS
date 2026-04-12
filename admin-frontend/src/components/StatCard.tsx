import React from 'react';
import { ProgressRing } from './Charts';
import { motion } from 'framer-motion';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  trend?: string;
  percentage?: number;
  gradient: string;
  chart?: React.ReactNode;
}

export const StatCard = ({ icon, label, value, trend, percentage, gradient, chart }: StatCardProps) => {
  return (
    <motion.div 
      className="relative p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden group backdrop-blur-sm"
      style={{
        background: gradient,
        boxShadow: '0 10px 25px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.1) inset',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5, scale: 1.02 }}
    >
      {/* Subtle Grain Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
        }}
      />
      
      {/* Glassmorphism Gradient Border Effect */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
        style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
          backdropFilter: 'blur(8px)',
        }}
      />
      
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex-1">
          {/* Icon with Glassmorphism */}
          <motion.div 
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-3 shadow-lg backdrop-blur-md" 
            style={{ background: 'rgba(255,255,255,0.2)' }}
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            {icon}
          </motion.div>
          
          {/* Label */}
          <p className="text-sm font-medium text-white/90 mb-1">{label}</p>
          
          {/* Value */}
          <p className="text-3xl font-bold text-white mb-2">{value}</p>
          
          {/* Trend */}
          {trend && (
            <p className="text-xs text-white/75 flex items-center gap-1">
              <span>↑</span> {trend}
            </p>
          )}
          
          {/* Mini Chart */}
          {chart && <div className="mt-3">{chart}</div>}
        </div>
        
        {/* Progress Ring */}
        {percentage !== undefined && (
          <div className="ml-4">
            <ProgressRing percentage={percentage} size={70} color="#fff" strokeWidth={6} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Preset gradients
export const cardGradients = {
  blue: 'linear-gradient(145deg, #3B82F6 0%, #2563EB 100%)',
  green: 'linear-gradient(145deg, #10B981 0%, #059669 100%)',
  amber: 'linear-gradient(145deg, #F59E0B 0%, #D97706 100%)',
  purple: 'linear-gradient(145deg, #8B5CF6 0%, #7C3AED 100%)',
  pink: 'linear-gradient(145deg, #EC4899 0%, #DB2777 100%)',
  indigo: 'linear-gradient(145deg, #6366F1 0%, #4F46E5 100%)',
};
