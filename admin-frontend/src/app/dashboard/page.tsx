'use client';

import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ComprehensiveAdminDashboard from '@/components/ComprehensiveAdminDashboard';
import { ToastProvider } from '@/context/ToastContext';

export default function AdminDashboard() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <ToastProvider>
        <ComprehensiveAdminDashboard />
      </ToastProvider>
    </ProtectedRoute>
  );
}
