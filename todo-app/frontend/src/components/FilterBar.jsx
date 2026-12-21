import { Search, CheckCheck, Trash2, ArrowUpDown } from 'lucide-react';

export function FilterBar({
  filters,
  categories,
  stats,
  onFilterChange,
  onBulkToggle,
  onClearCompleted,
}) {
  const allCompleted = stats.total > 0 && stats.active === 0;

  return (
    <section className="filter-bar card" aria-label="Filter and sort tasks">
      <div className="filter-top-row">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            placeholder="Search tasks, notes, or categories..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            aria-label="Search tasks"
          />
        </div>

        <div className="status-tabs" role="tablist" aria-label="Task status filter">
          {[
            { id: 'all', label: `All (${stats.total})` },
            { id: 'active', label: `Active (${stats.active})` },
            { id: 'completed', label: `Done (${stats.completed})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filters.status === tab.id}
              className={`tab-btn ${filters.status === tab.id ? 'is-active' : ''}`}
              onClick={() => onFilterChange({ status: tab.id })}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-bottom-row">
        <div className="filter-selects">
          <label className="inline-select">
            <span>Priority</span>
            <select
              value={filters.priority}
              onChange={(e) => onFilterChange({ priority: e.target.value })}
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          <label className="inline-select">
            <span>Category</span>
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
            >
              <option value="all">All</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-select">
            <ArrowUpDown size={14} />
            <select
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(':');
                onFilterChange({ sortBy, sortOrder });
              }}
              aria-label="Sort tasks"
            >
              <option value="createdAt:desc">Newest first</option>
              <option value="createdAt:asc">Oldest first</option>
              <option value="dueDate:asc">Due date (soonest)</option>
              <option value="priority:desc">Priority (high → low)</option>
              <option value="title:asc">Title (A → Z)</option>
            </select>
          </label>
        </div>

        <div className="bulk-actions">
          {stats.total > 0 && (
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => onBulkToggle(!allCompleted)}
              title={allCompleted ? 'Mark all as active' : 'Mark all as completed'}
            >
              <CheckCheck size={15} />
              <span>{allCompleted ? 'Reopen all' : 'Complete all'}</span>
            </button>
          )}
          {stats.completed > 0 && (
            <button
              type="button"
              className="btn-ghost btn-sm btn-danger-ghost"
              onClick={onClearCompleted}
            >
              <Trash2 size={15} />
              <span>Clear done</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
