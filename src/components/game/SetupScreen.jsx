import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SavedGamesModal from './SavedGamesModal';

export default function SetupScreen({ onNewGame, onLoadGame, hasSave, savedGames: savedGamesProp = [] }) {
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [savedGames, setSavedGames] = useState(savedGamesProp);

  // Always re-read from localStorage when setup screen mounts
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('golf_range_tycoon_saves');
      const parsed = raw ? JSON.parse(raw) : [];
      setSavedGames(Array.isArray(parsed) ? parsed : []);
    } catch {
      setSavedGames([]);
    }
  }, []);

  const handleLoadGame = (index) => {
    onLoadGame(index);
    setShowLoadModal(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center"
      style={{ background: 'linear-gradient(180deg, #0ea5e9 0%, #22c55e 60%, #16a34a 100%)' }}>
      <motion.div
        className="game-panel rounded-3xl p-8 max-w-md w-full mx-4 text-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        <div className="text-6xl mb-4">⛳</div>
        <h1 className="font-fredoka text-3xl text-green-300 mb-2">Golf Range Tycoon</h1>
        <p className="text-green-200/70 font-nunito text-sm mb-6">
          Build and manage your own driving range!
        </p>

        <div className="game-panel rounded-xl p-4 mb-6 text-left space-y-2">
          <div className="font-fredoka text-green-300 text-sm mb-3">📋 How to Play</div>
          {[
            ['🖱️', 'Click player to toggle movement mode'],
            ['⛳', 'Walk near balls to auto-collect them'],
            ['🚜', 'Approach the cart to drive to the field'],
            ['🪣', 'Offload buckets into the cart'],
            ['🏠', 'Drive back to the hut to restock'],
          ].map(([icon, text], i) => (
            <div key={i} className="flex items-center gap-2 text-xs font-nunito text-green-200/80">
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onNewGame}
            className="game-button w-full py-3 rounded-xl text-white text-lg"
          >
            🚀 New Game
          </button>
          <button
            onClick={() => setShowLoadModal(true)}
            className="game-button w-full py-3 rounded-xl text-white text-lg"
            style={{ 
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', 
              boxShadow: '0 4px 0 #1e3a8a',
              opacity: savedGames.length > 0 ? 1 : 0.5,
              cursor: savedGames.length > 0 ? 'pointer' : 'not-allowed'
            }}
            disabled={savedGames.length === 0}
          >
            📂 Load Game
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showLoadModal && (
          <SavedGamesModal 
            saves={savedGames} 
            onLoadGame={handleLoadGame}
            onClose={() => setShowLoadModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}