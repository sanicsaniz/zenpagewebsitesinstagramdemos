import { useEffect, useRef } from 'react';

type Props = {
  children: React.ReactNode;
  speed?: number;         // how much scroll delta affects velocity
  damping?: number;       // how quickly motion decays (0..1)
  axis?: 'x' | 'y';       // move along x or y
  className?: string;
};

export default function ScrollParallax({ children, speed = 0.35, damping = 0.08, axis = 'y', className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef<number | null>(null);
  const lastScroll = useRef<number>(window.scrollY || 0);
  const velocity = useRef<number>(0);
  const position = useRef<number>(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScroll.current; // positive when scrolling down
      lastScroll.current = y;
      velocity.current += delta * speed; // accumulate velocity based on direction
      if (raf.current == null) raf.current = requestAnimationFrame(update);
    };

    const update = () => {
      const el = ref.current;
      // integrate velocity into position
      position.current += velocity.current;
      // apply damping
      velocity.current *= (1 - damping);

      if (el) {
        const tx = axis === 'x' ? position.current : 0;
        const ty = axis === 'y' ? position.current : 0;
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
      raf.current = null;
    };

    // prime once
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf.current != null) cancelAnimationFrame(raf.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, [speed, damping, axis]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
