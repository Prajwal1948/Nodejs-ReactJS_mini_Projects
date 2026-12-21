const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const VALID_PRIORITIES = ['low', 'medium', 'high'];

const DEFAULT_CATEGORIES = ['General', 'Work', 'Personal', 'Shopping', 'Health'];

function createDefaultSeed() {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const nextWeek = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const createdAt = now.toISOString();

  return [
    {
      id: crypto.randomUUID(),
      title: 'Review project roadmap & weekly milestones',
      description: 'Prioritize deliverables and align on timeline for the upcoming sprint.',
      completed: false,
      priority: 'high',
      category: 'Work',
      dueDate: tomorrow,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: crypto.randomUUID(),
      title: 'Pick up groceries for the week',
      description: 'Fresh vegetables, coffee beans, oats, and olive oil.',
      completed: false,
      priority: 'medium',
      category: 'Shopping',
      dueDate: nextWeek,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: crypto.randomUUID(),
      title: 'Morning 30-minute run & stretch',
      description: 'Keep up the daily movement streak.',
      completed: true,
      priority: 'low',
      category: 'Health',
      dueDate: null,
      createdAt,
      updatedAt: createdAt,
    },
  ];
}

/**
 * Creates a persistent JSON-backed todo repository with serialized writes.
 * @param {{ filePath?: string, seedOnInit?: boolean }} options
 */
function createTodoStore(options = {}) {
  const filePath = options.filePath || path.join(__dirname, '..', '..', 'data', 'todos.json');
  const seedOnInit = options.seedOnInit !== undefined ? options.seedOnInit : true;
  let writeQueue = Promise.resolve();

  async function ensureFile() {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      const initialData = seedOnInit ? createDefaultSeed() : [];
      await fs.writeFile(filePath, JSON.stringify(initialData, null, 2), 'utf8');
    }
  }

  async function readAllRaw() {
    await ensureFile();
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  }

  function enqueueWrite(task) {
    const next = writeQueue.then(task, task);
    writeQueue = next.catch(() => {});
    return next;
  }

  async function writeAllRaw(todos) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(todos, null, 2), 'utf8');
    await fs.rename(tempPath, filePath);
  }

  function computeStats(todos) {
    const todayStr = new Date().toISOString().slice(0, 10);
    let completed = 0;
    let active = 0;
    let overdue = 0;
    const categorySet = new Set(DEFAULT_CATEGORIES);

    for (const todo of todos) {
      if (todo.category) {
        categorySet.add(todo.category);
      }
      if (todo.completed) {
        completed += 1;
      } else {
        active += 1;
        if (todo.dueDate && todo.dueDate < todayStr) {
          overdue += 1;
        }
      }
    }

    return {
      total: todos.length,
      active,
      completed,
      overdue,
      categories: Array.from(categorySet),
    };
  }

  function applyQuery(todos, query = {}) {
    const {
      status = 'all',
      priority = 'all',
      category = 'all',
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const searchLower = String(search).trim().toLowerCase();

    const filtered = todos.filter((todo) => {
      if (status === 'active' && todo.completed) return false;
      if (status === 'completed' && !todo.completed) return false;
      if (priority !== 'all' && todo.priority !== priority) return false;
      if (category !== 'all' && todo.category.toLowerCase() !== String(category).toLowerCase()) {
        return false;
      }
      if (searchLower) {
        const hay = `${todo.title} ${todo.description || ''} ${todo.category || ''}`.toLowerCase();
        if (!hay.includes(searchLower)) return false;
      }
      return true;
    });

    const priorityRank = { high: 3, medium: 2, low: 1 };
    const dir = sortOrder === 'asc' ? 1 : -1;

    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = (priorityRank[a.priority] || 0) - (priorityRank[b.priority] || 0);
        if (diff !== 0) return diff * dir;
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate) * dir;
      } else if (sortBy === 'title') {
        const cmp = a.title.localeCompare(b.title);
        if (cmp !== 0) return cmp * dir;
      }

      return a.createdAt.localeCompare(b.createdAt) * dir;
    });

    return filtered;
  }

  return {
    async list(query) {
      const todos = await readAllRaw();
      return {
        items: applyQuery(todos, query),
        stats: computeStats(todos),
      };
    },

    async getById(id) {
      const todos = await readAllRaw();
      return todos.find((t) => t.id === id) || null;
    },

    async getStats() {
      const todos = await readAllRaw();
      return computeStats(todos);
    },

    create(payload) {
      return enqueueWrite(async () => {
        const todos = await readAllRaw();
        const now = new Date().toISOString();
        const item = {
          id: crypto.randomUUID(),
          title: payload.title,
          description: payload.description ?? '',
          completed: Boolean(payload.completed),
          priority: payload.priority ?? 'medium',
          category: payload.category ?? 'General',
          dueDate: payload.dueDate ?? null,
          createdAt: now,
          updatedAt: now,
        };
        todos.unshift(item);
        await writeAllRaw(todos);
        return { item, stats: computeStats(todos) };
      });
    },

    update(id, patch) {
      return enqueueWrite(async () => {
        const todos = await readAllRaw();
        const index = todos.findIndex((t) => t.id === id);
        if (index === -1) return null;

        const existing = todos[index];
        const updated = {
          ...existing,
          ...patch,
          id: existing.id,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        };
        todos[index] = updated;
        await writeAllRaw(todos);
        return { item: updated, stats: computeStats(todos) };
      });
    },

    remove(id) {
      return enqueueWrite(async () => {
        const todos = await readAllRaw();
        const index = todos.findIndex((t) => t.id === id);
        if (index === -1) return null;

        const [removed] = todos.splice(index, 1);
        await writeAllRaw(todos);
        return { item: removed, stats: computeStats(todos) };
      });
    },

    bulkToggle(completed) {
      return enqueueWrite(async () => {
        const todos = await readAllRaw();
        const now = new Date().toISOString();
        let modifiedCount = 0;

        const updatedTodos = todos.map((todo) => {
          if (todo.completed === completed) return todo;
          modifiedCount += 1;
          return { ...todo, completed, updatedAt: now };
        });

        await writeAllRaw(updatedTodos);
        return { modifiedCount, stats: computeStats(updatedTodos) };
      });
    },

    clearCompleted() {
      return enqueueWrite(async () => {
        const todos = await readAllRaw();
        const remaining = todos.filter((t) => !t.completed);
        const deletedCount = todos.length - remaining.length;
        await writeAllRaw(remaining);
        return { deletedCount, stats: computeStats(remaining) };
      });
    },
  };
}

module.exports = {
  createTodoStore,
  VALID_PRIORITIES,
  DEFAULT_CATEGORIES,
};
