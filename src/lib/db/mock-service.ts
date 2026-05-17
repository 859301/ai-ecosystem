// Mock Data Service - 统一数据服务层
import { AGENTS, getAgents, getAgentBySlug, getFeaturedAgents, getTrendingAgents } from '@/data/agents';
import { SKILLS, getSkills, getSkillBySlug, getMcpTools, getTrendingSkills } from '@/data/skills';
import { MODELS, getModels, getModelBySlug, getTrendingModels, getOpenSourceModels } from '@/data/models';
import { PROJECTS, getProjects, getProjectBySlug, getTrendingProjects, getFeaturedProjects } from '@/data/projects';
import { TOOLS, getTools, getToolBySlug, getTrendingTools } from '@/data/tools';
import type { Resource, ResourceType, SearchFilters, Category } from './types';

// 合并所有资源
const ALL_RESOURCES: Resource[] = [
  ...AGENTS,
  ...SKILLS,
  ...MODELS,
  ...PROJECTS,
  ...TOOLS,
];

// 获取所有资源
export function getAllResources(): Resource[] {
  return ALL_RESOURCES;
}

// 按类型获取资源
export function getResourcesByType(type: ResourceType): Resource[] {
  return ALL_RESOURCES.filter(r => r.type === type);
}

// 按 slug 获取资源
export function getResourceBySlug(slug: string): Resource | undefined {
  return ALL_RESOURCES.find(r => r.slug === slug);
}

// 按分类获取资源
export function getResourcesByCategory(category: string): Resource[] {
  return ALL_RESOURCES.filter(r => r.category === category);
}

// 获取热门资源
export function getTrendingResources(limit: number = 20): Resource[] {
  return [...ALL_RESOURCES]
    .sort((a, b) => b.trending_score - a.trending_score)
    .slice(0, limit);
}

// 获取Featured资源
export function getFeaturedResources(): Resource[] {
  return ALL_RESOURCES.filter(r => r.is_featured);
}

// 搜索资源
export function searchResources(query: string, filters?: SearchFilters): Resource[] {
  let results = [...ALL_RESOURCES];
  
  // 文本搜索
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(r => 
      r.title.toLowerCase().includes(q) ||
      (r.short_description && r.short_description.toLowerCase().includes(q)) ||
      r.tags.some(t => t.toLowerCase().includes(q)) ||
      r.category.toLowerCase().includes(q)
    );
  }
  
  // 类型过滤
  if (filters?.type?.length) {
    results = results.filter(r => filters.type!.includes(r.type));
  }
  
  // 分类过滤
  if (filters?.category?.length) {
    results = results.filter(r => filters.category!.includes(r.category));
  }
  
  // 标签过滤
  if (filters?.tags?.length) {
    results = results.filter(r => filters.tags!.some(t => r.tags.includes(t)));
  }
  
  // 价格模型过滤
  if (filters?.pricing_model?.length) {
    results = results.filter(r => filters.pricing_model!.includes(r.pricing_model));
  }
  
  // 语言过滤
  if (filters?.language?.length) {
    results = results.filter(r => r.primary_language && filters.language!.includes(r.primary_language));
  }
  
  // 排序
  if (filters?.sort_by === 'stars') {
    results.sort((a, b) => b.stars - a.stars);
  } else if (filters?.sort_by === 'trending') {
    results.sort((a, b) => b.trending_score - a.trending_score);
  } else if (filters?.sort_by === 'newest') {
    results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } else if (filters?.sort_by === 'name') {
    results.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // 默认按热度排序
    results.sort((a, b) => b.trending_score - a.trending_score);
  }
  
  // 分页
  const page = filters?.page || 1;
  const pageSize = filters?.page_size || 20;
  const start = (page - 1) * pageSize;
  
  return results.slice(start, start + pageSize);
}

// 获取分类统计
export function getCategories(): Category[] {
  const categoryMap = new Map<string, { count: number; resources: Resource[] }>();
  
  for (const r of ALL_RESOURCES) {
    const existing = categoryMap.get(r.category) || { count: 0, resources: [] };
    existing.count++;
    existing.resources.push(r);
    categoryMap.set(r.category, existing);
  }
  
  return Array.from(categoryMap.entries()).map(([name, { count, resources }]) => ({
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    name_zh: getCategoryNameZh(name),
    description: `AI ${name} 资源`,
    icon: getCategoryIcon(name),
    color: getCategoryColor(name),
    sub_categories: getSubCategories(resources),
    resource_count: count,
  }));
}

function getCategoryNameZh(name: string): string {
  const names: Record<string, string> = {
    'AI Agent': 'AI Agent',
    'Skills': 'Skills',
    'AI Models': 'AI 模型',
    'Open Source': '开源项目',
    'AI Tools': 'AI 工具',
  };
  return names[name] || name;
}

function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    'AI Agent': 'Bot',
    'Skills': 'Sparkles',
    'AI Models': 'Brain',
    'Open Source': 'GitBranch',
    'Workflow': 'Workflow',
    'AI Tools': 'Wrench',
  };
  return icons[category] || 'Box';
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'AI Agent': '#8B5CF6',
    'Skills': '#EC4899',
    'AI Models': '#10B981',
    'Open Source': '#F59E0B',
    'Workflow': '#06B6D4',
    'AI Tools': '#EF4444',
  };
  return colors[category] || '#6B7280';
}

function getSubCategories(resources: Resource[]): { id: string; name: string; name_zh: string; icon: string; resource_count: number }[] {
  const subMap = new Map<string, number>();
  
  for (const r of resources) {
    const sub = r.sub_category || '其他';
    subMap.set(sub, (subMap.get(sub) || 0) + 1);
  }
  
  return Array.from(subMap.entries()).map(([name, count]) => ({
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    name_zh: name,
    icon: 'Folder',
    resource_count: count,
  }));
}

// 获取统计数据
export function getStats() {
  return {
    total: ALL_RESOURCES.length,
    agents: AGENTS.length,
    skills: SKILLS.length,
    models: MODELS.length,
    projects: PROJECTS.length,
    tools: TOOLS.length,
    featured: ALL_RESOURCES.filter(r => r.is_featured).length,
    trendingTop10: getTrendingResources(10),
  };
}

// 导出各模块数据
export { 
  AGENTS, getAgents, getAgentBySlug, getFeaturedAgents, getTrendingAgents,
  SKILLS, getSkills, getSkillBySlug, getMcpTools, getTrendingSkills,
  MODELS, getModels, getModelBySlug, getTrendingModels, getOpenSourceModels,
  PROJECTS, getProjects, getProjectBySlug, getTrendingProjects, getFeaturedProjects,
  TOOLS, getTools, getToolBySlug, getTrendingTools,
};
