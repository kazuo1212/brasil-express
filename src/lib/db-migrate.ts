import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

export interface MigrationStatus {
  applied: string[];
  pending: string[];
  ready: boolean;
}

export function buildDatabaseUrl(password: string, projectRef = "ntkmllihnippfztcuuco") {
  return `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres`;
}

export function getProjectRefFromEnv(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const match = url.match(/https:\/\/([^.]+)\.supabase\.co/);
  return match?.[1] ?? "ntkmllihnippfztcuuco";
}

function migrationsDir() {
  return join(process.cwd(), "supabase", "migrations");
}

export function listMigrationFiles(): string[] {
  return readdirSync(migrationsDir())
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

async function ensureMigrationsTable(client: pg.Client) {
  await client.query(`
    create table if not exists public.schema_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `);
}

export async function getMigrationStatus(
  connectionString: string,
): Promise<MigrationStatus> {
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  await ensureMigrationsTable(client);

  const files = listMigrationFiles();
  const { rows } = await client.query<{ filename: string }>(
    "select filename from public.schema_migrations",
  );
  const applied = new Set(rows.map((r) => r.filename));
  await client.end();

  const appliedList = files.filter((f) => applied.has(f));
  const pending = files.filter((f) => !applied.has(f));

  return {
    applied: appliedList,
    pending,
    ready: pending.length === 0,
  };
}

export async function runPendingMigrations(
  connectionString: string,
): Promise<{ applied: string[] }> {
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  await ensureMigrationsTable(client);

  const files = listMigrationFiles();
  const applied: string[] = [];

  for (const file of files) {
    const { rows } = await client.query(
      "select 1 from public.schema_migrations where filename = $1",
      [file],
    );
    if (rows.length > 0) continue;

    const sql = readFileSync(join(migrationsDir(), file), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query(
        "insert into public.schema_migrations (filename) values ($1)",
        [file],
      );
      await client.query("commit");
      applied.push(file);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }

  await client.end();
  return { applied };
}

export async function checkSchemaReady(): Promise<boolean> {
  const password = process.env.SUPABASE_DB_PASSWORD;
  const databaseUrl = process.env.DATABASE_URL;

  if (!password && !databaseUrl) {
    return false;
  }

  try {
    const url =
      databaseUrl ?? buildDatabaseUrl(password!, getProjectRefFromEnv());
    const status = await getMigrationStatus(url);
    return status.ready;
  } catch {
    return false;
  }
}
