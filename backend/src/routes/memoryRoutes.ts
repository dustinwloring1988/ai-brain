import { Router } from 'express';
import { memoryController } from '../controllers/memoryController.js';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';

const router = Router();

router.use(apiKeyAuth);

router.post('/', (req, res) => memoryController.create(req, res));
router.get('/', (req, res) => memoryController.getByBrainId(req, res));
router.get('/search', (req, res) => memoryController.search(req, res));
router.get('/:id', (req, res) => memoryController.getById(req, res));
router.put('/:id', (req, res) => memoryController.update(req, res));
router.delete('/:id', (req, res) => memoryController.delete(req, res));

export default router;
