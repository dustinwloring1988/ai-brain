import { dbQuery } from '../models/database.js';
import { v4 as uuidv4 } from 'uuid';
import { Brain, CreateBrainRequest, UpdateBrainRequest } from '../types/index.js';

function generateApiKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'sk_';
  for (let i = 0; i < 48; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

interface BrainRow {
  id: string;
  name: string;
  description: string;
  api_key: string;
  created_at: string;
  updated_at: string;
}

function mapRowToBrain(row: BrainRow): Brain {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    apiKey: row.api_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export const brainService = {
  create(data: CreateBrainRequest): Brain {
    const id = uuidv4();
    const apiKey = generateApiKey();
    const now = new Date().toISOString();

    dbQuery.run(
      `INSERT INTO brains (id, name, description, api_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, data.name, data.description || '', apiKey, now, now]
    );

    return this.findById(id)!;
  },

  findAll(): Brain[] {
    const results = dbQuery.all<BrainRow>(`SELECT id, name, description, api_key, created_at, updated_at FROM brains ORDER BY created_at DESC`);
    return results.map(mapRowToBrain);
  },

  findById(id: string): Brain | null {
    const result = dbQuery.get<BrainRow>(`SELECT id, name, description, api_key, created_at, updated_at FROM brains WHERE id = ?`, [id]);
    return result ? mapRowToBrain(result) : null;
  },

  findByApiKey(apiKey: string): Brain | null {
    const result = dbQuery.get<BrainRow>(`SELECT id, name, description, api_key, created_at, updated_at FROM brains WHERE api_key = ?`, [apiKey]);
    return result ? mapRowToBrain(result) : null;
  },

  update(id: string, data: UpdateBrainRequest): Brain | null {
    const brain = this.findById(id);
    if (!brain) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description);
    }

    if (updates.length === 0) return brain;

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    dbQuery.run(
      `UPDATE brains SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  },

  delete(id: string): boolean {
    dbQuery.run('DELETE FROM brains WHERE id = ?', [id]);
    return true;
  },

  regenerateApiKey(id: string): Brain | null {
    const brain = this.findById(id);
    if (!brain) return null;

    const newApiKey = generateApiKey();
    dbQuery.run(
      `UPDATE brains SET api_key = ?, updated_at = ? WHERE id = ?`,
      [newApiKey, new Date().toISOString(), id]
    );

    return this.findById(id);
  }
};
