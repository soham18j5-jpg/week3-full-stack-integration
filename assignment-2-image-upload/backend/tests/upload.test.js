import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import app from '../src/app.js';

let server;
let baseUrl;
let tempUploadDir;

before(async () => {
  tempUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'week3-upload-test-'));
  process.env.UPLOAD_DIR = tempUploadDir;
  server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempUploadDir) {
    await fs.rm(tempUploadDir, { recursive: true, force: true });
  }
});

describe('Assignment 2: Image Upload API (Multer)', () => {
  it('uploads, lists, serves, and deletes an image', async () => {
    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
    const formData = new FormData();
    formData.append('title', 'Sample Diagram');
    formData.append('image', new Blob([pngBytes], { type: 'image/png' }), 'diagram.png');

    const uploadRes = await fetch(`${baseUrl}/api/images`, {
      method: 'POST',
      body: formData,
    });
    assert.equal(uploadRes.status, 201);
    const uploaded = await uploadRes.json();
    assert.equal(uploaded.image.title, 'Sample Diagram');
    assert.ok(uploaded.image.url.startsWith('/uploads/'));

    const listRes = await fetch(`${baseUrl}/api/images`);
    assert.equal(listRes.status, 200);
    const listed = await listRes.json();
    assert.equal(listed.count, 1);

    const staticRes = await fetch(`${baseUrl}${uploaded.image.url}`);
    assert.equal(staticRes.status, 200);

    const delRes = await fetch(`${baseUrl}/api/images/${uploaded.image.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const afterList = await (await fetch(`${baseUrl}/api/images`)).json();
    assert.equal(afterList.count, 0);
  });

  it('rejects non-image uploads with 400', async () => {
    const formData = new FormData();
    formData.append('image', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');

    const res = await fetch(`${baseUrl}/api/images`, {
      method: 'POST',
      body: formData,
    });
    assert.equal(res.status, 400);
  });
});
