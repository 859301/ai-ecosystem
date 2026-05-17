// AI Search System Types
// Supports semantic search, hybrid search, and reranking

export type SearchMode = "semantic" | "keyword" | "hybrid" | "vector";

export interface SearchQuery {
  q: string;
  mode?: SearchMode;
  filters?: SearchFilters;
  page?: number;
  page_size?: number;
  rerank?: boolean;
  suggest?: boolean;
}

export interface SearchFilters {
  type?: string | string[];
  category?: string | string[];
  tags?: string[];
  pricing?: ("free" | "freemium" | "paid")[];
  deployment?: string[];
  stars_min?: number;
  stars_max?: number;
  source?: string[];
  date_from?: string;
  date_to?: string;
}

export interface SearchSuggestion {
  text: string;
  type: "query" | "tag" | "category" | "resource";
  score?: number;
}

export interface SearchRanking {
  resource_id: string;
  original_score: number;
  reranked_score: number;
  rank_change: number;
}

export interface SearchAnalytics {
  query: string;
  total_results: number;
  top_click?: string;
  conversion_rate?: number;
}
