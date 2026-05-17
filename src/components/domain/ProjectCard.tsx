"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { StarIcon, GitForkIcon, TrendingUpIcon, SparklesIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  name: string;
  description: string | null;
  image?: string;
  tags?: string[];
  stars: number;
  forks?: number;
  trending?: boolean;
  isNew?: boolean;
  platform?: "github" | "huggingface" | "ollama" | "local";
  language?: string;
  href: string;
  className?: string;
  featured?: boolean;
}

export function ProjectCard({
  name,
  description,
  image,
  tags = [],
  stars,
  forks,
  trending,
  isNew,
  platform,
  language,
  href,
  className,
  featured,
}: ProjectCardProps) {
  return (
    <Link href={href} className={styles.link}>
      <motion.div
        className={cn(styles.card, featured && styles.featured, className)}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {/* Image */}
        {image && (
          <div className={styles.imageWrapper}>
            <img src={image} alt={name} className={styles.image} />
          </div>
        )}

        {/* Badges */}
        {(trending || isNew) && (
          <div className={styles.badges}>
            {trending && (
              <Badge variant="primary" size="sm">
                <TrendingUpIcon size={12} />
                Trending
              </Badge>
            )}
            {isNew && (
              <Badge variant="accent" size="sm">
                <SparklesIcon size={12} />
                New
              </Badge>
            )}
          </div>
        )}

        {/* Content */}
        <div className={styles.content}>
          <h3 className={styles.title}>{name}</h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className={styles.tags}>
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="default" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <StarIcon size={14} />
            <span>{formatNumber(stars)}</span>
          </div>
          {forks !== undefined && (
            <div className={styles.stat}>
              <GitForkIcon size={14} />
              <span>{formatNumber(forks)}</span>
            </div>
          )}
          {language && (
            <Badge variant="default" size="sm">
              {language}
            </Badge>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
