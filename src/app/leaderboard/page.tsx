"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TrophyIcon, TrendingUpIcon, StarIcon, GitForkIcon, EyeIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";
import { getTrendingProjects } from "@/data/projects";
import { AGENTS } from "@/data/agents";
import { MODELS } from "@/data/models";
import styles from "./page.module.css";

type TabType = "projects" | "agents" | "models";

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>("projects");
  const [timeRange, setTimeRange] = useState<"daily" | "weekly" | "monthly">("weekly");

  const projects = getTrendingProjects(20);
  const agents = [...AGENTS].sort((a, b) => b.trending_score - a.trending_score).slice(0, 20);
  const models = [...MODELS].sort((a, b) => b.trending_score - a.trending_score).slice(0, 20);

  const getTimeRangeLabel = (project: any) => {
    switch (timeRange) {
      case "daily": return project.trending_score;
      case "weekly": return project.trending_weekly;
      case "monthly": return project.trending_monthly;
      default: return project.trending_score;
    }
  };

  const renderProjectRow = (project: any, index: number) => (
    <motion.div
      key={project.id}
      className={styles.row}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className={styles.rank}>
        {index < 3 ? (
          <TrophyIcon className={cn(styles.trophy, index === 0 && styles.gold, index === 1 && styles.silver, index === 2 && styles.bronze)} size={20} />
        ) : (
          <span className={styles.rankNumber}>#{index + 1}</span>
        )}
      </div>
      <div className={styles.info}>
        <img src={project.logo_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${project.slug}`} alt={project.title} className={styles.logo} />
        <div className={styles.details}>
          <h3 className={styles.name}>{project.title}</h3>
          <p className={styles.description}>{project.ai_summary?.short_description_zh || project.short_description}</p>
        </div>
      </div>
      <div className={styles.tags}>
        {project.tags?.slice(0, 2).map((tag: string) => (
          <Badge key={tag} variant="default" size="sm">{tag}</Badge>
        ))}
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <StarIcon size={14} />
          <span>{formatNumber(project.stars)}</span>
        </div>
        <div className={styles.stat}>
          <GitForkIcon size={14} />
          <span>{formatNumber(project.forks)}</span>
        </div>
      </div>
      <div className={styles.score}>
        <TrendingUpIcon size={16} className={styles.trendIcon} />
        <span>{getTimeRangeLabel(project).toFixed(1)}</span>
      </div>
    </motion.div>
  );

  const renderAgentRow = (agent: any, index: number) => (
    <motion.div
      key={agent.id}
      className={styles.row}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className={styles.rank}>
        {index < 3 ? (
          <TrophyIcon className={cn(styles.trophy, index === 0 && styles.gold, index === 1 && styles.silver, index === 2 && styles.bronze)} size={20} />
        ) : (
          <span className={styles.rankNumber}>#{index + 1}</span>
        )}
      </div>
      <div className={styles.info}>
        <img src={agent.logo_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${agent.slug}`} alt={agent.title} className={styles.logo} />
        <div className={styles.details}>
          <h3 className={styles.name}>{agent.title}</h3>
          <p className={styles.description}>{agent.ai_summary?.short_description_zh || agent.short_description}</p>
        </div>
      </div>
      <div className={styles.tags}>
        {agent.tags?.slice(0, 2).map((tag: string) => (
          <Badge key={tag} variant="default" size="sm">{tag}</Badge>
        ))}
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <StarIcon size={14} />
          <span>{formatNumber(agent.stars)}</span>
        </div>
      </div>
      <div className={styles.score}>
        <TrendingUpIcon size={16} className={styles.trendIcon} />
        <span>{getTimeRangeLabel(agent).toFixed(1)}</span>
      </div>
    </motion.div>
  );

  const renderModelRow = (model: any, index: number) => (
    <motion.div
      key={model.id}
      className={styles.row}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className={styles.rank}>
        {index < 3 ? (
          <TrophyIcon className={cn(styles.trophy, index === 0 && styles.gold, index === 1 && styles.silver, index === 2 && styles.bronze)} size={20} />
        ) : (
          <span className={styles.rankNumber}>#{index + 1}</span>
        )}
      </div>
      <div className={styles.info}>
        <img src={model.logo_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${model.slug}`} alt={model.title} className={styles.logo} />
        <div className={styles.details}>
          <h3 className={styles.name}>{model.title}</h3>
          <p className={styles.description}>{model.ai_summary?.short_description_zh || model.short_description}</p>
        </div>
      </div>
      <div className={styles.tags}>
        {model.tags?.slice(0, 2).map((tag: string) => (
          <Badge key={tag} variant="default" size="sm">{tag}</Badge>
        ))}
      </div>
      <div className={styles.stats}>
        <Badge variant={model.pricing_model === "paid" ? "accent" : "default"} size="sm">
          {model.pricing_model === "paid" ? "付费" : "免费"}
        </Badge>
      </div>
      <div className={styles.score}>
        <TrendingUpIcon size={16} className={styles.trendIcon} />
        <span>{getTimeRangeLabel(model).toFixed(1)}</span>
      </div>
    </motion.div>
  );

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <TrophyIcon className={styles.headerIcon} size={32} />
          <div>
            <h1 className={styles.title}>Leaderboard</h1>
            <p className={styles.subtitle}>热门 AI 资源实时榜单</p>
          </div>
        </div>
        
        {/* Time Range Selector */}
        <div className={styles.timeSelector}>
          <button
            className={cn(styles.timeButton, timeRange === "daily" && styles.active)}
            onClick={() => setTimeRange("daily")}
          >
            今日
          </button>
          <button
            className={cn(styles.timeButton, timeRange === "weekly" && styles.active)}
            onClick={() => setTimeRange("weekly")}
          >
            本周
          </button>
          <button
            className={cn(styles.timeButton, timeRange === "monthly" && styles.active)}
            onClick={() => setTimeRange("monthly")}
          >
            本月
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={cn(styles.tab, activeTab === "projects" && styles.activeTab)}
          onClick={() => setActiveTab("projects")}
        >
          开源项目
        </button>
        <button
          className={cn(styles.tab, activeTab === "agents" && styles.activeTab)}
          onClick={() => setActiveTab("agents")}
        >
          AI Agents
        </button>
        <button
          className={cn(styles.tab, activeTab === "models" && styles.activeTab)}
          onClick={() => setActiveTab("models")}
        >
          AI 模型
        </button>
      </div>

      {/* Table Header */}
      <div className={styles.tableHeader}>
        <div className={styles.headerRank}>#</div>
        <div className={styles.headerInfo}>名称</div>
        <div className={styles.headerTags}>标签</div>
        <div className={styles.headerStats}>数据</div>
        <div className={styles.headerScore}>热度</div>
      </div>

      {/* Table Body */}
      <div className={styles.tableBody}>
        {activeTab === "projects" && projects.map((project, index) => renderProjectRow(project, index))}
        {activeTab === "agents" && agents.map((agent, index) => renderAgentRow(agent, index))}
        {activeTab === "models" && models.map((model, index) => renderModelRow(model, index))}
      </div>
    </div>
  );
}
