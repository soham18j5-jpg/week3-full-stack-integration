import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { resolveUploadDir } from '../middleware/uploadMiddleware.js';

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function removeAttachmentFile(attachmentUrl) {
  if (!attachmentUrl || !attachmentUrl.startsWith('/uploads/')) return;
  const filename = path.basename(attachmentUrl);
  try {
    await fs.unlink(path.join(resolveUploadDir(), filename));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('Unable to remove old attachment:', error.message);
    }
  }
}

function resolveSort(sortBy) {
  switch (sortBy) {
    case 'oldest':
      return { createdAt: 1 };
    case 'dueDate':
      return { dueDate: 1, createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
}

export async function getTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };

    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.search && req.query.search.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    let tasks = await Task.find(filter).sort(resolveSort(req.query.sortBy));

    if (req.query.sortBy === 'priority') {
      const weight = { high: 0, medium: 1, low: 2 };
      tasks = [...tasks].sort((a, b) => weight[a.priority] - weight[b.priority]);
    }

    res.status(200).json({ count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
}

export async function getTaskStats(req, res, next) {
  try {
    const tasks = await Task.find({ user: req.user._id }).select('status dueDate category');
    const now = new Date();

    const stats = {
      total: tasks.length,
      todo: 0,
      inProgress: 0,
      done: 0,
      overdue: 0,
      categories: [],
    };

    const categorySet = new Set();
    for (const task of tasks) {
      if (task.status === 'todo') stats.todo += 1;
      if (task.status === 'in-progress') stats.inProgress += 1;
      if (task.status === 'done') stats.done += 1;
      if (task.status !== 'done' && task.dueDate && new Date(task.dueDate) < now) {
        stats.overdue += 1;
      }
      if (task.category) categorySet.add(task.category);
    }

    stats.categories = Array.from(categorySet).sort();
    res.status(200).json({ stats });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, status, priority, category, dueDate } = req.body;
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      category: category || 'General',
      dueDate: dueDate || null,
      attachmentUrl,
    });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    if (req.file) {
      await removeAttachmentFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const existingTask = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!existingTask) {
      if (req.file) await removeAttachmentFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Task not found' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'category', 'dueDate'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field] === '' && field === 'dueDate' ? null : req.body[field];
      }
    }

    if (req.file) {
      updates.attachmentUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.removeAttachment === 'true' || req.body.removeAttachment === true) {
      updates.attachmentUrl = '';
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Provide at least one field to update' });
    }

    const previousAttachment = existingTask.attachmentUrl;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (
      previousAttachment &&
      (req.file || req.body.removeAttachment === 'true' || req.body.removeAttachment === true)
    ) {
      await removeAttachmentFile(previousAttachment);
    }

    res.status(200).json({
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    if (req.file) {
      await removeAttachmentFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID format' });
    }

    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.attachmentUrl) {
      await removeAttachmentFile(task.attachmentUrl);
    }

    res.status(200).json({
      message: 'Task deleted successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}
