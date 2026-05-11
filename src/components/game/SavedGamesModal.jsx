import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SavedGamesModal({ saves, onLoadGame, onClose }) {
  if (saves.length === 0) {
    return (
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="game-panel rounded-2xl w-full max-w-md mx-4 p-8 text-center"
          initial={{ scale: 0.8, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 40 }}
          transition={{ type: 'spring', stiffness: 300 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="text-4xl mb-3">📂</div>
          <h2 className="font-fredoka text-xl text-green-300 mb-2">No Saved Games</h2>
          <p className="text-green-200/60 text-sm font-nunito mb-6">Start a new game to create your first save!</p>
          <button
            onClick={onClose}
            className="game-button w-full py-3 rounded-xl text-white font-fredoka"
          >
            ← Back
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="game-panel rounded-2xl w-full max-w-md mx-4 overflow-hidden shadow-2xl"
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 40 }}
        transition={{ type: 'spring', stiffness: 300 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-green-900/50" style={{ background: 'linear-gradient(135deg, rgba(20,80,20,0.8), rgba(10,50,10,0.8))' }}>
          <h2 className="font-fredoka text-xl text-green-300">📂 Saved Games</h2>
        </div>

        <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
          {saves.map((save, index) => (
            <motion.button
              key={index}
              onClick={() => onLoadGame(index)}
              className="w-full text-left game-panel rounded-xl p-3 hover:bg-green-900/30 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-fredoka text-green-300 text-sm">💾 Save {index + 1}</div>
                  <div className="text-green-200/60 text-xs font-nunito mt-1">
                    Day {save.day} • Level {save.level} • ${save.money.toFixed(0)}
                  </div>
                  <div className="text-green-200/40 text-xs font-nunito mt-0.5">
                    {new Date(save.timestamp).toLocaleString()}
                  </div>
                </div>
                <div className="text-xl">▶</div>
              </div>
            </motion.button>
          ))}
        </div>

        <div className="p-3 border-t border-green-900/50 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 game-button rounded-xl py-2 text-white text-sm font-fredoka"
          >
            ← Back
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}