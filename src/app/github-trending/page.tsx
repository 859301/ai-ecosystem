"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SearchIcon, StarIcon, GitForkIcon, ExternalLinkIcon, TrendingUpIcon, CodeIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  getTrendingRepos,
  getAllLanguages,
  getLanguageColor,
  formatNumber,
  formatDate,
  searchRepos,
  getTrendingStats,
  GitHubRepo
} from "@/lib/db/github-trending-service";
import { getProjectIcon, getLetterAvatarUrl } from "@/lib/db/icon-service";
import styles from "./page.module.css";

export default function GitHubTrendingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const languages = getAllLanguages();
  const stats = getTrendingStats();

  // Filter repositories
  const filteredRepos = useMemo(() => {
    let repos = selectedLanguage
      ? getTrendingRepos(100).filter(r => r.language === selectedLanguage)
      : getTrendingRepos(100);

    if (searchQuery.trim()) {
      repos = searchRepos(searchQuery);
      if (selectedLanguage) {
        repos = repos.filter(r => r.language === selectedLanguage);
      }
    }

    return repos;
  }, [selectedLanguage, searchQuery]);

  // 渲染项目图标
  const renderIcon = (name: string) => {
    const iconUrl = getProjectIcon(name);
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
            <span>GitHub 热门</span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.titleAccent}>GitHub</span> 热门项目
          </h1>
          <p className={styles.subtitle}>
            探索 {stats.totalCount} 个热门 AI & 开源项目，追踪最新技术趋势
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <SearchIcon className={styles.searchIcon} size={20} />
            <input
              type="text"
              placeholder="搜索项目、话题、语言..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <StarIcon size={16} />
              <span>{formatNumber(stats.totalStars)} Stars</span>
            </div>
            <div className={styles.stat}>
              <GitForkIcon size={16} />
              <span>{formatNumber(stats.totalForks)} Forks</span>
            </div>
            <div className={styles.stat}>
              <TrendingUpIcon size={16} />
              <span>{languages.length} 种语言</span>
            </div>
            <div className={styles.stat}>
              <CodeIcon size={16} />
              <span>日均 ⭐ {formatNumber(stats.avgStars)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.container}>
        {/* Sidebar Languages */}
        <aside className={styles.sidebar}>
          <h3 className={styles.sidebarTitle}>编程语言</h3>
          <nav className={styles.categoryNav}>
            <button
              className={`${styles.categoryBtn} ${selectedLanguage === null ? styles.active : ""}`}
              onClick={() => setSelectedLanguage(null)}
            >
              <span>全部</span>
              <Badge variant="default" size="sm">{stats.totalCount}</Badge>
            </button>
            {languages.map((lang) => (
              <button
                key={lang.name}
                className={`${styles.categoryBtn} ${selectedLanguage === lang.name ? styles.active : ""}`}
                onClick={() => setSelectedLanguage(lang.name)}
              >
                <span className={styles.langLabel}>
                  <span
                    className={styles.langDot}
                    style={{ backgroundColor: lang.color }}
                  />
                  {lang.name}
                </span>
                <Badge variant="default" size="sm">{lang.count}</Badge>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className={styles.main}>
          {/* Results Header */}
          <div className={styles.resultsHeader}>
            <p className={styles.resultsCount}>
              {filteredRepos.length} 个项目
              {selectedLanguage && ` - ${selectedLanguage}`}
            </p>
            <div className={styles.viewToggle}>
              <button
                className={`${styles.viewBtn} ${viewMode === "grid" ? styles.active : ""}`}
                onClick={() => setViewMode("grid")}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="11" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </button>
              <button
                className={`${styles.viewBtn} ${viewMode === "list" ? styles.active : ""}`}
                onClick={() => setViewMode("list")}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="1" y="2" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="7.5" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <rect x="1" y="13" width="16" height="3" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Repos Grid/List */}
          {viewMode === "grid" ? (
            <div className={styles.grid}>
              {filteredRepos.slice(0, 100).map((repo, index) => (
                <RepoCard key={repo.id} repo={repo} index={index} renderIcon={renderIcon} />
              ))}
            </div>
          ) : (
            <div className={styles.list}>
              {filteredRepos.slice(0, 100).map((repo, index) => (
                <RepoListItem key={repo.id} repo={repo} index={index} renderIcon={renderIcon} />
              ))}
            </div>
          )}

          {filteredRepos.length === 0 && (
            <div className={styles.empty}>
              <p>没有找到匹配的项目</p>
              <Button variant="primary" onClick={() => { setSearchQuery(""); setSelectedLanguage(null); }}>
                清除筛选
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function RepoCard({ repo, index, renderIcon }: { repo: GitHubRepo; index: number; renderIcon: (name: string) => JSX.Element }) {
  const langColor = getLanguageColor(repo.language || '');

  return (
    <motion.a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.repoCard}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
    >
      <div className={styles.cardHeader}>
        <div className={styles.repoIcon}>
          {renderIcon(repo.name)}
        </div>
        <ExternalLinkIcon size={14} className={styles.externalIcon} />
      </div>

      <h3 className={styles.repoName}>{repo.name}</h3>
      <p className={styles.repoOwner}>{repo.fullName.split('/')[0]}</p>

      <p className={styles.repoDesc}>{repo.description}</p>

      <div className={styles.cardMeta}>
        {repo.language && (
          <span className={styles.metaItem}>
            <span className={styles.langDot} style={{ backgroundColor: langColor }} />
            {repo.language}
          </span>
        )}
        <span className={styles.metaItem}>
          <StarIcon size={12} />
          {formatNumber(repo.stars)}
        </span>
        <span className={styles.metaItem}>
          <GitForkIcon size={12} />
          {formatNumber(repo.forks)}
        </span>
      </div>

      {repo.topics.length > 0 && (
        <div className={styles.cardTopics}>
          {repo.topics.slice(0, 3).map(topic => (
            <Badge key={topic} variant="default" size="sm">{topic}</Badge>
          ))}
        </div>
      )}
    </motion.a>
  );
}

function RepoListItem({ repo, index, renderIcon }: { repo: GitHubRepo; index: number; renderIcon: (name: string) => JSX.Element }) {
  const langColor = getLanguageColor(repo.language || '');

  return (
    <motion.a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.listItem}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
    >
      <div className={styles.listItemIcon}>
        {renderIcon(repo.name)}
      </div>
      <div className={styles.listItemContent}>
        <div className={styles.listItemHeader}>
          <h3 className={styles.listItemName}>{repo.name}</h3>
          <span className={styles.listItemOwner}>/ {repo.fullName.split('/')[0]}</span>
        </div>
        <p className={styles.listItemDesc}>{repo.description}</p>
        <div className={styles.listItemMeta}>
          {repo.language && (
            <span className={styles.metaItem}>
              <span className={styles.langDot} style={{ backgroundColor: langColor }} />
              {repo.language}
            </span>
          )}
          <span className={styles.metaItem}>
            <StarIcon size={12} />
            {formatNumber(repo.stars)}
          </span>
          <span className={styles.metaItem}>
            <GitForkIcon size={12} />
            {formatNumber(repo.forks)}
          </span>
          <span className={styles.metaItem}>
            Updated {formatDate(repo.pushedAt)}
          </span>
        </div>
      </div>
      {repo.topics.length > 0 && (
        <div className={styles.listItemTopics}>
          {repo.topics.slice(0, 2).map(topic => (
            <Badge key={topic} variant="default" size="sm">{topic}</Badge>
          ))}
        </div>
      )}
      <ExternalLinkIcon size={14} className={styles.listExternalIcon} />
    </motion.a>
  );
}
