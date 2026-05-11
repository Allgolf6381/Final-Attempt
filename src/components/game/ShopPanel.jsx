import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const UPGRADES = [
  {
    id: 'hire_collector',
    name: 'Hire Ball Collector',
    desc: '$25 sign-on fee. Then $25/day wage.',
    cost: 0,
    dailyCost: 25,
    icon: '👷',
    category: 'staff',
    oneTime: true,
    requiresLevel: 2,
  },
  {
    id: 'more_balls_500',
    name: 'Ball Restock (500)',
    desc: 'Add 500 balls to your stock',
    cost: 200,
    icon: '⛳',
    category: 'stock',
    repeatable: true,
    requiresLevel: 2,
  },
  {
    id: 'more_balls_50',
    name: 'Ball Restock (50)',
    desc: 'Add 50 balls to your stock',
    cost: 25,
    icon: '⛳',
    category: 'stock',
    repeatable: true,
    requiresLevel: 2,
  },
  {
    id: 'cold_drinks',
    name: 'Drinks Restock',
    desc: 'Restock 20 cold drinks',
    cost: 25,
    icon: '🥤',
    category: 'stock',
    repeatable: true,
    comingSoon: true,
  },
  {
    id: 'snacks',
    name: 'Snack Restock',
    desc: 'Restock chocolates & crisps',
    cost: 20,
    icon: '🍫',
    category: 'stock',
    repeatable: true,
    comingSoon: true,
  },
  {
    id: 'better_cart',
    name: 'Bigger Golf Cart',
    desc: 'Cart capacity: 1000 → 2000 balls',
    cost: 1200,
    icon: '🚜',
    category: 'equipment',
    oneTime: true,
    comingSoon: true,
  },
  {
    id: 'hire_cleaner',
    name: 'Hire Groundskeeper',
    desc: 'Keeps range & toilets clean',
    cost: 600,
    icon: '🧹',
    category: 'staff',
    oneTime: true,
    comingSoon: true,
  },
  {
    id: 'better_lights',
    name: 'Floodlights',
    desc: 'Stay open until 10 PM',
    cost: 1500,
    icon: '💡',
    category: 'facility',
    oneTime: true,
    comingSoon: true,
  },
  {
    id: 'more_bays',
    name: 'Add 4 Bays',
    desc: 'Serve more golfers at once',
    cost: 2000,
    icon: '🏌️',
    category: 'facility',
    oneTime: true,
    comingSoon: true,
  },
  {
    id: 'grass_mower',
    name: 'Grass Mower',
    desc: 'Auto-maintains fairway',
    cost: 900,
    icon: '🌿',
    category: 'equipment',
    oneTime: true,
    comingSoon: true,
  },
  {
    id: 'vending_machine',
    name: 'Vending Machine',
    desc: 'Auto-sells snacks 24/7',
    cost: 700,
    icon: '🎰',
    category: 'facility',
    oneTime: true,
    comingSoon: true,
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: '🏪' },
  { id: 'stock', label: 'Stock', icon: '📦' },
  { id: 'staff', label: 'Staff', icon: '👷' },
  { id: 'equipment', label: 'Equipment', icon: '🔧' },
  { id: 'facility', label: 'Facility', icon: '🏗️' },
];

