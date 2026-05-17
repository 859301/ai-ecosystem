"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SearchIcon, GridIcon, ListIcon, ExternalLinkIcon, TrendingUpIcon, StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getAllSkills, getSkillCategories, getCategoryNameZh, searchSkills } from "@/lib/db/skills-service";
import { getProjectIcon, getLetterAvatarUrl, hasKnownIcon } from "@/lib/db/icon-service";
import styles from "./page.module.css";

// 简化版中文翻译映射（用于 Skills 描述翻译）
const SKILL_DESC_ZH: Record<string, string> = {
  'image generation': '图像生成',
  'video generation': '视频生成',
  'text generation': '文本生成',
  'code generation': '代码生成',
  'coding': '编程开发',
  'web scraping': '网页爬取',
  'web search': '网络搜索',
  'browser automation': '浏览器自动化',
  'file operation': '文件操作',
  'api': 'API 接口',
  'database': '数据库',
  'data analysis': '数据分析',
  'data visualization': '数据可视化',
  'machine learning': '机器学习',
  'deep learning': '深度学习',
  'nlp': '自然语言处理',
  'llm': '大语言模型',
  'ai agent': 'AI 代理',
  'chatbot': '聊天机器人',
  'productivity': '生产力工具',
  'automation': '自动化',
  'workflow': '工作流',
  'communication': '通信协作',
  'social media': '社交媒体',
  'email': '邮件',
  'calendar': '日历日程',
  'note': '笔记',
  'knowledge management': '知识管理',
  'git': 'Git 版本控制',
  'github': 'GitHub',
  'devops': 'DevOps',
  'cloud': '云服务',
  'docker': 'Docker',
  'kubernetes': 'Kubernetes',
  'security': '安全',
  'authentication': '身份认证',
  'crypto': '加密货币',
  'blockchain': '区块链',
  'iot': '物联网',
  'smart home': '智能家居',
  'health': '健康',
  'fitness': '健身',
  'finance': '金融',
  'shopping': '购物',
  'travel': '旅行',
  'music': '音乐',
  'video': '视频',
  'audio': '音频',
  'speech': '语音',
  'transcription': '转录',
  'translation': '翻译',
  'image editing': '图像编辑',
  'video editing': '视频编辑',
  'pdf': 'PDF 文档',
  'document': '文档',
  'text editing': '文本编辑',
  'markdown': 'Markdown',
  'cli': '命令行工具',
  'terminal': '终端',
  'shell': 'Shell 脚本',
  'python': 'Python',
  'javascript': 'JavaScript',
  'typescript': 'TypeScript',
  'go': 'Go',
  'rust': 'Rust',
  'java': 'Java',
  'c++': 'C++',
  'game': '游戏',
  'gaming': '游戏',
  'education': '教育',
  'learning': '学习',
  'research': '研究',
  'science': '科学',
  'math': '数学',
  'physics': '物理',
  'biology': '生物',
  'chemistry': '化学',
  'news': '新闻',
  'weather': '天气',
  'maps': '地图',
  'location': '位置',
  'notification': '通知',
  'reminder': '提醒',
  'timer': '计时器',
  'alarm': '闹钟',
  'widget': '小组件',
  'plugin': '插件',
  'extension': '扩展',
  'integration': '集成',
  'tool': '工具',
  'assistant': '助手',
  'bot': '机器人',
  'agent': '代理',
};

