'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import LeadsTable from '@/components/LeadsTable';
import { Plus, Download, Upload } from 'lucide-react';
import axios from 'axios';

export default function LeadsPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    🏠 Property Leads
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Manage and track your real estate inquiries
                  </p>
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Import CSV
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button className="bg-[#2563EB] text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Lead
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {/* Quick Stats Bar */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex flex-wrap gap-6 justify-between items-center">
                  <div className="flex gap-6">
                    <div>
                      <div className="text-sm text-gray-500">Total Leads</div>
                      <div className="text-2xl font-bold text-gray-900">247</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Hot Leads (80+)</div>
                      <div className="text-2xl font-bold text-red-600">12</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Avg. Response</div>
                      <div className="text-2xl font-bold text-emerald-600">28s</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Conversion</div>
                      <div className="text-2xl font-bold text-blue-600">4.2%</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Showing <strong>all leads</strong> — Last updated: Just now
                  </div>
                </div>
              </div>

              {/* Leads Table */}
              <LeadsTable />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
