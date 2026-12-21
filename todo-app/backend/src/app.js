const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const { createTodoStore } = require('./store/todoStore');
const { createTodosRouter } = require('./routes/todos');

function createApp(options = {}) {
  const app = express();
  const store = options.store || createTodoStore(options.storeOptions);

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'todo-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/todos', createTodosRouter(store));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built React app in production if present
  const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
  if (options.serveClient !== false && fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON payload.' });
    }
    console.error('[todo-api] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, store };
}

module.exports = { createApp };
