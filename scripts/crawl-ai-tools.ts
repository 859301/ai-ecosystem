// AI Tools Crawler Script
// Fetches trending AI tool repositories from GitHub API

import axios from 'axios';
import fs from 'fs';
import path from 'path';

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

export interface AITool {
  id: string;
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
  category: string;
}

interface AIToolsData {
  tools: AITool[];
  categories: string[];
  totalCount: number;
  categoryCount: number;
  crawledAt: string;
}

// AI-related keywords for filtering
const AI_KEYWORDS = [
  'ai', 'llm', 'gpt', 'claude', 'openai', 'anthropic', 'langchain', 
  'langsmith', 'vector', 'embedding', 'rag', 'retrieval', 'agent',
  'autonomous', 'chatbot', 'conversation', 'nlp', 'ml', 'machine-learning',
  'deep-learning', 'neural', 'transformer', 'diffusion', 'stable-diffusion',
  'image-generation', 'text-generation', 'ollama', 'vllm', 'lightllm',
  'qwen', 'mistral', 'llama', 'gemini', 'copilot', 'cursor', 'devin',
  'productivity', 'automation', 'no-code', 'low-code', 'workflow',
  'assistant', 'bot', 'copilot', 'coder', 'coding', 'programming'
];

function categorizeRepo(repo: GitHubRepo): string {
  const topics = repo.topics.map(t => t.toLowerCase());
  const description = (repo.description || '').toLowerCase();
  const name = repo.name.toLowerCase();

  // Check for AI Agent related
  if (topics.some(t => t.includes('agent')) || 
      description.includes('agent') || name.includes('agent')) {
    return 'AI Agent';
  }
  
  // Check for LLM / Language Model
  if (topics.some(t => t.includes('llm') || t.includes('language-model') || t.includes('gpt')) ||
      description.includes('llm') || name.includes('llm')) {
    return 'LLM';
  }

  // Check for Embedding / Vector
  if (topics.some(t => t.includes('embedding') || t.includes('vector') || t.includes('rag')) ||
      description.includes('embedding') || name.includes('vector')) {
    return 'Embedding';
  }

  // Check for AI Coding
  if (topics.some(t => t.includes('copilot') || t.includes('coding') || t.includes('devin')) ||
      description.includes('ai coding') || name.includes('cursor')) {
    return 'AI Coding';
  }

  // Check for Image/Video Generation
  if (topics.some(t => t.includes('diffusion') || t.includes('stable-diffusion') || t.includes('image-generation')) ||
      description.includes('diffusion') || name.includes('diffusion')) {
    return 'Image Generation';
  }

  // Check for Productivity/No-Code
  if (topics.some(t => t.includes('productivity') || t.includes('automation') || t.includes('no-code') || t.includes('workflow')) ||
      description.includes('automation') || name.includes('automation')) {
    return 'Productivity';
  }

  // Default to AI Tools
  return 'AI Tools';
}

async function fetchGitHubAIRepos(): Promise<GitHubRepo[]> {
  const allRepos: GitHubRepo[] = [];
  
  // Search queries for AI tools
  const queries = [
    'ai tools stars:>100 pushed:>2024-01-01',
    'llm stars:>500 pushed:>2024-01-01', 
    'langchain stars:>100 pushed:>2024-01-01',
    'rag stars:>100 pushed:>2024-01-01',
    'ai agent stars:>100 pushed:>2024-01-01',
    'cursor copilot stars:>50 pushed:>2024-01-01',
    'automation ai stars:>100 pushed:>2024-01-01',
    'productivity ai stars:>100 pushed:>2024-01-01'
  ];

  for (const query of queries) {
    try {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=30`;
      console.log(`Fetching: ${query}`);
      
      const response = await axios.get(url, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'AI-Ecosystem-Crawler'
        },
        timeout: 30000
      });

      const repos = response.data.items as GitHubRepo[];
      allRepos.push(...repos);
      
      // Rate limiting - be nice to GitHub API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to fetch query "${query}":`, error);
    }
  }

  // Deduplicate by id
  const uniqueRepos = Array.from(new Map(allRepos.map(r => [r.id, r])).values());
  
  return uniqueRepos;
}

function filterAITools(repos: GitHubRepo[]): GitHubRepo[] {
  return repos.filter(repo => {
    const topics = repo.topics.map(t => t.toLowerCase());
    const description = (repo.description || '').toLowerCase();
    const name = repo.name.toLowerCase();
    
    const combined = [...topics, description, name].join(' ');
    
    // Check if any AI keyword matches
    return AI_KEYWORDS.some(keyword => combined.includes(keyword));
  });
}

export async function crawlAITools(): Promise<AIToolsData> {
  console.log('Starting AI Tools crawl...');
  
  const allRepos = await fetchGitHubAIRepos();
  console.log(`Found ${allRepos.length} total repos`);
  
  const aiRepos = filterAITools(allRepos);
  console.log(`Filtered to ${aiRepos.length} AI-related repos`);

  const tools: AITool[] = aiRepos.map(repo => ({
    id: `github-${repo.id}`,
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description || '',
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    license: repo.license?.spdx_id || null,
    url: repo.html_url,
    topics: repo.topics || [],
    pushedAt: repo.pushed_at,
    updatedAt: repo.updated_at,
    createdAt: repo.created_at,
    category: categorizeRepo(repo)
  }));

  // Sort by stars
  tools.sort((a, b) => b.stars - a.stars);

  // Extract unique categories
  const categories = [...new Set(tools.map(t => t.category))].sort();

  const data: AIToolsData = {
    tools,
    categories,
    totalCount: tools.length,
    categoryCount: categories.length,
    crawledAt: new Date().toISOString()
  };

  return data;
}

// Run if called directly
async function main() {
  const data = await crawlAITools();
  
  const outputPath = path.join(process.cwd(), 'src', 'data', 'ai-tools.json');
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  console.log(`Saved ${data.tools.length} AI tools to ${outputPath}`);
}

main().catch(console.error);
