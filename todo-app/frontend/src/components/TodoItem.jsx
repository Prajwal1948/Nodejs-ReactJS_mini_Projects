import { Check, Calendar, Edit3, Trash2, Tag } from 'lucide-react';

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const today = getTodayIso();
  const isOverdue = Boolean(!todo.completed && todo.dueDate && todo.dueDate < today);
  const isDueToday = Boolean(!todo.completed && todo.dueDate && todo.dueDate === today);

  return (
    <li className={`todo-item card ${todo.completed ? 'is-completed' : ''}`}>
      <button
        type="button"
        className={`todo-checkbox ${todo.completed ? 'is-checked' : ''}`}
        onClick={() => onToggle(todo)}
        aria-label={todo.completed ? `Mark "${todo.title}" as active` : `Mark "${todo.title}" as completed`}
      >
        {todo.completed && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="todo-content">
        <div className="todo-title-row">
          <span className="todo-title">{todo.title}</span>
          <span className={`badge priority-${todo.priority}`}>{todo.priority}</span>
        </div>

        {todo.description && <p className="todo-description">{todo.description}</p>}

        <div className="todo-meta">
          <span className="meta-pill">
            <Tag size={12} />
            {todo.category || 'General'}
          </span>

          {todo.dueDate && (
            <span
              className={`meta-pill ${isOverdue ? 'is-overdue' : ''} ${isDueToday ? 'is-today' : ''}`}
            >
              <Calendar size={12} />
              {isOverdue ? `Overdue · ${formatDueDate(todo.dueDate)}` : isDueToday ? 'Due today' : formatDueDate(todo.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className="todo-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(todo)}
          aria-label={`Edit "${todo.title}"`}
          title="Edit task"
        >
          <Edit3 size={16} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          onClick={() => onDelete(todo)}
          aria-label={`Delete "${todo.title}"`}
          title="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