export default function ShopPanel({ state, onBuy, onClose, playerInShop, cartAtHut }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const { money, upgrades = [], level = 0 } = state;

  const filtered = activeCategory === 'all'
    ? UPGRADES
    : UPGRADES.filter(u => u.category === activeCategory);

  const isOwned = (id, repeatable) => !repeatable && upgrades.includes(id);
  const canAfford = (cost) => money >= cost;
  const isLocked = (item) => {
    if (item.comingSoon) return true;
    if (item.requiresLevel && level < item.requiresLevel) return true;
    // hire_collector requires player at pro shop AND cart parked at hut
    if (item.id === 'hire_collector' && (!playerInShop || !cartAtHut)) return true;
    return false;
  };
  const getLockReason = (item) => {
    if (item.id === 'hire_collector' && level >= 2 && (!playerInShop || !cartAtHut)) {
      if (!playerInShop && !cartAtHut) return '🔒 Go to Pro Shop & park cart first';
      if (!playerInShop) return '🔒 Must be at Pro Shop';
      if (!cartAtHut) return '🔒 Park cart at Pro Shop first';
    }
    return null;
  };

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
        className="game-panel rounded-2xl w-full max-w-lg mx-4 overflow-hidden shadow-2xl"
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 40 }}
        transition={{ type: 'spring', stiffness: 300 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-green-900/50 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, rgba(20,80,20,0.8), rgba(10,50,10,0.8))' }}>
          <div>
            <h2 className="font-fredoka text-xl text-green-300">🏪 Pro Shop</h2>
            <p className="text-green-200/60 text-xs font-nunito">Upgrade your driving range</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="money-display rounded-xl px-3 py-1.5">
              <span className="font-fredoka text-yellow-300">💰 ${money.toFixed(0)}</span>
            </div>
            <button onClick={onClose} className="text-green-300/60 hover:text-green-300 transition-colors text-xl">✕</button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 p-3 border-b border-green-900/30">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="flex-1 py-1.5 rounded-lg text-xs font-fredoka transition-all"
              style={{
                background: activeCategory === cat.id ? 'rgba(34,197,94,0.2)' : 'transparent',
                color: activeCategory === cat.id ? '#4ade80' : 'rgba(134,239,172,0.5)',
                border: activeCategory === cat.id ? '1px solid rgba(34,197,94,0.4)' : '1px solid transparent',
              }}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>

        {/* Items grid */}
        <div className="p-4 grid grid-cols-2 gap-3 max-h-80 overflow-y-auto">
          {filtered.map(item => {
            const owned = isOwned(item.id, item.repeatable);
            const affordable = canAfford(item.cost);
            const locked = isLocked(item);

            return (
              <motion.button
                key={item.id}
                disabled={owned || locked}
                className="game-panel rounded-xl p-3 text-left relative overflow-hidden transition-all"
                style={{
                  opacity: owned ? 0.8 : locked ? 0.4 : affordable ? 1 : 0.5,
                  border: `1px solid ${owned ? '#22c55e' : locked ? 'rgba(139,69,19,0.4)' : affordable ? 'rgba(74,222,128,0.2)' : 'rgba(255,100,100,0.2)'}`,
                  cursor: owned || locked ? 'default' : affordable ? 'pointer' : 'not-allowed',
                }}
                whileHover={!owned && !locked && affordable ? { scale: 1.02, y: -1 } : {}}
                whileTap={!owned && !locked && affordable ? { scale: 0.98 } : {}}
                onClick={(e) => { e.stopPropagation(); if (!owned && !locked && affordable) onBuy(item); }}
              >
                {owned && (
                  <div className="absolute top-2 right-2 text-green-400 text-xs font-fredoka">✓ Owned</div>
                )}
                {!owned && item.requiresLevel && level < item.requiresLevel && (
                  <div className="absolute top-2 right-2 text-yellow-500 text-xs font-fredoka">🔒 Lv{item.requiresLevel}</div>
                )}
                {!owned && item.comingSoon && (
                  <div className="absolute top-2 right-2 text-blue-400 text-xs font-fredoka">🔜 Soon</div>
                )}
                {!owned && !item.comingSoon && !(item.requiresLevel && level < item.requiresLevel) && getLockReason(item) && (
                  <div className="absolute top-2 right-2 text-orange-400 text-xs font-fredoka" style={{ fontSize: 7, maxWidth: 80, textAlign: 'right', lineHeight: 1.2 }}>⚠️ Conditions</div>
                )}
                <div className="text-2xl mb-1.5" style={{ opacity: locked ? 0.5 : 1 }}>{item.icon}</div>
                <div className="font-fredoka text-green-200 text-xs leading-tight">{item.name}</div>
                <div className="text-green-200/50 text-xs font-nunito mt-1 leading-snug">{item.desc}</div>
                <div className={`font-fredoka text-sm mt-2 ${
                  owned ? 'text-green-400' :
                  item.comingSoon ? 'text-blue-400' :
                  (item.requiresLevel && level < item.requiresLevel) ? 'text-yellow-500' :
                  getLockReason(item) ? 'text-orange-400' :
                  affordable ? 'text-yellow-300' : 'text-red-400'
                }`} style={{ fontSize: getLockReason(item) ? 9 : undefined }}>
                  {owned ? (item.dailyCost ? `💸 $${item.dailyCost}/day` : '✓ Done') :
                   item.comingSoon ? '🔜 Coming Soon' :
                   (item.requiresLevel && level < item.requiresLevel) ? `🔒 Reach Level ${item.requiresLevel}` :
                   getLockReason(item) ? getLockReason(item) :
                   item.cost === 0 ? '🆓 Free' : `💰 $${item.cost}`}
                </div>
                {!owned && !locked && affordable && (
                  <div className="absolute inset-0 shimmer-btn opacity-0 hover:opacity-100 transition-opacity rounded-xl" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Footer tip */}
        <div className="px-4 pb-4">
          <div className="bg-green-900/30 rounded-xl p-3 text-xs text-green-200/60 font-nunito">
            💡 More upgrades unlock as you earn money and gain popularity.
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}