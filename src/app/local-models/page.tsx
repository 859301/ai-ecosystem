"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SearchIcon, GridIcon, ListIcon, ExternalLinkIcon, TrendingUpIcon, StarIcon, GitForkIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getAllLocalLLMs, getLocalLLMCategories, getCategoryNameZh } from "@/lib/db/local-llm-service";
import { getProjectIcon, getLetterAvatarUrl } from "@/lib/db/icon-service";
import styles from "./page.module.css";

// 简化版中文翻译映射
const LLM_DESC_ZH: Record<string, string> = {
  'llm': '大语言模型',
  'local': '本地运行',
  'inference': '推理',
  'cpu': 'CPU',
  'gpu': 'GPU',
  'chat': '聊天',
  'api': 'API',
  'openai': 'OpenAI 兼容',
  'self-hosted': '自托管',
  'privacy': '隐私保护',
  'quantized': '量化模型',
  'mistral': 'Mistral 模型',
  'gemma': 'Gemma 模型',
  'llama': 'Llama 模型',
  'falcon': 'Falcon 模型',
  'qwen': '通义千问',
  'baichuan': '百川',
  'yi': '零一万物',
  'chatbot': '聊天机器人',
  'webui': '网页界面',
  'gradio': 'Gradio 界面',
  'python': 'Python',
  'go': 'Go 语言',
  'c++': 'C++',
  'rust': 'Rust',
  'pytorch': 'PyTorch',
  'transformers': 'Transformers',
  'fine-tuning': '模型微调',
  'embedding': '向量嵌入',
  'rag': '检索增强生成',
  'agent': 'AI 代理',
  'tool': '工具调用',
  'function calling': '函数调用',
  'multi-modal': '多模态',
  'vision': '视觉理解',
  'speech': '语音处理',
  'production': '生产级',
  'fast': '高性能',
  'memory-efficient': '内存高效',
};

// 翻译 LLM 描述为中文
function translateLLMDesc(desc: string): string {
  if (!desc) return '';

  let result = desc;

  // 按长度降序排列，避免部分匹配问题
  const keywords = Object.entries(LLM_DESC_ZH).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of keywords) {
    // 转义正则特殊字符
    const escapedEn = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedEn}\\b`, 'gi');
    result = result.replace(regex, zh);
  }

  // 首字母大写
  result = result.charAt(0).toUpperCase() + result.slice(1);
  result = result.replace(/([a-z]) LP\b/gi, '$1 LP');

  return result;
}

export default function LocalModelsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = getLocalLLMCategories();
  const allLLMs = getAllLocalLLMs();

  // Filter LLMs
  const filteredLLMs = useMemo(() => {
    let llms = selectedCategory
      ? allLLMs.filter(llm => llm.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') === selectedCategory)
      : allLLMs;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      llms = llms.filter(llm =>
        llm.name.toLowerCase().includes(q) ||
        llm.fullName.toLowerCase().includes(q) ||
        llm.description.toLowerCase().includes(q)
      );
    }

    return llms;
  }, [allLLMs, selectedCategory, searchQuery]);

  // 渲染项目图标
  const renderIcon = (name: string, category?: string) => {
    const iconUrl = getProjectIcon(name, category);
    if (iconUrl) {
      return <img src={iconUrl} alt={name} className={styles.projectIcon} />;
    }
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
            <span>本地大模型</span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.titleAccent}>Local LLMs</span> 本地大模型
          </h1>
          <p className={styles.subtitle}>
            探索 {allLLMs.length}+ 本地大模型项目，支持 Ollama、llama.cpp、vLLM 等运行时
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <SearchIcon className={styles.searchIcon} size={20} />
            <input
              type="text"
              placeholder="搜索本地大模型..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <StarIcon size={16} />
              <span>{allLLMs.length} Models</span>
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
              <Badge variant="default" size="sm">{allLLMs.length}</Badge>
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
              {filteredLLMs.length} 个结果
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

          {/* LLMs Grid/List */}
          {viewMode === "grid" ? (
            <div className={styles.grid}>
              {filteredLLMs.slice(0, 100).map((llm, index) => (
                <motion.a
                  key={llm.fullName}
                  href={llm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.llmCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.llmIcon}>
                      {renderIcon(llm.name, llm.category)}
                    </div>
                    <div className={styles.llmStats}>
                      <span className={styles.starCount}>
                        <StarIcon size={12} /> {llm.stars >= 1000 ? `${(llm.stars / 1000).toFixed(1)}k` : llm.stars}
                      </span>
                      <ExternalLinkIcon size={14} className={styles.externalIcon} />
                    </div>
                  </div>
                  <h3 className={styles.llmName}>{llm.name}</h3>
                  <p className={styles.llmFullName}>{llm.fullName}</p>
                  <p className={styles.llmDesc}>{translateLLMDesc(llm.description)}</p>
                  <div className={styles.cardFooter}>
                    <Badge variant="default" size="sm">
                      {getCategoryNameZh(llm.category)}
                    </Badge>
                    {llm.language && (
                      <Badge variant="accent" size="sm">
                        {llm.language}
                      </Badge>
                    )}
                  </div>
                </motion.a>
              ))}
            </div>
          ) : (
            <div className={styles.list}>
              {filteredLLMs.slice(0, 100).map((llm, index) => (
                <motion.a
                  key={llm.fullName}
                  href={llm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.llmListItem}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <div className={styles.listItemIcon}>
                    {renderIcon(llm.name, llm.category)}
                  </div>
                  <div className={styles.listItemContent}>
                    <h3 className={styles.listItemName}>
                      {llm.name}
                      <span className={styles.listItemFullName}>{llm.fullName}</span>
                    </h3>
                    <p className={styles.listItemDesc}>{translateLLMDesc(llm.description)}</p>
                  </div>
                  <div className={styles.listItemStats}>
                    <span className={styles.statItem}>
                      <StarIcon size={12} /> {llm.stars >= 1000 ? `${(llm.stars / 1000).toFixed(1)}k` : llm.stars}
                    </span>
                    <span className={styles.statItem}>
                      <GitForkIcon size={12} /> {llm.forks >= 1000 ? `${(llm.forks / 1000).toFixed(1)}k` : llm.forks}
                    </span>
                  </div>
                  <Badge variant="default" size="sm">
                    {getCategoryNameZh(llm.category)}
                  </Badge>
                  <ExternalLinkIcon size={14} className={styles.listExternalIcon} />
                </motion.a>
              ))}
            </div>
          )}

          {filteredLLMs.length > 100 && (
            <div className={styles.moreIndicator}>
              <p>显示前 100 个结果，共 {filteredLLMs.length} 个</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
