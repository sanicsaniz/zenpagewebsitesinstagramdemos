import type { Variants } from 'framer-motion';

type Direction = 'up' | 'down' | 'left' | 'right';

const defaultEase: number[] = [0.4, 0.0, 0.2, 1];

export const fadeIn = (direction: Direction = 'up', delay = 0.2): Variants => ({
  hidden: {
    y: direction === 'up' ? 40 : direction === 'down' ? -40 : 0,
    x: direction === 'left' ? 40 : direction === 'right' ? -40 : 0,
    opacity: 0,
  },
  show: {
    y: 0,
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: defaultEase,
      delay,
    },
  },
});

export const staggerContainer = (staggerChildren = 0.1, delayChildren = 0.1): Variants => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const scaleIn = (scale = 0.9): Variants => ({
  hidden: { 
    scale,
    opacity: 0,
  },
  show: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: defaultEase,
    },
  },
});
