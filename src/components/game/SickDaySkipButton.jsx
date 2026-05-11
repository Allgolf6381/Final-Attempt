import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SickDaySkipButton({ visible, onSkip }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute pointer-events-auto z-[58]"
          style={{ left: '50%', bottom: 48, transform: 'translateX(-50%)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <button
            onClick={onSkip}
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
              border: '3px solid rgba(255,255,255,0.3)',
              borderRadius: 16,
              padding: '10px 24px',
              color: 'white',
              fontFamily: 'Fredoka One',
              fontSize: 15,
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(124,58,237,0.5)',
              whiteSpace: 'nowrap',
            }}
          >
            ⏭️ Skip to Tomorrow Morning (5 AM)
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}