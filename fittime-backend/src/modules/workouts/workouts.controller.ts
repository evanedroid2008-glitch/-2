import { Request, Response } from 'express';
import { workoutsService } from './workouts.service';
import { ApiError } from '@/utils/ApiError';

export const workoutsController = {
  async create(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const result = await workoutsService.create(req.user.id, req.body);
    res.status(201).json({ success: true, data: result });
  },

  async listMy(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const { from, to, exerciseType } = req.query as {
      from?: string;
      to?: string;
      exerciseType?: string;
    };
    const results = await workoutsService.listMy(req.user.id, { from, to, exerciseType });
    res.status(200).json({ success: true, data: results });
  },

  async getById(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const result = await workoutsService.getById(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: result });
  },

  async update(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const result = await workoutsService.update(req.user.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: result });
  },

  async remove(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    await workoutsService.remove(req.user.id, req.params.id);
    res.status(204).send();
  },
};
