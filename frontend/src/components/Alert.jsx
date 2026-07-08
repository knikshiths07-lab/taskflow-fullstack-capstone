const variants = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-teal-200 bg-teal-50 text-teal-800",
  info: "border-gray-200 bg-gray-50 text-gray-700",
};

/**
 * Inline banner for surfacing form/API errors or success confirmations.
 * The interface never apologizes; it states what happened plainly.
 */
export default function Alert({ variant = "error", children, onDismiss }) {
  if (!children) return null;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${variants[variant]}`}
    >
      <span>{children}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 font-medium underline-offset-2 hover:underline"
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
