"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { BotIcon, ArrowLeftIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getCategories, getResourcesByCategory } from "@/lib/db/mock-service";
import { formatNumber } from "@/lib/utils";
import styles from "./page.module.css";

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;

  const categories = getCategories();
  const category = categories.find(c => c.id === slug);
  const resources = category ? getResourcesByCategory(category.name) : [];

  if (!category) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <h1>分类未找到</h1>
          <p>抱歉，找不到该分类。</p>
          <Link href="/">
            <Button variant="primary">返回首页</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <section className={styles.header}>
        <div className={styles.headerGlow} style={{ backgroundColor: category.color + "20" }} />
        <div className={styles.headerContent}>
          <Link href="/" className={styles.backLink}>
            <ArrowLeftIcon size={16} />
            返回首页
          </Link>
          <div className={styles.categoryHeader}>
            <div className={styles.categoryIcon} style={{ backgroundColor: category.color + "20", color: category.color }}>
              <BotIcon size={32} />
            </div>
            <div>
              <h1 className={styles.categoryTitle}>{category.name_zh}</h1>
              <p className={styles.categoryDesc}>{category.description}</p>
            </div>
          </div>
          <Badge variant="primary" size="md">{category.resource_count} 个资源</Badge>
        </div>
      </section>

      {/* Resources Grid */}
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>资源列表</h2>
        <div className={styles.grid}>
          {resources.map((resource, index) => (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                href={`/${resource.type}/${resource.slug}`}
                className={styles.resourceCard}
              >
                <div className={styles.resourceRank}>#{index + 1}</div>
                <div className={styles.resourceInfo}>
                  <Badge variant="default" size="sm">{resource.type}</Badge>
                  <h3 className={styles.resourceTitle}>{resource.title}</h3>
                  <p className={styles.resourceDesc}>
                    {resource.short_description || resource.ai_summary?.short_description_zh}
                  </p>
                  <div className={styles.resourceTags}>
                    {resource.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className={styles.tag}>{tag}</span>
                    ))}
                  </div>
                  <div className={styles.resourceMeta}>
                    {resource.stars > 0 && (
                      <span>⭐ {formatNumber(resource.stars)}</span>
                    )}
                    <span>🔥 {resource.trending_score.toFixed(1)}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
