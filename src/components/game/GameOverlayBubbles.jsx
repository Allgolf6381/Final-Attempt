import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HUT_X, HUT_Y, PROSHOP_ENTRANCE_X, PROSHOP_ENTRANCE_Y } from './GameWorld';

const CART_AT_HUT = 'at_hut';

export default function GameOverlayBubbles({
  gameState, hardMode, showSickDayModal,
  CART_CAPACITY_HARD, CART_CAPACITY_NORMAL,
  floatPops,
}) {
  return (
    <>
      {/* Float pops */}
      <AnimatePresence>
        {floatPops.map(p => (
          <motion.div key={p.id}
            className="absolute pointer-events-none font-fredoka text-sm z-50"
            style={{ left: p.x, top: p.y, color: '#4ade80' }}
            initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
          >
            {p.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Golfers Waiting speech bubble */}
      <AnimatePresence>
        {gameState.player && !gameState.player.goneHome &&
         !gameState.playerInShop &&
         gameState.golfers?.some(g => g.phase === 'queuing' && g.waitingForStaff) && (
          <motion.div
            className="absolute pointer-events-none z-[55]"
            style={{ left: gameState.player.x - 60, top: gameState.player.y - 130 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: [1, 1.06, 1] }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20, scale: { duration: 0.6, repeat: Infinity, repeatType: 'loop' } }}
          >
            <div style={{ background: '#dc2626', border: '3px solid #fff', borderRadius: 14, padding: '6px 10px', textAlign: 'center', boxShadow: '0 4px 20px rgba(220,38,68,0.7)', minWidth: 120, position: 'relative' }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 13, color: '#fff', lineHeight: 1.2 }}>🏌️ GOLFERS WAITING!</div>
              <div style={{ fontFamily: 'Nunito', fontSize: 10, color: 'rgba(255,255,255,0.9)', marginTop: 2 }}>Get back to Pro Shop!</div>
              <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '12px solid #dc2626' }} />
              <div style={{ position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff', zIndex: -1 }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart full bubble */}
      <AnimatePresence>
        {gameState.cart?.ballsLoaded >= (hardMode ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL) &&
         gameState.cart?.state === 'parked_field' &&
         !gameState.sickDay && (
          <motion.div
            className="absolute pointer-events-none z-[55]"
            style={{ left: HUT_X + 55 - 60, top: HUT_Y - 70 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: [1, 1.06, 1] }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20, scale: { duration: 0.6, repeat: Infinity, repeatType: 'loop' } }}
          >
            <div style={{ background: '#dc2626', border: '3px solid #fff', borderRadius: 14, padding: '6px 10px', textAlign: 'center', boxShadow: '0 4px 20px rgba(220,38,68,0.7)', minWidth: 120, position: 'relative' }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 13, color: '#fff', lineHeight: 1.2 }}>🚜 CART FULL!</div>
              <div style={{ fontFamily: 'Nunito', fontSize: 10, color: 'rgba(255,255,255,0.9)', marginTop: 2 }}>Drive it back to Pro Shop!</div>
              <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '12px solid #dc2626' }} />
              <div style={{ position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff', zIndex: -1 }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Range Closed sign — sick day */}
      <AnimatePresence>
        {gameState.sickDay && !showSickDayModal &&
          gameState.golfers?.some(g => g.angryEmoji && (g.phase === 'walking_to_shop_exit' || g.phase === 'walking_to_car')) && (
          <motion.div
            className="absolute pointer-events-none z-[55]"
            style={{ left: PROSHOP_ENTRANCE_X - 70, top: PROSHOP_ENTRANCE_Y - 90 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: [1, 1.04, 1] }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20, scale: { duration: 1.2, repeat: Infinity, repeatType: 'loop' } }}
          >
            <div style={{ background: '#dc2626', border: '3px solid #fff', borderRadius: 14, padding: '6px 10px', textAlign: 'center', boxShadow: '0 4px 20px rgba(220,38,68,0.7)', minWidth: 140, position: 'relative' }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 12, color: '#fff', lineHeight: 1.2 }}>😷 RANGE CLOSED</div>
              <div style={{ fontFamily: 'Nunito', fontSize: 9, color: 'rgba(255,255,255,0.9)', marginTop: 2 }}>Owner Sick — Back Tomorrow</div>
              <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '12px solid #dc2626' }} />
              <div style={{ position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff', zIndex: -1 }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No Cart Access bubble */}
      <AnimatePresence>
        {gameState.cartAccessBlocked && gameState.cart?.state !== CART_AT_HUT && (
          <motion.div
            className="absolute pointer-events-none z-[55]"
            style={{ left: HUT_X + 55 - 70, top: HUT_Y - 80 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: [1, 1.06, 1] }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20, scale: { duration: 0.8, repeat: Infinity, repeatType: 'loop' } }}
          >
            <div style={{ background: '#dc2626', border: '3px solid #fff', borderRadius: 14, padding: '6px 12px', textAlign: 'center', boxShadow: '0 4px 20px rgba(220,38,68,0.7)', minWidth: 140, position: 'relative' }}>
              <div style={{ fontFamily: 'Fredoka One', fontSize: 12, color: '#fff', lineHeight: 1.2 }}>🚫 No Cart Access</div>
              <div style={{ fontFamily: 'Nunito', fontSize: 10, color: 'rgba(255,255,255,0.9)', marginTop: 2 }}>Return cart before 8 AM!</div>
              <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '12px solid #dc2626' }} />
              <div style={{ position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #fff', zIndex: -1 }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}