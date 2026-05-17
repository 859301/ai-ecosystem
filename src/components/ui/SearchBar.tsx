"use client";

import { cn } from "@/lib/utils";
import { SearchIcon, Command } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./SearchBar.module.css";

interface SearchBarProps {
  className?: string;
  size?: "md" | "lg" | "xl";
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({
  className,
  size = "lg",
  placeholder = "Search AI projects, agents, models...",
  onSearch,
}: SearchBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onSearch) {
      onSearch((e.target as HTMLInputElement).value);
    }
  };

  return (
    <motion.div
      className={cn(styles.wrapper, styles[size], className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
    >
      <SearchIcon className={styles.icon} />
      <input
        type="text"
        className={styles.input}
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
      />
      <div className={styles.shortcuts}>
        <kbd className={styles.kbd}>
          <Command size={12} />
        </kbd>
        <kbd className={styles.kbd}>K</kbd>
      </div>
    </motion.div>
  );
}
