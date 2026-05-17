"use client";

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import styles from "./Section.module.css";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg" | "xl";
  background?: "ground" | "card" | "elevated" | "glass";
  children: React.ReactNode;
}

export function Section({
  className,
  size = "lg",
  background = "ground",
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(styles.section, styles[size], styles[background], className)}
      {...props}
    >
      {children}
    </section>
  );
}

interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function SectionHeader({
  className,
  title,
  subtitle,
  icon,
  action,
}: SectionHeaderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.div
      ref={ref}
      className={cn(styles.header, className)}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.headerContent}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </motion.div>
  );
}
