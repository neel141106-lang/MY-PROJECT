import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 left-5 z-[80] flex flex-col gap-2 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-sm border px-4 py-2.5 text-xs shadow-paper backdrop-blur-sm ${
              toast.type === 'error'
                ? 'border-rose/50 bg-[#FDF3F2] text-[#6B2D29]'
                : toast.type === 'success'
                  ? 'border-sage/50 bg-[#F4F7F2] text-[#354030]'
                  : 'border-gold/50 bg-[#FBF6EE] text-brown'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-gold" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-brown/40 hover:text-brown"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
