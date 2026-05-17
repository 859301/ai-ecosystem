// AI Ecosystem Daily Updater
// Run: npx tsx scripts/daily-update.ts
// Schedule: Run via cron job at 8:00 AM daily

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const PROJECT_ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(PROJECT_ROOT, 'src', 'data');
const GITHUB_TRENDING_FILE = path.join(DATA_DIR, 'github-trending.json');
const SKILLS_FILE = path.join(DATA_DIR, 'openclaw-skills.json');
const LOCAL_LLMS_FILE = path.join(DATA_DIR, 'local-llms.json');
const AI_TOOLS_FILE = path.join(DATA_DIR, 'ai-tools.json');

// GitHub API headers
const GH_HEADERS = {
  'Accept': 'application/vnd.github.v3+json',
  'User-Agent': 'AI-Ecosystem-Crawler'
};

// Colors for console output
const log = {
  info: (msg: string) => console.log(`\x1b[36m[INFO]\x1b[0m ${msg}`),
  success: (msg: string) => console.log(`\x1b[32m[SUCCESS]\x1b[0m ${msg}`),
  warn: (msg: string) => console.log(`\x1b[33m[WARN]\x1b[0m ${msg}`),
  error: (msg: string) => console.log(`\x1b[31m[ERROR]\x1b[0m ${msg}`)
};

// ==================== GitHub Trending ====================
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

async function crawlGitHubTrending(): Promise<number> {
  log.info('Crawling GitHub Trending...');
  
  try {
    // Search for AI repos sorted by stars
    const url = `https://api.github.com/search/repositories?q=stars:>1000+pushed:>2026-04-01&sort=stars&order=desc&per_page=100`;
    
    const response = await axios.get(url, {
      headers: GH_HEADERS,
      timeout: 30000
    });

    const repos = response.data.items.map((item: any) => ({
      id: item.id,
      name: item.name,
      fullName: item.full_name,
      description: item.description || '暂无描述',
      stars: item.stargazers_count,
      forks: item.forks_count,
      language: item.language,
      license: item.license?.spdx_id || null,
      url: item.html_url,
      topics: item.topics || [],
      pushedAt: item.pushed_at,
      updatedAt: item.updated_at,
      createdAt: item.created_at
    }));

    const data = {
      repositories: repos,
      crawledAt: new Date().toISOString(),
      totalCount: repos.length
    };

    fs.writeFileSync(GITHUB_TRENDING_FILE, JSON.stringify(data, null, 2));
    log.success(`GitHub Trending: ${repos.length} repos saved`);
    return repos.length;
  } catch (error: any) {
    log.error(`GitHub Trending failed: ${error.message}`);
    return 0;
  }
}

// ==================== OpenClaw Skills ====================
interface Skill {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  url: string;
  author: string;
  triggers: string[];
  version: string;
  lastUpdated: string;
}

