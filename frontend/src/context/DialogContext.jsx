import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info, Trash2, X } from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export const DialogContext = createContext();

const VARIANT_META = {
  danger: { icon: Trash2, colorClass: 'dialog-icon-danger' },
  error: { icon: AlertCircle, colorClass: 'dialog-icon-danger' },
  warning: { icon: AlertTriangle, colorClass: 'dialog-icon-warning' },
  info: { icon: Info, colorClass: 'dialog-icon-info' }
};

export const DialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  useBodyScrollLock(Boolean(dialog));

  const closeDialog = useCallback((result) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setDialog(null);
    if (resolve) resolve(result);
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeDialog(dialog.type === 'confirm' ? false : true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialog, closeDialog]);

  const showAlert = useCallback(({ title = 'Notice', message, variant = 'error', confirmLabel = 'OK' }) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        type: 'alert',
        title,
        message,
        variant,
        confirmLabel
      });
    });
  }, []);

  const showConfirm = useCallback(({
    title = 'Confirm Action',
    message,
    variant = 'danger',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel'
  }) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        type: 'confirm',
        title,
        message,
        variant,
        confirmLabel,
        cancelLabel
      });
    });
  }, []);

  const meta = VARIANT_META[dialog?.variant] || VARIANT_META.info;
  const Icon = meta.icon;

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      <AnimatePresence>
        {dialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            style={{ zIndex: 1100 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeDialog(dialog.type === 'confirm' ? false : true);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ duration: 0.16 }}
              className="modal-content dialog-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="app-dialog-title"
            >
              <button
                type="button"
                className="modal-close"
                aria-label="Close popup"
                onClick={() => closeDialog(dialog.type === 'confirm' ? false : true)}
              >
                <X size={18} />
              </button>

              <div className={`dialog-icon-badge ${meta.colorClass}`}>
                <Icon size={22} />
              </div>

              <h2 id="app-dialog-title" className="modal-title" style={{ marginBottom: '0.6rem' }}>
                {dialog.title}
              </h2>

              <div className="modal-body" style={{ marginBottom: '1.75rem' }}>
                <p>{dialog.message}</p>
              </div>

              <div className="dialog-actions">
                {dialog.type === 'confirm' && (
                  <button
                    type="button"
                    className="btn-portal btn-secondary dialog-btn"
                    onClick={() => closeDialog(false)}
                  >
                    {dialog.cancelLabel}
                  </button>
                )}
                <button
                  type="button"
                  className="btn-portal dialog-btn"
                  onClick={() => closeDialog(true)}
                  autoFocus
                >
                  {dialog.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
};
