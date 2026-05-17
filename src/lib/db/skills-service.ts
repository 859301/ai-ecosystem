// Skills Data Service - OpenClaw Skills 市场数据服务
import openclawSkillsData from '@/data/openclaw-skills.json';

export interface OpenClawSkill {
  name: string;
  slug: string;
  category: string;
  description: string;
  description_zh?: string;
  url: string;
}

export interface OpenClawCategory {
  name: string;
  slug: string;
  count: number;
}

export interface SkillsData {
  skills: OpenClawSkill[];
  categories: OpenClawCategory[];
  totalCount: number;
  categoryCount: number;
  crawledAt: string;
}

// 中文分类名称映射
const CATEGORY_NAME_ZH: Record<string, string> = {
  'coding agents & ides': '编程代理与 IDE',
  'web & frontend development': '前端与 Web 开发',
  'devops & cloud': 'DevOps 与云服务',
  'search & research': '搜索与研究',
  'browser & automation': '浏览器与自动化',
  'productivity & tasks': '生产力与任务',
  'cli utilities': '命令行工具',
  'image & video generation': '图像与视频生成',
  'ai & llms': 'AI 与大语言模型',
  'git & github': 'Git 与 GitHub',
  'communication': '通信与协作',
  'transportation': '交通与出行',
  'pdf & documents': 'PDF 与文档',
  'marketing & sales': '市场营销与销售',
  'media & streaming': '媒体与流媒体',
  'health & fitness': '健康与健身',
  'notes & pkm': '笔记与知识管理',
  'calendar & scheduling': '日历与日程',
  'security & passwords': '安全与密码',
  'personal development': '个人发展',
  'shopping & e commerce': '购物与电商',
  'apple apps & services': 'Apple 应用与服务',
  'speech & transcription': '语音与转录',
  'smart home & iot': '智能家居与 IoT',
  'data & analytics': '数据分析',
  'clawdbot tools': 'Clawdbot 工具',
  'moltbook': 'Moltbook',
  'self hosted & automation': '自托管与自动化',
  'ios & macos development': 'iOS 与 macOS 开发',
  'gaming': '游戏',
};

// 获取所有 skills
export function getAllSkills(): OpenClawSkill[] {
  return (openclawSkillsData as SkillsData).skills;
}

// 获取所有分类
export function getSkillCategories(): OpenClawCategory[] {
  return (openclawSkillsData as SkillsData).categories;
}

// 获取分类中文名称
export function getCategoryNameZh(name: string): string {
  return CATEGORY_NAME_ZH[name] || name;
}

// 按分类获取 skills
export function getSkillsByCategory(categorySlug: string): OpenClawSkill[] {
  const categoryName = Object.entries(CATEGORY_NAME_ZH).find(
    ([, zh]) => zh === categorySlug || categorySlug === categorySlug
  )?.[0] || categorySlug;
  
  return getAllSkills().filter(skill => {
    const skillCategorySlug = skill.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return skillCategorySlug === categorySlug || skill.category.toLowerCase() === categorySlug.toLowerCase();
  });
}

// 搜索 skills
export function searchSkills(query: string): OpenClawSkill[] {
  const q = query.toLowerCase();
  return getAllSkills().filter(skill => 
    skill.name.toLowerCase().includes(q) ||
    skill.description.toLowerCase().includes(q) ||
    skill.category.toLowerCase().includes(q)
  );
}

// 获取单个 skill
export function getSkillBySlug(slug: string): OpenClawSkill | undefined {
  return getAllSkills().find(skill => skill.slug === slug);
}

// 获取 trending skills (按 GitHub stars 排序)
export function getTrendingSkills(limit = 20): OpenClawSkill[] {
  // 由于数据中没有 stars，我们按名称排序作为示例
  return getAllSkills().slice(0, limit);
}

// 获取 skills 统计
export function getSkillsStats() {
  const data = openclawSkillsData as SkillsData;
  return {
    totalCount: data.totalCount,
    categoryCount: data.categoryCount,
    crawledAt: data.crawledAt,
  };
}