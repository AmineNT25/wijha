"use client";

import React, { useEffect } from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";

interface DemoModalProps {
  open: boolean;
  title: string;
  language: Language;
  onClose: () => void;
  children: React.ReactNode;
}

export function DemoModal({
  open,
  title,
  language,
  onClose,
  children,
}: DemoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="demo-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        aria-modal="true"
        aria-label={title}
        className="demo-modal"
        role="dialog"
      >
        <div className="demo-modal-header">
          <h2>{title}</h2>
          <button
            aria-label={localized(language, "Fermer", "Close", "إغلاق")}
            className="demo-icon-button"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <div className="demo-modal-body">{children}</div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  danger?: boolean;
  language: Language;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export function DemoConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  busy = false,
  danger = true,
  language,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <DemoModal language={language} onClose={onClose} open={open} title={title}>
      <p className="demo-confirm-copy">{message}</p>
      <div className="demo-modal-actions">
        <button
          className="demo-btn-ghost"
          disabled={busy}
          onClick={onClose}
          type="button"
        >
          {localized(language, "Annuler", "Cancel", "إلغاء")}
        </button>
        <button
          className={danger ? "demo-btn-danger" : "primary-button"}
          disabled={busy}
          onClick={() => void onConfirm()}
          type="button"
        >
          {busy
            ? localized(language, "Traitement…", "Working…", "جارٍ التنفيذ…")
            : confirmLabel}
        </button>
      </div>
    </DemoModal>
  );
}
