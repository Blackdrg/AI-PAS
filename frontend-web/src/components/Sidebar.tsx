'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Leads', href: '/leads', icon: '🏠' },
  { name: 'Hot Leads', href: '/leads?filter=hot', icon: '🔥' },
  { name: 'Automation', href: '/automation', icon: '⚡' },
  { name: 'Templates', href: '/templates', icon: '📝' },
  { name: 'Analytics', href: '/analytics', icon: '📈' },
  { name: 'Settings', href: '/settings', icon: '⚙️' },
  { name: 'Integrations', href: '/integrations', icon: '🔗' },
];

const adminNavigation = [
  { name: 'Admin Panel', href: '/admin', icon: '🔧' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setIsOpen(false)} />
          <div className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-lg">
            <SidebarContent
              user={user}
              pathname={pathname}
              onLogout={handleLogout}
              onClose={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:block">
        <div className="flex flex-col h-full bg-white dark:bg-gray-800 shadow-lg">
          <SidebarContent
            user={user}
            pathname={pathname}
            onLogout={handleLogout}
            onClose={() => {}}
          />
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 rounded-md bg-white dark:bg-gray-800 shadow-md"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </>
  );
}

interface SidebarContentProps {
  user: any;
  pathname: string;
  onLogout: () => void;
  onClose: () => void;
}

function SidebarContent({ user, pathname, onLogout, onClose }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full">
       {/* Logo */}
       <div className="flex items-center justify-center h-16 px-4 bg-[#2563EB]">
         <h1 className="text-lg font-bold text-white flex items-center gap-2">
           <span className="text-xl">🏠</span>
           Revenue Engine
         </h1>
       </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            onClick={onClose}
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              pathname === item.href
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <span className="mr-3">{item.icon}</span>
            {item.name}
          </Link>
        ))}

        {/* Admin navigation for admin users */}
        {user?.role === 'admin' && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-600 my-4" />
            {adminNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  pathname === item.href
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User info and logout */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-600">
        <div className="flex items-center mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          aria-label="Logout"
          className="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <span className="mr-3">🚪</span>
          Logout
        </button>
      </div>
    </div>
  );
}