// 翻译技能描述为中文
function translateSkillDesc(desc: string): string {
  if (!desc) return '';

  let result = desc;

  // 替换常见关键词（按长度降序排列，避免部分匹配问题）
  const keywords = Object.entries(SKILL_DESC_ZH).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of keywords) {
    // 转义正则特殊字符
    const escapedEn = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedEn}\\b`, 'gi');
    result = result.replace(regex, zh);
  }

  // 清理多余的空格
  result = result.replace(/\s+/g, ' ').trim();

  return result;
}

export default function SkillsMarketPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = getSkillCategories();
  const allSkills = getAllSkills();

  // 过滤 skills
  const filteredSkills = useMemo(() => {
    let skills = selectedCategory
      ? allSkills.filter(s => s.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') === selectedCategory)
      : allSkills;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      skills = skills.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }

    return skills;
  }, [allSkills, selectedCategory, searchQuery]);

  // 渲染项目图标
  const renderIcon = (name: string, category?: string) => {
    const iconUrl = getProjectIcon(name, category);
    if (iconUrl) {
      return <img src={iconUrl} alt={name} className={styles.projectIcon} />;
    }
    // 使用字母头像
    return <img src={getLetterAvatarUrl(name)} alt={name} className={styles.projectIcon} />;
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <section className={styles.header}>
        <div className={styles.headerGlow} />
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link href="/">首页</Link>
            <span>/</span>
            <span>Skills 市场</span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.titleAccent}>OpenClaw</span> Skills 市场
          </h1>
          <p className={styles.subtitle}>
            探索 {allSkills.length}+ 精选 OpenClaw Skills，涵盖 {categories.length} 个分类
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <SearchIcon className={styles.searchIcon} size={20} />
            <input
              type="text"
              placeholder="搜索 skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <StarIcon size={16} />
              <span>{allSkills.length.toLocaleString()} Skills</span>
            </div>
            <div className={styles.stat}>
              <TrendingUpIcon size={16} />
              <span>{categories.length} 分类</span>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.container}>
        {/* Sidebar Categories */}
        <aside className={styles.sidebar}>
          <h3 className={styles.sidebarTitle}>分类</h3>
          <nav className={styles.categoryNav}>
            <button
              className={`${styles.categoryBtn} ${selectedCategory === null ? styles.active : ""}`}
              onClick={() => setSelectedCategory(null)}
            >
              <span>全部</span>
              <Badge variant="default" size="sm">{allSkills.length}</Badge>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                className={`${styles.categoryBtn} ${selectedCategory === cat.slug ? styles.active : ""}`}
                onClick={() => setSelectedCategory(cat.slug)}
              >
                <span>{getCategoryNameZh(cat.name)}</span>
                <Badge variant="default" size="sm">{cat.count}</Badge>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className={styles.main}>
          {/* Results Header */}
          <div className={styles.resultsHeader}>
            <p className={styles.resultsCount}>
              {filteredSkills.length} 个结果
              {selectedCategory && ` - ${getCategoryNameZh(categories.find(c => c.slug === selectedCategory)?.name || "")}`}
            </p>
            <div className={styles.viewToggle}>
              <button
                className={`${styles.viewBtn} ${viewMode === "grid" ? styles.active : ""}`}
                onClick={() => setViewMode("grid")}
              >
                <GridIcon size={18} />
              </button>
              <button
                className={`${styles.viewBtn} ${viewMode === "list" ? styles.active : ""}`}
                onClick={() => setViewMode("list")}
              >
                <ListIcon size={18} />
              </button>
            </div>
          </div>

          {/* Skills Grid/List */}
          {viewMode === "grid" ? (
            <div className={styles.grid}>
              {filteredSkills.slice(0, 100).map((skill, index) => (
                <motion.a
                  key={skill.slug}
                  href={skill.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.skillCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.skillIcon}>
                      {renderIcon(skill.name, skill.category)}
                    </div>
                    <ExternalLinkIcon size={14} className={styles.externalIcon} />
                  </div>
                  <h3 className={styles.skillName}>{skill.name}</h3>
                  <p className={styles.skillDesc}>{translateSkillDesc(skill.description)}</p>
                  <div className={styles.cardFooter}>
                    <Badge variant="default" size="sm">
                      {getCategoryNameZh(skill.category)}
                    </Badge>
                  </div>
                </motion.a>
              ))}
            </div>
          ) : (
            <div className={styles.list}>
              {filteredSkills.slice(0, 100).map((skill, index) => (
                <motion.a
                  key={skill.slug}
                  href={skill.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.skillListItem}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.listItemIcon}>
                    {renderIcon(skill.name, skill.category)}
                  </div>
                  <div className={styles.listItemContent}>
                    <h3 className={styles.listItemName}>{skill.name}</h3>
                    <p className={styles.listItemDesc}>{translateSkillDesc(skill.description)}</p>
                  </div>
                  <Badge variant="default" size="sm">
                    {getCategoryNameZh(skill.category)}
                  </Badge>
                  <ExternalLinkIcon size={14} className={styles.listExternalIcon} />
                </motion.a>
              ))}
            </div>
          )}

          {filteredSkills.length > 100 && (
            <div className={styles.moreIndicator}>
              <p>显示前 100 个结果，共 {filteredSkills.length} 个</p>
              <a href="https://clawskills.sh/" target="_blank" rel="noopener noreferrer">
                <Button variant="primary">查看更多</Button>
              </a>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
