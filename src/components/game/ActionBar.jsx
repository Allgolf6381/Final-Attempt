import React from 'react';
import { motion } from 'framer-motion';

export default function ActionBar({ state, onDriveCart, onUnloadCart, onUnloadPlayer }) {
  const { player, cart, buildings, ballsOnField } = state;
  const uncollected = ballsOnField.filter(b => !b.collected).length;
  const playerFull = player.ballsCarrying >= 100;
  const cartFull = cart.ballsLoaded >= 1000;
  const cartHasBalls = cart.ballsLoaded > 0;
  const playerHasBalls = player.ballsCarrying > 0;

  const actions = [];

  if (playerFull || (playerHasBalls && uncollected === 0)) {
    actions.push({
      id: 'unload_player',
      label: 'Unload to Cart',
      icon: '🛍→🚜',
      desc: `Transfer ${player.ballsCarrying} balls`,
      onClick: onUnloadPlayer,
      color: 'bg-blue-600 hover:bg-blue-500',
      urgent: playerFull,
    });
  }

  if (cartHasBalls && buildings.hut) {
    actions.push({
      id: 'drive_cart',
      label: cart.driving ? 'Driving...' : 'Drive to Hut',
      icon: '🚜→🏠',
      desc: `${cart.ballsLoaded} balls to deliver`,
      onClick: onDriveCart,
      disabled: cart.driving,
      color: 'bg-yellow-600 hover:bg-yellow-500',
    });
  }

  if (uncollected === 0 && !cartHasBalls) {
    actions.push({
      id: 'waiting',
      label: 'Waiting for golfers...',
      icon: '⏳',
      desc: 'Golfers will hit balls soon',
      disabled: true,
      color: 'bg-gray-600',
    });
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40 pointer-events-none">
      <div className="flex items-end justify-center gap-3 p-3">
        {/* Ball collecting hint */}
        {uncollected > 0 && !playerFull && (
          <motion.div
            className="game-panel rounded-xl px-4 py-2 pointer-events-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ border: '1px solid rgba(74,222,128,0.4)' }}
          >
            <div className="flex items-center gap-2">
              <motion.span
                className="text-lg"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                ⛳
              </motion.span>
              <div>
                <div className="font-fredoka text-green-300 text-sm">{uncollected} balls on field</div>
                <div className="text-green-200/60 text-xs font-nunito">Click balls to collect them!</div>
              </div>
              <div className="bg-black/30 rounded-lg px-2 py-1">
                <span className="font-fredoka text-white text-xs">{player.ballsCarrying}/100</span>
                <div className="h-1.5 bg-black/40 rounded-full mt-1 w-16">
                  <div
                    className="h-full rounded-full bg-green-400 transition-all"
                    style={{ width: `${(player.ballsCarrying / 100) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action buttons */}
        {actions.map(action => (
          <motion.button
            key={action.id}
            onClick={action.onClick}
            disabled={action.disabled}
            className={`pointer-events-auto rounded-xl px-4 py-2.5 text-white font-fredoka text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${action.color}`}
            style={{
              boxShadow: action.urgent
                ? '0 0 15px rgba(34,197,94,0.6), 0 4px 0 rgba(0,0,0,0.3)'
                : '0 4px 0 rgba(0,0,0,0.3)',
              border: action.urgent ? '2px solid #4ade80' : '2px solid rgba(255,255,255,0.1)',
            }}
            whileHover={!action.disabled ? { scale: 1.05, y: -2 } : {}}
            whileTap={!action.disabled ? { scale: 0.95 } : {}}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2">
              <span>{action.icon}</span>
              <div className="text-left">
                <div>{action.label}</div>
                {action.desc && (
                  <div className="text-xs opacity-70 font-nunito font-normal">{action.desc}</div>
                )}
              </div>
              {action.urgent && (
                <motion.div
                  className="w-2 h-2 bg-green-300 rounded-full"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}