"use client";

// Search Page
// AI-powered semantic search with filters and facets

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SearchResponse, SearchResult, Resource, SearchFilters, ResourceType } from "@/lib/types";
import styles from "./page.module.css";

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debouncedValue;
}

function SearchPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery] = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState<SearchResponse["facets"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedType, setSelectedType] = useState<ResourceType | "">("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  
  // Fetch search results
  const fetchResults = useCallback(async (searchQuery: string, pageNum: number, filters: SearchFilters) => {
    setLoading(true);
    
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (filters.type) params.set("type", filters.type as string);
      if (filters.category) params.set("category", filters.category);
      params.set("page", pageNum.toString());
      params.set("pageSize", "12");
      
      const response = await fetch(`/api/search?${params.toString()}`);
      const data: SearchResponse = await response.json();
      
      setResults(data.results || []);
      setTotal(data.total || 0);
      setFacets(data.facets || null);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Initial load and query changes
  useEffect(() => {
    const filters: SearchFilters = {};
    if (selectedType) filters.type = selectedType;
    if (selectedCategory) filters.category = selectedCategory;
    
    fetchResults(debouncedQuery, page, filters);
  }, [debouncedQuery, page, selectedType, selectedCategory, fetchResults]);
  
  // Handle search input
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    router.push(`/search?${params.toString()}`);
  };
  
  // Handle filter changes
  const handleTypeFilter = (type: string) => {
    setSelectedType((type === selectedType ? "" : type) as ResourceType | "");
    setPage(1);
  };
  
  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category === selectedCategory ? "" : category);
    setPage(1);
  };
  
  const clearFilters = () => {
    setSelectedType("");
    setSelectedCategory("");
    setPage(1);
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.searchWrapper}>
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AI agents, models, tools..."
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchButton}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </button>
          </form>
        </div>
      </header>
      
      <div className={styles.content}>
        {/* Sidebar Filters */}
        <aside className={styles.sidebar}>
          <div className={styles.filterSection}>
            <h3 className={styles.filterTitle}>Type</h3>
            <div className={styles.filterList}>
              {facets?.types && Object.entries(facets.types).map(([type, count]) => (
                <button
                  key={type}
                  onClick={() => handleTypeFilter(type)}
                  className={`${styles.filterItem} ${selectedType === type ? styles.active : ""}`}
                >
                  <span>{type.replace("_", " ")}</span>
                  <span className={styles.count}>{count}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className={styles.filterSection}>
            <h3 className={styles.filterTitle}>Category</h3>
            <div className={styles.filterList}>
              {facets?.categories && Object.entries(facets.categories).map(([category, count]) => (
                <button
                  key={category}
                  onClick={() => handleCategoryFilter(category)}
                  className={`${styles.filterItem} ${selectedCategory === category ? styles.active : ""}`}
                >
                  <span>{category}</span>
                  <span className={styles.count}>{count}</span>
                </button>
              ))}
            </div>
          </div>
          
          {(selectedType || selectedCategory) && (
            <button onClick={clearFilters} className={styles.clearButton}>
              Clear Filters
            </button>
          )}
        </aside>
        
        {/* Results */}
        <main className={styles.main}>
          <div className={styles.resultsHeader}>
            <p className={styles.resultCount}>
              {total} results {query && `for "${query}"`}
            </p>
          </div>
          
          {loading ? (
            <div className={styles.loading}>
              <div className={styles.spinner} />
            </div>
          ) : results.length === 0 ? (
            <div className={styles.empty}>
              <p>No results found</p>
              <p className={styles.emptyHint}>Try different keywords or remove filters</p>
            </div>
          ) : (
            <>
              <div className={styles.resultsGrid}>
                {results.map(({ resource, score }) => (
                  <ResourceCard key={resource.id} resource={resource} score={score} />
                ))}
              </div>
              
              {/* Pagination */}
              {total > 12 && (
                <div className={styles.pagination}>
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={styles.pageButton}
                  >
                    Previous
                  </button>
                  <span className={styles.pageInfo}>
                    Page {page} of {Math.ceil(total / 12)}
                  </span>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= Math.ceil(total / 12)}
                    className={styles.pageButton}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Resource Card Component
function ResourceCard({ resource, score }: { resource: Resource; score: number }) {
  return (
    <a href={`/resource/${resource.type}/${resource.slug}`} className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardType}>{resource.type.replace("_", " ")}</span>
        {resource.is_featured && <span className={styles.featured}>Featured</span>}
      </div>
      
      <h3 className={styles.cardTitle}>{resource.title}</h3>
      <p className={styles.cardDescription}>{resource.short_description}</p>
      
      <div className={styles.cardMeta}>
        {resource.stars && (
          <span className={styles.metaItem}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            {resource.stars.toLocaleString()}
          </span>
        )}
        {resource.pricing && (
          <span className={`${styles.pricing} ${styles[resource.pricing]}`}>
            {resource.pricing}
          </span>
        )}
      </div>
      
      <div className={styles.cardTags}>
        {resource.tags.slice(0, 3).map(tag => (
          <span key={tag} className={styles.tag}>{tag}</span>
        ))}
      </div>
    </a>
  );
}

function SearchLoading() {
  return (
    <div className={styles.container}>
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Loading search...</p>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchPageInner />
    </Suspense>
  );
}
