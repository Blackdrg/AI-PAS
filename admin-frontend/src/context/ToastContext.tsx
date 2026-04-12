"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

type ToastVariant = 'default' | 'success' | 'error' | 'info';
interface ToastItem {
  id: string;
  message: string;
  actionLabel?: string;
  action?: () => void;
  variant?: ToastVariant;
}
const ToastContext = createContext<any>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = (message: string, actionLabel?: string, action?: () => void, variant: ToastVariant = 'default') => {
    const id = Math.random().toString(36).slice(2);
    const t = { id, message, actionLabel, action, variant };
    setToasts((s) => [...s, t]);
    setTimeout(() => {
      setToasts((s) => s.filter((x) => x.id !== id));
    }, 8000);
  };

  const value = { show };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-6 right-6 space-y-2 z-50">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`bg-white shadow-lg rounded-md px-4 py-3 w-80 border flex items-center ${
              t.variant === 'success' ? 'border-green-400' :
              t.variant === 'error' ? 'border-red-400' :
              t.variant === 'info' ? 'border-blue-400' : 'border-gray-200'
            }`}
          >
            <span className={`mr-2 text-lg ${
              t.variant === 'success' ? 'text-green-500' :
              t.variant === 'error' ? 'text-red-500' :
              t.variant === 'info' ? 'text-blue-500' : 'text-gray-400'
            }`}>
              {t.variant === 'success' ? '✔️' : t.variant === 'error' ? '❌' : t.variant === 'info' ? 'ℹ️' : '🔔'}
            </span>
            <div className="flex-1 text-sm text-gray-900">{t.message}</div>
            {t.actionLabel && (
              <button
                onClick={() => t.action && t.action()}
                className="ml-3 text-sm text-indigo-600 hover:underline"
              >
                {t.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
