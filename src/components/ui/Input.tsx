"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import styles from "./Input.module.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  error?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { className, icon, iconPosition = "left", error, type = "text", ...props },
    ref
  ) => {
    return (
      <div className={styles.wrapper}>
        {icon && iconPosition === "left" && (
          <span className={cn(styles.icon, styles.iconLeft)}>{icon}</span>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            styles.input,
            icon && iconPosition === "left" && styles.hasIconLeft,
            icon && iconPosition === "right" && styles.hasIconRight,
            error && styles.error,
            className
          )}
          {...props}
        />
        {icon && iconPosition === "right" && (
          <span className={cn(styles.icon, styles.iconRight)}>{icon}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
