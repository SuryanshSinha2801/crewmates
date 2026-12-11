"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that disables itself while its form's server action runs. */
export function SubmitButton({
  children,
  pendingText,
  className,
  disabled,
  title,
}: {
  children: ReactNode;
  pendingText?: string;
  className: string;
  disabled?: boolean;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} aria-disabled={pending || disabled} className={className} title={title}>
      {pending ? (
        <>
          <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {pendingText ?? "Working…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/**
 * Two-step confirm for irreversible actions. First press asks; the second submits the form.
 * Must be placed inside the <form> whose action should run.
 */
export function ConfirmSubmit({
  label,
  question,
  confirmLabel,
  pendingText,
  triggerClass,
  confirmClass,
  cancelClass,
}: {
  label: ReactNode;
  question: string;
  confirmLabel: string;
  pendingText?: string;
  triggerClass: string;
  confirmClass: string;
  cancelClass: string;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={triggerClass} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div role="group" aria-label={question} className="flex flex-wrap items-center gap-2">
      <p className="w-full text-sm text-oxblood">{question}</p>
      <SubmitButton className={confirmClass} pendingText={pendingText}>
        {confirmLabel}
      </SubmitButton>
      <button type="button" className={cancelClass} onClick={() => setAsking(false)} autoFocus>
        Cancel
      </button>
    </div>
  );
}
