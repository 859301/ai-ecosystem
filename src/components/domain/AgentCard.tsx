"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BotIcon, StarIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn, formatNumber } from "@/lib/utils";
import styles from "./AgentCard.module.css";

interface AgentCardProps {
  name: string;
  description: string | null;
  logo?: string;
  framework?: string;
  features?: string[];
  platforms?: ("openclaw" | "hermes" | "mcp")[];
  stars?: number;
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

export function AgentCard({
  name,
  description,
  logo,
  framework,
  features = [],
  platforms = [],
  stars,
  href,
  className,
}: AgentCardProps) {
  return (
    <Link href={href} className={styles.link}>
      <motion.div
        className={cn(styles.card, className)}
        whileHover={{ y: -8, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        {/* Logo */}
        <div className={styles.logoWrapper}>
          {logo ? (
            <img src={logo} alt={name} className={styles.logo} />
          ) : (
            <div className={styles.logoPlaceholder}>
              <BotIcon size={32} />
            </div>
          )}
        </div>

        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.name}>{name}</h3>
          {platforms && platforms.length > 0 && (
            <div className={styles.platforms}>
              {platforms.map((p) => (
                <Badge key={p} variant={platformColors[p]} size="sm">
                  {platformLabels[p]}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Framework */}
        {framework && (
          <p className={styles.framework}>Framework: {framework}</p>
        )}

        {/* Description */}
        {description && <p className={styles.description}>{description}</p>}

        {/* Features */}
        {features && features.length > 0 && (
          <div className={styles.features}>
            {features.slice(0, 3).map((f) => (
              <span key={f} className={styles.feature}>
                {f}
              </span>
            ))}
          </div>
        )}

        {/* Stars */}
        {stars !== undefined && (
          <div className={styles.footer}>
            <StarIcon size={14} />
            <span>{formatNumber(stars)}</span>
          </div>
        )}
      </motion.div>
    </Link>
  );
}
