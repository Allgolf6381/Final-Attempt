import React from 'react';
import { motion } from 'framer-motion';

export default function StatsPanel({ state, onClose }) {
  const { money, totalRevenue, totalCosts, stats, golfers, popularity, day, transactions } = state;

  const statCards = [
    { icon: '💰', label: 'Cash Balance', value: `$${money.toFixed(2)}`, color: 'text-yellow-300' },
    { icon: '📈', label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, color: 'text-green-300' },
    { icon: '📉', label: 'Total Costs', value: `$${totalCosts.toFixed(2)}`, color: 'text-red-300' },
    { icon: '⭐', label: 'Popularity', value: `${Math.round(popularity)}%`, color: 'text-blue-300' },
    { icon: '🏌️', label: 'Active Golfers', value: golfers.length, color: 'text-green-300' },
    { icon: '📅', label: 'Day', value: day, color: 'text-purple-300' },
    { icon: '⛳', label: 'Balls Sold', value: `${stats.bucketsSOld * 50}`, color: 'text-yellow-300' },
    { icon: '🥤', label: 'Drinks Sold', value: stats.drinksSOld || 0, color: 'text-blue-300' },
    { icon: '🍫', label: 'Snacks Sold', value: stats.snacksSOld || 0, color: 'text-orange-300' },
    { icon: '🏅', label: 'Golfers Served', value: stats.golferServed || 0, color: 'text-green-300' },
  ];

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
            <h2 className="font-fredoka text-xl text-green-300">📊 Range Statistics</h2>
            <p className="text-green-200/60 text-xs font-nunito">Day {day} performance</p>
          </div>
          <button onClick={onClose} className="text-green-300/60 hover:text-green-300 transition-colors text-xl">✕</button>
        </div>

        {/* Stats grid */}
        <div className="p-4 grid grid-cols-2 gap-2">
          {statCards.map((card, i) => (
            <motion.div
              key={i}
              className="game-panel rounded-xl p-3 flex items-center gap-3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <span className="text-xl">{card.icon}</span>
              <div>
                <div className={`font-fredoka text-base ${card.color}`}>{card.value}</div>
                <div className="text-green-200/50 text-xs font-nunito">{card.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recent transactions */}
        <div className="px-4 pb-4">
          <h3 className="font-fredoka text-green-300 text-sm mb-2">📝 Recent Transactions</h3>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {transactions.slice(0, 10).length === 0 ? (
              <div className="text-green-200/40 text-xs font-nunito text-center py-4">No transactions yet</div>
            ) : (
              transactions.slice(0, 10).map((tx, i) => (
                <div key={i} className="flex justify-between items-center game-panel rounded-lg px-3 py-1.5">
                  <span className="text-xs font-nunito text-green-200/70">{tx.label}</span>
                  <span className={`font-fredoka text-sm ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {tx.amount > 0 ? '+' : ''}${tx.amount.toFixed(2)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}