"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRightIcon, TrendingUpIcon } from "lucide-react";
import { getProjectIcon, getLetterAvatarUrl } from "@/lib/db/icon-service";
import { PROJECTS, AGENTS, MODELS } from "@/data";
import styles from "./page.module.css";

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const quickTypes = [
    { label: "开源项目", icon: "📦", type: "project" },
    { label: "Agent", icon: "🤖", type: "agent" },
    { label: "模型", icon: "🧠", type: "model" },
    { label: "Skills", icon: "🎯", type: "skill" },
  ];

  // Get real data sorted by trending score
  const trendingProjects = [...PROJECTS]
    .sort((a, b) => (b.trending_score || 0) - (a.trending_score || 0))
    .slice(0, 5);

  const featuredAgents = [...AGENTS]
    .sort((a, b) => (b.trending_score || 0) - (a.trending_score || 0))
    .slice(0, 3);

  const featuredModels = [...MODELS]
    .sort((a, b) => (b.trending_score || 0) - (a.trending_score || 0))
    .slice(0, 3);

  // 渲染项目图标
  const renderIcon = (name: string, fallbackLetter: string) => {
    const iconUrl = getProjectIcon(name);
    if (iconUrl) {
      return <img src={iconUrl} alt={name} className={styles.resourceIconImg} />;
    }
    return <span className={styles.resourceIconLetter}>{fallbackLetter}</span>;
  };

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.heroTitle}>
            <span className={styles.heroTitleGradient}>AI 资源大仓库</span>
          </h1>
          <p className={styles.heroSubtitle}>
            发现、探索全球最前沿的 AI 项目、Agent、模型和开源工具
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索 AI Agent、模型、工具..."
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchButton}>
              🔍 搜索
            </button>
          </form>

          {/* Quick Type Filters */}
          <div className={styles.quickTypes}>
            {quickTypes.map((type) => (
              <button
                key={type.type}
                onClick={() => router.push(`/search?type=${type.type}`)}
                className={styles.quickTypeBtn}
              >
                <span>{type.icon}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Trending Projects */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>🔥</span>
              热门开源项目
            </h2>
            <button
              onClick={() => router.push("/search?type=project")}
              className={styles.viewAllBtn}
            >
              查看全部 <ArrowRightIcon size={14} />
            </button>
          </div>
          <div className={styles.resourceList}>
            {trendingProjects.map((project, index) => (
              <motion.div
                key={project.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/project/${project.slug}`} className={styles.resourceItem}>
                  <div className={styles.resourceIcon}>
                    {renderIcon(project.title, project.title.charAt(0))}
                  </div>
                  <div className={styles.resourceInfo}>
                    <div className={styles.resourceName}>
                      {project.title}
                      {project.is_featured && (
                        <span className={`${styles.badge} ${styles.badgeHot}`}>HOT</span>
                      )}
                    </div>
                    <div className={styles.resourceDesc}>{project.short_description}</div>
                    <div className={styles.resourceTags}>
                      {(project.tags || []).slice(0, 3).map((tag: string) => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                      <span className={styles.tag}>{project.primary_language}</span>
                    </div>
                  </div>
                  <div className={styles.resourceStats}>
                    <div className={styles.stat}>
                      <span className={styles.statIcon}>⭐</span>
                      <span>{(project.stars || 0) >= 1000 ? `${(project.stars / 1000).toFixed(1)}k` : project.stars}</span>
                    </div>
                    <div className={styles.stat}>
                      <span className={styles.statIcon}>🍴</span>
                      <span>{(project.forks || 0) >= 1000 ? `${(project.forks / 1000).toFixed(1)}k` : project.forks}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured Agents */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>🤖</span>
              热门 AI Agents
            </h2>
            <button
              onClick={() => router.push("/search?type=agent")}
              className={styles.viewAllBtn}
            >
              查看全部 <ArrowRightIcon size={14} />
            </button>
          </div>
          <div className={styles.resourceList}>
            {featuredAgents.map((agent, index) => (
              <motion.div
                key={agent.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/agent/${agent.slug}`} className={styles.resourceItem}>
                  <div className={styles.resourceIcon}>
                    {renderIcon(agent.title, agent.title.charAt(0))}
                  </div>
                  <div className={styles.resourceInfo}>
                    <div className={styles.resourceName}>
                      {agent.title}
                    </div>
                    <div className={styles.resourceDesc}>{agent.short_description}</div>
                    <div className={styles.resourceTags}>
                      {(agent.tags || []).slice(0, 2).map((tag: string) => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className={styles.resourceStats}>
                    <div className={styles.stat}>
                      <span className={styles.statIcon}>⭐</span>
                      <span>{(agent.stars || 0) >= 1000 ? `${(agent.stars / 1000).toFixed(1)}k` : agent.stars}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured Models */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>🧠</span>
              AI Model Hub
            </h2>
            <button
              onClick={() => router.push("/search?type=model")}
              className={styles.viewAllBtn}
            >
              查看全部 <ArrowRightIcon size={14} />
            </button>
          </div>
          <div className={styles.resourceList}>
            {featuredModels.map((model, index) => (
              <motion.div
                key={model.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/model/${model.slug}`} className={styles.resourceItem}>
                  <div className={styles.resourceIcon}>
                    {renderIcon(model.title, model.title.charAt(0))}
                  </div>
                  <div className={styles.resourceInfo}>
                    <div className={styles.resourceName}>
                      {model.title}
                      <span className={styles.tag}>{model.primary_language || model.category}</span>
                    </div>
                    <div className={styles.resourceDesc}>{model.short_description}</div>
                    <div className={styles.resourceTags}>
                      <span className={styles.tag}>{model.pricing_model || 'open_source'}</span>
                    </div>
                  </div>
                  <div className={styles.resourceStats}>
                    <div className={styles.stat}>
                      <span className={styles.statIcon}>📊</span>
                      <span>{model.trending_score || 0}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className={styles.ctaSection}>
          <h2 className={styles.ctaTitle}>准备好探索 AI 生态了吗？</h2>
          <p className={styles.ctaDesc}>开始浏览我们的精选 AI 资源集合</p>
          <button
            onClick={() => router.push("/search")}
            className={styles.ctaButton}
          >
            立即探索 <ArrowRightIcon size={16} />
          </button>
        </section>
      </div>
    </div>
  );
}
