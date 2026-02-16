import { Request, Response, NextFunction } from 'express';
import { brainService } from '../services/brainService.js';

export interface AuthenticatedRequest extends Request {
  brain?: Awaited<ReturnType<typeof brainService.findByApiKey>>;
}

export function apiKeyAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const apiKey = req.headers['x-api-key'] as string || req.query.api_key as string;

  if (!apiKey) {
    res.status(401).json({
      success: false,
      error: 'API key is required'
    });
    return;
  }

  const brain = brainService.findByApiKey(apiKey);

  if (!brain) {
    res.status(401).json({
      success: false,
      error: 'Invalid API key'
    });
    return;
  }

  req.brain = brain;
  next();
}
