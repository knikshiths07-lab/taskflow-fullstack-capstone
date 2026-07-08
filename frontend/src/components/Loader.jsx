/**
 * Small reusable loading indicator. Used for page-level loading states
 * and inline button-busy states.
 */
export default function Loader({ label = "Loading…", size = "md" }) {
  const dimensions = size === "sm" ? "h-4 w-4" : "h-6 w-6";

  return (
    <div className="flex items-center gap-2.5 text-sm text-gray-500">
      <svg
        className={`${dimensions} animate-spin text-accent`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      <span>{label}</span>
    </div>
  );
}
