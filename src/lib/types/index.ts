// AI Ecosystem - Resource Types
export type ResourceType = "agent" | "skill" | "mcp_tool" | "model" | "project" | "tool" | "space";
export type ResourceCategory = "AI Agents" | "LLM Models" | "Developer Tools" | "Infrastructure" | "Open Source" | "Learning & Research";
export interface AISummary {
  summary_cn: string;
  highlights: string[];
  use_cases: string[];
  tech_stack: string[];
  difficulty: "easy" | "medium" | "hard";
  recommended_for: string[];
}
export interface Resource {
  id: string;
  slug: string;
  type: ResourceType;
  title: string;
  short_description: string;
  description?: string;
  ai_summary?: AISummary;
  category: string;
  tags: string[];
  github_url?: string;
  website_url?: string;
  stars?: number;
  forks?: number;
  downloads?: number;
  platforms?: string[];
  deployment_methods?: string[];
  pricing?: "free" | "freemium" | "paid";
  trending_score: number;
  quality_score?: number;
  is_featured?: boolean;
  created_at: string;
  updated_at: string;
  source: string;
  source_id: string;
}
export interface SearchResult {
  resource: Resource;
  score: number;
  match_type: "semantic" | "keyword" | "hybrid";
}
export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total: number;
  page: number;
  page_size: number;
  facets: { types: Record<string, number>; categories: Record<string, number>; tags: Record<string, number>; };
  processing_time_ms: number;
}
export interface SearchFilters {
  type?: ResourceType | ResourceType[];
  category?: string;
  tags?: string[];
  pricing?: "free" | "freemium" | "paid";
}
