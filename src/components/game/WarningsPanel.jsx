import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WarningsPanel({ warnings = [] }) {
  if (warnings.length === 0) return null;

  return (
    <div className="fixed right-0 top-0 bottom-0 z-50 flex flex-col gap-2 p-3 pointer-events-none justify-start pt-4"
      style={{ width: 'calc((100vw - 900px) / 2)', minWidth: 0 }}>

      <AnimatePresence>
        {warnings.map((w, i) => (
          <motion.div
            key={w.id}
            initial={{ opacity: 0, x: 40, scale: 0.85 }}
            animate={{ opacity: 1, x: 0, scale: [1, 1.04, 1] }}
            exit={{ opacity: 0, x: 40, scale: 0.85 }}
            transition={{
              opacity: { duration: 0.3 },
              x: { duration: 0.3 },
              scale: { duration: 1.2, repeat: Infinity, repeatType: 'loop' },
            }}
          >
            <div style={{
              background: 'linear-gradient(135deg, rgba(60,5,5,0.97), rgba(80,10,10,0.97))',
              border: '2px solid #ef4444',
              borderRadius: 12,
              padding: '8px 10px',
              boxShadow: '0 0 14px rgba(239,68,68,0.5), 0 4px 12px rgba(0,0,0,0.6)',
            }}>
              <div style={{
                fontFamily: 'Fredoka One',
                fontSize: 11,
                color: '#fca5a5',
                letterSpacing: 0.5,
                lineHeight: 1.3,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 5,
              }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>⚠️</span>
                <span>{w.message}</span>
              </div>
              {w.hint && (
                <div style={{
                  fontFamily: 'Nunito',
                  fontSize: 9,
                  color: 'rgba(252,165,165,0.7)',
                  marginTop: 3,
                  lineHeight: 1.3,
                }}>
                  {w.hint}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}