import { dbQuery } from '../models/database.js';
import { v4 as uuidv4 } from 'uuid';
import { Memory, CreateMemoryRequest, UpdateMemoryRequest, SearchMemoriesRequest } from '../types/index.js';

interface MemoryRow {
  id: string;
  brain_id: string;
  content: string;
  metadata: string;
  tags: string;
  created_at: string;
  updated_at: string;
}

function mapRowToMemory(row: MemoryRow): Memory {
  return {
    id: row.id,
    brainId: row.brain_id,
    content: row.content,
    metadata: JSON.parse(row.metadata || '{}'),
    tags: JSON.parse(row.tags || '[]'),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

const brainExists = (brainId: string): boolean => {
  const result = dbQuery.get<{ id: string }>('SELECT id FROM brains WHERE id = ?', [brainId]);
  return !!result;
};

export const memoryService = {
  create(brainId: string, data: CreateMemoryRequest): Memory | null {
    if (!brainExists(brainId)) return null;

    const id = uuidv4();
    const now = new Date().toISOString();
    const tags = data.tags ? JSON.stringify(data.tags) : '[]';
    const metadata = data.metadata ? JSON.stringify(data.metadata) : '{}';

    dbQuery.run(
      `INSERT INTO memories (id, brain_id, content, metadata, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, brainId, data.content, metadata, tags, now, now]
    );

    return this.findById(id)!;
  },

  findByBrainId(brainId: string, limit = 100, offset = 0): { items: Memory[]; total: number; limit: number; offset: number } {
    const totalResult = dbQuery.get<{ total: number }>('SELECT COUNT(*) as total FROM memories WHERE brain_id = ?', [brainId]);
    const total = totalResult?.total || 0;

    const items = dbQuery.all<MemoryRow>(
      `SELECT id, brain_id, content, metadata, tags, created_at, updated_at FROM memories WHERE brain_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [brainId, limit, offset]
    );

    return {
      items: items.map(mapRowToMemory),
      total,
      limit,
      offset
    };
  },

  findById(id: string): Memory | null {
    const row = dbQuery.get<MemoryRow>(
      `SELECT id, brain_id, content, metadata, tags, created_at, updated_at FROM memories WHERE id = ?`,
      [id]
    );

    if (!row) return null;

    return mapRowToMemory(row);
  },

  search(brainId: string, request: SearchMemoriesRequest): { items: Memory[]; total: number; limit: number; offset: number } {
    if (!brainExists(brainId)) return { items: [], total: 0, limit: 0, offset: 0 };

    const limit = request.limit || 100;
    const offset = request.offset || 0;

    let whereClause = 'WHERE brain_id = ?';
    const params: unknown[] = [brainId];

    if (request.query) {
      whereClause += ' AND content LIKE ?';
      params.push(`%${request.query}%`);
    }

    if (request.tags && request.tags.length > 0) {
      whereClause += ' AND (';
      const tagConditions = request.tags.map(() => 'tags LIKE ?').join(' AND ');
      whereClause += tagConditions + ')';
      request.tags.forEach((tag: string) => {
        params.push(`%"${tag}"%`);
      });
    }

    const totalResult = dbQuery.get<{ total: number }>(`SELECT COUNT(*) as total FROM memories ${whereClause}`, params);
    const total = totalResult?.total || 0;

    const items = dbQuery.all<MemoryRow>(
      `SELECT id, brain_id, content, metadata, tags, created_at, updated_at FROM memories ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return {
      items: items.map(mapRowToMemory),
      total,
      limit,
      offset
    };
  },

  update(id: string, data: UpdateMemoryRequest): Memory | null {
    const memory = this.findById(id);
    if (!memory) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    if (data.content !== undefined) {
      updates.push('content = ?');
      values.push(data.content);
    }
    if (data.metadata !== undefined) {
      updates.push('metadata = ?');
      values.push(JSON.stringify(data.metadata));
    }
    if (data.tags !== undefined) {
      updates.push('tags = ?');
      values.push(JSON.stringify(data.tags));
    }

    if (updates.length === 0) return memory;

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    dbQuery.run(
      `UPDATE memories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  },

  delete(id: string): boolean {
    dbQuery.run('DELETE FROM memories WHERE id = ?', [id]);
    return true;
  },

  deleteByBrainId(brainId: string): number {
    dbQuery.run('DELETE FROM memories WHERE brain_id = ?', [brainId]);
    return 0;
  }
};
