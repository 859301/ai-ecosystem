"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SearchIcon, GridIcon, ListIcon, ExternalLinkIcon, TrendingUpIcon, StarIcon, GitForkIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getAllAITools, getAIToolCategories, getCategoryNameZh, searchAITools } from "@/lib/db/ai-tools-service";
import { getProjectIcon, getLetterAvatarUrl } from "@/lib/db/icon-service";
import styles from "./page.module.css";

// 工具描述中文翻译映射
const TOOL_DESC_ZH: Record<string, string> = {
  'cli': '命令行工具',
  'api': 'API 接口',
  'web': 'Web 应用',
  'desktop': '桌面应用',
  'open source': '开源',
  'free': '免费',
  'paid': '付费',
  'cloud': '云服务',
  'self-hosted': '自托管',
  'local': '本地运行',
  'browser': '浏览器扩展',
  'extension': '浏览器扩展',
  'plugin': '插件',
  'library': '开发库',
  'framework': '开发框架',
  'ai': 'AI',
  'ml': '机器学习',
  'llm': '大语言模型',
  'nlp': '自然语言处理',
  'cv': '计算机视觉',
  'image': '图像',
  'video': '视频',
  'audio': '音频',
  'speech': '语音',
  'text': '文本',
  'code': '代码',
  'git': 'Git',
  'docker': 'Docker',
  'kubernetes': 'Kubernetes',
  'database': '数据库',
  'http': 'HTTP',
  'websocket': 'WebSocket',
  'graphql': 'GraphQL',
  'rest': 'REST',
  'json': 'JSON',
  'yaml': 'YAML',
  'markdown': 'Markdown',
  'chatbot': '聊天机器人',
  'assistant': 'AI 助手',
  'agent': 'AI 代理',
  'automation': '自动化',
  'workflow': '工作流',
  'productivity': '生产力',
  'developer': '开发者工具',
  'programming': '编程',
  'python': 'Python',
  'javascript': 'JavaScript',
  'typescript': 'TypeScript',
  'go': 'Go',
  'rust': 'Rust',
  'java': 'Java',
  'c++': 'C++',
  'swift': 'Swift',
  'kotlin': 'Kotlin',
};

// 翻译工具描述
function translateToolDesc(desc: string): string {
  if (!desc) return '';

  let result = desc;
  // 按长度降序排列，避免部分匹配问题
  const keywords = Object.entries(TOOL_DESC_ZH).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of keywords) {
    // 转义正则特殊字符
    const escapedEn = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedEn}\\b`, 'gi');
    result = result.replace(regex, zh);
  }

  return result;
}

export default function AIToolsMarketPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = getAIToolCategories();
  const allTools = getAllAITools();

  // 过滤 tools
  const filteredTools = useMemo(() => {
    let tools = selectedCategory
      ? allTools.filter(t => t.category === selectedCategory)
      : allTools;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      tools = tools.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    }

    return tools;
  }, [allTools, selectedCategory, searchQuery]);

  // 渲染图标
  const renderIcon = (name: string) => {
    const iconUrl = getProjectIcon(name);
    if (iconUrl) {
      return <img src={iconUrl} alt={name} className={styles.projectIcon} />;
    }
    return <img src={getLetterAvatarUrl(name)} alt={name} className={styles.projectIcon} />;
  };

  const totalStars = allTools.reduce((sum, t) => sum + t.stars, 0);

  return (
    <div className={styles.page}>
      {/* Header */}
      <section className={styles.header}>
        <div className={styles.headerGlow} />
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link href="/">首页</Link>
            <span>/</span>
            <span>AI 工具库</span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.titleAccent}>AI</span> 工具库
          </h1>
          <p className={styles.subtitle}>
            探索 {allTools.length}+ 热门 AI 工具，涵盖 {categories.length} 个分类 · GitHub Trending
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <SearchIcon className={styles.searchIcon} size={20} />
            <input
              type="text"
              placeholder="搜索 AI 工具..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <StarIcon size={16} />
              <span>{allTools.length} 工具</span>
            </div>
            <div className={styles.stat}>
              <StarIcon size={16} />
              <span>{totalStars.toLocaleString()} 总 Stars</span>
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
              <Badge variant="default" size="sm">{allTools.length}</Badge>
            </button>
            {categories.map((cat) => {
              const count = allTools.filter(t => t.category === cat).length;
              return (
                <button
                  key={cat}
                  className={`${styles.categoryBtn} ${selectedCategory === cat ? styles.active : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span>{getCategoryNameZh(cat)}</span>
                  <Badge variant="default" size="sm">{count}</Badge>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className={styles.main}>
          {/* Results Header */}
          <div className={styles.resultsHeader}>
            <p className={styles.resultsCount}>
              {filteredTools.length} 个结果
              {selectedCategory && ` - ${getCategoryNameZh(selectedCategory)}`}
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

          {/* Tools Grid/List */}
          {viewMode === "grid" ? (
            <div className={styles.grid}>
              {filteredTools.slice(0, 100).map((tool, index) => (
                <motion.a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.toolCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.toolIcon}>
                      {renderIcon(tool.name)}
                    </div>
                    <ExternalLinkIcon size={14} className={styles.externalIcon} />
                  </div>
                  <h3 className={styles.toolName}>{tool.name}</h3>
                  <p className={styles.toolFullName}>{tool.fullName}</p>
                  <p className={styles.toolDesc}>{translateToolDesc(tool.description)}</p>
                  <div className={styles.cardStats}>
                    <span className={styles.statItem}>
                      <StarIcon size={12} />
                      {tool.stars >= 1000 ? `${(tool.stars / 1000).toFixed(1)}k` : tool.stars}
                    </span>
                    <span className={styles.statItem}>
                      <GitForkIcon size={12} />
                      {tool.forks >= 1000 ? `${(tool.forks / 1000).toFixed(1)}k` : tool.forks}
                    </span>
                    {tool.language && (
                      <span className={styles.language}>{tool.language}</span>
                    )}
                  </div>
                  <div className={styles.cardFooter}>
                    <Badge variant="default" size="sm">
                      {getCategoryNameZh(tool.category)}
                    </Badge>
                  </div>
                </motion.a>
              ))}
            </div>
          ) : (
            <div className={styles.list}>
              {filteredTools.slice(0, 100).map((tool, index) => (
                <motion.a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.toolListItem}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.listItemIcon}>
                    {renderIcon(tool.name)}
                  </div>
                  <div className={styles.listItemContent}>
                    <h3 className={styles.listItemName}>{tool.name}</h3>
                    <p className={styles.listItemDesc}>{translateToolDesc(tool.description)}</p>
                  </div>
                  <div className={styles.listItemStats}>
                    <span className={styles.statItem}>
                      <StarIcon size={12} />
                      {tool.stars >= 1000 ? `${(tool.stars / 1000).toFixed(1)}k` : tool.stars}
                    </span>
                    {tool.language && (
                      <span className={styles.language}>{tool.language}</span>
                    )}
                  </div>
                  <Badge variant="default" size="sm">
                    {getCategoryNameZh(tool.category)}
                  </Badge>
                  <ExternalLinkIcon size={14} className={styles.listExternalIcon} />
                </motion.a>
              ))}
            </div>
          )}

          {filteredTools.length > 100 && (
            <div className={styles.moreIndicator}>
              <p>显示前 100 个结果，共 {filteredTools.length} 个</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
