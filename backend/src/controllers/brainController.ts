import { Request, Response } from 'express';
import { brainService } from '../services/brainService.js';
import { CreateBrainRequest, UpdateBrainRequest, ApiResponse, Brain } from '../types/index.js';

export const brainController = {
  create(req: Request, res: Response<ApiResponse<Brain>>): void {
    try {
      const { name, description } = req.body as CreateBrainRequest;

      if (!name) {
        res.status(400).json({
          success: false,
          error: 'Name is required'
        });
        return;
      }

      const brain = brainService.create({ name, description });

      res.status(201).json({
        success: true,
        data: brain
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to create brain'
      });
    }
  },

  getAll(req: Request, res: Response<ApiResponse<Brain[]>>): void {
    try {
      const brains = brainService.findAll();
      res.json({
        success: true,
        data: brains
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve brains'
      });
    }
  },

  getById(req: Request, res: Response<ApiResponse<Brain>>): void {
    try {
      const { id } = req.params;
      const brain = brainService.findById(id);

      if (!brain) {
        res.status(404).json({
          success: false,
          error: 'Brain not found'
        });
        return;
      }

      res.json({
        success: true,
        data: brain
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve brain'
      });
    }
  },

  update(req: Request, res: Response<ApiResponse<Brain>>): void {
    try {
      const { id } = req.params;
      const data = req.body as UpdateBrainRequest;

      const brain = brainService.update(id, data);

      if (!brain) {
        res.status(404).json({
          success: false,
          error: 'Brain not found'
        });
        return;
      }

      res.json({
        success: true,
        data: brain
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to update brain'
      });
    }
  },

  delete(req: Request, res: Response<ApiResponse<null>>): void {
    try {
      const { id } = req.params;
      const deleted = brainService.delete(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Brain not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Brain deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to delete brain'
      });
    }
  },

  regenerateApiKey(req: Request, res: Response<ApiResponse<Brain>>): void {
    try {
      const { id } = req.params;
      const brain = brainService.regenerateApiKey(id);

      if (!brain) {
        res.status(404).json({
          success: false,
          error: 'Brain not found'
        });
        return;
      }

      res.json({
        success: true,
        data: brain,
        message: 'API key regenerated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to regenerate API key'
      });
    }
  }
};
