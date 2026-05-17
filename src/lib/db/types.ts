// AI 生态平台 - 统一类型定义
// Version: 1.0.0

export type ResourceType = 
  | 'agent' 
  | 'skill' 
  | 'mcp_tool' 
  | 'model' 
  | 'project' 
  | 'workflow' 
  | 'tool' 
  | 'dataset';

export type PricingModel = 
  | 'free' 
  | 'freemium' 
  | 'paid' 
  | 'open_source' 
  | 'contact';

export type RelationType = 
  | 'similar' 
  | 'complementary' 
  | 'replacement' 
  | 'related' 
  | 'built_with' 
  | 'integrates_with';

export type DeploymentDifficulty = 'easy' | 'medium' | 'hard';

// Core Resource Interface
export interface Resource {
  id: string;
  slug: string;
  type: ResourceType;
  title: string;
  short_description: string | null;
  full_description: string | null;
  ai_summary: AISummary | null;
  logo_url: string | null;
  banner_url: string | null;
  screenshots: string[];
  category: string;
  sub_category: string | null;
  tags: string[];
  auto_tags: string[];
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
  platforms: string[];
  deployment_methods: string[];
  pricing_model: PricingModel;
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
  is_featured: boolean;
  is_verified: boolean;
  is_deprecated: boolean;
  is_hidden: boolean;
  related_resources?: ResourceRelation[];
}

// AI Summary Interface
export interface AISummary {
  description_zh: string;
  short_description_zh: string;
  highlights: string[];
  use_cases: UseCase[];
  technical: TechnicalInfo;
  deployment: DeploymentInfo;
  target_audience: TargetAudience;
  alternatives: Alternative[];
  meta: SEOMeta;
}

export interface UseCase {
  scenario: string;
  description: string;
  icon: string;
}

export interface TechnicalInfo {
  stack: string[];
  requirements: string[];
  limitations: string[];
}

export interface DeploymentInfo {
  difficulty: DeploymentDifficulty;
  estimated_time: string;
  prerequisites: string[];
  deployment_steps: string[];
}

export interface TargetAudience {
  personas: string[];
  exclude_personas: string[];
}

export interface Alternative {
  name: string;
  comparison: string;
}

export interface SEOMeta {
  title_zh: string;
  description_zh: string;
}

// Relation Interface
export interface ResourceRelation {
  id: string;
  source_id: string;
  target_id: string;
  relation_type: RelationType;
  weight: number;
  target: Resource;
}

// Category Interface
export interface Category {
  id: string;
  name: string;
  name_zh: string;
  description: string;
  icon: string;
  color: string;
  sub_categories: SubCategory[];
  resource_count?: number;
}

export interface SubCategory {
  id: string;
  name: string;
  name_zh: string;
  icon: string;
  resource_count?: number;
}

// Search Interfaces
export interface SearchResult {
  resource: Resource;
  score: number;
  highlights: string[];
  match_type: 'semantic' | 'keyword' | 'hybrid';
}

export interface SearchFilters {
  type?: ResourceType[];
  category?: string[];
  tags?: string[];
  tags_any?: string[];
  pricing_model?: PricingModel[];
  platforms?: string[];
  language?: string[];
  sort_by?: 'relevance' | 'stars' | 'trending' | 'newest' | 'name';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}
