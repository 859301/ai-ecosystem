// 项目图标服务 - 将项目名映射到 GitHub logos 或项目官网图标

// 知名项目的 GitHub logo URL 映射
const GITHUB_LOGOS: Record<string, string> = {
  // LLM 框架 & 工具
  'langchain': 'https://github.com/langchain-ai.png',
  'langchain-js': 'https://github.com/langchain-ai.png',
  'llamaindex': 'https://github.com/run-llama.png',
  'llama-index': 'https://github.com/run-llama.png',
  'crewai': 'https://github.com/crewAI.png',
  'autogen': 'https://github.com/microsoft.png',
  'autogenstudio': 'https://github.com/microsoft.png',
  'dspy': 'https://github.com/stanfordnlp.png',
  'haystack': 'https://github.com/deepset-ai.png',
  'phidata': 'https://github.com/phidatahq.png',

  // 本地 LLM
  'ollama': 'https://github.com/ollama.png',
  'llama.cpp': 'https://github.com/ggerganov.png',
  'llama-cpp': 'https://github.com/ggerganov.png',
  'vllm': 'https://github.com/vllm-project.png',
  'gpt4all': 'https://github.com/nomic-ai.png',
  'localai': 'https://github.com/mudler.png',
  'llamafile': 'https://github.com/Mozilla-Ocho.png',
  'text-generation-webui': 'https://github.com/oobabooga.png',
  'ollama-webui': 'https://github.com/ollama-webui.png',
  'open-webui': 'https://github.com/open-webui.png',
  'lmsys': 'https://github.com/lm-sys.png',

  // AI 绘画 & 图像
  'stable-diffusion': 'https://github.com/Stability-AI.png',
  'stable-diffusion-webui': 'https://github.com/AUTOMATIC1111.png',
  'comfyui': 'https://github.com/comfyanonymous.png',
  'invokeai': 'https://github.com/invoke-ai.png',
  'fooocus': 'https://github.com/fiiiiilth.png',

  // AI 代理
  'openai': 'https://github.com/openai.png',
  'anthropic': 'https://github.com/anthropics.png',
  'claude': 'https://github.com/anthropics.png',
  'gemini': 'https://github.com/google.png',

  // 向量数据库
  'chroma': 'https://github.com/chroma-core.png',
  'qdrant': 'https://github.com/qdrant.png',
  'weaviate': 'https://github.com/weaviate.png',
  'milvus': 'https://github.com/milvus-io.png',
  'pinecone': 'https://github.com/pinecone-io.png',

  // Embedding & MLOps
  'sentence-transformers': 'https://github.com/UKPLab.png',
  'flagembedding': 'https://github.com/FlagOpen.png',
  'llmtime': 'https://github.com/areed1192.png',

  // GitHub 相关
  'github': 'https://github.com/github.png',
  'gh-cli': 'https://github.com/cli.png',
  'act': 'https://github.com/nektos.png',

  // 数据处理
  'pandas': 'https://github.com/pandas-dev.png',
  'numpy': 'https://github.com/numpy.png',
  'pytorch': 'https://github.com/pytorch.png',
  'tensorflow': 'https://github.com/tensorflow.png',
  'transformers': 'https://github.com/huggingface.png',
  'huggingface': 'https://github.com/huggingface.png',

  // 浏览器 & 爬虫
  'playwright': 'https://github.com/microsoft.png',
  'puppeteer': 'https://github.com/puppeteer.png',
  'selenium': 'https://github.com/SeleniumHQ.png',
  'crawl4ai': 'https://github.com/unclecode.png',

  // Agent 框架
  'mastra': 'https://github.com/mastra-ai.png',
  'inngest': 'https://github.com/inngest.png',
  'trigger': 'https://github.com/trigger-dev.png',

  // Skills 相关
  'openclaw': 'https://github.com/openclaw.png',
  'hermes': 'https://github.com/nousresearch.png',
  'mcp': 'https://github.com/modelcontextprotocol.png',

  // Claude
  'claude-code': 'https://github.com/anthropics.png',

  // Cursor
  'cursor': 'https://github.com/getcursor.png',

  // Windsurf
  'windsurf': 'https://github.com/codeium.png',

  // Copilot
  'copilot': 'https://github.com/github.png',

  // 其他常见项目
  'nextjs': 'https://github.com/vercel.png',
  'next': 'https://github.com/vercel.png',
  'react': 'https://github.com/facebook.png',
  'vue': 'https://github.com/vuejs.png',
  'astro': 'https://github.com/withastro.png',
  'vite': 'https://github.com/vitejs.png',
  'tailwindcss': 'https://github.com/tailwindlabs.png',
  'shadcn-ui': 'https://github.com/shadcn.png',

  // AI Models
  'gpt-4': 'https://github.com/openai.png',
  'gpt-4-turbo': 'https://github.com/openai.png',
  'gpt-3.5-turbo': 'https://github.com/openai.png',
  'gpt-3': 'https://github.com/openai.png',
  'llama': 'https://github.com/meta.png',
  'llama-2': 'https://github.com/meta.png',
  'llama-3': 'https://github.com/meta.png',
  'llama-3.1': 'https://github.com/meta.png',
  'llama-3.2': 'https://github.com/meta.png',
  'mistral': 'https://github.com/mistralai.png',
  'mixtral': 'https://github.com/mistralai.png',
  'gemma': 'https://github.com/google.png',
  'gemini-pro': 'https://github.com/google.png',
  'claude-3': 'https://github.com/anthropics.png',
  'claude-3-opus': 'https://github.com/anthropics.png',
  'claude-3-sonnet': 'https://github.com/anthropics.png',
  'claude-3-haiku': 'https://github.com/anthropics.png',
  'dall-e': 'https://github.com/openai.png',
  'midjourney': 'https://github.com/midjourney.png',
  'sora': 'https://github.com/openai.png',

  // embedding models
  'text-embedding-3': 'https://github.com/openai.png',
  'text-embedding-ada': 'https://github.com/openai.png',
  'e5': 'https://github.com/microsoft.png',
  'bge': 'https://github.com/FlagOpen.png',
  'm3e': 'https://github.com/wangzhege.png',

  // Whisper
  'whisper': 'https://github.com/openai.png',

  // Reranking
  'bge-reranker': 'https://github.com/FlagOpen.png',
  'colbert': 'https://github.com/stanford-futuredata.png',
};

