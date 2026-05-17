"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WorkflowIcon, PlayIcon, PauseIcon,
  ClockIcon, ArrowRightIcon, SparklesIcon,
  MessageSquareIcon, CodeIcon, DatabaseIcon, GlobeIcon
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import styles from "./page.module.css";

const WORKFLOWS = [
  {
    id: "web-research",
    name: "网络研究助手",
    description: "自动搜索、阅读和总结网页内容，提取关键信息",
    icon: GlobeIcon,
    color: "#818cf8",
    steps: [
      { name: "搜索", description: "使用关键词搜索相关网页", icon: SearchIcon },
      { name: "抓取", description: "抓取页面内容和结构化数据", icon: DatabaseIcon },
      { name: "总结", description: "生成简洁的中文摘要", icon: MessageSquareIcon },
    ],
    agents: ["OpenClaw Web Scraper", "Hermes Context Manager"],
    estimatedTime: "5-10 分钟",
  },
  {
    id: "code-review",
    name: "代码审查助手",
    description: "自动分析代码库，进行安全扫描和提出改进建议",
    icon: CodeIcon,
    color: "#22c55e",
    steps: [
      { name: "扫描", description: "检测安全漏洞和代码异味", icon: SearchIcon },
      { name: "分析", description: "分析代码复杂度和性能", icon: DatabaseIcon },
      { name: "报告", description: "生成详细的审查报告", icon: MessageSquareIcon },
    ],
    agents: ["Code Agent", "Security Scanner"],
    estimatedTime: "10-30 分钟",
  },
  {
    id: "content-creation",
    name: "内容创作工作流",
    description: "从选题到成稿的完整内容创作流程",
    icon: SparklesIcon,
    color: "#f97316",
    steps: [
      { name: "选题", description: "分析热点和用户兴趣", icon: SearchIcon },
      { name: "撰写", description: "生成初稿和多个版本", icon: CodeIcon },
      { name: "优化", description: "改进语言和结构", icon: MessageSquareIcon },
    ],
    agents: ["Writer Agent", "Editor Agent"],
    estimatedTime: "15-20 分钟",
  },
  {
    id: "data-pipeline",
    name: "数据管道",
    description: "从多个数据源提取、转换并加载到目标系统",
    icon: DatabaseIcon,
    color: "#06b6d4",
    steps: [
      { name: "提取", description: "从 API 和文件读取数据", icon: SearchIcon },
      { name: "转换", description: "清洗和转换数据格式", icon: CodeIcon },
      { name: "加载", description: "写入目标数据库", icon: DatabaseIcon },
    ],
    agents: ["ETL Agent", "Data Validator"],
    estimatedTime: "20-60 分钟",
  },
];

function SearchIcon(props: any) {
  return (
    <svg width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"/>
      <path d="M21 21l-4.35-4.35"/>
    </svg>
  );
}

export default function WorkflowsPage() {
  const [activeWorkflow, setActiveWorkflow] = useState<string | null>(null);

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <WorkflowIcon className={styles.headerIcon} size={32} />
          <div>
            <h1 className={styles.title}>Workflows</h1>
            <p className={styles.subtitle}>AI 工作流模板，快速构建自动化流程</p>
          </div>
        </div>
      </div>

      {/* Workflow Grid */}
      <div className={styles.grid}>
        {WORKFLOWS.map((workflow, index) => {
          const Icon = workflow.icon;
          const isActive = activeWorkflow === workflow.id;
          
          return (
            <motion.div
              key={workflow.id}
              className={`${styles.card} ${isActive ? styles.active : ""}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setActiveWorkflow(isActive ? null : workflow.id)}
            >
              <div className={styles.cardHeader}>
                <div 
                  className={styles.iconWrapper}
                  style={{ background: `${workflow.color}20`, color: workflow.color }}
                >
                  <Icon size={24} />
                </div>
                <Badge variant="default" size="sm">
                  <ClockIcon size={12} />
                  {workflow.estimatedTime}
                </Badge>
              </div>

              <h3 className={styles.cardTitle}>{workflow.name}</h3>
              <p className={styles.cardDescription}>{workflow.description}</p>

              {/* Steps Preview */}
              <div className={styles.steps}>
                {workflow.steps.map((step, i) => (
                  <div key={i} className={styles.step}>
                    <div className={styles.stepNumber}>{i + 1}</div>
                    <div className={styles.stepContent}>
                      <span className={styles.stepName}>{step.name}</span>
                      <span className={styles.stepDesc}>{step.description}</span>
                    </div>
                    {i < workflow.steps.length - 1 && (
                      <ArrowRightIcon size={14} className={styles.stepArrow} />
                    )}
                  </div>
                ))}
              </div>

              {/* Expanded Content */}
              {isActive && (
                <motion.div 
                  className={styles.expanded}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                >
                  <div className={styles.agents}>
                    <span className={styles.agentsLabel}>使用组件:</span>
                    <div className={styles.agentTags}>
                      {workflow.agents.map((agent, i) => (
                        <Badge key={i} variant="primary" size="sm">{agent}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className={styles.actions}>
                    <Button variant="primary" size="md">
                      <PlayIcon size={14} />
                      运行工作流
                    </Button>
                    <Button variant="ghost" size="md">
                      查看详情
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* CTA */}
      <div className={styles.cta}>
        <h2 className={styles.ctaTitle}>自定义工作流</h2>
        <p className={styles.ctaDesc}>
          使用 OpenClaw Skills 和 Hermes Agent 组合创建你自己的工作流
        </p>
        <Button variant="secondary" size="lg">
          了解如何创建
          <ArrowRightIcon size={16} />
        </Button>
      </div>
    </div>
  );
}
