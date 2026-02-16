declare module 'sql.js' {
  export class Database {
    run(sql: string, params?: unknown[]): void;
    exec(sql: string): void;
    prepare(sql: string): Statement;
    export(): Uint8Array;
  }

  export class Statement {
    bind(params: unknown[]): boolean;
    step(): boolean;
    get(params: unknown[]): unknown[];
    getAsObject(): Record<string, unknown>;
    free(): void;
  }

  export function initSqlJs(config?: { locateFile: (file: string) => string }): Promise<{ Database: typeof Database }>;
}
