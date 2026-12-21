import { CheckCircle2, Circle, AlertTriangle, ListTodo } from 'lucide-react';

export function StatsBar({ stats }) {
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <section className="stats-section" aria-label="Task summary">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-total">
            <ListTodo size={18} />
          </div>
          <div>
            <span className="stat-label">Total</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-active">
            <Circle size={18} />
          </div>
          <div>
            <span className="stat-label">Active</span>
            <strong className="stat-value">{stats.active}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-completed">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-overdue">
            <AlertTriangle size={18} />
          </div>
          <div>
            <span className="stat-label">Overdue</span>
            <strong className="stat-value">{stats.overdue}</strong>
          </div>
        </div>
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <span>Completion progress</span>
          <strong>{completionRate}%</strong>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${completionRate}%` }} />
        </div>
      </div>
    </section>
  );
}