async function crawlOpenClawSkills(): Promise<number> {
  log.info('Crawling OpenClaw Skills...');
  
  try {
    // Fetch from VoltAgent awesome list
    const url = 'https://raw.githubusercontent.com/VoltAgent/awesome-openclaw-skills/main/README.md';
    const response = await axios.get(url, { timeout: 30000 });
    
    const skills: Skill[] = [];
    const lines = response.data.split('\n');
    let currentCategory = 'General';
    
    // Parse the markdown to extract skills
    for (const line of lines) {
      // Match category headers
      const categoryMatch = line.match(/^##\s+(.+)/);
      if (categoryMatch) {
        currentCategory = categoryMatch[1];
        continue;
      }
      
      // Match skill entries like [Skill Name](url)
      const skillMatch = line.match(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/);
      if (skillMatch && !line.includes('#')) {
        const name = skillMatch[1].trim();
        const skillUrl = skillMatch[2];
        
        // Skip non-skill links
        if (name.toLowerCase().includes('http') || name.includes('awesome')) continue;
        
        // Extract author from URL if possible
        const authorMatch = skillUrl.match(/github\.com\/([^\/]+)/);
        const author = authorMatch ? authorMatch[1] : 'unknown';
        
        skills.push({
          id: name.toLowerCase().replace(/\s+/g, '-'),
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          description: `OpenClaw Skill: ${name}`,
          category: currentCategory,
          url: skillUrl,
          author,
          triggers: [],
          version: '1.0.0',
          lastUpdated: new Date().toISOString()
        });
      }
    }

    // Build proper categories with name, slug, count
    const categoryMap: Record<string, { name: string; slug: string; count: number }> = {};
    skills.forEach(skill => {
      const cat = skill.category;
      if (!categoryMap[cat]) {
        categoryMap[cat] = { name: cat, slug: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'), count: 0 };
      }
      categoryMap[cat].count++;
    });

    const data = {
      skills,
      categories: Object.values(categoryMap),
      totalCount: skills.length,
      categoryCount: Object.keys(categoryMap).length,
      crawledAt: new Date().toISOString()
    };

    fs.writeFileSync(SKILLS_FILE, JSON.stringify(data, null, 2));
    log.success(`OpenClaw Skills: ${skills.length} skills saved`);
    return skills.length;
  } catch (error: any) {
    log.error(`OpenClaw Skills failed: ${error.message}`);
    return 0;
  }
}

// ==================== Local LLMs ====================
interface LocalLLM {
  id: string;
  name: string;
  description: string;
  language: string;
  githubUrl: string;
  license: string;
  stars: number;
  tags: string[];
  lastUpdated: string;
}

async function crawlLocalLLMs(): Promise<number> {
  log.info('Crawling Local LLMs...');
  
  try {
    // Search for local LLM related repos
    const queries = [
      'ollama',
      'llama.cpp',
      'vllm',
      'ollama-web-ui',
      'open-webui',
      'localai'
    ];
    
    const llms: LocalLLM[] = [];
    
    for (const query of queries) {
      const url = `https://api.github.com/search/repositories?q=${query}+in:name&sort=stars&order=desc&per_page=5`;
      const response = await axios.get(url, { headers: GH_HEADERS, timeout: 15000 });
      
      for (const item of response.data.items) {
        // Check if already added
        if (llms.some(l => l.id === item.name.toLowerCase())) continue;
        
        llms.push({
          id: item.name.toLowerCase().replace(/\s+/g, '-'),
          name: item.name,
          description: item.description || '本地大模型相关工具',
          language: item.language || 'Go',
          githubUrl: item.html_url,
          license: item.license?.spdx_id || 'MIT',
          stars: item.stargazers_count,
          tags: [query],
          lastUpdated: new Date().toISOString()
        });
      }
    }

    // Sort by stars
    llms.sort((a, b) => b.stars - a.stars);

    // Build proper categories with name, slug, count
    const categoryMap: Record<string, { name: string; slug: string; count: number }> = {};
    llms.forEach(llm => {
      const cat = llm.tags[0] || 'Local LLM';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { name: cat, slug: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'), count: 0 };
      }
      categoryMap[cat].count++;
    });

    const data = {
      llms,
      categories: Object.values(categoryMap),
      totalCount: llms.length,
      crawledAt: new Date().toISOString(),
      sources: ['https://github.com']
    };

    fs.writeFileSync(LOCAL_LLMS_FILE, JSON.stringify(data, null, 2));
    log.success(`Local LLMs: ${llms.length} models saved`);
    return llms.length;
  } catch (error: any) {
    log.error(`Local LLMs failed: ${error.message}`);
    return 0;
  }
}

// ==================== AI Tools ====================
interface AITool {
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

async function crawlAITools(): Promise<number> {
  log.info('Crawling AI Tools...');
  
  try {
    // Popular AI tools across categories - using GitHub search
    const queries = ['cursor', 'claude', 'chatgpt', 'midjourney', 'runway', 'langchain'];
    const tools: AITool[] = [];
    
    for (const query of queries) {
      const url = `https://api.github.com/search/repositories?q=${query}+in:name&sort=stars&order=desc&per_page=1`;
      const response = await axios.get(url, { headers: GH_HEADERS, timeout: 15000 });
      
      if (response.data.items?.length > 0) {
        const item = response.data.items[0];
        const categoryMap: Record<string, string> = {
          'cursor': 'AI IDE',
          'claude': 'LLM',
          'chatgpt': 'LLM',
          'midjourney': 'Image Generation',
          'runway': 'Video',
          'langchain': 'Framework'
        };
        
        tools.push({
          id: item.name.toLowerCase(),
          name: item.name,
          fullName: item.full_name,
          description: item.description || `${item.name} - AI Tool`,
          stars: item.stargazers_count,
          forks: item.forks_count,
          language: item.language,
          license: item.license?.spdx_id || null,
          url: item.html_url,
          topics: item.topics || [],
          pushedAt: item.pushed_at,
          updatedAt: item.updated_at,
          createdAt: item.created_at,
          category: categoryMap[query.toLowerCase()] || 'AI Tools'
        });
      }
    }

    const categories = Array.from(new Set(tools.map(t => t.category))).sort();

    const data = {
      tools,
      categories,
      categoryCount: categories.length,
      totalCount: tools.length,
      crawledAt: new Date().toISOString()
    };

    fs.writeFileSync(AI_TOOLS_FILE, JSON.stringify(data, null, 2));
    log.success(`AI Tools: ${tools.length} tools saved`);
    return tools.length;
  } catch (error: any) {
    log.error(`AI Tools failed: ${error.message}`);
    return 0;
  }
}

// ==================== Fix Data Formats ====================
function fixDataFormats() {
  log.info('Fixing data formats...');
  
  // Fix local-llms.json if needed
  try {
    const llmsData = JSON.parse(fs.readFileSync(LOCAL_LLMS_FILE, 'utf8'));
    if (!llmsData.llms[0]?.fullName) {
      const categoryMap: Record<string, { name: string; slug: string; count: number }> = {};
      const newLLMs = llmsData.llms.map((l: any) => {
        const cat = l.tags?.[0] || 'Local LLM';
        if (!categoryMap[cat]) {
          categoryMap[cat] = { name: cat, slug: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'), count: 0 };
        }
        categoryMap[cat].count++;
        return {
          name: l.name,
          fullName: l.name,
          description: l.description,
          stars: l.stars || 0,
          forks: 0,
          language: l.language || 'Go',
          license: l.license || 'MIT',
          url: l.githubUrl || '',
          topics: l.tags || [],
          pushedAt: l.lastUpdated || new Date().toISOString(),
          createdAt: l.lastUpdated || new Date().toISOString(),
          category: l.tags?.[0] || 'Local LLM'
        };
      });
      fs.writeFileSync(LOCAL_LLMS_FILE, JSON.stringify({
        llms: newLLMs,
        categories: Object.values(categoryMap),
        totalCount: newLLMs.length,
        crawledAt: new Date().toISOString(),
        sources: ['https://github.com']
      }, null, 2));
      log.success('Fixed local-llms.json');
    }
  } catch (e) {}
  
  // Fix ai-tools.json if needed
  try {
    const toolsData = JSON.parse(fs.readFileSync(AI_TOOLS_FILE, 'utf8'));
    if (toolsData.tools && !toolsData.tools[0]?.fullName) {
      const newTools = toolsData.tools.map((t: any) => ({
        id: t.id || t.name.toLowerCase(),
        name: t.name,
        fullName: t.name,
        description: t.description,
        stars: t.stars || 0,
        forks: t.forks || 0,
        language: t.language || null,
        license: t.license || null,
        url: t.url || '',
        topics: t.topics || [],
        pushedAt: t.lastUpdated || new Date().toISOString(),
        updatedAt: t.lastUpdated || new Date().toISOString(),
        createdAt: t.createdAt || new Date().toISOString(),
        category: t.category || 'AI Tools'
      }));
      const categories = Array.from(new Set(newTools.map((t: any) => t.category)));
      fs.writeFileSync(AI_TOOLS_FILE, JSON.stringify({
        tools: newTools,
        categories,
        categoryCount: categories.length,
        totalCount: newTools.length,
        crawledAt: new Date().toISOString()
      }, null, 2));
      log.success('Fixed ai-tools.json');
    }
  } catch (e) {}
}

// ==================== Rebuild Next.js ====================
async function rebuildSite(): Promise<boolean> {
  log.info('Rebuilding Next.js site...');
  
  try {
    const { execSync } = require('child_process');
    const path = require('path');
    const projectRoot = path.join(__dirname, '..');
    
    // Kill existing Next.js process using ps
    try {
      execSync('ps aux | grep "next" | grep -v grep | awk \'{print $2}\' | xargs -r kill 2>/dev/null || true', { stdio: 'ignore' });
    } catch (e) {}
    
    // Run build
    execSync('npm run build', { cwd: projectRoot, stdio: 'inherit' });
    
    // Start server in background
    require('child_process').spawn('npm', ['start'], {
      cwd: projectRoot,
      detached: true,
      stdio: 'ignore'
    });
    
    log.success('Site rebuilt and restarted');
    return true;
  } catch (error: any) {
    log.error(`Rebuild failed: ${error.message}`);
    return false;
  }
}

// ==================== Main ====================
async function main() {
  log.info('===========================================');
  log.info('  AI Ecosystem Daily Updater');
  log.info(`  Started at ${new Date().toISOString()}`);
  log.info('===========================================');
  
  const results = {
    githubTrending: 0,
    openClawSkills: 0,
    localLLMs: 0,
    aiTools: 0,
    rebuildSuccess: false
  };

  // Run all crawlers
  results.githubTrending = await crawlGitHubTrending();
  results.openClawSkills = await crawlOpenClawSkills();
  results.localLLMs = await crawlLocalLLMs();
  results.aiTools = await crawlAITools();

  // Fix data formats before rebuild
  fixDataFormats();

  // Rebuild if any crawler succeeded
  if (results.githubTrending > 0 || results.openClawSkills > 0) {
    results.rebuildSuccess = await rebuildSite();
  }

  // Summary
  log.info('===========================================');
  log.info('  Update Summary');
  log.info('===========================================');
  log.info(`  GitHub Trending: ${results.githubTrending} repos`);
  log.info(`  OpenClaw Skills: ${results.openClawSkills} skills`);
  log.info(`  Local LLMs: ${results.localLLMs} models`);
  log.info(`  AI Tools: ${results.aiTools} tools`);
  log.info(`  Rebuild: ${results.rebuildSuccess ? 'SUCCESS' : 'SKIPPED'}`);
  log.info('===========================================');
  
  // Exit with appropriate code
  process.exit(results.rebuildSuccess ? 0 : 1);
}

main().catch(console.error);