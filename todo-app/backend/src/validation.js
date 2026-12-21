const { VALID_PRIORITIES } = require('./store/todoStore');

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (!ISO_DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateCreateTodo(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    return { error: 'Title is required and must be a non-empty string.' };
  }
  if (title.length > 160) {
    return { error: 'Title must be 160 characters or fewer.' };
  }

  const description =
    body.description !== undefined ? String(body.description).trim().slice(0, 1000) : '';

  const priority = body.priority !== undefined ? String(body.priority).toLowerCase() : 'medium';
  if (!VALID_PRIORITIES.includes(priority)) {
    return { error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.` };
  }

  const category =
    body.category !== undefined && String(body.category).trim()
      ? String(body.category).trim().slice(0, 40)
      : 'General';

  let dueDate = null;
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    const rawDate = String(body.dueDate).trim();
    if (!isValidDateString(rawDate)) {
      return { error: 'Due date must be a valid YYYY-MM-DD date.' };
    }
    dueDate = rawDate;
  }

  const completed = body.completed !== undefined ? Boolean(body.completed) : false;

  return {
    data: {
      title,
      description,
      priority,
      category,
      dueDate,
      completed,
    },
  };
}

function validateUpdateTodo(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }

  const patch = {};

  if (body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return { error: 'Title cannot be empty.' };
    }
    if (title.length > 160) {
      return { error: 'Title must be 160 characters or fewer.' };
    }
    patch.title = title;
  }

  if (body.description !== undefined) {
    patch.description = String(body.description).trim().slice(0, 1000);
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      return { error: 'Completed must be a boolean.' };
    }
    patch.completed = body.completed;
  }

  if (body.priority !== undefined) {
    const priority = String(body.priority).toLowerCase();
    if (!VALID_PRIORITIES.includes(priority)) {
      return { error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.` };
    }
    patch.priority = priority;
  }

  if (body.category !== undefined) {
    const category = String(body.category).trim();
    patch.category = category ? category.slice(0, 40) : 'General';
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      patch.dueDate = null;
    } else {
      const rawDate = String(body.dueDate).trim();
      if (!isValidDateString(rawDate)) {
        return { error: 'Due date must be a valid YYYY-MM-DD date.' };
      }
      patch.dueDate = rawDate;
    }
  }

  if (Object.keys(patch).length === 0) {
    return { error: 'At least one valid field must be provided for update.' };
  }

  return { data: patch };
}

module.exports = {
  validateCreateTodo,
  validateUpdateTodo,
};
