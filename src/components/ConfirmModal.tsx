import React, { useEffect, useRef } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Иә, растаймын',
  cancelLabel = 'Болдырмау',
  onConfirm,
  onCancel,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 grid place-items-center bg-[#141423]/45 p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-[400px] rounded-[18px] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
        <h3 id="modal-title" className="m-0 mb-2 text-[19px] font-bold text-[var(--ink)]">
          {title}
        </h3>
        <p className="m-0 mb-5 text-[14px] leading-relaxed text-[var(--ink-muted)]">
          {description}
        </p>
        <div className="flex justify-end gap-2.5">
          <button
            ref={cancelRef}
            id="modal-cancel"
            type="button"
            onClick={onCancel}
            className="min-h-[44px] whitespace-nowrap rounded-[11px] px-4 py-2.5 text-[14px] font-bold text-[var(--ink-muted)] transition-colors hover:bg-[#efeee9] hover:text-[var(--ink)]"
          >
            {cancelLabel}
          </button>
          <button
            id="modal-confirm"
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] whitespace-nowrap rounded-[11px] border border-[var(--bad-border)] bg-[var(--bad-bg)] px-4 py-2.5 text-[14px] font-bold text-[var(--bad)] transition-colors hover:bg-[#ffe4e6]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
