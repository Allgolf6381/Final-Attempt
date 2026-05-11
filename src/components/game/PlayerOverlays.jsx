import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Renders floating overlays above/near the player character:
 * - Energy hearts (when energy < 3)
 * - "Must drive cart home" warning banner
 * - "Buckets Full" speech bubble
 */
export default function PlayerOverlays({ player, playerEnergy, mustDriveCartHome, cartLeftOutCount }) {
  if (!player) return null;

  // Show low-energy warning hearts when player was forced to stay the night (cart left out once)
  const showEnergyWarning = !player.goneHome && (cartLeftOutCount ?? 0) >= 1;

  return (
    <>
      {/* Energy hearts — shown above player's head when they've had to stay the night */}
      <AnimatePresence>
        {showEnergyWarning && (
          <motion.div
            className="absolute pointer-events-none z-[57]"
            style={{ left: player.x - 28, top: player.y - 90 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <div style={{
              background: 'rgba(10,20,10,0.88)',
              border: '2px solid #f87171',
              borderRadius: 10,
              padding: '4px 10px',
              textAlign: 'center',
              boxShadow: '0 2px 10px rgba(239,68,68,0.4)',
              whiteSpace: 'nowrap',
            }}>
              <div style={{ fontSize: 18, lineHeight: 1 }}>❤️🤍</div>
              <div style={{ fontFamily: 'Nunito', fontSize: 9, color: '#fca5a5', marginTop: 2 }}>tired!</div>
            </div>
            {/* Speech bubble tail */}
            <div style={{
              position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)',
              width: 0, height: 0,
              borderLeft: '6px solid transparent', borderRight: '6px solid transparent',
              borderTop: '8px solid #f87171',
            }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Must drive cart home warning */}
      <AnimatePresence>
        {mustDriveCartHome && !player.goneHome && (
          <motion.div
            className="absolute pointer-events-none z-[56]"
            style={{ left: '50%', top: 80, transform: 'translateX(-50%)' }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div style={{
              background: '#b45309',
              border: '3px solid #fbbf24',
              borderRadius: 14,
              padding: '8px 18px',
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
              whiteSpace: 'nowrap',
            }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 14, color: '#fff' }}>
                🌙 7 PM — Drive cart back to go home!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buckets full speech bubble */}
      <AnimatePresence>
        {!player.goneHome && player.ballsCarrying >= 100 && (
          <motion.div
            className="absolute pointer-events-none z-[55]"
            style={{ left: player.x - 60, top: player.y - 110 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <div style={{
              background: '#ef4444',
              border: '3px solid #fff',
              borderRadius: 14,
              padding: '6px 10px',
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
              minWidth: 110,
              position: 'relative',
            }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 13, color: '#fff', lineHeight: 1.2 }}>
                🪣 BUCKETS FULL!
              </div>
              <div style={{ fontFamily: 'Nunito', fontSize: 10, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>
                Go to Pro Shop!
              </div>
              <div style={{
                position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)',
                width: 0, height: 0,
                borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '12px solid #ef4444',
              }} />
              <div style={{
                position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)',
                width: 0, height: 0,
                borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff',
                zIndex: -1,
              }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}