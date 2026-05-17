"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { StarIcon, DownloadIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";
import styles from "./SkillCard.module.css";

interface SkillCardProps {
  name: string;
  description?: string | null;
  icon?: string;
  image?: string;
  tags?: string[];
  stars?: number;
  platform?: "openclaw" | "hermes" | "mcp";
  category?: string;
  installs?: number;
  rating?: number;
  href: string;
  className?: string;
}

const platformLabels = {
  openclaw: "OpenClaw",
  hermes: "Hermes",
  mcp: "MCP",
};

const platformColors = {
  openclaw: "primary" as const,
  hermes: "accent" as const,
  mcp: "success" as const,
};

export function SkillCard({
  name,
  description,
  icon,
  image,
  tags,
  stars,
  platform,
  category,
  installs,
  rating,
  href,
  className,
}: SkillCardProps) {
  return (
    <Link href={href} className={styles.link}>
      <motion.div
        className={cn(styles.card, className)}
        whileHover={{ y: -4, scale: 1.03 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {/* Icon */}
        <div className={styles.iconWrapper}>
          {icon ? (
            <img src={icon} alt={name} className={styles.icon} />
          ) : image ? (
            <img src={image} alt={name} className={styles.icon} />
          ) : (
            <div className={styles.iconPlaceholder}>
              <span>⚡</span>
            </div>
          )}
        </div>

        {/* Platform Badge */}
        {platform && (
          <Badge variant={platformColors[platform]} size="sm" className={styles.platformBadge}>
            {platformLabels[platform]}
          </Badge>
        )}

        {/* Content */}
        <div className={styles.content}>
          <h3 className={styles.name}>{name}</h3>
          {category && <p className={styles.category}>{category}</p>}
          {description && <p className={styles.description}>{description}</p>}
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className={styles.tags}>
            {tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="default" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Stats */}
        {(installs !== undefined || rating !== undefined || stars !== undefined) && (
          <div className={styles.stats}>
            {rating !== undefined && (
              <div className={styles.stat}>
                <StarIcon size={14} />
                <span>{rating.toFixed(1)}</span>
              </div>
            )}
            {stars !== undefined && (
              <div className={styles.stat}>
                <StarIcon size={14} />
                <span>{formatNumber(stars)}</span>
              </div>
            )}
            {installs !== undefined && (
              <div className={styles.stat}>
                <DownloadIcon size={14} />
                <span>{formatNumber(installs)}</span>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </Link>
  );
}
