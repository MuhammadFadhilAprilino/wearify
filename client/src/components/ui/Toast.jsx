import { X } from 'lucide-react';

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <div className={`toast toast-${toast.type || 'info'}`} key={toast.id}>
          <span>{toast.message}</span>
          <button onClick={() => onDismiss(toast.id)} aria-label="Tutup notifikasi"><X size={16} /></button>
        </div>
      ))}
    </div>
  );
}
