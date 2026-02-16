import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'data/ai-brain.db');

interface SqlJs {
  Database: new (data?: Uint8Array) => {
    run(sql: string, params?: unknown[]): void;
    exec(sql: string): void;
    prepare(sql: string): Statement;
    export(): Uint8Array;
  };
}

interface Statement {
  bind(params: unknown[]): boolean;
  step(): boolean;
  get(params: unknown[]): unknown[];
  getAsObject(): Record<string, unknown>;
  free(): void;
}

let db: InstanceType<SqlJs['Database']> | null = null;

async function getDb(): Promise<InstanceType<SqlJs['Database']>> {
  if (db) return db;

  const SQL = initSqlJs as unknown as (config?: { locateFile: (file: string) => string }) => Promise<SqlJs>;
  const SqlJs = await SQL();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SqlJs.Database(fileBuffer);
  } else {
    db = new SqlJs.Database();
    db.run(`
      CREATE TABLE IF NOT EXISTS brains (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        api_key TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        brain_id TEXT NOT NULL,
        content TEXT NOT NULL,
        metadata TEXT,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (brain_id) REFERENCES brains(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_memories_brain_id ON memories(brain_id);
      CREATE INDEX IF NOT EXISTS idx_memories_tags ON memories(tags);
    `);
    saveDb();
  }

  return db;
}

export function saveDb(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbPath, buffer);
  }
}

export const dbQuery = {
  run(sql: string, params?: unknown[]): void {
    const database = getDbSync();
    database.run(sql, params || []);
    saveDb();
  },

  get<T>(sql: string, params?: unknown[]): T | undefined {
    const database = getDbSync();
    const stmt = database.prepare(sql);
    stmt.bind(params || []);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row as T;
    }
    stmt.free();
    return undefined;
  },

  all<T>(sql: string, params?: unknown[]): T[] {
    const database = getDbSync();
    const results: T[] = [];
    const stmt = database.prepare(sql);
    stmt.bind(params || []);
    while (stmt.step()) {
      results.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return results;
  }
};

function getDbSync(): InstanceType<SqlJs['Database']> {
  if (!db) {
    throw new Error('Database not initialized. Call getDb() first.');
  }
  return db;
}

export { getDb };
export default { run: dbQuery.run, get: dbQuery.get, all: dbQuery.all };
