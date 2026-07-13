import Button from './Button.jsx';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, footer, size = 'md', preventClose = false }) {
  if (!isOpen) return null;

  const handleBackdrop = () => {
    if (!preventClose) onClose?.();
  };

  return (
    <div className="modal-backdrop" onMouseDown={handleBackdrop}>
      <div className={`modal modal-${size}`} onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          {!preventClose && (
            <Button variant="ghost" size="sm" onClick={onClose} aria-label="Tutup modal">
              <X size={18} />
            </Button>
          )}
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
