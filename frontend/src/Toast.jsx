// src/Toast.jsx
import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export const Toast = ({ id, type, message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 3200);

    return () => clearTimeout(timer);
  }, [id, onClose]);

  const isSuccess = type === 'success';
  const bgColor = isSuccess
    ? 'bg-[#1F5137] text-[#FAF6EE] border-[#2E6E4D]'
    : 'bg-[#C43D2C] text-[#FFFDF8] border-[#DE5B4A]';
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${bgColor} border px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-fade-in-right max-w-sm text-sm`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1 leading-snug">{message}</span>
      <button
        type="button"
        onClick={() => onClose(id)}
        aria-label="Đóng thông báo"
        className="shrink-0 hover:opacity-80 transition-opacity p-0.5 rounded"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, onClose }) => {
  return (
    <div className="fixed bottom-24 right-4 space-y-2 z-50">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          type={toast.type}
          message={toast.message}
          onClose={onClose}
        />
      ))}
    </div>
  );
};
