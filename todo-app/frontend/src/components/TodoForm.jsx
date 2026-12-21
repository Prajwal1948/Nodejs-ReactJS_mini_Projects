import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'medium',
  category: 'General',
  dueDate: '',
};

export function TodoForm({ categories, editingTodo, onSubmit, onCancelEdit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (editingTodo) {
      setForm({
        title: editingTodo.title || '',
        description: editingTodo.description || '',
        priority: editingTodo.priority || 'medium',
        category: editingTodo.category || 'General',
        dueDate: editingTodo.dueDate || '',
      });
      setExpanded(true);
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingTodo]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) return;

    const ok = await onSubmit({
      title: trimmedTitle,
      description: form.description.trim(),
      priority: form.priority,
      category: form.category.trim() || 'General',
      dueDate: form.dueDate || null,
    });

    if (ok && !editingTodo) {
      setForm(EMPTY_FORM);
      setExpanded(false);
    }
  }

  return (
    <form className={`todo-form card ${editingTodo ? 'is-editing' : ''}`} onSubmit={handleSubmit}>
      {editingTodo && (
        <div className="editing-banner">
          <span>Editing task</span>
          <button type="button" className="btn-ghost btn-sm" onClick={onCancelEdit}>
            <X size={15} />
            Cancel
          </button>
        </div>
      )}

      <div className="form-primary-row">
        <input
          type="text"
          className="input-title"
          placeholder={editingTodo ? 'Update task title...' : 'Add a new task — e.g. Ship release notes'}
          value={form.title}
          maxLength={160}
          onFocus={() => setExpanded(true)}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          aria-label="Task title"
          required
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={submitting || !form.title.trim()}
        >
          {editingTodo ? <Save size={16} /> : <Plus size={16} />}
          <span>{submitting ? 'Saving...' : editingTodo ? 'Save changes' : 'Add task'}</span>
        </button>
      </div>

      {(expanded || editingTodo) && (
        <div className="form-details">
          <textarea
            className="input-description"
            rows={2}
            placeholder="Optional notes or details..."
            maxLength={1000}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            aria-label="Task notes"
          />

          <div className="form-meta-grid">
            <label className="field-group">
              <span>Priority</span>
              <select
                value={form.priority}
                onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="field-group">
              <span>Category</span>
              <input
                type="text"
                list="todo-categories"
                maxLength={40}
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="General"
              />
              <datalist id="todo-categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </label>

            <label className="field-group">
              <span>Due date</span>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
              />
            </label>
          </div>
        </div>
      )}
    </form>
  );
}
