import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { taskApi } from "../api/tasks";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import Alert from "../components/Alert";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const [todoRes, inProgressRes, doneRes, recentRes] = await Promise.all([
          taskApi.list({ status: "todo", limit: 1 }),
          taskApi.list({ status: "in-progress", limit: 1 }),
          taskApi.list({ status: "done", limit: 1 }),
          taskApi.list({ limit: 5 }),
        ]);

        setStats({
          todo: todoRes.data.pagination.total,
          inProgress: inProgressRes.data.pagination.total,
          done: doneRes.data.pagination.total,
          total: recentRes.data.pagination.total,
        });
        setRecentTasks(recentRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">
        Welcome back, {user?.name?.split(" ")[0]}
      </h1>
      <p className="mt-1 text-sm text-gray-500">Here&apos;s where things stand today.</p>

      <Alert variant="error">{error}</Alert>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader label="Loading your dashboard…" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Total tasks" value={stats.total} accentClass="text-ink" />
            <StatCard label="To do" value={stats.todo} accentClass="text-gray-500" />
            <StatCard label="In progress" value={stats.inProgress} accentClass="text-accent-dark" />
            <StatCard label="Done" value={stats.done} accentClass="text-teal" />
          </div>

          <div className="mt-8 card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Recent tasks</h2>
              <Link to="/tasks" className="text-sm font-medium text-accent hover:text-accent-dark">
                View all
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <p className="text-sm text-gray-500">
                Nothing here yet.{" "}
                <Link to="/tasks" className="font-medium text-accent hover:text-accent-dark">
                  Create your first task
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentTasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between py-3">
                    <span className="truncate text-sm font-medium text-ink">{task.title}</span>
                    <StatusBadge status={task.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, accentClass }) {
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${accentClass}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    todo: "bg-gray-100 text-gray-600",
    "in-progress": "bg-accent-soft text-accent-dark",
    done: "bg-teal-soft text-teal",
  };
  const labels = { todo: "To do", "in-progress": "In progress", done: "Done" };

  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
