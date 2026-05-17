// Local LLMs Data Service
import localLLMsData from '@/data/local-llms.json';

export interface LocalLLM {
  name: string;
  fullName: string;
  description: string;
  description_zh?: string;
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

export interface LocalLLMCategory {
  name: string;
  slug: string;
  count: number;
}

export interface LocalLLMsDataType {
  llms: LocalLLM[];
  totalCount: number;
  categories: LocalLLMCategory[];
  crawledAt: string;
  sources: string[];
}

// Get all local LLMs
export function getAllLocalLLMs(): LocalLLM[] {
  return (localLLMsData as LocalLLMsDataType).llms;
}

// Get all categories
export function getLocalLLMCategories(): LocalLLMCategory[] {
  return (localLLMsData as LocalLLMsDataType).categories;
}

// Get LLMs by category
export function getLocalLLMsByCategory(categorySlug: string): LocalLLM[] {
  return getAllLocalLLMs().filter(llm => {
    const llmCategorySlug = llm.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return llmCategorySlug === categorySlug;
  });
}

// Get single LLM by name
export function getLocalLLMByName(name: string): LocalLLM | undefined {
  return getAllLocalLLMs().find(llm => 
    llm.name.toLowerCase() === name.toLowerCase() ||
    llm.fullName.toLowerCase() === name.toLowerCase()
  );
}

// Search local LLMs
export function searchLocalLLMs(query: string): LocalLLM[] {
  const q = query.toLowerCase();
  return getAllLocalLLMs().filter(llm =>
    llm.name.toLowerCase().includes(q) ||
    llm.fullName.toLowerCase().includes(q) ||
    llm.description.toLowerCase().includes(q) ||
    llm.category.toLowerCase().includes(q) ||
    llm.topics.some(t => t.toLowerCase().includes(q))
  );
}

// Get trending local LLMs (by stars)
export function getTrendingLocalLLMs(limit = 20): LocalLLM[] {
  return getAllLocalLLMs()
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

// Get category name in Chinese
export function getCategoryNameZh(name: string): string {
  const nameMap: Record<string, string> = {
    'Inference Runtime': '推理运行时',
    'Inference Engine': '推理引擎',
    'Inference API': '推理 API',
    'Inference Platform': '推理平台',
    'Chat UI': '聊天界面',
    'Chinese LLM': '中文大模型',
    'LLM': '大语言模型',
    'Evaluation': '模型评测',
    'Fine-tuning': '模型微调',
    'Speech-to-Text': '语音转文字',
    'Other': '其他'
  };
  return nameMap[name] || name;
}

// Get stats
export function getLocalLLMsStats() {
  const data = localLLMsData as LocalLLMsDataType;
  return {
    totalCount: data.totalCount,
    categoryCount: data.categories.length,
    crawledAt: data.crawledAt,
    sources: data.sources
  };
}
