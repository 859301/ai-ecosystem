// Local LLMs GitHub Crawler Script (Node.js version)
// Fetches local LLM related repositories from GitHub API

const https = require('https');
const fs = require('fs');
const path = require('path');

// Known local LLM projects to search for
const KNOWN_PROJECTS = {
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
  'Stability-AI/stablelm': 'LLM',
  'opencompass/opencompass': 'Evaluation',
  'lm-evaluation-harness/lm-evaluation-harness': 'Evaluation',
  'hiyouga/llamafactory': 'Fine-tuning',
  'ggerganov/whisper.cpp': 'Speech-to-Text'
};

function fetchGitHub(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'AI-Ecosystem-Local-LLMs-Crawler'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function fetchRepos(query, perPage = 100) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`;
  const data = await fetchGitHub(url);
  return data.items || [];
}

function categorizeRepo(repo) {
  const name = repo.name.toLowerCase();
  const fullName = repo.full_name.toLowerCase();
  const desc = (repo.description || '').toLowerCase();
  const topics = repo.topics || [];

  // Check known projects first
  if (KNOWN_PROJECTS[repo.full_name]) {
    return KNOWN_PROJECTS[repo.full_name];
  }

  // Categorize based on name and description
  if (name.includes('ollama') || desc.includes('ollama')) {
    return 'Inference Runtime';
  } else if (name.includes('llama.cpp') || name.includes('llama-cpp') || fullName.includes('llama.cpp')) {
    return 'Inference Engine';
  } else if (name.includes('vllm')) {
    return 'Inference Engine';
  } else if (name.includes('gpt4all')) {
    return 'Chat UI';
  } else if (name.includes('webui') || name.includes('chatui') || name.includes('chat ui') || name.includes('web-ui')) {
    return 'Chat UI';
  } else if (name.includes('localai') || name.includes('local ai')) {
    return 'Inference API';
  } else if (name.includes('tgi') || name.includes('text-generation')) {
    return 'Inference Engine';
  } else if (name.includes('chatglm') || name.includes('qwen') || name.includes('baichuan') || 
             name.includes('internlm') || name.includes('deepseek') || name.includes('yi-') || name.includes('yi-')) {
    return 'Chinese LLM';
  } else if (topics.includes('llm') || topics.includes('language-model') || topics.includes('llama') ||
             desc.includes('large language model')) {
    if (topics.includes('chinese') || desc.includes('中文')) {
      return 'Chinese LLM';
    }
    return 'LLM';
  }
  
  return 'Other';
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function crawlLocalLLMs() {
  console.log('Starting Local LLMs crawl...\n');
  
  const allRepos = new Map();
  const seenUrls = new Set();

  // First, fetch known projects directly
  console.log('Fetching known local LLM projects...');
  for (const projectName of Object.keys(KNOWN_PROJECTS)) {
    const query = `repo:${projectName}`;
    try {
      const repos = await fetchRepos(query, 5);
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
      console.log(`  ✓ ${projectName}`);
    } catch (e) {
      console.log(`  ✗ ${projectName}: ${e.message}`);
    }
    await sleep(500); // Rate limiting
  }

  // Now search for trending local LLM repos
  console.log('\nSearching for trending local LLM repositories...');
  const searchQueries = [
    'ollama local llm',
    'llama.cpp',
    'vllm project',
    'gpt4all',
    'localai',
    'text-generation-webui',
    'llamafile'
  ];

  for (const query of searchQueries) {
    try {
      const repos = await fetchRepos(query, 50);
      console.log(`Query "${query}": found ${repos.length} repos`);
      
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
            category: categorizeRepo(repo)
          });
        }
      }
    } catch (e) {
      console.log(`Query "${query}" failed: ${e.message}`);
    }
    await sleep(500); // Rate limiting
  }

  const llms = Array.from(allRepos.values());
  
  // Sort by stars
  llms.sort((a, b) => b.stars - a.stars);

  // Calculate categories
  const categoryMap = new Map();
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

  return {
    llms,
    totalCount: llms.length,
    categories,
    crawledAt: new Date().toISOString(),
    sources: ['GitHub API']
  };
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
    
    console.log('\n========================================');
    console.log('Crawl complete!');
    console.log(`Total LLMs: ${data.totalCount}`);
    console.log(`Categories: ${data.categories.length}`);
    console.log(`Data saved to: ${outputPath}`);
    
    console.log('\nCategory breakdown:');
    for (const cat of data.categories) {
      console.log(`  ${cat.name}: ${cat.count}`);
    }
    
    console.log('\nTop 15 by stars:');
    data.llms.slice(0, 15).forEach((llm, i) => {
      console.log(`  ${i + 1}. ${llm.fullName} (${llm.stars.toLocaleString()} stars) [${llm.category}]`);
    });
    
  } catch (error) {
    console.error('Crawl failed:', error);
    process.exit(1);
  }
}

main();
