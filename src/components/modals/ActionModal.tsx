import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ActionModalProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}

export function ActionModal({ open, title, description, confirmLabel, danger = false, confirmDisabled = false, onConfirm, onClose, children }: ActionModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} role="dialog" aria-modal="true" aria-labelledby="action-modal-title" className="modal-surface w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-start gap-3 p-5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: danger ? 'var(--danger-bg)' : 'var(--bg-subtle)', color: danger ? 'var(--danger-ink)' : 'var(--ink-secondary)' }}>
                {danger ? <AlertTriangle className="h-4 w-4" /> : <span className="text-base font-semibold">✎</span>}
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="action-modal-title" className="text-[16px] font-bold">{title}</h2>
                {description && <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>{description}</p>}
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 cursor-pointer hover:bg-black/5" style={{ color: 'var(--ink-muted)' }} aria-label="Fechar"><X className="h-4 w-4" /></button>
            </div>
            {children && <div className="px-5 pb-5">{children}</div>}
            <div className="flex justify-end gap-2 border-t p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)' }}>
              <button onClick={onClose} className="rounded-full border px-4 py-2 text-[12.5px] font-medium cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}>Cancelar</button>
              <button onClick={onConfirm} disabled={confirmDisabled} className="rounded-full px-4 py-2 text-[12.5px] font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-40" style={{ backgroundColor: danger ? 'var(--danger-bg)' : 'var(--accent)', color: danger ? 'var(--danger-ink)' : 'var(--accent-ink)', border: danger ? '1px solid var(--danger-border)' : '1px solid transparent' }}>{confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
