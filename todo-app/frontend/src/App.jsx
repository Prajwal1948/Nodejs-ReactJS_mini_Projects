import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckSquare, Moon, RefreshCw, Sun, Wifi, WifiOff } from 'lucide-react';
import { todoApi } from './api/todoApi';
import { StatsBar } from './components/StatsBar';
import { TodoForm } from './components/TodoForm';
import { FilterBar } from './components/FilterBar';
import { TodoList } from './components/TodoList';
import { Toast } from './components/Toast';

const DEFAULT_FILTERS = {
  status: 'all',
  priority: 'all',
  category: 'all',
  search: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const EMPTY_STATS = {
  total: 0,
  active: 0,
  completed: 0,
  overdue: 0,
  categories: ['General', 'Work', 'Personal', 'Shopping', 'Health'],
};

export default function App() {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [apiConnected, setApiConnected] = useState(true);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('taskflow-theme') || 'light';
  });

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskflow-theme', theme);
  }, [theme]);

  const fetchTodos = useCallback(async (activeFilters) => {
    try {
      const data = await todoApi.list(activeFilters);
      setTodos(data.items);
      setStats(data.stats);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      showToast(err.message || 'Could not reach the To-Do API server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTodos(filters);
    }, filters.search ? 180 : 0);

    return () => clearTimeout(timer);
  }, [filters, fetchTodos]);

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    try {
      if (editingTodo) {
        await todoApi.update(editingTodo.id, payload);
        setEditingTodo(null);
        showToast('Task updated.');
      } else {
        await todoApi.create(payload);
        showToast('Task added.');
      }
      await fetchTodos(filters);
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to save task.', 'error');
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(todo) {
    try {
      await todoApi.update(todo.id, { completed: !todo.completed });
      await fetchTodos(filters);
    } catch (err) {
      showToast(err.message || 'Failed to update task.', 'error');
    }
  }

  async function handleDelete(todo) {
    try {
      await todoApi.remove(todo.id);
      if (editingTodo?.id === todo.id) {
        setEditingTodo(null);
      }
      showToast('Task deleted.');
      await fetchTodos(filters);
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    }
  }

  async function handleBulkToggle(completed) {
    try {
      const result = await todoApi.bulkToggle(completed);
      showToast(
        result.modifiedCount > 0
          ? completed
            ? `Marked ${result.modifiedCount} task(s) as completed.`
            : `Reopened ${result.modifiedCount} task(s).`
          : 'No tasks changed.'
      );
      await fetchTodos(filters);
    } catch (err) {
      showToast(err.message || 'Bulk update failed.', 'error');
    }
  }

  async function handleClearCompleted() {
    try {
      const result = await todoApi.clearCompleted();
      showToast(`Cleared ${result.deletedCount} completed task(s).`);
      await fetchTodos(filters);
    } catch (err) {
      showToast(err.message || 'Failed to clear completed tasks.', 'error');
    }
  }

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.category !== 'all' ||
    filters.search.trim() !== '';

  return (
    <div className="app-shell">
      <div className="container">
        <header className="app-header">
          <div className="brand">
            <div className="brand-mark">
              <CheckSquare size={22} />
            </div>
            <div>
              <h1>TaskFlow</h1>
              <p className="brand-subtitle">Full-stack React + Node.js To-Do Workspace</p>
            </div>
          </div>

          <div className="header-actions">
            <span
              className={`api-pill ${apiConnected ? 'is-online' : 'is-offline'}`}
              title={apiConnected ? 'Connected to Node.js API' : 'API unreachable'}
            >
              {apiConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>{apiConnected ? 'API Connected' : 'API Offline'}</span>
            </span>

            <button
              type="button"
              className="icon-btn card-btn"
              onClick={() => fetchTodos(filters)}
              aria-label="Refresh tasks"
              title="Refresh tasks"
            >
              <RefreshCw size={16} />
            </button>

            <button
              type="button"
              className="icon-btn card-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle color theme"
              title="Toggle light/dark mode"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        <main className="main-stack">
          <StatsBar stats={stats} />

          <TodoForm
            categories={stats.categories}
            editingTodo={editingTodo}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingTodo(null)}
            submitting={submitting}
          />

          <FilterBar
            filters={filters}
            categories={stats.categories}
            stats={stats}
            onFilterChange={handleFilterChange}
            onBulkToggle={handleBulkToggle}
            onClearCompleted={handleClearCompleted}
          />

          <TodoList
            todos={todos}
            loading={loading}
            hasActiveFilters={hasActiveFilters}
            onToggle={handleToggle}
            onEdit={(todo) => {
              setEditingTodo(todo);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDelete={handleDelete}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          />
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
