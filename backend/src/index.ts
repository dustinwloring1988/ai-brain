import express from 'express';
import cors from 'cors';
import { getDb } from './models/database.js';

import brainRoutes from './routes/brainRoutes.js';
import memoryRoutes from './routes/memoryRoutes.js';

async function startServer() {
  await getDb();
  
  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors());
  app.use(express.json());

  app.use('/api/brains', brainRoutes);
  app.use('/api/memories', memoryRoutes);

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.listen(PORT, () => {
    console.log(`AI-Brain backend server running on port ${PORT}`);
  });
}

startServer().catch(console.error);
