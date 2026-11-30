import { Request, Response } from 'express';
import { authService } from './auth.service';
import { ApiError } from '@/utils/ApiError';

export const authController = {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    res.status(201).json({ success: true, data: result });
  },

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    res.status(200).json({ success: true, data: result });
  },

  async google(req: Request, res: Response) {
    const result = await authService.loginWithGoogle(req.body.idToken);
    res.status(200).json({ success: true, data: result });
  },

  async refresh(req: Request, res: Response) {
    const result = await authService.refresh(req.body.refreshToken);
    res.status(200).json({ success: true, data: result });
  },

  async logout(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    await authService.logout(req.user.id);
    res.status(204).send();
  },

  async me(req: Request, res: Response) {
    if (!req.user) throw ApiError.unauthorized();
    const user = await authService.me(req.user.id);
    res.status(200).json({ success: true, data: user });
  },
};
