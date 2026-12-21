import { ClipboardList } from 'lucide-react';
import { TodoItem } from './TodoItem';

export function TodoList({ todos, loading, hasActiveFilters, onToggle, onEdit, onDelete, onResetFilters }) {
  if (loading) {
    return (
      <div className="empty-state card" role="status">
        <div className="spinner" />
        <p>Loading your tasks...</p>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="empty-state card">
        <ClipboardList size={38} className="empty-icon" />
        <h3>{hasActiveFilters ? 'No matching tasks' : 'All caught up!'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search or filters to see more tasks.'
            : 'Add your first task above to get started.'}
        </p>
        {hasActiveFilters && (
          <button type="button" className="btn-ghost" onClick={onResetFilters}>
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="todo-list" aria-label="Task list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
