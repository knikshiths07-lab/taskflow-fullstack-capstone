import { useCallback, useEffect, useState } from "react";
import { taskApi } from "../api/tasks";
import { getErrorMessage } from "../api/client";

const DEFAULT_LIMIT = 8;

/**
 * Encapsulates loading, pagination, filtering, and CRUD mutation state
 * for the tasks list so pages can stay focused on presentation.
 */
export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit: DEFAULT_LIMIT };
        if (filters.status) params.status = filters.status;
        if (filters.search) params.search = filters.search;

        const { data } = await taskApi.list(params);
        setTasks(data.data);
        setPagination(data.pagination);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchTasks(1);
  }, [fetchTasks]);

  const createTask = async (payload) => {
    const { data } = await taskApi.create(payload);
    await fetchTasks(1);
    return data.data;
  };

  const updateTask = async (id, payload) => {
    const { data } = await taskApi.update(id, payload);
    setTasks((prev) => prev.map((t) => (t.id === id ? data.data : t)));
    return data.data;
  };

  const deleteTask = async (id) => {
    await taskApi.remove(id);
    await fetchTasks(pagination.page > 1 && tasks.length === 1 ? pagination.page - 1 : pagination.page);
  };

  return {
    tasks,
    pagination,
    filters,
    setFilters,
    loading,
    error,
    goToPage: fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    refetch: () => fetchTasks(pagination.page),
  };
}
