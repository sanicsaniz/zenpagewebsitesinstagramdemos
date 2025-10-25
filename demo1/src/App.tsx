import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

function App() {
  // Resolve images through bundler to preserve quality and ensure availability
  const imgs = useMemo(() => [
    new URL('../image1.jpg', import.meta.url).href,
    new URL('../image2.jpg', import.meta.url).href,
    new URL('../image3.jpg', import.meta.url).href,
    new URL('../image4.jpg', import.meta.url).href,
  ], []);

  const meta = useMemo(() => [
    {
      kicker: 'Title',
      title: 'Your product',
      desc: 'Stuff stuff stuff',
      align: 'left' as const,
    },
    {
      kicker: 'Title',
      title: 'Experience',
      desc: 'Smoother. Faster. Cleaner.',
      align: 'right' as const,
    },
    {
      kicker: 'Title',
      title: 'Performance',
      desc: 'Optimized visuals with subtle motion.',
      align: 'left' as const,
    },
    {
      kicker: 'Title',
      title: 'Design',
      desc: 'Minimal, full-bleed, high-impact.',
      align: 'right' as const,
    },
  ], []);

  const [index, setIndex] = useState(0);
  const [vw, setVw] = useState<number>(typeof window !== 'undefined' ? window.innerWidth : 0);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setVw(w);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [imgs.length]);


  return (
    <div className="fixed inset-0 bg-black overflow-hidden select-none touch-pan-y">
      {/* Slides track */}
      <motion.div
        className="h-screen flex"
        style={{ width: `${imgs.length * 100}vw` }}
        drag="x"
        dragConstraints={{ left: -((imgs.length - 1) * vw), right: 0 }}
        dragElastic={0.1}
        animate={{ x: -index * vw }}
        transition={{ type: 'spring', stiffness: 160, damping: 32 }}
        onDragEnd={(_, info) => {
          const delta = info.offset.x;
          const threshold = vw * 0.16;
          if (delta < -threshold && index < imgs.length - 1) setIndex(index + 1);
          else if (delta > threshold && index > 0) setIndex(index - 1);
        }}
      >
        {imgs.map((src, i) => (
          <div key={i} className="h-screen w-screen flex items-center justify-center relative overflow-hidden">
            <motion.img
              src={src}
              alt={`image ${i + 1}`}
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={i === 0 ? 'high' : undefined}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              initial={{ scale: 0.98 }}
              animate={{
                scale: i === index ? 1.01 : 0.97,
                filter: i === index ? 'blur(0px)' : 'blur(1.2px) saturate(0.9)',
                opacity: i === index ? 1 : 0.88,
              }}
              transition={{ type: 'spring', stiffness: 160, damping: 30 }}
            />
            {/* Vignette and edge fades for better perceived contrast */}
            <div className="pointer-events-none absolute inset-0" style={{
              background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.5) 100%)'
            }} />
            <div className="pointer-events-none absolute inset-0" style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0) 25%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.5))'
            }} />
            {/* Overlay text */}
            <motion.div
              className={`absolute ${meta[i]?.align === 'right' ? 'right-8 left-8 md:right-12 md:left-auto' : 'left-8 right-8 md:left-12 md:right-auto'} bottom-14 md:bottom-16 md:max-w-xl`}
              initial={false}
              animate={{ opacity: i === index ? 1 : 0.0, y: i === index ? 0 : 10 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <div className="bg-black/35 backdrop-blur-sm rounded-2xl p-5 ring-1 ring-white/10">
                <div className="text-xs text-white/70 uppercase tracking-widest">{meta[i]?.kicker}</div>
                <h2 className="mt-1 text-2xl md:text-3xl font-bold text-white">{meta[i]?.title}</h2>
                <p className="mt-1 text-sm md:text-base text-white/80">{meta[i]?.desc}</p>
              </div>
            </motion.div>
          </div>
        ))}
      </motion.div>

      {/* Custom progress bar */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-10 w-2/5 max-w-xl">
        <div className="relative h-1.5 bg-white/15 rounded-full overflow-hidden">
          {/* ticks */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-1">
            {imgs.map((_, i) => (
              <div key={`tick-${i}`} className="w-px h-1 bg-white/25" />
            ))}
          </div>
          <div
            className="relative h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition-all duration-400 ease-out"
            style={{ width: `${((index + 1) / imgs.length) * 100}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-center gap-2">
          {imgs.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full ring-1 ring-white/50 transition-all ${i === index ? 'w-7 bg-white' : 'w-3 bg-white/30 hover:bg-white/60'}`}
              aria-label={`Go to ${i + 1}`}
            />
          ))}
        </div>
      </div>


    </div>
  );
}

export default App;
