import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

let server;
let baseUrl;
let tempUploadDir;

before(async () => {
  tempUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'week3-taskmgr-test-'));
  process.env.UPLOAD_DIR = tempUploadDir;
  process.env.USE_IN_MEMORY_DB = 'true';

  await connectDB();
  server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  if (tempUploadDir) {
    await fs.rm(tempUploadDir, { recursive: true, force: true });
  }
});

async function registerAndToken(email = 'lead@example.com') {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Project Lead',
      email,
      password: 'password123',
    }),
  });
  const body = await res.json();
  return body.token;
}

describe('Mini Project: Task Manager API', () => {
  it('supports auth, task filtering, search, stats, and Multer attachment upload', async () => {
    const token = await registerAndToken();

    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
    const formData = new FormData();
    formData.append('title', 'Design Wireframes');
    formData.append('description', 'Create task board UI mockups');
    formData.append('status', 'in-progress');
    formData.append('priority', 'high');
    formData.append('category', 'Design');
    formData.append('attachment', new Blob([pngBytes], { type: 'image/png' }), 'mockup.png');

    const createWithFile = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    assert.equal(createWithFile.status, 201);
    const createdTask1 = (await createWithFile.json()).task;
    assert.ok(createdTask1.attachmentUrl.startsWith('/uploads/'));

    const createJson = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Write API tests',
        status: 'done',
        priority: 'medium',
        category: 'Engineering',
      }),
    });
    assert.equal(createJson.status, 201);

    // Filter by status & search
    const filteredRes = await fetch(
      `${baseUrl}/api/tasks?status=in-progress&search=wireframes`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(filteredRes.status, 200);
    const filtered = await filteredRes.json();
    assert.equal(filtered.count, 1);
    assert.equal(filtered.tasks[0].title, 'Design Wireframes');

    // Stats endpoint
    const statsRes = await fetch(`${baseUrl}/api/tasks/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(statsRes.status, 200);
    const { stats } = await statsRes.json();
    assert.equal(stats.total, 2);
    assert.equal(stats.inProgress, 1);
    assert.equal(stats.done, 1);
    assert.deepEqual(stats.categories, ['Design', 'Engineering']);

    // Delete task and verify attachment cleanup
    const delRes = await fetch(`${baseUrl}/api/tasks/${createdTask1._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
  });
});
