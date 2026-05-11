import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function LevelUpAnimation({ level, onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const particles = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100 - 50,
    y: Math.random() * 100 - 50,
    size: Math.random() * 8 + 4,
    delay: Math.random() * 0.5,
    color: `hsl(${Math.random() * 60 + 90}, 100%, 50%)`,
  }));

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute inset-0 bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        className="relative font-fredoka text-white text-6xl md:text-8xl tracking-wider select-none text-center"
        style={{ textShadow: '0 0 30px rgba(74,222,128,0.8), 0 0 60px rgba(34,197,94,0.6)' }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0 }}
        transition={{ type: 'spring', stiffness: 150 }}
      >
        LEVEL {level}!
        <div style={{
          fontFamily: 'Nunito, sans-serif',
          fontSize: '1rem',
          color: '#86efac',
          textShadow: 'none',
          marginTop: 16,
          letterSpacing: 1,
          fontWeight: 700,
        }}>
          🎉 New features unlocked — Go to Shop!!!!!
        </div>
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 ${p.size}px ${p.color}`,
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: p.x * 4,
              y: p.y * 4,
              opacity: [1, 1, 0],
              scale: [1, 0.5, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 1.5,
              delay: p.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}