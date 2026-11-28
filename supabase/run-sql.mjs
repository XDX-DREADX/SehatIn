// Eksekusi file SQL ke cloud Supabase via Management API:
//   node supabase/run-sql.mjs supabase/seed.sql
// Membutuhkan SUPABASE_ACCESS_TOKEN (environment variable atau .env.local).
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PROJECT_REF = 'uqssjjbyeljkdlgzqwoy';
const sqlPath = process.argv[2];

if (!sqlPath) {
  console.error('Usage: node supabase/run-sql.mjs <path-to-sql-file>');
  process.exit(1);
}

let token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  const envLocalPath = resolve(process.cwd(), '.env.local');
  if (existsSync(envLocalPath)) {
    const lines = readFileSync(envLocalPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq !== -1 && trimmed.slice(0, eq).trim() === 'SUPABASE_ACCESS_TOKEN') {
        token = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        break;
      }
    }
  }
}

if (!token) {
  console.error(
    'SUPABASE_ACCESS_TOKEN tidak ditemukan di environment atau .env.local.'
  );
  process.exit(1);
}

const fullSqlPath = resolve(process.cwd(), sqlPath);
const query = readFileSync(fullSqlPath, 'utf8');

const res = await fetch(
  `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  }
);

const bodyText = await res.text();
if (!res.ok) {
  console.error(`HTTP ${res.status} ${res.statusText}:\n${bodyText}`);
  process.exit(1);
}

try {
  console.log(JSON.stringify(JSON.parse(bodyText), null, 2));
} catch {
  console.log(bodyText);
}
