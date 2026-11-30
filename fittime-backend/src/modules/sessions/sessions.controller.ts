import { Request, Response } from 'express';
import { sessionsService } from './sessions.service';

export const sessionsController = {
  async list(req: Request, res: Response) {
    const { from, to, discipline } = req.query as {
      from?: string;
      to?: string;
      discipline?: string;
    };
    const sessions = await sessionsService.list({ from, to, discipline });
    res.status(200).json({ success: true, data: sessions });
  },

  async getById(req: Request, res: Response) {
    const session = await sessionsService.getById(req.params.id);
    res.status(200).json({ success: true, data: session });
  },

  async create(req: Request, res: Response) {
    const session = await sessionsService.create(req.body);
    res.status(201).json({ success: true, data: session });
  },

  async update(req: Request, res: Response) {
    const session = await sessionsService.update(req.params.id, req.body);
    res.status(200).json({ success: true, data: session });
  },

  async remove(req: Request, res: Response) {
    await sessionsService.remove(req.params.id);
    res.status(204).send();
  },
};
