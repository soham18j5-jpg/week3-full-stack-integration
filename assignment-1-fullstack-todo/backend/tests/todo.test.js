import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

let server;
let baseUrl;

before(async () => {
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
});

async function registerUser(payload) {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: res.status, data: await res.json() };
}

describe('Assignment 1: Full Stack To-Do API', () => {
  it('blocks unauthenticated access to /api/tasks', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`);
    assert.equal(res.status, 401);
  });

  it('registers, logs in, and performs full task CRUD scoped to user', async () => {
    const reg = await registerUser({
      name: 'Alice Dev',
      email: 'alice@example.com',
      password: 'password123',
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${reg.data.token}`,
    };

    const created = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Connect React with Express',
        description: 'Use Axios interceptors for JWT',
        priority: 'high',
      }),
    });
    assert.equal(created.status, 201);
    const createdBody = await created.json();
    const taskId = createdBody.task._id;

    const listRes = await fetch(`${baseUrl}/api/tasks`, { headers });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 1);

    const patchRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.task.completed, true);

    const otherReg = await registerUser({
      name: 'Bob User',
      email: 'bob@example.com',
      password: 'password123',
    });
    const otherRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${otherReg.data.token}` },
    });
    assert.equal(otherRes.status, 404);

    const delRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delRes.status, 200);
  });
});
