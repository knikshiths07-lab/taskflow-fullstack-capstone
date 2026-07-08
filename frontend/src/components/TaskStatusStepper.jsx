const STAGES = [
  { key: "todo", label: "To do" },
  { key: "in-progress", label: "In progress" },
  { key: "done", label: "Done" },
];

/**
 * The app's signature interaction: a task's status is a little three-stop
 * flow, not a dropdown. Clicking a dot jumps straight to that stage,
 * clicking the active dot again advances to the next one. This is the
 * one place in the UI that literally shows "flow" happening.
 */
export default function TaskStatusStepper({ status, onChange, disabled }) {
  const activeIndex = STAGES.findIndex((s) => s.key === status);

  const handleClick = (index) => {
    if (disabled) return;
    if (index === activeIndex) {
      const next = STAGES[Math.min(index + 1, STAGES.length - 1)];
      onChange(next.key);
    } else {
      onChange(STAGES[index].key);
    }
  };

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Task status">
      {STAGES.map((stage, index) => {
        const isComplete = index < activeIndex;
        const isActive = index === activeIndex;

        return (
          <div key={stage.key} className="flex items-center">
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleClick(index)}
              title={stage.label}
              aria-label={`Set status to ${stage.label}`}
              aria-pressed={isActive}
              className={`h-2.5 w-2.5 rounded-full transition-all duration-150 disabled:cursor-not-allowed
                ${isActive ? "bg-accent ring-4 ring-accent-soft" : ""}
                ${isComplete ? "bg-teal" : ""}
                ${!isActive && !isComplete ? "bg-gray-300 hover:bg-gray-400" : ""}
              `}
            />
            {index < STAGES.length - 1 && (
              <span
                className={`mx-1 h-px w-4 ${isComplete ? "bg-teal" : "bg-gray-300"}`}
              />
            )}
          </div>
        );
      })}
      <span className="ml-2 text-xs font-medium text-gray-500">
        {STAGES[activeIndex]?.label}
      </span>
    </div>
  );
}
