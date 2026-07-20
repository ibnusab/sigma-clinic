/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface AlertConfig {
  title: string;
  text: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'confirm';
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface NotificationContextType {
  toast: {
    success: (msg: string) => void;
    error: (msg: string) => void;
    warning: (msg: string) => void;
    info: (msg: string) => void;
  };
  alert: (config: AlertConfig) => void;
  closeAlert: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: Toast['type']) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 4000);
  }, [removeToast]);

  const toast = React.useMemo(() => ({
    success: (msg: string) => addToast(msg, 'success'),
    error: (msg: string) => addToast(msg, 'error'),
    warning: (msg: string) => addToast(msg, 'warning'),
    info: (msg: string) => addToast(msg, 'info'),
  }), [addToast]);

  const showAlert = useCallback((config: AlertConfig) => {
    setAlertConfig(config);
  }, []);

  const closeAlert = useCallback(() => {
    setAlertConfig(null);
  }, []);

  return (
    <NotificationContext.Provider value={{ toast, alert: showAlert, closeAlert }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-xl shadow-xl animate-slide-in pointer-events-auto border-l-4"
            style={{
              borderLeftColor:
                t.type === 'success'
                  ? '#22C55E'
                  : t.type === 'error'
                  ? '#EF4444'
                  : t.type === 'warning'
                  ? '#F59E0B'
                  : '#2563EB',
            }}
          >
            {t.type === 'success' && <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />}
            {t.type === 'error' && <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
            {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-blue-500 shrink-0" />}
            
            <p className="text-sm font-medium text-slate-700">{t.message}</p>
            
            <button
              onClick={() => removeToast(t.id)}
              className="ml-auto text-slate-400 hover:text-slate-600 focus:outline-none text-xs"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Alert / Modal Dialog (SweetAlert2 custom clone) */}
      {alertConfig && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 p-6 animate-scale-up text-center">
            {/* Header Icon */}
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full mb-4 bg-opacity-10"
              style={{
                backgroundColor:
                  alertConfig.type === 'success'
                    ? '#DCFCE7'
                    : alertConfig.type === 'error'
                    ? '#FEE2E2'
                    : alertConfig.type === 'warning'
                    ? '#FEF3C7'
                    : '#DBEAFE',
              }}
            >
              {alertConfig.type === 'success' && <CheckCircle className="w-10 h-10 text-green-500" />}
              {alertConfig.type === 'error' && <XCircle className="w-10 h-10 text-red-500" />}
              {alertConfig.type === 'warning' && <AlertTriangle className="w-10 h-10 text-amber-500" />}
              {alertConfig.type === 'info' && <Info className="w-10 h-10 text-blue-500" />}
              {alertConfig.type === 'confirm' && <AlertTriangle className="w-10 h-10 text-amber-500" />}
            </div>

            <h3 className="text-lg font-bold text-slate-800 mb-2">{alertConfig.title}</h3>
            <p className="text-sm text-slate-500 mb-6 whitespace-pre-line">{alertConfig.text}</p>

            <div className="flex gap-3 justify-center">
              {alertConfig.type === 'confirm' && (
                <button
                  type="button"
                  onClick={() => {
                    closeAlert();
                    if (alertConfig.onCancel) alertConfig.onCancel();
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium transition-all text-sm cursor-pointer"
                >
                  {alertConfig.cancelText || 'Batal'}
                </button>
              )}
              
              <button
                type="button"
                onClick={() => {
                  closeAlert();
                  if (alertConfig.onConfirm) alertConfig.onConfirm();
                }}
                className="px-5 py-2 text-white rounded-lg font-medium shadow-md transition-all text-sm hover:shadow-lg cursor-pointer"
                style={{
                  backgroundColor:
                    alertConfig.type === 'error'
                      ? '#EF4444'
                      : alertConfig.type === 'warning'
                      ? '#F59E0B'
                      : '#2563EB',
                }}
              >
                {alertConfig.confirmText || (alertConfig.type === 'confirm' ? 'Ya, Lanjutkan' : 'Mengerti')}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
};
