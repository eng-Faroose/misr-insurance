'use client';

import { useState } from 'react';

interface ConfirmSubmitProps {
  label: string;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  className?: string;
}

export default function ConfirmSubmit({
  label,
  title,
  message,
  confirmLabel,
  cancelLabel,
  className = 'btn-danger',
}: ConfirmSubmitProps) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
    );
  }

  return (
    <span
      role="group"
      aria-label={title}
      className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2"
    >
      <span role="alert" className="text-xs font-semibold text-red-900">
        {message}
      </span>
      <button type="submit" autoFocus className="btn-danger px-3 py-1.5 text-xs">
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="btn-secondary px-3 py-1.5 text-xs"
      >
        {cancelLabel}
      </button>
    </span>
  );
}
