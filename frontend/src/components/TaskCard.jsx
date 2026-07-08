import TaskStatusStepper from "./TaskStatusStepper";

const priorityStyles = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const isOverdue =
    task.dueDate && task.status !== "done" && new Date(task.dueDate) < new Date();

  return (
    <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold text-ink">{task.title}</h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${priorityStyles[task.priority]}`}
          >
            {task.priority}
          </span>
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-500">{task.description}</p>
        )}
        <div className="mt-2 flex items-center gap-3">
          <TaskStatusStepper
            status={task.status}
            onChange={(status) => onStatusChange(task.id, status)}
          />
          {task.dueDate && (
            <span className={`text-xs ${isOverdue ? "font-medium text-danger" : "text-gray-400"}`}>
              Due {new Date(task.dueDate).toLocaleDateString()}
              {isOverdue ? " · overdue" : ""}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-ink"
          aria-label={`Edit ${task.title}`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-danger"
          aria-label={`Delete ${task.title}`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 6h18" />
            <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
