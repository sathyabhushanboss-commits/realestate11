import fs from 'fs'
import os from 'os'
import path from 'path'
import Database from 'better-sqlite3'

// SQLite: the whole database is one file on the server's disk (default: storage/data.db,
// next to uploaded media). Tables are created on first use, so there is no setup step.
// Back up the site by copying the storage/ folder.

const NOW = `(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    phone         TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at    TEXT NOT NULL DEFAULT ${NOW},
    updated_at    TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE TABLE IF NOT EXISTS properties (
    id               TEXT PRIMARY KEY,
    company          TEXT NOT NULL DEFAULT 'real-estate',
    listing_for      TEXT NOT NULL DEFAULT 'sale',
    title            TEXT NOT NULL,
    location         TEXT NOT NULL,
    price            TEXT NOT NULL,
    property_type    TEXT NOT NULL DEFAULT '',
    measurement      TEXT NOT NULL DEFAULT '',
    bedrooms         TEXT NOT NULL DEFAULT '',
    bathrooms        TEXT NOT NULL DEFAULT '',
    balconies        TEXT NOT NULL DEFAULT '',
    security_deposit TEXT NOT NULL DEFAULT '',
    year             TEXT NOT NULL DEFAULT '',
    description      TEXT NOT NULL DEFAULT '',
    features         TEXT NOT NULL DEFAULT '[]', -- JSON array
    images           TEXT NOT NULL DEFAULT '[]', -- JSON array
    videos           TEXT NOT NULL DEFAULT '[]', -- JSON array
    status           TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'sold')),
    featured         INTEGER NOT NULL DEFAULT 0,
    created_at       TEXT NOT NULL DEFAULT ${NOW},
    updated_at       TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE TABLE IF NOT EXISTS favorites (
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    created_at  TEXT NOT NULL DEFAULT ${NOW},
    PRIMARY KEY (user_id, property_id)
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id             TEXT PRIMARY KEY,
    user_id        TEXT REFERENCES users(id) ON DELETE SET NULL,
    property_id    TEXT REFERENCES properties(id) ON DELETE SET NULL,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL DEFAULT '',
    phone          TEXT NOT NULL,
    message        TEXT NOT NULL DEFAULT '',
    type           TEXT NOT NULL DEFAULT 'enquiry' CHECK (type IN ('enquiry', 'site-visit', 'contact')),
    preferred_date TEXT NOT NULL DEFAULT '',
    status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
    created_at     TEXT NOT NULL DEFAULT ${NOW},
    updated_at     TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX IF NOT EXISTS enquiries_user_idx ON enquiries (user_id);
  CREATE TABLE IF NOT EXISTS companies (
    slug        TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    tagline     TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    highlights  TEXT NOT NULL DEFAULT '[]', -- JSON array
    images      TEXT NOT NULL DEFAULT '[]', -- JSON array
    videos      TEXT NOT NULL DEFAULT '[]', -- JSON array
    price_list  TEXT NOT NULL DEFAULT '[]', -- JSON array of price rows
    price_note  TEXT NOT NULL DEFAULT '',
    updated_at  TEXT NOT NULL DEFAULT ${NOW}
  );
`

// Rows come back as plain objects; JSON array columns are decoded with list()/json()
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>

export interface Sql {
  // Tagged template: sql`SELECT * FROM users WHERE id = ${id}` (values are bound, never spliced)
  (strings: TemplateStringsArray, ...values: unknown[]): Row[]
  // Built-up SQL with numbered placeholders: sql.query('... WHERE a = $1 OR b = $1', [value])
  query(text: string, params?: unknown[]): Row[]
}

// Brings databases created before listings belonged to a company up to date, keeping every row
function migrate(conn: Database.Database) {
  const columns = conn.prepare('PRAGMA table_info(properties)').all() as { name: string }[]
  if (columns.some((c) => c.name === 'company')) return
  conn.exec(`
    ALTER TABLE properties ADD COLUMN company TEXT NOT NULL DEFAULT 'real-estate';
    ALTER TABLE properties ADD COLUMN listing_for TEXT NOT NULL DEFAULT 'sale';
    UPDATE properties SET listing_for = 'rent' WHERE property_type LIKE '%rent%';
    UPDATE properties SET company = 'developers' WHERE property_type = 'Residential Plot';
  `)
}

// SQLite can't bind booleans, dates, arrays or objects directly
function bindable(value: unknown) {
  if (value === undefined) return null
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value) || (value !== null && typeof value === 'object')) return JSON.stringify(value)
  return value
}

function open() {
  // On Vercel the app folder is read-only, so use its temp folder. Pages then work, but anything
  // saved there is lost whenever Vercel restarts the server (bookings still arrive by email).
  const fallback = process.env.VERCEL
    ? path.join(os.tmpdir(), 'ruby-estates.db')
    : path.join(process.cwd(), 'storage', 'data.db')
  const file = path.resolve(process.env.DATABASE_PATH || fallback)
  fs.mkdirSync(path.dirname(file), { recursive: true })

  const conn = new Database(file)
  conn.pragma('journal_mode = WAL') // readers don't block the writer
  conn.pragma('busy_timeout = 5000') // wait instead of failing if another process is writing
  conn.pragma('foreign_keys = ON')
  // Same ISO format as the column defaults, so timestamps compare correctly as text
  conn.function('now', () => new Date().toISOString())
  conn.transaction(() => {
    conn.exec(SCHEMA)
    migrate(conn)
  }).immediate()

  const run = (text: string, params: unknown[]): Row[] => {
    const statement = conn.prepare(text)
    const bound = params.map(bindable)
    if (statement.reader) return statement.all(...bound) as Row[]
    statement.run(...bound)
    return []
  }

  const sql = ((strings: TemplateStringsArray, ...values: unknown[]) =>
    run(strings.join('?'), values)) as Sql
  // Numbered $1, $2 placeholders -> plain ? with values in order of appearance
  // (so the same $n may be used more than once in a query)
  sql.query = (text, params = []) => {
    const ordered: unknown[] = []
    const converted = text.replace(/\$(\d+)/g, (_, n: string) => {
      ordered.push(params[Number(n) - 1])
      return '?'
    })
    return run(converted, ordered)
  }
  return sql
}

const globalForDb = globalThis as unknown as { sqliteV2?: Sql }

// Kept async so callers don't change if the database ever moves off this machine
export async function db(): Promise<Sql> {
  // Bump the name when the schema changes so a running dev server reopens and migrates
  globalForDb.sqliteV2 ??= open()
  return globalForDb.sqliteV2
}

export const iso = (value: unknown) => new Date((value as string | Date | null) ?? 0).toISOString()

// Decode a JSON array column
export function list<T = string>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (typeof value !== 'string' || !value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// IDs are UUIDs; anything else can't match a row, so reject it before querying
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function isId(value: string) {
  return UUID.test(value)
}
