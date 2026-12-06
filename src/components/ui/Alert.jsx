import { X } from 'lucide-react';

export function Alert({ tone = 'info', onClose, children }) {
  const tones = { error: 'border-danger/60 text-danger', info: 'border-line text-fg' };
  return (
    <div className={`flex items-start justify-between gap-3 border rounded-md px-3 py-2 text-sm ${tones[tone]}`}>
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="p-1 -m-1 shrink-0">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
