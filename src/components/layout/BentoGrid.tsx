"use client";

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import styles from "./BentoGrid.module.css";

interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 2 | 3 | 4 | 5 | 6;
  gap?: "sm" | "md" | "lg";
}

export function BentoGrid({
  className,
  columns = 4,
  gap = "md",
  children,
  ...props
}: BentoGridProps) {
  return (
    <div
      className={cn(styles.grid, styles[`cols-${columns}`], styles[`gap-${gap}`], className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface BentoItemProps extends HTMLAttributes<HTMLDivElement> {
  span?: {
    col?: 1 | 2 | 3;
    row?: 1 | 2 | 3;
  };
}

export function BentoItem({ className, span, children, ...props }: BentoItemProps) {
  return (
    <div
      className={cn(
        styles.item,
        span?.col && styles[`col-span-${span.col}`],
        span?.row && styles[`row-span-${span.row}`],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