// 分类默认图标
const CATEGORY_ICONS: Record<string, string> = {
  'inference runtime': 'https://github.com/ollama.png',
  'inference engine': 'https://github.com/ggerganov.png',
  'chat ui': 'https://github.com/huggingface.png',
  'inference api': 'https://github.com/mudler.png',
  'local llm': 'https://github.com/ollama.png',
  'ai & llms': 'https://github.com/huggingface.png',
  'productivity': 'https://github.com/slack.png',
  'development': 'https://github.com/github.png',
  'automation': 'https://github.com/zapier.png',
  'data': 'https://github.com/jupyter.png',
  'science': 'https://github.com/tensorflow.png',
};

/**
 * 根据项目名称获取 GitHub avatar URL
 */
export function getProjectIcon(name: string, category?: string): string {
  const lowerName = name.toLowerCase();

  // 1. 直接匹配
  if (GITHUB_LOGOS[lowerName]) {
    return GITHUB_LOGOS[lowerName];
  }

  // 2. 模糊匹配 - 检查是否包含关键字
  for (const [key, url] of Object.entries(GITHUB_LOGOS)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return url;
    }
  }

  // 3. 按分类返回默认图标
  if (category) {
    const lowerCat = category.toLowerCase();
    for (const [key, url] of Object.entries(CATEGORY_ICONS)) {
      if (lowerCat.includes(key) || key.includes(lowerCat)) {
        return url;
      }
    }
  }

  // 4. 返回 null，让调用方使用字母头像
  return '';
}

/**
 * 判断是否有已知图标
 */
export function hasKnownIcon(name: string): boolean {
  const lowerName = name.toLowerCase();
  if (GITHUB_LOGOS[lowerName]) return true;

  for (const key of Object.keys(GITHUB_LOGOS)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return true;
    }
  }
  return false;
}

/**
 * 生成 fallback 字母头像 URL (使用 DiceBear)
 */
export function getLetterAvatarUrl(name: string): string {
  const seed = name.replace(/\s+/g, '-').toLowerCase();
  return `https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`;
}
