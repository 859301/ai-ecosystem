// Skills Crawler - 从 clawskills.sh 抓取 OpenClaw Skills 数据
// https://clawskills.sh

import { Resource, ResourceType, PricingModel } from '../types';

export interface Skill {
  name: string;
  slug: string;
  author: string;
  description: string;
  category: string;
  stars: number;
  downloads: number;
  github_url: string;
  readme_url: string;
  created_at: string;
  updated_at: string;
}

export interface SkillCategory {
  name: string;
  name_zh: string;
  count: number;
}

// 分类映射（中英文）
const CATEGORY_MAP: Record<string, string> = {
  'Coding Agents & IDEs': '编程代理与 IDE',
  'Web & Frontend Development': '前端与 Web 开发',
  'DevOps & Cloud': 'DevOps 与云',
  'Search & Research': '搜索与研究',
  'Browser & Automation': '浏览器与自动化',
  'Productivity & Tasks': '效率与任务',
  'CLI Utilities': '命令行工具',
  'Image & Video Generation': '图像与视频生成',
  'Git & GitHub': 'Git 与 GitHub',
  'AI & LLMs': 'AI 与大模型',
  'Communication': '沟通协作',
  'Transportation': '交通出行',
  'PDF & Documents': 'PDF 与文档',
  'Marketing & Sales': '市场营销',
  'Media & Streaming': '媒体与流媒体',
  'Health & Fitness': '健康与健身',
  'Notes & PKM': '笔记与知识管理',
  'Calendar & Scheduling': '日历与日程',
  'Security & Passwords': '安全与密码',
  'Personal Development': '个人成长',
  'Shopping & E-commerce': '购物与电商',
  'Apple Apps & Services': 'Apple 应用',
  'Speech & Transcription': '语音转写',
  'Smart Home & IoT': '智能家居与 IoT',
  'Data & Analytics': '数据分析',
  'Moltbook': 'Moltbook',
  'Clawdbot Tools': 'Clawdbot 工具',
  'Self-Hosted & Automation': '自托管与自动化',
  'iOS & macOS Development': 'iOS / macOS 开发',
  'Gaming': '游戏',
  'Other': '其他',
};

// OpenClaw 官方 Skills 分类API
const SKILLS_API = 'https://registry.openclaw.dev/api/v1/skills';

// 从 URL 加载技能数据（通过 iframe 或其他方式）
export async function fetchSkillsFromRegistry(): Promise<Skill[]> {
  try {
    // 尝试官方 registry API
    const response = await fetch(SKILLS_API, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AI-Ecosystem-Crawler/1.0'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      return parseSkillsData(data);
    }
  } catch (error) {
    console.log('Registry API not available, trying alternative sources');
  }
  
  return [];
}

// 解析 Skills 数据
function parseSkillsData(data: any): Skill[] {
  if (!data) return [];
  
  // 处理不同的数据格式
  const skillsArray = Array.isArray(data) ? data : data.skills || data.items || [];
  
  return skillsArray.map((item: any) => ({
    name: item.name || item.title || '',
    slug: item.slug || item.name?.toLowerCase().replace(/\s+/g, '-') || '',
    author: item.author || item.owner || 'unknown',
    description: item.description || item.short_description || '',
    category: item.category || 'Other',
    stars: parseInt(item.stars || item.star_count || '0'),
    downloads: parseInt(item.downloads || item.download_count || '0'),
    github_url: item.github_url || item.repository || `https://github.com/${item.author}/skills`,
    readme_url: item.readme_url || item.documentation || '',
    created_at: item.created_at || item.created || new Date().toISOString(),
    updated_at: item.updated_at || item.updated || new Date().toISOString(),
  }));
}

// 获取分类统计
export async function fetchSkillCategories(): Promise<SkillCategory[]> {
  const skills = await fetchSkillsFromRegistry();
  const categoryMap = new Map<string, number>();
  
  for (const skill of skills) {
    const count = categoryMap.get(skill.category) || 0;
    categoryMap.set(skill.category, count + 1);
  }
  
  return Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    name_zh: CATEGORY_MAP[name] || name,
    count,
  }));
}

// 转换为 Resource 格式
export function skillToResource(skill: Skill): Resource {
  const categoryZh = CATEGORY_MAP[skill.category] || skill.category;
  
  return {
    id: `skill-${skill.slug}`,
    slug: skill.slug,
    type: 'skill' as ResourceType,
    title: skill.name,
    short_description: skill.description,
    full_description: null,
    ai_summary: null,
    logo_url: null,
    banner_url: null,
    screenshots: [],
    category: categoryZh,
    sub_category: skill.category,
    tags: [skill.category, skill.author],
    auto_tags: [],
    github_url: skill.github_url,
    website_url: null,
    documentation_url: skill.readme_url,
    demo_url: null,
    stars: skill.stars,
    forks: 0,
    watchers: 0,
    issues: 0,
    license: null,
    primary_language: null,
    platforms: [],
    deployment_methods: [],
    pricing_model: 'free' as PricingModel,
    trending_score: skill.downloads / 1000,
    trending_weekly: 0,
    trending_monthly: 0,
    trending_rank: null,
    last_commit_at: null,
    last_release_at: null,
    last_activity_at: skill.updated_at,
    created_at: skill.created_at,
    updated_at: skill.updated_at,
    source: 'clawskills',
    source_id: `${skill.author}/${skill.slug}`,
    is_featured: skill.stars > 10000,
    is_verified: false,
    is_deprecated: false,
    is_hidden: false,
  };
}
