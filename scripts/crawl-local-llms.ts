// Local LLMs GitHub Crawler Script
// Fetches local LLM related repositories from GitHub API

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

interface LocalLLM {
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
  createdAt: string;
  category: string;
}

interface LocalLLMsData {
  llms: LocalLLM[];
  totalCount: number;
  categories: { name: string; slug: string; count: number }[];
  crawledAt: string;
  sources: string[];
}

// Known local LLM projects to search for
const LOCAL_LLM_KEYWORDS = [
  'ollama',
  'llama.cpp',
  'vllm',
  'gpt4all',
  'llamafile',
  'text-generation-webui',
  'openllm',
  'localai',
  'llm',
  'local language model',
  'self-hosted llm'
];

// Known projects with their categories
const KNOWN_PROJECTS: Record<string, string> = {
  'ollama/ollama': 'Inference Runtime',
  'ggerganov/llama.cpp': 'Inference Engine',
  'vllm-project/vllm': 'Inference Engine',
  'nomic-ai/gpt4all': 'Chat UI',
  'Mozilla-Ocho/llamafile': 'Inference Runtime',
  'oobabooga/text-generation-webui': 'Chat UI',
  'bentoml/OpenLLM': 'Inference Platform',
  'mudler/LocalAI': 'Inference API',
  'lmstudio-ai/lmstudio': 'Chat UI',
  'ollama-webui/ollama-webui': 'Chat UI',
  'huggingface/text-generation-inference': 'Inference Engine',
  '澜舟科技/孟子模型': 'Chinese LLM',
  'FlagAlpha/Llama2-Chinese': 'Chinese LLM',
  'THUDM/ChatGLM2': 'Chinese LLM',
  'QwenLM/Qwen': 'Chinese LLM',
  'baichuan-ai/Baichuan2': 'Chinese LLM',
  'internlm/internlm': 'Chinese LLM',
  'deepseek-ai/deepseek': 'Chinese LLM',
  '01-ai/Yi': 'Chinese LLM',
  'MistralAI/Mistral': 'LLM',
  'meta-llama/llama': 'LLM',
  'tiiuae/falcon': 'LLM',
  'EleutherAI/gpt-neox': 'LLM',
  'EleutherAI/pythia': 'LLM',
  ' Stability-AI/stablelm': 'LLM',
  'TogetherComputer/RedPajama-Data': 'Data',
  'opencompass/opencompass': 'Evaluation',
  'lm-evaluation-harness/lm-evaluation-harness': 'Evaluation',
  'lmsysorg/lora': 'Fine-tuning',
  'hiyouga/llamafactory': 'Fine-tuning',
  'axinc-ai/ailia-voice': 'TTS',
  'ggerganov/whisper.cpp': 'Speech-to-Text',
  'P捂0/OuteTTS': 'TTS'
};

async function fetchGitHubRepos(query: string, perPage = 100): Promise<GitHubRepo[]> {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`;
  
  try {
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'AI-Ecosystem-Local-LLMs-Crawler'
      },
      timeout: 30000
    });
    
    return response.data.items || [];
  } catch (error) {
    console.error(`GitHub API error for query "${query}":`, error);
    return [];
  }
}

async function crawlLocalLLMs(): Promise<LocalLLMsData> {
  console.log('Starting Local LLMs crawl...');
  
  const allRepos: Map<string, LocalLLM> = new Map();
  const seenUrls = new Set<string>();
  
  // Fetch repos for each known project
  for (const projectName of Object.keys(KNOWN_PROJECTS)) {
    const query = `repo:${projectName}`;
    const repos = await fetchGitHubRepos(query, 10);
    
    for (const repo of repos) {
      if (!seenUrls.has(repo.html_url)) {
        seenUrls.add(repo.html_url);
        allRepos.set(repo.full_name, {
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
          createdAt: repo.created_at,
          category: KNOWN_PROJECTS[repo.full_name] || 'Other'
        });
      }
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Search for local LLM related repos
  const searchQueries = [
    'ollama local llm',
    'llama.cpp inference',
    'vllm pytorch',
    'gpt4all local',
    'localai api',
    'llamafile executable'
  ];
  
  for (const query of searchQueries) {
    const repos = await fetchGitHubRepos(query, 50);
    
    for (const repo of repos) {
      if (!seenUrls.has(repo.html_url) && repo.stargazers_count >= 100) {
        seenUrls.add(repo.html_url);
        
        // Determine category based on topics and name
        let category = 'Other';
        const name = repo.name.toLowerCase();
        const topics = repo.topics || [];
        const desc = (repo.description || '').toLowerCase();
        
        if (name.includes('ollama') || desc.includes('ollama')) {
          category = 'Inference Runtime';
        } else if (name.includes('llama.cpp') || name.includes('llama-cpp')) {
          category = 'Inference Engine';
        } else if (name.includes('vllm')) {
          category = 'Inference Engine';
        } else if (name.includes('gpt4all')) {
          category = 'Chat UI';
        } else if (name.includes('webui') || name.includes('chatui') || name.includes('chat ui')) {
          category = 'Chat UI';
        } else if (name.includes('localai') || name.includes('local ai')) {
          category = 'Inference API';
        } else if (name.includes('llm') || topics.some(t => t.includes('llm'))) {
          if (topics.some(t => t.includes('chinese')) || desc.includes('中文')) {
            category = 'Chinese LLM';
          } else {
            category = 'LLM';
          }
        }
        
        allRepos.set(repo.full_name, {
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
          createdAt: repo.created_at,
          category
        });
      }
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  const llms = Array.from(allRepos.values());
  
  // Sort by stars
  llms.sort((a, b) => b.stars - a.stars);
  
  // Calculate categories
  const categoryMap = new Map<string, number>();
  for (const llm of llms) {
    categoryMap.set(llm.category, (categoryMap.get(llm.category) || 0) + 1);
  }
  
  const categories = Array.from(categoryMap.entries())
    .map(([name, count]) => ({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      count
    }))
    .sort((a, b) => b.count - a.count);
  
  const data: LocalLLMsData = {
    llms,
    totalCount: llms.length,
    categories,
    crawledAt: new Date().toISOString(),
    sources: ['GitHub API']
  };
  
  return data;
}

async function main() {
  try {
    const data = await crawlLocalLLMs();
    
    const outputPath = path.join(__dirname, '..', 'src', 'data', 'local-llms.json');
    
    // Ensure directory exists
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    
    console.log(`\nCrawl complete!`);
    console.log(`Total LLMs: ${data.totalCount}`);
    console.log(`Categories: ${data.categories.length}`);
    console.log(`Data saved to: ${outputPath}`);
    
    console.log('\nCategory breakdown:');
    for (const cat of data.categories) {
      console.log(`  ${cat.name}: ${cat.count}`);
    }
    
    console.log('\nTop 10 by stars:');
    data.llms.slice(0, 10).forEach((llm, i) => {
      console.log(`  ${i + 1}. ${llm.fullName} (${llm.stars.toLocaleString()} stars) - ${llm.category}`);
    });
    
  } catch (error) {
    console.error('Crawl failed:', error);
    process.exit(1);
  }
}

main();
