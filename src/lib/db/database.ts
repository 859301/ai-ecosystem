// Database Service
// SQLite-based database with FTS5 for full-text search

import Database from 'better-sqlite3';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';

// Database file path
const DB_PATH = path.join(process.cwd(), 'data', 'ai-ecosystem.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

// Initialize schema
export function initDb(): void {
  const database = getDb();
  const schemaPath = path.join(__dirname, 'schema.sql');
  
  if (fs.existsSync(schemaPath)) {
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    database.exec(schema);
    console.log('Database initialized');
  }
}

// Resource operations
export interface DbResource {
  id: string;
  slug: string;
  type: string;
  title: string;
  short_description: string | null;
  full_description: string | null;
  ai_summary_zh: string | null;
  short_description_zh: string | null;
  logo_url: string | null;
  banner_url: string | null;
  screenshots: string | null;
  category: string;
  sub_category: string | null;
  tags: string | null;
  auto_tags: string | null;
  github_url: string | null;
  website_url: string | null;
  documentation_url: string | null;
  demo_url: string | null;
  stars: number;
  forks: number;
  watchers: number;
  issues: number;
  license: string | null;
  primary_language: string | null;
  platforms: string | null;
  deployment_methods: string | null;
  pricing_model: string;
  trending_score: number;
  trending_weekly: number;
  trending_monthly: number;
  trending_rank: number | null;
  last_commit_at: string | null;
  last_release_at: string | null;
  last_activity_at: string | null;
  created_at: string;
  updated_at: string;
  source: string;
  source_id: string | null;
  is_featured: number;
  is_verified: number;
  is_deprecated: number;
  is_hidden: number;
}

// Parse JSON fields from database
function parseResource(row: any): any {
  if (!row) return null;
  return {
    ...row,
    screenshots: row.screenshots ? JSON.parse(row.screenshots) : [],
    tags: row.tags ? JSON.parse(row.tags) : [],
    auto_tags: row.auto_tags ? JSON.parse(row.auto_tags) : [],
    platforms: row.platforms ? JSON.parse(row.platforms) : [],
    deployment_methods: row.deployment_methods ? JSON.parse(row.deployment_methods) : [],
    ai_summary: row.ai_summary_zh ? JSON.parse(row.ai_summary_zh) : null,
  };
}

// Insert or update resource
export function upsertResource(resource: Partial<DbResource>): string {
  const database = getDb();
  const now = new Date().toISOString();
  
  const id = (resource.id || uuidv4()) as string;
  
  const allFields = [
    'id', 'slug', 'type', 'title', 'short_description', 'full_description',
    'ai_summary_zh', 'short_description_zh', 'logo_url', 'banner_url',
    'screenshots', 'category', 'sub_category', 'tags', 'auto_tags',
    'github_url', 'website_url', 'documentation_url', 'demo_url',
    'stars', 'forks', 'watchers', 'issues', 'license', 'primary_language',
    'platforms', 'deployment_methods', 'pricing_model',
    'trending_score', 'trending_weekly', 'trending_monthly', 'trending_rank',
    'last_commit_at', 'last_release_at', 'last_activity_at',
    'created_at', 'updated_at', 'source', 'source_id',
    'is_featured', 'is_verified', 'is_deprecated', 'is_hidden'
  ];
  
  const values: any[] = [];
  for (const field of allFields) {
    let val: any = (resource as any)[field];
    // Handle undefined
    if (val === undefined) val = null;
    // Handle JSON fields
    if (['screenshots', 'tags', 'auto_tags', 'platforms', 'deployment_methods'].includes(field)) {
      val = (val && Array.isArray(val)) ? JSON.stringify(val) : null;
    }
    // Handle AI summary
    if (field === 'ai_summary_zh' && val) {
      val = typeof val === 'string' ? val : JSON.stringify(val);
    }
    // Ensure we never have undefined
    if (val === undefined) val = null;
    values.push(val);
  }
  
  const placeholders = allFields.map(() => '?').join(', ');
  const sql = `INSERT OR REPLACE INTO resources (${allFields.join(', ')}) VALUES (${placeholders})`;
  database.prepare(sql).run(...values);
  
  return id;
}

// Search resources with FTS5
export function searchResources(query: string, options: {
  type?: string;
  category?: string;
  limit?: number;
  offset?: number;
} = {}): { resources: any[]; total: number } {
  const database = getDb();
  const { type, category, limit = 20, offset = 0 } = options;
  
  let sql = `
    SELECT r.*, 
           bm25(resources_fts) as rank
    FROM resources_fts fts
    JOIN resources r ON fts.rowid = r.rowid
    WHERE resources_fts MATCH ?
    AND r.is_hidden = 0
  `;
  
  const params: any[] = [query];
  
  if (type) {
    sql += ' AND r.type = ?';
    params.push(type);
  }
  
  if (category) {
    sql += ' AND r.category = ?';
    params.push(category);
  }
  
  // Get total count
  let countSql = `SELECT COUNT(*) as count FROM resources_fts fts JOIN resources r ON fts.rowid = r.rowid WHERE resources_fts MATCH ? AND r.is_hidden = 0`;
  const countParams: any[] = [query];
  if (type) {
    countSql += ' AND r.type = ?';
    countParams.push(type);
  }
  if (category) {
    countSql += ' AND r.category = ?';
    countParams.push(category);
  }
  const totalResult = database.prepare(countSql).get(...countParams) as { count: number };
  const total = totalResult?.count || 0;
  
  // Add ordering and pagination
  sql += ' ORDER BY rank LIMIT ? OFFSET ?';
  const allParams = [...params, limit, offset];
  const rows = database.prepare(sql).all(...allParams);
  
  return {
    resources: rows.map(parseResource),
    total
  };
}

// Get resources by type
export function getResourcesByType(type: string, limit = 20, offset = 0): { resources: any[]; total: number } {
  const database = getDb();
  
  const total = database.prepare('SELECT COUNT(*) as count FROM resources WHERE type = ? AND is_hidden = 0').get(type) as { count: number };
  const rows = database.prepare('SELECT * FROM resources WHERE type = ? AND is_hidden = 0 ORDER BY trending_score DESC LIMIT ? OFFSET ?').all(type, limit, offset);
  
  return {
    resources: rows.map(parseResource),
    total: total?.count || 0
  };
}

// Get trending resources
export function getTrendingResources(limit = 20): any[] {
  const database = getDb();
  const rows = database.prepare('SELECT * FROM resources WHERE is_hidden = 0 ORDER BY trending_score DESC LIMIT ?').all(limit);
  return rows.map(parseResource);
}

// Get resource by slug
export function getResourceBySlug(slug: string): any | null {
  const database = getDb();
  const row = database.prepare('SELECT * FROM resources WHERE slug = ? AND is_hidden = 0').get(slug);
  return row ? parseResource(row) : null;
}

// Get categories with counts
export function getCategories(): any[] {
  const database = getDb();
  const rows = database.prepare(`
    SELECT category, COUNT(*) as count 
    FROM resources 
    WHERE is_hidden = 0 
    GROUP BY category 
    ORDER BY count DESC
  `).all();
  return rows;
}

// Get resource count by type
export function getResourceCounts(): { type: string; count: number }[] {
  const database = getDb();
  return database.prepare('SELECT type, COUNT(*) as count FROM resources WHERE is_hidden = 0 GROUP BY type').all() as { type: string; count: number }[];
}

// Close database
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}