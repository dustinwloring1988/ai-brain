import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/apiKeyAuth.js';
import { memoryService } from '../services/memoryService.js';
import { CreateMemoryRequest, UpdateMemoryRequest, SearchMemoriesRequest, ApiResponse, Memory, PaginatedResponse } from '../types/index.js';

export const memoryController = {
  create(req: AuthenticatedRequest, res: Response<ApiResponse<Memory>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const { content, metadata, tags } = req.body as CreateMemoryRequest;

      if (!content) {
        res.status(400).json({
          success: false,
          error: 'Content is required'
        });
        return;
      }

      const memory = memoryService.create(req.brain.id, { content, metadata, tags });

      if (!memory) {
        res.status(404).json({
          success: false,
          error: 'Brain not found'
        });
        return;
      }

      res.status(201).json({
        success: true,
        data: memory
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to create memory'
      });
    }
  },

  getByBrainId(req: AuthenticatedRequest, res: Response<ApiResponse<PaginatedResponse<Memory>>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = memoryService.findByBrainId(req.brain.id, limit, offset);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve memories'
      });
    }
  },

  getById(req: AuthenticatedRequest, res: Response<ApiResponse<Memory>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const { id } = req.params;
      const memory = memoryService.findById(id);

      if (!memory || memory.brainId !== req.brain.id) {
        res.status(404).json({
          success: false,
          error: 'Memory not found'
        });
        return;
      }

      res.json({
        success: true,
        data: memory
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve memory'
      });
    }
  },

  search(req: AuthenticatedRequest, res: Response<ApiResponse<PaginatedResponse<Memory>>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const searchRequest: SearchMemoriesRequest = {
        query: req.query.query as string,
        tags: req.query.tags ? (req.query.tags as string).split(',').map(t => t.trim()) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined
      };

      const result = memoryService.search(req.brain.id, searchRequest);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to search memories'
      });
    }
  },

  update(req: AuthenticatedRequest, res: Response<ApiResponse<Memory>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const { id } = req.params;
      const data = req.body as UpdateMemoryRequest;

      const existingMemory = memoryService.findById(id);
      if (!existingMemory || existingMemory.brainId !== req.brain.id) {
        res.status(404).json({
          success: false,
          error: 'Memory not found'
        });
        return;
      }

      const memory = memoryService.update(id, data);

      res.json({
        success: true,
        data: memory!
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to update memory'
      });
    }
  },

  delete(req: AuthenticatedRequest, res: Response<ApiResponse<null>>): void {
    try {
      if (!req.brain) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
        return;
      }

      const { id } = req.params;
      const existingMemory = memoryService.findById(id);

      if (!existingMemory || existingMemory.brainId !== req.brain.id) {
        res.status(404).json({
          success: false,
          error: 'Memory not found'
        });
        return;
      }

      const deleted = memoryService.delete(id);

      res.json({
        success: true,
        message: 'Memory deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to delete memory'
      });
    }
  }
};
