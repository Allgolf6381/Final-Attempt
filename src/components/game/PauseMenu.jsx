import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PauseMenu({ visible, onResume, onExit, onSave, lastSaved, onNewGame }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="game-panel rounded-2xl p-8 max-w-xs w-full mx-4 text-center"
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 30 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="text-4xl mb-3">⏸️</div>
            <h2 className="font-fredoka text-2xl text-green-300 mb-1">Paused</h2>
            <p className="text-green-200/50 text-xs font-nunito mb-6">Press ESC to resume</p>

            <div className="flex flex-col gap-3">
              <button
                onClick={onResume}
                className="game-button py-3 rounded-xl text-white font-fredoka text-lg"
              >
                ▶️ Resume
              </button>
              <button
                onClick={onSave}
                className="game-button py-3 rounded-xl text-white font-fredoka text-base"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', boxShadow: '0 4px 0 #1e3a8a' }}
              >
                💾 Save Game
              </button>
              {lastSaved && (
                <p className="text-green-200/40 text-xs font-nunito">
                  Last saved: {new Date(lastSaved).toLocaleTimeString()}
                </p>
              )}
              <button
                onClick={onNewGame}
                className="game-button-secondary py-3 rounded-xl text-white font-fredoka text-base"
              >
                🆕 New Game
              </button>
              <button
                onClick={onExit}
                className="game-button-secondary py-3 rounded-xl text-white font-fredoka text-base"
              >
                🚪 Exit to Menu
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}