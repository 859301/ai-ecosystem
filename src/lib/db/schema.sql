-- AI Ecosystem Database Schema
-- SQLite with full-text search support

-- Resources table (main entity)
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('agent', 'skill', 'mcp_tool', 'model', 'project', 'tool', 'space', 'dataset')),
  title TEXT NOT NULL,
  short_description TEXT,
  full_description TEXT,
  ai_summary_zh TEXT,
  short_description_zh TEXT,
  logo_url TEXT,
  banner_url TEXT,
  screenshots TEXT, -- JSON array
  category TEXT NOT NULL,
  sub_category TEXT,
  tags TEXT, -- JSON array
  auto_tags TEXT, -- JSON array
  github_url TEXT,
  website_url TEXT,
  documentation_url TEXT,
  demo_url TEXT,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  watchers INTEGER DEFAULT 0,
  issues INTEGER DEFAULT 0,
  license TEXT,
  primary_language TEXT,
  platforms TEXT, -- JSON array
  deployment_methods TEXT, -- JSON array
  pricing_model TEXT CHECK (pricing_model IN ('free', 'freemium', 'paid', 'open_source', 'contact')),
  trending_score REAL DEFAULT 0,
  trending_weekly REAL DEFAULT 0,
  trending_monthly REAL DEFAULT 0,
  trending_rank INTEGER,
  last_commit_at TEXT,
  last_release_at TEXT,
  last_activity_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  source TEXT DEFAULT 'manual',
  source_id TEXT,
  is_featured INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  is_deprecated INTEGER DEFAULT 0,
  is_hidden INTEGER DEFAULT 0,
  
  -- Full-text search
  title_search TEXT,
  description_search TEXT,
  tags_search TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);
CREATE INDEX IF NOT EXISTS idx_resources_category ON resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_slug ON resources(slug);
CREATE INDEX IF NOT EXISTS idx_resources_trending ON resources(trending_score DESC);
CREATE INDEX IF NOT EXISTS idx_resources_stars ON resources(stars DESC);
CREATE INDEX IF NOT EXISTS idx_resources_source ON resources(source);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  name_zh TEXT,
  description TEXT,
  icon TEXT,
  color TEXT,
  resource_count INTEGER DEFAULT 0
);

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  name_zh TEXT,
  resource_count INTEGER DEFAULT 0
);

-- Resource relations table
CREATE TABLE IF NOT EXISTS resource_relations (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  relation_type TEXT CHECK (relation_type IN ('similar', 'complementary', 'replacement', 'related', 'built_with', 'integrates_with')),
  weight REAL DEFAULT 1.0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (source_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (target_id) REFERENCES resources(id) ON DELETE CASCADE,
  UNIQUE(source_id, target_id)
);

-- Embeddings table for semantic search
CREATE TABLE IF NOT EXISTS embeddings (
  id TEXT PRIMARY KEY,
  resource_id TEXT NOT NULL,
  embedding_model TEXT NOT NULL,
  embedding_vector TEXT NOT NULL, -- Base64 encoded or JSON
  chunk_text TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_embeddings_resource ON embeddings(resource_id);

-- Crawl history table
CREATE TABLE IF NOT EXISTS crawl_history (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  source_url TEXT,
  status TEXT CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  items_found INTEGER DEFAULT 0,
  items_added INTEGER DEFAULT 0,
  items_updated INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL
);

-- Users table (basic)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  UNIQUE(user_id, resource_id)
);

-- FTS5 virtual table for full-text search
CREATE VIRTUAL TABLE IF NOT EXISTS resources_fts USING fts5(
  title,
  short_description,
  full_description,
  tags,
  content='resources',
  content_rowid='rowid'
);

-- Triggers to keep FTS in sync
CREATE TRIGGER IF NOT EXISTS resources_ai AFTER INSERT ON resources BEGIN
  INSERT INTO resources_fts(rowid, title, short_description, full_description, tags)
  VALUES (NEW.rowid, NEW.title, NEW.short_description, NEW.full_description, NEW.tags);
END;

CREATE TRIGGER IF NOT EXISTS resources_ad AFTER DELETE ON resources BEGIN
  INSERT INTO resources_fts(resources_fts, rowid, title, short_description, full_description, tags)
  VALUES ('delete', OLD.rowid, OLD.title, OLD.short_description, OLD.full_description, OLD.tags);
END;

CREATE TRIGGER IF NOT EXISTS resources_au AFTER UPDATE ON resources BEGIN
  INSERT INTO resources_fts(resources_fts, rowid, title, short_description, full_description, tags)
  VALUES ('delete', OLD.rowid, OLD.title, OLD.short_description, OLD.full_description, OLD.tags);
  INSERT INTO resources_fts(rowid, title, short_description, full_description, tags)
  VALUES (NEW.rowid, NEW.title, NEW.short_description, NEW.full_description, NEW.tags);
END;