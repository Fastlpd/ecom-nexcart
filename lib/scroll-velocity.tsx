import React, { createContext, useContext, useEffect, useState, useRef } from 'react';

interface ScrollVelocityContextType {
  velocity: number;
  scrollProgress: number;
}

const ScrollVelocityContext = createContext<ScrollVelocityContextType>({
  velocity: 0,
  scrollProgress: 0,
});

export const useScrollVelocity = () => useContext(ScrollVelocityContext);

export const ScrollVelocityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [velocity, setVelocity] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const lastY = useRef(0);
  const lastT = useRef(0);
  const frameId = useRef<number>(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    lastT.current = performance.now();

    const onScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dt = now - lastT.current;
      const dy = currentY - lastY.current;

      if (dt > 0) {
        // px/ms velocity
        const v = dy / dt;
        setVelocity(v);
      }

      // Calculate progress
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(currentY / max, 0), 1) : 0;
      setScrollProgress(p);

      lastY.current = currentY;
      lastT.current = now;
    };

    // Use RAF for smoother velocity updates if needed, but scroll event is fine for baseline
    window.addEventListener('scroll', onScroll, { passive: true });

    // Decay velocity when not scrolling
    const decay = () => {
      setVelocity(prev => {
        if (Math.abs(prev) < 0.01) return 0;
        return prev * 0.85; // Decay factor
      });
      frameId.current = requestAnimationFrame(decay);
    };
    frameId.current = requestAnimationFrame(decay);

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frameId.current);
    };
  }, []);

  return (
    <ScrollVelocityContext.Provider value={{ velocity, scrollProgress }}>
      {children}
    </ScrollVelocityContext.Provider>
  );
};
