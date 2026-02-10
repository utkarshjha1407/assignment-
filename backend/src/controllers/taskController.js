import { z } from 'zod';
import { Task } from '../models/Task.js';

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(''),
  status: z.enum(['todo', 'in-progress', 'done']).optional().default('todo')
});

export const getTasks = async (req, res, next) => {
  try {
    const { q = '', status = '' } = req.query;
    const query = {
      user: req.userId,
      title: { $regex: q, $options: 'i' }
    };

    if (status) {
      query.status = status;
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400);
      throw new Error(parsed.error.issues[0].message);
    }

    const task = await Task.create({ ...parsed.data, user: req.userId });
    return res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const parsed = taskSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400);
      throw new Error(parsed.error.issues[0].message);
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      parsed.data,
      { new: true }
    );

    if (!task) {
      res.status(404);
      throw new Error('Task not found.');
    }

    return res.json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) {
      res.status(404);
      throw new Error('Task not found.');
    }

    return res.json({ message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};
