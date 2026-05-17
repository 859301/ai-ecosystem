import { type Transition, type Variants } from "framer-motion";

/**
 * Animation System Configuration
 * Unified animation values for consistent motion across all components
 */

// ========================
// Transition Presets
// ========================

export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  in: [0.7, 0, 0.84, 0] as const,
  bounce: [0.34, 1.56, 0.64, 1] as const,
};

export const duration = {
  instant: 0.05,
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  slower: 0.6,
};

export const spring = {
  soft: { type: "spring" as const, stiffness: 300, damping: 30 },
  medium: { type: "spring" as const, stiffness: 400, damping: 25 },
  stiff: { type: "spring" as const, stiffness: 500, damping: 20 },
};

// ========================
// Base Transitions
// ========================

export const fadeTransition: Transition = {
  duration: duration.normal,
  ease: ease.out,
};

export const slideUpTransition: Transition = {
  duration: duration.slow,
  ease: ease.out,
};

// ========================
// Variants
// ========================

// Fade In
export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fadeTransition,
  },
  exit: {
    opacity: 0,
    transition: { duration: duration.fast, ease: ease.in },
  },
};

// Fade In Up
export const fadeInUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: slideUpTransition,
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: duration.fast, ease: ease.in },
  },
};

// Fade In Scale
export const fadeInScaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: slideUpTransition,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: duration.fast, ease: ease.in },
  },
};

// Slide In From Right
export const slideInRightVariants: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: slideUpTransition,
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: duration.fast, ease: ease.in },
  },
};

// Stagger Container
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

// Stagger Item
export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slow,
      ease: ease.out,
    },
  },
};

// Scale In
export const scaleInVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { ...spring.medium, duration: duration.normal },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: duration.fast },
  },
};

// ========================
// Hover Variants
// ========================

export const cardHoverVariants = {
  whileHover: { y: -4, scale: 1.02 },
  transition: spring.medium,
};

export const buttonHoverVariants = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.98 },
  transition: spring.soft,
};

export const iconHoverVariants = {
  whileHover: { scale: 1.1, rotate: 5 },
  transition: spring.soft,
};

// ========================
// Scroll Reveal Hook Config
// ========================

export const scrollRevealConfig = {
  threshold: 0.2,
  once: true,
  amount: 0.3 as const,
};

export const scrollRevealTransition = {
  duration: duration.slower,
  ease: ease.out,
};

// ========================
// Animation Presets for Components
// ========================

export const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: fadeTransition,
};

export const heroTextVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slower, ease: ease.out, delay: 0.1 },
  },
};

export const heroStaggerVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};
