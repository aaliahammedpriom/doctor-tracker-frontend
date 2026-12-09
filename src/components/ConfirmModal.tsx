"use client";

import { X } from "lucide-react";
import { HeartbeatLogo } from "@/components/HeartbeatLogo";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="dt-card max-w-sm w-full p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2>{title}</h2>
          <button
            onClick={onCancel}
            disabled={loading}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-slate-600">{message}</p>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCancel} disabled={loading} className="dt-btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 md:px-4 md:py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs md:text-sm font-medium rounded-lg transition-colors"
          >
            {loading ? (
              <>
                <HeartbeatLogo size="sm" className="text-white" />
                <span>Processing</span>
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
