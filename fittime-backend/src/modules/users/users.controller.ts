import { Request, Response } from 'express';
import { usersService } from './users.service';
import { ApiError } from '@/utils/ApiError';

export const usersController = {
  async getById(req: Request, res: Response) {
    const user = await usersService.getById(req.params.id);
    res.status(200).json({ success: true, data: user });
  },

  async update(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const user = await usersService.update(req.params.id, req.user.id, req.body);
    res.status(200).json({ success: true, data: user });
  },
};
