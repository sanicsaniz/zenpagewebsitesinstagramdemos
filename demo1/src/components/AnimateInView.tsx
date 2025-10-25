import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

type AnimateInViewProps = {
  children: React.ReactNode;
  variants: Variants;
  className?: string;
  threshold?: number | number[];
  triggerOnce?: boolean;
};

export const AnimateInView = ({
  children,
  variants,
  className = '',
  threshold = 0.1,
  triggerOnce = true,
}: AnimateInViewProps) => {
  const [ref, inView] = useInView({
    triggerOnce,
    threshold,
  });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
};

type AnimateOnHoverProps = {
  children: React.ReactNode;
  scale?: number;
  className?: string;
};

export const AnimateOnHover = ({
  children,
  scale = 1.05,
  className = '',
}: AnimateOnHoverProps) => {
  return (
    <motion.div
      whileHover={{ scale }}
      transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

type ParallaxProps = {
  children: React.ReactNode;
  offset?: number;
  className?: string;
};

export const Parallax = ({ children, offset = 30, className = '' }: ParallaxProps) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!ref.current) return;
      
      const rect = ref.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      setPosition({
        x: (x - 0.5) * offset,
        y: (y - 0.5) * offset,
      });
    };

    ref.current.addEventListener('mousemove', handleMouseMove);
    return () => {
      ref.current?.removeEventListener('mousemove', handleMouseMove);
    };
  }, [offset]);

  return (
    <motion.div
      ref={ref}
      style={{
        x: position.x,
        y: position.y,
        transition: 'transform 0.1s ease-out',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
