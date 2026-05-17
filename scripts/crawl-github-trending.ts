// GitHub Trending Crawler Script
// Run: npx tsx scripts/crawl-github-trending.ts

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  license: { spdx_id: string } | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  html_url: string;
}

interface TrendingRepo {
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

interface GitHubTrendingData {
  repositories: TrendingRepo[];
  crawledAt: string;
  totalCount: number;
}

async function fetchGitHubTrending(): Promise<TrendingRepo[]> {
  const url = `https://api.github.com/search/repositories?q=stars:>100+created:>2024-01-01&sort=stars&order=desc&per_page=100`;
  
  try {
    console.log('Fetching GitHub trending repositories...');
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'AI-Ecosystem-Crawler'
      },
      timeout: 30000
    });
    
    const repos = response.data.items as GitHubRepo[];
    console.log(`Found ${repos.length} repositories`);
    
    return repos.map(repo => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || 'No description provided',
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      license: repo.license?.spdx_id || null,
      url: repo.html_url,
      topics: repo.topics || [],
      pushedAt: repo.pushed_at,
      updatedAt: repo.updated_at,
      createdAt: repo.created_at
    }));
  } catch (error) {
    console.error('GitHub API error:', error);
    return [];
  }
}

async function main() {
  console.log('Starting GitHub Trending crawl...');
  
  const repos = await fetchGitHubTrending();
  
  const data: GitHubTrendingData = {
    repositories: repos,
    crawledAt: new Date().toISOString(),
    totalCount: repos.length
  };
  
  const outputPath = path.join(process.cwd(), 'src/data/github-trending.json');
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  
  console.log(`Data saved to ${outputPath}`);
  console.log(`Total repositories: ${data.totalCount}`);
  console.log(`Crawled at: ${data.crawledAt}`);
  
  // Print top 10 by stars
  console.log('\nTop 10 repositories by stars:');
  repos.slice(0, 10).forEach((repo, i) => {
    console.log(`${i + 1}. ${repo.fullName} - ⭐ ${repo.stars.toLocaleString()} - ${repo.language || 'N/A'}`);
  });
}

main().catch(console.error);
