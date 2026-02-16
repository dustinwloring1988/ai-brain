import { Router } from 'express';
import { brainController } from '../controllers/brainController.js';

const router = Router();

router.post('/', (req, res) => brainController.create(req, res));
router.get('/', (req, res) => brainController.getAll(req, res));
router.get('/:id', (req, res) => brainController.getById(req, res));
router.put('/:id', (req, res) => brainController.update(req, res));
router.delete('/:id', (req, res) => brainController.delete(req, res));
router.post('/:id/regenerate-key', (req, res) => brainController.regenerateApiKey(req, res));

export default router;
