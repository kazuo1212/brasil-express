import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(__dirname, "..", "supabase", "migrations");

function getDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const password = process.env.SUPABASE_DB_PASSWORD;
  const ref = process.env.SUPABASE_PROJECT_REF ?? "ntkmllihnippfztcuuco";

  if (!password) {
    throw new Error(
      "Defina DATABASE_URL ou SUPABASE_DB_PASSWORD no .env.local (senha em Supabase → Settings → Database)",
    );
  }

  return `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`;
}

async function ensureMigrationsTable(client) {
  await client.query(`
    create table if not exists public.schema_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `);
}

async function isApplied(client, filename) {
  const { rows } = await client.query(
    "select 1 from public.schema_migrations where filename = $1",
    [filename],
  );
  return rows.length > 0;
}

async function applyMigration(client, filename, sql) {
  await client.query("begin");
  try {
    await client.query(sql);
    await client.query(
      "insert into public.schema_migrations (filename) values ($1)",
      [filename],
    );
    await client.query("commit");
    console.log(`✓ ${filename}`);
  } catch (error) {
    await client.query("rollback");
    throw error;
  }
}

async function main() {
  const url = getDatabaseUrl();
  const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });

  await client.connect();
  await ensureMigrationsTable(client);

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (await isApplied(client, file)) {
      console.log(`→ ${file} (já aplicada)`);
      continue;
    }

    const sql = readFileSync(join(migrationsDir, file), "utf8");
    await applyMigration(client, file, sql);
  }

  await client.end();
  console.log("Migrations concluídas.");
}

main().catch((error) => {
  console.error("Erro:", error.message);
  process.exit(1);
});
