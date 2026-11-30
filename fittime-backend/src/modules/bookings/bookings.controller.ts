import { Request, Response } from 'express';
import { bookingsService } from './bookings.service';
import { ApiError } from '@/utils/ApiError';

export const bookingsController = {
  async create(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const booking = await bookingsService.create(req.user.id, req.body.sessionId);
    res.status(201).json({ success: true, data: booking });
  },

  async listMy(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const bookings = await bookingsService.listMy(req.user.id);
    res.status(200).json({ success: true, data: bookings });
  },

  async cancel(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const booking = await bookingsService.cancel(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: booking });
  },
};
