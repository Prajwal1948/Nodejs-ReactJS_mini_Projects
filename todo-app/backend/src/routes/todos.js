const express = require('express');
const { validateCreateTodo, validateUpdateTodo } = require('../validation');

function createTodosRouter(store) {
  const router = express.Router();

  router.get('/', async (req, res, next) => {
    try {
      const result = await store.list(req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/stats', async (_req, res, next) => {
    try {
      const stats = await store.getStats();
      res.json({ stats });
    } catch (err) {
      next(err);
    }
  });

  router.post('/bulk-toggle', async (req, res, next) => {
    try {
      if (!req.body || typeof req.body.completed !== 'boolean') {
        return res.status(400).json({ error: 'Field "completed" (boolean) is required.' });
      }
      const result = await store.bulkToggle(req.body.completed);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/completed', async (_req, res, next) => {
    try {
      const result = await store.clearCompleted();
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await store.getById(req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'To-do item not found.' });
      }
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const { error, data } = validateCreateTodo(req.body);
      if (error) {
        return res.status(400).json({ error });
      }
      const result = await store.create(data);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', async (req, res, next) => {
    try {
      const { error, data } = validateUpdateTodo(req.body);
      if (error) {
        return res.status(400).json({ error });
      }
      const result = await store.update(req.params.id, data);
      if (!result) {
        return res.status(404).json({ error: 'To-do item not found.' });
      }
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await store.remove(req.params.id);
      if (!result) {
        return res.status(404).json({ error: 'To-do item not found.' });
      }
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createTodosRouter };
