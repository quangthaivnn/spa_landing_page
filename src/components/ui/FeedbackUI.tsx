import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, Loader2, AlertCircle } from 'lucide-react';

// --- Toast Notification ---
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  toasts: Toast[];
  onClose: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onClose }) => {
  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border ${
              toast.type === 'success' ? 'bg-emerald-500/90 border-emerald-400 text-white' :
              toast.type === 'error' ? 'bg-rose-500/90 border-rose-400 text-white' :
              'bg-slate-800/90 border-slate-700 text-white'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 size={20} />}
            {toast.type === 'error' && <AlertCircle size={20} />}
            {toast.type === 'info' && <Info size={20} />}
            <span className="font-bold text-sm">{toast.message}</span>
            <button onClick={() => onClose(toast.id)} className="ml-2 hover:opacity-70 transition-opacity">
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// --- Confirm Dialog ---
interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open, title, message, confirmText = 'Đồng ý', cancelText = 'Hủy', onConfirm, onCancel, isLoading
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden"
          >
            <div className="p-6 sm:p-8 text-center">
              <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <div className="w-14 h-14 bg-rose-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="text-rose-600" size={32} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">{title}</h3>
              <p className="text-slate-500 mb-8">{message}</p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={onConfirm}
                  disabled={isLoading}
                  className="w-full py-4 bg-rose-600 text-white font-black rounded-2xl shadow-lg shadow-rose-100 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="animate-spin" size={20} />}
                  {confirmText}
                </button>
                <button
                  onClick={onCancel}
                  className="w-full py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all"
                >
                  {cancelText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// --- Notice Modal (Success/Error Alert) ---
interface NoticeModalProps {
  open: boolean;
  type: 'success' | 'error';
  title: string;
  message: string;
  onClose: () => void;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ open, type, title, message, onClose }) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden"
          >
            <div className={`h-2 ${type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <div className="p-6 sm:p-10 text-center">
              <div className={`w-20 h-20 ${type === 'success' ? 'bg-emerald-50' : 'bg-rose-50'} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <div className={`w-14 h-14 ${type === 'success' ? 'bg-emerald-100' : 'bg-rose-100'} rounded-full flex items-center justify-center`}>
                  {type === 'success' ? <CheckCircle2 className="text-emerald-600" size={32} /> : <AlertCircle className="text-rose-600" size={32} />}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">{title}</h3>
              <p className="text-slate-500 mb-10 leading-relaxed">{message}</p>
              <button
                onClick={onClose}
                className={`w-full py-5 ${type === 'success' ? 'bg-emerald-600 shadow-emerald-100' : 'bg-slate-900 shadow-slate-100'} text-white font-black rounded-2xl shadow-xl active:scale-95 transition-all`}
              >
                ĐÃ HIỂU
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ProcessingOverlay: React.FC<{ isOpen: boolean; message?: string }> = ({ isOpen, message = 'Đang xử lý...' }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative bg-white/10 backdrop-blur-xl border border-white/20 p-10 rounded-[3rem] shadow-2xl flex flex-col items-center gap-6"
          >
            <div className="relative">
               <div className="w-20 h-20 border-4 border-white/10 border-t-orange-500 rounded-full animate-spin" />
               <div className="absolute inset-0 flex items-center justify-center">
                 <Loader2 className="text-white animate-pulse" size={32} />
               </div>
            </div>
            <div className="text-center">
              <h3 className="text-white text-xl font-bold tracking-tight mb-1">{message}</h3>
              <p className="text-white/60 text-xs font-medium uppercase tracking-[0.2em]">Vui lòng đợi trong giây lát</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
