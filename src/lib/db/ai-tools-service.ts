// AI Tools Data Service - GitHub Trending AI Tools 市场数据服务
import aiToolsData from '@/data/ai-tools.json';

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

export interface AIToolsData {
  tools: AITool[];
  categories: string[];
  totalCount: number;
  categoryCount: number;
  crawledAt: string;
}

// 中文分类名称映射
const CATEGORY_NAME_ZH: Record<string, string> = {
  'AI Agent': 'AI 代理',
  'AI Coding': 'AI 编程',
  'AI Tools': 'AI 工具',
  'Embedding': '向量数据库',
  'Image Generation': '图像生成',
  'LLM': '大语言模型',
  'Productivity': '生产力工具',
};

// 获取所有 AI tools
export function getAllAITools(): AITool[] {
  return (aiToolsData as AIToolsData).tools;
}

// 获取所有分类
export function getAIToolCategories(): string[] {
  return (aiToolsData as AIToolsData).categories;
}

// 获取分类中文名称
export function getCategoryNameZh(name: string): string {
  return CATEGORY_NAME_ZH[name] || name;
}

// 按分类获取 AI tools
export function getAIToolsByCategory(category: string): AITool[] {
  return getAllAITools().filter(tool => tool.category === category);
}

// 搜索 AI tools
export function searchAITools(query: string): AITool[] {
  const q = query.toLowerCase();
  return getAllAITools().filter(tool => 
    tool.name.toLowerCase().includes(q) ||
    tool.fullName.toLowerCase().includes(q) ||
    tool.description.toLowerCase().includes(q) ||
    tool.category.toLowerCase().includes(q) ||
    tool.topics.some(t => t.toLowerCase().includes(q))
  );
}

// 获取单个 AI tool
export function getAIToolByName(name: string): AITool | undefined {
  return getAllAITools().find(tool => tool.name === name);
}

// 获取 trending AI tools (按 GitHub stars 排序)
export function getTrendingAITools(limit = 20): AITool[] {
  return [...getAllAITools()]
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

// 获取 AI tools 统计
export function getAIToolsStats() {
  const data = aiToolsData as AIToolsData;
  const categoryStats = data.categories.map(cat => ({
    name: cat,
    nameZh: getCategoryNameZh(cat),
    count: data.tools.filter(t => t.category === cat).length
  }));
  
  return {
    totalCount: data.totalCount,
    categoryCount: data.categoryCount,
    crawledAt: data.crawledAt,
    categoryStats
  };
}

// 按编程语言统计
export function getLanguagesStats() {
  const tools = getAllAITools();
  const langCount: Record<string, number> = {};
  
  tools.forEach(tool => {
    const lang = tool.language || 'Unknown';
    langCount[lang] = (langCount[lang] || 0) + 1;
  });
  
  return Object.entries(langCount)
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count);
}
