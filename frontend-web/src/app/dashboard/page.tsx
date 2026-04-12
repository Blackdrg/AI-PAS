'use client';

import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import KPICards from '@/components/KPICards';
import Charts from '@/components/Charts';
import ActivityFeed from '@/components/ActivityFeed';
import AIInsights from '@/components/AIInsights';
import RealTimeActivity from '@/components/RealTimeActivity';

export default function Dashboard() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [isDownloading, setIsDownloading] = useState(false);
  const [isEmailing, setIsEmailing] = useState(false);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);
  // Default to last 30 days
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange({ ...dateRange, [e.target.name]: e.target.value });
  };

  const setQuickFilter = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    
    setDateRange({
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    });
  };

  const generatePdf = async () => {
    const element = document.getElementById('dashboard-content');
    if (!element) {
      return null;
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      const imgWidth = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      return pdf;
    } catch (error) {
      console.error('Error generating PDF canvas:', error);
      return null;
    }
  };
  const handleDownloadReport = async () => {
    setIsDownloading(true);
    const pdf = await generatePdf();
    if (pdf) {
      pdf.save(`dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`);
    }
    setIsDownloading(false);
  };

  const handleEmailReport = async () => {
    setIsEmailing(true);
    const pdf = await generatePdf();
    if (pdf) {
      try {
        const pdfDataUri = pdf.output('datauristring');
        const token = localStorage.getItem('token');
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/report/email`,
          { pdfData: pdfDataUri },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Report has been sent to your email!');
      } catch (error) {
        console.error('Error emailing report:', error);
        toast.error('Failed to send the report. Please try again.');
      }
    }
    setIsEmailing(false);
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <Toaster position="top-right" />
        <Sidebar />

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
          {/* Header */}
          <header className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 shadow-lg">
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-6">
                <div>
                  <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <span className="text-4xl">👋</span>
                    {greeting}, {user?.name}!
                  </h1>
                  <p className="text-sm text-blue-100 dark:text-blue-200 mt-1">
                    Here's your business performance overview
                  </p>
                </div>
                <div className="flex items-center space-x-4 gap-2">
                  {/* Email Button */}
                  <button
                    onClick={handleEmailReport}
                    disabled={isEmailing || isDownloading}
                    className="hidden md:flex items-center px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {isEmailing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                        </svg>
                        Email Report
                      </>
                    )}
                  </button>

                  {/* Download Button */}
                  <button
                    onClick={handleDownloadReport}
                    disabled={isDownloading}
                    className="hidden md:flex items-center px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {isDownloading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download Report
                      </>
                    )}
                  </button>

                  {/* Quick Filters */}
                  <div className="hidden md:flex space-x-2">
                    <button
                      onClick={() => setQuickFilter(7)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      Last 7 Days
                    </button>
                    <button
                      onClick={() => setQuickFilter(30)}
                      className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      Last 30 Days
                    </button>
                  </div>

                  {/* Date Range Picker */}
                  <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-700 p-2 rounded-md">
                    <label htmlFor="startDate" className="sr-only">Start Date</label>
                    <input
                      id="startDate"
                      type="date"
                      name="startDate"
                      value={dateRange.startDate}
                      onChange={handleDateChange}
                      className="bg-transparent text-sm text-gray-900 dark:text-white focus:outline-none"
                    />
                    <span className="text-gray-500">-</span>
                    <label htmlFor="endDate" className="sr-only">End Date</label>
                    <input
                      id="endDate"
                      type="date"
                      name="endDate"
                      value={dateRange.endDate}
                      onChange={handleDateChange}
                      className="bg-transparent text-sm text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* Theme toggle */}
                  <button
                    onClick={toggleTheme}
                    className="p-2 rounded-md bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    aria-label="Toggle theme"
                  >
                    {isDark ? '☀️' : '🌙'}
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Dashboard content */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div id="dashboard-content" className="max-w-7xl mx-auto">
              {/* KPI Cards */}
              <KPICards dateRange={dateRange} />

              {/* Charts */}
              <Charts dateRange={dateRange} />

              {/* AI Insights */}
              <AIInsights className="mb-6" />

              {/* Activity Feed and Role-based content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  {/* Additional content based on role */}
                  {user?.role === 'admin' && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Admin Overview
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        As an admin, you have access to all system features and can manage users, view detailed analytics, and configure automations.
                      </p>
                    </div>
                  )}

                  {user?.role === 'business_owner' && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Business Overview
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Monitor your business performance, track leads, and optimize your automation workflows.
                      </p>
                    </div>
                  )}

                  {user?.role === 'staff' && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Daily Tasks
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Check your assigned tasks, monitor ongoing conversations, and assist with lead management.
                      </p>
                    </div>
                  )}
                </div>

                {/* Activity Feed */}
                <div className="lg:col-span-1">
                  <div className="space-y-6">
                    <RealTimeActivity />
                    <ActivityFeed dateRange={dateRange} />
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
