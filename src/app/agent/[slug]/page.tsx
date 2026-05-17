"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  StarIcon, GitForkIcon, ExternalLinkIcon,
  Github, BookOpenIcon, RocketIcon,
  AlertCircleIcon, CheckCircleIcon, ArrowLeftIcon,
  TrendingUpIcon, CalendarIcon, ShieldIcon,
  UsersIcon, CpuIcon, ZapIcon
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getAgentBySlug, getTrendingAgents } from "@/data/agents";
import { cn, formatNumber } from "@/lib/utils";
import styles from "./page.module.css";

export default function AgentDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const agent = getAgentBySlug(slug);
  const relatedAgents = getTrendingAgents(6).filter(a => a.slug !== slug).slice(0, 3);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  if (!agent) {
    return (
      <div className={styles.notFound}>
        <AlertCircleIcon size={48} />
        <h1>Agent 未找到</h1>
        <p>抱歉，找不到这个 Agent</p>
        <Link href="/">
          <Button variant="primary">返回首页</Button>
        </Link>
      </div>
    );
  }

  const aiSummary = agent.ai_summary;

  return (
    <div className={styles.container}>
      {/* Back Button */}
      <div className={styles.backBar}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeftIcon size={16} />
          返回
        </Link>
      </div>

      {/* Hero Section */}
      <motion.div
        className={styles.hero}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: loaded ? 1 : 0, y: loaded ? 0 : 20 }}
        transition={{ duration: 0.4 }}
      >
        <div className={styles.heroContent}>
          <div className={styles.logoWrapper}>
            <img
              src={agent.logo_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${agent.slug}`}
              alt={agent.title}
              className={styles.logo}
            />
          </div>

          <div className={styles.titleGroup}>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>{agent.title}</h1>
              {agent.is_verified && (
                <Badge variant="primary" size="sm">
                  <CheckCircleIcon size={12} />
                  已验证
                </Badge>
              )}
            </div>
            <p className={styles.description}>
              {aiSummary?.description_zh || agent.full_description}
            </p>

            <div className={styles.meta}>
              {agent.primary_language && (
                <span className={styles.metaItem}>
                  <span className={styles.metaDot} style={{ background: "#818cf8" }} />
                  {agent.primary_language}
                </span>
              )}
              <span className={styles.metaItem}>
                <UsersIcon size={14} />
                多智能体
              </span>
              <span className={styles.metaItem}>
                <ShieldIcon size={14} />
                {agent.license}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className={styles.statsCards}>
          <div className={styles.statCard}>
            <StarIcon className={styles.statIcon} size={20} />
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{formatNumber(agent.stars)}</span>
              <span className={styles.statLabel}>Stars</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <GitForkIcon className={styles.statIcon} size={20} />
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{formatNumber(agent.forks)}</span>
              <span className={styles.statLabel}>Forks</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <TrendingUpIcon className={styles.statIcon} size={20} />
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{agent.trending_score.toFixed(1)}</span>
              <span className={styles.statLabel}>热度</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <CalendarIcon className={styles.statIcon} size={20} />
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{agent.trending_rank}</span>
              <span className={styles.statLabel}>排名</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className={styles.actions}
        initial={{ opacity: 0 }}
        animate={{ opacity: loaded ? 1 : 0 }}
        transition={{ delay: 0.2 }}
      >
        {agent.github_url && (
          <a href={agent.github_url} target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="lg">
              <Github size={18} />
              GitHub
            </Button>
          </a>
        )}
        {agent.website_url && (
          <a href={agent.website_url} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="lg">
              <ExternalLinkIcon size={18} />
              官网
            </Button>
          </a>
        )}
        {agent.documentation_url && (
          <a href={agent.documentation_url} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="lg">
              <BookOpenIcon size={18} />
              文档
            </Button>
          </a>
        )}
      </motion.div>

      {/* Content Grid */}
      <div className={styles.contentGrid}>
        {/* Main Content */}
        <div className={styles.mainContent}>
          {/* Highlights */}
          {aiSummary?.highlights && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>核心亮点</h2>
              <div className={styles.highlights}>
                {aiSummary.highlights.map((highlight, i) => (
                  <div key={i} className={styles.highlight}>
                    <CheckCircleIcon size={16} className={styles.highlightIcon} />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Use Cases */}
          {aiSummary?.use_cases && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>使用场景</h2>
              <div className={styles.useCases}>
                {aiSummary.use_cases.map((uc, i) => (
                  <div key={i} className={styles.useCase}>
                    <div className={styles.useCaseIcon}>
                      <RocketIcon size={18} />
                    </div>
                    <div>
                      <h3 className={styles.useCaseTitle}>{uc.scenario}</h3>
                      <p className={styles.useCaseDesc}>{uc.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Target Audience */}
          {aiSummary?.target_audience && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>适用人群</h2>
              <div className={styles.audience}>
                {aiSummary.target_audience.personas.map((persona, i) => (
                  <Badge key={i} variant="primary" size="md">
                    <ZapIcon size={12} />
                    {persona}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {/* Deployment */}
          {aiSummary?.deployment && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>部署信息</h2>
              <div className={styles.deployment}>
                <div className={styles.deployItem}>
                  <span className={styles.deployLabel}>难度</span>
                  <Badge
                    variant={
                      aiSummary.deployment.difficulty === "easy" ? "accent" :
                      aiSummary.deployment.difficulty === "medium" ? "primary" : "default"
                    }
                  >
                    {aiSummary.deployment.difficulty === "easy" ? "简单" :
                     aiSummary.deployment.difficulty === "medium" ? "中等" : "困难"}
                  </Badge>
                </div>
                <div className={styles.deployItem}>
                  <span className={styles.deployLabel}>预计时间</span>
                  <span className={styles.deployValue}>{aiSummary.deployment.estimated_time}</span>
                </div>
                <div className={styles.deployItem}>
                  <span className={styles.deployLabel}>前置要求</span>
                  <span className={styles.deployValue}>{aiSummary.deployment.prerequisites?.join(", ")}</span>
                </div>
              </div>
            </section>
          )}

          {/* Technical Stack */}
          {aiSummary?.technical && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>技术栈</h2>
              <div className={styles.techStack}>
                <div className={styles.stackItem}>
                  <CpuIcon size={14} />
                  <span>语言:</span>
                  <strong>{aiSummary.technical.stack?.join(", ")}</strong>
                </div>
                <div className={styles.stackItem}>
                  <span>要求:</span>
                  <strong>{aiSummary.technical.requirements?.join(", ")}</strong>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          {/* Tags */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>标签</h3>
            <div className={styles.tags}>
              {agent.tags?.map((tag) => (
                <Badge key={tag} variant="default" size="md">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>分类</h3>
            <Badge variant="primary" size="md">
              {agent.category}
            </Badge>
          </div>

          {/* Pricing */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideTitle}>定价</h3>
            <Badge
              variant={agent.pricing_model === "open_source" ? "accent" : "primary"}
              size="md"
            >
              {agent.pricing_model === "open_source" ? "开源免费" : "付费"}
            </Badge>
          </div>

          {/* Alternatives */}
          {aiSummary?.alternatives && (
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>同类推荐</h3>
              <div className={styles.alternatives}>
                {aiSummary.alternatives.map((alt, i) => (
                  <div key={i} className={styles.alt}>
                    <span className={styles.altName}>{alt.name}</span>
                    <span className={styles.altCompare}>{alt.comparison}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Agents */}
      {relatedAgents.length > 0 && (
        <section className={styles.related}>
          <h2 className={styles.relatedTitle}>相关 Agents</h2>
          <div className={styles.relatedGrid}>
            {relatedAgents.map((related) => (
              <Link
                key={related.slug}
                href={`/agent/${related.slug}`}
                className={styles.relatedCard}
              >
                <img
                  src={related.logo_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${related.slug}`}
                  alt={related.title}
                  className={styles.relatedLogo}
                />
                <div className={styles.relatedInfo}>
                  <h3 className={styles.relatedName}>{related.title}</h3>
                  <p className={styles.relatedDesc}>{related.short_description}</p>
                  <div className={styles.relatedStats}>
                    <StarIcon size={12} />
                    <span>{formatNumber(related.stars)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
