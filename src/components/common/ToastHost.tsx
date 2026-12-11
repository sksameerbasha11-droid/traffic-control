import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useSertos();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-[#20E39A] shrink-0" />
          ) : toast.variant === 'warning' ? (
            <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0" />
          ) : toast.variant === 'error' ? (
            <XCircle className="h-4 w-4 text-[#EF4444] shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-[#24A8FF] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[#1D3552] bg-[#0A1729]/95 px-3.5 py-3 shadow-2xl backdrop-blur-md"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#F1F5F9]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
