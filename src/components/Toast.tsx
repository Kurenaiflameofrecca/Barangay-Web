import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const palette =
    toast.type === 'success'
      ? 'bg-[#003D2B] text-white border-[#E8BD35]/60'
      : toast.type === 'error'
        ? 'bg-[#7F1D1D] text-white border-[#FCA5A5]/60'
        : 'bg-[#1E293B] text-white border-white/20';

  const Icon =
    toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

  return (
    <div
      className="fixed right-4 bottom-5 z-50 max-w-md animate-toast-in"
      role="status"
      aria-live="polite"
    >
      <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl ${palette}`}>
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#E8BD35]" />
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-2 rounded-md p-0.5 opacity-80 transition hover:bg-white/10 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
