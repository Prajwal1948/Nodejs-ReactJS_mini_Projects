const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { createApp } = require('../src/app');

describe('To-Do API integration tests', () => {
  let tempDir;
  let server;
  let baseUrl;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'todo-api-test-'));
    const dataFile = path.join(tempDir, 'todos.json');
    const { app } = createApp({
      serveClient: false,
      storeOptions: { filePath: dataFile, seedOnInit: false },
    });

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('returns health status and empty initial list', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    const listRes = await fetch(`${baseUrl}/api/todos`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.deepEqual(listData.items, []);
    assert.equal(listData.stats.total, 0);
  });

  it('creates, reads, updates, filters, and deletes todos', async () => {
    const createRes = await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Write API tests',
        description: 'Verify CRUD and filters',
        priority: 'high',
        category: 'Work',
        dueDate: '2026-12-20',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.item.title, 'Write API tests');
    assert.equal(created.item.priority, 'high');
    assert.equal(created.item.completed, false);
    assert.equal(created.stats.total, 1);

    const id = created.item.id;

    // Create second item
    await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Buy milk',
        priority: 'low',
        category: 'Shopping',
      }),
    });

    // Update first item
    const patchRes = await fetch(`${baseUrl}/api/todos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true, title: 'Write comprehensive API tests' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.item.completed, true);
    assert.equal(patched.item.title, 'Write comprehensive API tests');
    assert.equal(patched.stats.completed, 1);
    assert.equal(patched.stats.active, 1);

    // Filter by status=active and search
    const activeRes = await fetch(`${baseUrl}/api/todos?status=active`);
    const activeData = await activeRes.json();
    assert.equal(activeData.items.length, 1);
    assert.equal(activeData.items[0].title, 'Buy milk');

    const searchRes = await fetch(`${baseUrl}/api/todos?search=comprehensive`);
    const searchData = await searchRes.json();
    assert.equal(searchData.items.length, 1);
    assert.equal(searchData.items[0].id, id);

    // Clear completed
    const clearRes = await fetch(`${baseUrl}/api/todos/completed`, { method: 'DELETE' });
    assert.equal(clearRes.status, 200);
    const cleared = await clearRes.json();
    assert.equal(cleared.deletedCount, 1);
    assert.equal(cleared.stats.total, 1);

    // Delete remaining
    const remainingId = activeData.items[0].id;
    const delRes = await fetch(`${baseUrl}/api/todos/${remainingId}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const missingRes = await fetch(`${baseUrl}/api/todos/${remainingId}`);
    assert.equal(missingRes.status, 404);
  });

  it('validates invalid payloads and supports bulk-toggle', async () => {
    const badRes = await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '   ', priority: 'urgent' }),
    });
    assert.equal(badRes.status, 400);

    await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Task A' }),
    });
    await fetch(`${baseUrl}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Task B' }),
    });

    const bulkRes = await fetch(`${baseUrl}/api/todos/bulk-toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(bulkRes.status, 200);
    const bulkData = await bulkRes.json();
    assert.equal(bulkData.modifiedCount, 2);
    assert.equal(bulkData.stats.completed, 2);
    assert.equal(bulkData.stats.active, 0);
  });
});
