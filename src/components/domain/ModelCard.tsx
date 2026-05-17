"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUpIcon, StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";
import styles from "./ModelCard.module.css";

interface ModelCardProps {
  name: string;
  description?: string | null;
  image?: string;
  tags?: string[];
  trendingScore?: number;
  pricing?: string;
  href: string;
  className?: string;
}

export function ModelCard({
  name,
  description,
  image,
  tags,
  trendingScore,
  pricing,
  href,
  className,
}: ModelCardProps) {
  return (
    <Link href={href} className={styles.link}>
      <motion.div
        className={`${styles.card} ${className || ""}`}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {/* Image */}
        {image && (
          <div className={styles.imageWrapper}>
            <img src={image} alt={name} className={styles.image} />
          </div>
        )}

        {/* Name */}
        <h3 className={styles.name}>{name}</h3>

        {/* Description */}
        {description && (
          <p className={styles.description}>{description}</p>
        )}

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

        {/* Footer */}
        <div className={styles.footer}>
          {trendingScore !== undefined && (
            <div className={styles.trending}>
              <TrendingUpIcon size={12} />
              <span>{trendingScore.toFixed(1)}</span>
            </div>
          )}
          {pricing && (
            <Badge
              variant={pricing === "open_source" ? "accent" : "primary"}
              size="sm"
            >
              {pricing === "open_source" ? "开源" : "付费"}
            </Badge>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
