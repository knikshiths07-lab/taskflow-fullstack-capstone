import { useState } from "react";
import { useTasks } from "../hooks/useTasks";
import TaskCard from "../components/TaskCard";
import TaskFormModal from "../components/TaskFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function TasksPage() {
  const {
    tasks,
    pagination,
    filters,
    setFilters,
    loading,
    error,
    goToPage,
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      await createTask(payload);
    }
  };

  const handleStatusChange = async (id, status) => {
    await updateTask(id, { status });
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Tasks</h1>
          <p className="mt-1 text-sm text-gray-500">
            {pagination.total} task{pagination.total === 1 ? "" : "s"} total
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-accent">
          <PlusIcon className="h-4 w-4" />
          New task
        </button>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Search tasks by title…"
          className="input sm:max-w-xs"
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
        />
        <select
          className="input sm:max-w-[160px]"
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
        >
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <Alert variant="error">{error}</Alert>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader label="Loading your tasks…" />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState onCreate={openCreateModal} />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onEdit={openEditModal}
              onDelete={setTaskToDelete}
            />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            className="btn-ghost"
            disabled={!pagination.hasPrevPage}
            onClick={() => goToPage(pagination.page - 1)}
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="btn-ghost"
            disabled={!pagination.hasNextPage}
            onClick={() => goToPage(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}

      <TaskFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialTask={editingTask}
      />

      <ConfirmDialog
        open={!!taskToDelete}
        title="Delete this task?"
        message={`"${taskToDelete?.title}" will be permanently removed. This can't be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setTaskToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}

function EmptyState({ onCreate }) {
  return (
    <div className="card flex flex-col items-center gap-3 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent-dark">
        <PlusIcon className="h-5 w-5" />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">No tasks yet</h3>
      <p className="max-w-sm text-sm text-gray-500">
        Create your first task to start tracking your work here.
      </p>
      <button type="button" onClick={onCreate} className="btn-accent mt-2">
        Create a task
      </button>
    </div>
  );
}

function PlusIcon(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
