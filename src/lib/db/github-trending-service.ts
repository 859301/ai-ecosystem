// GitHub Trending Data Service
import githubTrendingData from '@/data/github-trending.json';

export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  language: string | null;
  license: string | null;
  url: string;
  topics: string[];
  pushedAt: string;
  updatedAt: string;
  createdAt: string;
}

export interface GitHubTrendingData {
  repositories: GitHubRepo[];
  crawledAt: string;
  totalCount: number;
}

// Language colors (simplified version)
const LANGUAGE_COLORS: Record<string, string> = {
  'TypeScript': '#3178c6',
  'JavaScript': '#f7df1e',
  'Python': '#3572A5',
  'Rust': '#dea584',
  'Go': '#00ADD8',
  'Java': '#b07219',
  'C++': '#f34b7d',
  'C': '#555555',
  'Ruby': '#701516',
  'PHP': '#4F5D95',
  'Swift': '#F05138',
  'Kotlin': '#A97BFF',
  'Dart': '#00B4AB',
  'Shell': '#89e051',
  'HTML': '#e34c26',
  'CSS': '#563d7c',
  'Vue': '#41b883',
  'Jupyter Notebook': '#DA5B0B',
};

// Get all repositories
export function getAllRepos(): GitHubRepo[] {
  return (githubTrendingData as GitHubTrendingData).repositories;
}

// Get trending repositories (sorted by stars)
export function getTrendingRepos(limit = 50): GitHubRepo[] {
  return getAllRepos()
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

// Get repositories by language
export function getReposByLanguage(language: string): GitHubRepo[] {
  return getAllRepos().filter(
    repo => repo.language?.toLowerCase() === language.toLowerCase()
  );
}

// Get all unique languages
export function getAllLanguages(): { name: string; count: number; color: string }[] {
  const languageMap = new Map<string, number>();
  
  getAllRepos().forEach(repo => {
    if (repo.language) {
      languageMap.set(repo.language, (languageMap.get(repo.language) || 0) + 1);
    }
  });
  
  return Array.from(languageMap.entries())
    .map(([name, count]) => ({
      name,
      count,
      color: LANGUAGE_COLORS[name] || '#8b949e'
    }))
    .sort((a, b) => b.count - a.count);
}

// Get language color
export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] || '#8b949e';
}

// Get statistics
export function getTrendingStats() {
  const repos = getAllRepos();
  const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks, 0);
  const languages = getAllLanguages();
  
  return {
    totalCount: repos.length,
    totalStars,
    totalForks,
    languageCount: languages.length,
    crawledAt: (githubTrendingData as GitHubTrendingData).crawledAt,
    topLanguage: languages[0]?.name || null,
    avgStars: Math.round(totalStars / repos.length),
    avgForks: Math.round(totalForks / repos.length),
  };
}

// Search repositories
export function searchRepos(query: string): GitHubRepo[] {
  const q = query.toLowerCase();
  return getAllRepos().filter(repo =>
    repo.name.toLowerCase().includes(q) ||
    repo.fullName.toLowerCase().includes(q) ||
    repo.description.toLowerCase().includes(q) ||
    repo.topics.some(t => t.toLowerCase().includes(q)) ||
    repo.language?.toLowerCase().includes(q)
  );
}

// Format number for display
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// Format date for display
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}
