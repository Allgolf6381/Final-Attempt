import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LEVEL_1_ITEMS = [
  {
    id: 'pro_shop_hut',
    name: 'Pro Shop Hut',
    desc: 'Reception & stock management',
    cost: 1000,
    icon: '🏠',
    required: true,
  },
  {
    id: 'golf_cart',
    name: 'Golf Cart',
    desc: 'Transport balls to field',
    cost: 500,
    icon: '🚜',
    required: true,
  },
  {
    id: 'hitting_mats',
    name: 'Hitting Mats (6 Bays)',
    desc: 'Player hitting stations',
    cost: 200,
    icon: '🏌️',
    required: true,
  },
  {
    id: 'distance_flags',
    name: 'Distance Flags',
    desc: 'Range markers & visual guides',
    cost: 100,
    icon: '🚩',
    required: true,
  },
  {
    id: 'ball_stock',
    name: 'Ball Restock (500)',
    desc: 'Initial inventory',
    cost: 200,
    icon: '⛳',
    required: true,
  },
];

export default function EquipmentSetup({ money, onComplete }) {
  const [purchased, setPurchased] = useState(new Set());
  const [animatingId, setAnimatingId] = useState(null);

  const allPurchased = LEVEL_1_ITEMS.every(item => purchased.has(item.id));
  const spent = LEVEL_1_ITEMS.filter(item => purchased.has(item.id)).reduce((sum, item) => sum + item.cost, 0);
  const remaining = money - spent;

  const handleBuy = (item) => {
    if (purchased.has(item.id)) return;
    if (remaining < item.cost) return;
    setAnimatingId(item.id);
    setTimeout(() => setAnimatingId(null), 600);
    setPurchased(new Set([...purchased, item.id]));
  };

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center"
      style={{ background: 'linear-gradient(180deg, #0ea5e9 0%, #22c55e 60%, #16a34a 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="game-panel rounded-3xl p-8 max-w-md w-full mx-4"
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🏌️</div>
          <h1 className="font-fredoka text-2xl text-green-300 mb-2">Level 1 Setup</h1>
          <p className="text-green-200/70 font-nunito text-sm">
            Click each item to purchase and open your range
          </p>
        </div>

        {/* Items list */}
        <div className="space-y-3 mb-6">
          {LEVEL_1_ITEMS.map(item => {
            const isPurchased = purchased.has(item.id);
            const canAfford = remaining >= item.cost;
            const isAnimating = animatingId === item.id;

            return (
              <motion.button
                key={item.id}
                onClick={() => handleBuy(item)}
                disabled={isPurchased}
                className="w-full game-panel rounded-xl p-4 flex items-center justify-between text-left relative overflow-hidden"
                style={{
                  border: isPurchased
                    ? '1px solid #22c55e'
                    : canAfford
                    ? '1px solid rgba(74,222,128,0.3)'
                    : '1px solid rgba(239,68,68,0.3)',
                  cursor: isPurchased ? 'default' : canAfford ? 'pointer' : 'not-allowed',
                  opacity: !canAfford && !isPurchased ? 0.5 : 1,
                }}
                whileHover={!isPurchased && canAfford ? { scale: 1.02, y: -1 } : {}}
                whileTap={!isPurchased && canAfford ? { scale: 0.97 } : {}}
                animate={isAnimating ? { backgroundColor: ['rgba(34,197,94,0.3)', 'rgba(34,197,94,0)'] } : {}}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{item.icon}</div>
                  <div>
                    <div className="font-fredoka text-green-200 text-sm">{item.name}</div>
                    <div className="text-green-200/50 text-xs font-nunito">{item.desc}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isPurchased ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="font-fredoka text-green-400 text-sm flex items-center gap-1"
                    >
                      <span className="text-lg">✅</span>
                      <span>Bought</span>
                    </motion.div>
                  ) : (
                    <div className={`font-fredoka text-lg ${canAfford ? 'text-yellow-300' : 'text-red-400'}`}>
                      ${item.cost}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Budget tracker */}
        <div className="game-panel rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <div className="text-center flex-1">
              <div className="text-green-200/60 text-xs font-nunito mb-1">Budget</div>
              <div className="font-fredoka text-xl text-yellow-300">${money.toFixed(0)}</div>
            </div>
            <div className="text-green-200/40 font-fredoka text-lg">−</div>
            <div className="text-center flex-1">
              <div className="text-green-200/60 text-xs font-nunito mb-1">Spent</div>
              <div className="font-fredoka text-xl text-red-400">${spent}</div>
            </div>
            <div className="text-green-200/40 font-fredoka text-lg">=</div>
            <div className="text-center flex-1">
              <div className="text-green-200/60 text-xs font-nunito mb-1">Remaining</div>
              <div className={`font-fredoka text-xl ${remaining < 0 ? 'text-red-400' : 'text-green-300'}`}>${remaining}</div>
            </div>
          </div>
          {!allPurchased && (
            <div className="mt-3 text-center text-green-200/50 text-xs font-nunito">
              {LEVEL_1_ITEMS.filter(i => !purchased.has(i.id)).length} item(s) remaining to purchase
            </div>
          )}
        </div>

        {/* Start button */}
        <motion.button
          onClick={onComplete}
          disabled={!allPurchased}
          className="game-button w-full py-3 rounded-xl text-white text-lg font-fredoka"
          style={{
            opacity: allPurchased ? 1 : 0.4,
            cursor: allPurchased ? 'pointer' : 'not-allowed',
          }}
          animate={allPurchased ? { boxShadow: ['0 4px 0 #14532d, 0 0 0px rgba(74,222,128,0)', '0 4px 0 #14532d, 0 0 20px rgba(74,222,128,0.6)', '0 4px 0 #14532d, 0 0 0px rgba(74,222,128,0)'] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {allPurchased ? '🚀 Open Your Range!' : `🔒 Buy All Items First (${LEVEL_1_ITEMS.filter(i => !purchased.has(i.id)).length} left)`}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}