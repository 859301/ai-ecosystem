// GitHub Trending Crawler
// Fetches trending repositories from GitHub

import axios from 'axios';
import { upsertResource } from '../database';
import { v4 as uuidv4 } from 'uuid';

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  license: { spdx_id: string } | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  url: string;
  html_url: string;
}

interface TrendingRepo {
  name: string;
  description: string;
  stars: number;
  forks: number;
  language: string | null;
  license: string | null;
  url: string;
  topics: string[];
  pushed_at: string;
  updated_at: string;
  created_at: string;
}

async function fetchGitHubTrending(language: string = ''): Promise<TrendingRepo[]> {
  const url = language 
    ? `https://api.github.com/search/repositories?q=stars:>100+created:>2023-01-01&sort=stars&order=desc&per_page=30`
    : `https://api.github.com/search/repositories?q=stars:>1000+created:>2024-01-01&sort=stars&order=desc&per_page=50`;
  
  try {
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'AI-Ecosystem-Crawler'
      },
      timeout: 30000
    });
    
    const repos = response.data.items as GitHubRepo[];
    
    return repos.map(repo => ({
      name: repo.full_name,
      description: repo.description || '',
      stars: repo.stars,
      forks: repo.forks,
      language: repo.language,
      license: repo.license?.spdx_id || null,
      url: repo.html_url,
      topics: repo.topics || [],
      pushed_at: repo.pushed_at,
      updated_at: repo.updated_at,
      created_at: repo.created_at
    }));
  } catch (error) {
    console.error('GitHub API error:', error);
    return [];
  }
}

export async function crawlGitHub(): Promise<{ added: number; updated: number; errors: string[] }> {
  const result = { added: 0, updated: 0, errors: [] as string[] };
  
  try {
    console.log('Crawling GitHub trending...');
    const repos = await fetchGitHubTrending();
    console.log(`Found ${repos.length} repositories`);
    
    for (const repo of repos) {
      try {
        // Parse owner/repo from full name
        const parts = repo.name.split('/');
        const owner = parts[0];
        const name = parts[1];
        
        // Determine category based on topics or language
        let category = 'Open Source';
        if (repo.topics.some(t => t.includes('llm') || t.includes('language-model'))) {
          category = 'AI Models';
        } else if (repo.topics.some(t => t.includes('agent') || t.includes('autonomous'))) {
          category = 'AI Agent';
        } else if (repo.topics.some(t => t.includes('rag') || t.includes('embedding'))) {
          category = 'Developer Tools';
        }
        
        const resourceId = upsertResource({
          id: `github-${repo.name.replace('/', '-')}`,
          slug: name,
          type: 'project',
          title: name,
          short_description: repo.description.substring(0, 200),
          full_description: repo.description,
          logo_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
          category,
          sub_category: null,
          tags: JSON.stringify(repo.topics.slice(0, 10)),
          auto_tags: JSON.stringify(['GitHub Trending', 'AI']),
          github_url: repo.url,
          website_url: null,
          documentation_url: null,
          demo_url: null,
          stars: repo.stars,
          forks: repo.forks,
          watchers: 0,
          issues: 0,
          license: repo.license,
          primary_language: repo.language,
          platforms: JSON.stringify(['web', 'api']),
          deployment_methods: JSON.stringify(['docker', 'source']),
          pricing_model: 'open_source',
          trending_score: repo.stars / 1000,
          trending_weekly: repo.stars / 1000,
          trending_monthly: repo.stars / 1000,
          trending_rank: null,
          last_commit_at: repo.pushed_at,
          last_release_at: null,
          last_activity_at: repo.updated_at,
          created_at: repo.created_at,
          updated_at: new Date().toISOString(),
          source: 'github',
          source_id: repo.name,
          is_featured: 0,
          is_verified: 0,
          is_deprecated: 0,
          is_hidden: 0
        });
        
        result.added++;
      } catch (err) {
        result.errors.push(`Failed to insert ${repo.name}: ${err}`);
      }
    }
    
    console.log(`GitHub crawl complete: ${result.added} added`);
  } catch (error) {
    result.errors.push(`GitHub crawl failed: ${error}`);
  }
  
  return result;
}