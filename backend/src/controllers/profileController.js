import { z } from 'zod';
import { User } from '../models/User.js';

const profileSchema = z.object({
  name: z.string().min(2)
});

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    return res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400);
      throw new Error(parsed.error.issues[0].message);
    }

    const updated = await User.findByIdAndUpdate(
      req.userId,
      { name: parsed.data.name },
      { new: true }
    ).select('-password');

    return res.json(updated);
  } catch (error) {
    next(error);
  }
};
