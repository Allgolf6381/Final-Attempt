import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Shared tab style — exact same size as Level badge in Game.jsx
const TAB_STYLE = {
  background: 'linear-gradient(135deg, #14532d, #166534)',
  border: '2px solid #4ade80',
  borderRadius: 12,
  width: 70,
  height: 70,
  textAlign: 'center',
  boxShadow: '0 0 16px rgba(74,222,128,0.4), 0 4px 12px rgba(0,0,0,0.5)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

// The level badge sits at: top:12, right: calc((100vw - 900px)/2 + 44px)
// Its width is ~70px. So its LEFT edge is at: calc(50vw + 450px - 44px - 70px) = calc(50vw + 336px)
// We place tabs STARTING just to the right of the level badge:
// Left edge of tab row = calc(50vw + 450px - 44px + 8px)  [right edge of canvas - 44px margin + gap]
// Actually: right edge of level badge = 50vw + 450px - 44px
// Tabs start at: left = 50vw + 450px - 44px + 8px (going right, outside canvas)

// Gear sits to LEFT of level badge:
// right = (100vw - 900px)/2 + 44px + levelBadgeWidth(~70px) + 8px + gearWidth(70px)
// = (100vw - 900px)/2 + 44px + 148px

export default function HUDTopBar({
  money, day, timeStr, currentLevelBallsCollected,
  popularity, popColor,
  ballsInStock, totalBallsInCirculation,
  cart, cartCapacity,
  uncollectedOnField,
  onOpenShop, onOpenStats,
  gameSpeed, setGameSpeed, gameSpeedRef,
  easyLevelUp, setEasyLevelUp, easyLevelUpRef,
  hardMode, setHardMode, hardModeRef,
  level,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Level badge is at: top:12, right:44 (fixed)
  // Level badge width = 70px. Its left edge = 100vw - 44 - 70 = 100vw - 114
  // We place 4 tabs (Money, LvlUp, Shop, Settings) to the LEFT of the level badge with 8px gap between each
  // Tab width = 70px. 4 tabs + 3 gaps(8px) + 8px gap before level = 4*70 + 3*8 + 8 = 312px
  // Rightmost tab (Settings) right edge = 100vw - 114 - 8 = 100vw - 122  → right: 122 + 70 = 192... 
  // Easier: use right positioning. Settings right edge aligns 8px left of level badge left edge.
  // Settings: right = 44 + 70 + 8 = 122
  // Shop:     right = 122 + 70 + 8 = 200
  // LvlUp:    right = 200 + 70 + 8 = 278
  // Money:    right = 278 + 70 + 8 = 356

  return (
    <>
      {/* Date/Time — far top left */}
      <div
        className="fixed pointer-events-none z-[60]"
        style={{ top: 12, left: 12 }}
      >
        <div style={{ ...TAB_STYLE, background: 'linear-gradient(135deg, #064e3b, #065f46)', border: '2px solid #34d399', boxShadow: '0 0 12px rgba(52,211,153,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 18, lineHeight: 1 }}>📅</div>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 11, color: '#4ade80', lineHeight: 1.2, marginTop: 2 }}>Day {day}</div>
          <div style={{ fontFamily: 'Nunito', fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 1 }}>{timeStr}</div>
        </div>
      </div>

      {/* Money tab */}
      <div className="fixed pointer-events-none z-[60]" style={{ top: 12, right: 356 }}>
        <div style={{ ...TAB_STYLE, background: 'linear-gradient(135deg, #064e3b, #065f46)', border: '2px solid #34d399', boxShadow: '0 0 12px rgba(52,211,153,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 22 }}>💰</div>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 13, color: '#fde047', lineHeight: 1, marginTop: 2 }}>${Math.floor(money)}</div>
        </div>
      </div>

      {/* Level Up progress tab */}
      <div className="fixed pointer-events-none z-[60]" style={{ top: 12, right: 278 }}>
        <div style={TAB_STYLE}>
          <div style={{ fontSize: 18 }}>⭐</div>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 10, color: '#c084fc', lineHeight: 1.2, marginTop: 2 }}>
            {currentLevelBallsCollected}/500
          </div>
          <div style={{ fontFamily: 'Nunito', fontSize: 9, color: 'rgba(255,255,255,0.5)', marginTop: 1 }}>to lvl up</div>
        </div>
      </div>

      {/* Shop tab */}
      <div className="fixed pointer-events-auto z-[60]" style={{ top: 12, right: 200 }}>
        <button onClick={onOpenShop} style={{ ...TAB_STYLE, cursor: 'pointer' }}>
          <div style={{ fontSize: 22 }}>🏪</div>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 11, color: '#4ade80', marginTop: 2 }}>Shop</div>
        </button>
      </div>

      {/* Settings tab */}
      <div
        className="fixed pointer-events-auto z-[60]"
        style={{ top: 12, right: 122 }}
        onMouseEnter={() => setSettingsOpen(true)}
        onMouseLeave={() => setSettingsOpen(false)}
      >
        <button
          style={{
            ...TAB_STYLE,
            background: settingsOpen
              ? 'linear-gradient(135deg, #1e3a5f, #1e40af)'
              : 'linear-gradient(135deg, #1f2937, #111827)',
            border: settingsOpen ? '2px solid #60a5fa' : '2px solid #4b5563',
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: 30 }}>⚙️</span>
        </button>
      </div>

      {/* Settings popup */}
      <AnimatePresence>
        {settingsOpen && (
          <div
            className="fixed z-[64] pointer-events-auto"
            style={{
              top: 90,
              right: 122,
              paddingTop: 8,
            }}
            onMouseEnter={() => setSettingsOpen(true)}
            onMouseLeave={() => setSettingsOpen(false)}
          >
            <SettingsPopup
              popularity={popularity} popColor={popColor}
              ballsInStock={ballsInStock} totalBallsInCirculation={totalBallsInCirculation}
              cart={cart} cartCapacity={cartCapacity}
              uncollectedOnField={uncollectedOnField}
              onOpenStats={() => { onOpenStats(); setSettingsOpen(false); }}
              gameSpeed={gameSpeed} setGameSpeed={setGameSpeed} gameSpeedRef={gameSpeedRef}
              easyLevelUp={easyLevelUp} setEasyLevelUp={setEasyLevelUp} easyLevelUpRef={easyLevelUpRef}
              hardMode={hardMode} setHardMode={setHardMode} hardModeRef={hardModeRef}
              onClose={() => setSettingsOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function SettingsPopup({
  popularity, popColor, ballsInStock, totalBallsInCirculation,
  cart, cartCapacity, uncollectedOnField,
  onOpenStats,
  gameSpeed, setGameSpeed, gameSpeedRef,
  easyLevelUp, setEasyLevelUp, easyLevelUpRef,
  hardMode, setHardMode, hardModeRef,
  onClose,
}) {
  const totalStock = typeof ballsInStock === 'object'
    ? (ballsInStock.red || 0) + (ballsInStock.yellow || 0) + (ballsInStock.white || 0)
    : ballsInStock;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: -10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      <div style={{
        background: 'linear-gradient(135deg, rgba(10,40,10,0.98), rgba(20,60,20,0.98))',
        border: '2px solid #4ade80',
        borderRadius: 16,
        padding: '14px 16px',
        minWidth: 230,
        boxShadow: '0 0 30px rgba(74,222,128,0.3), 0 8px 32px rgba(0,0,0,0.6)',
      }}>
        <div style={{ fontFamily: 'Fredoka One', fontSize: 13, color: '#4ade80', marginBottom: 10, borderBottom: '1px solid rgba(74,222,128,0.2)', paddingBottom: 6 }}>
          ⚙️ Range Info & Settings
        </div>

        {/* Stats rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 12 }}>
          {/* Popularity */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>⭐ Popularity</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 60, height: 6, background: 'rgba(0,0,0,0.3)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${popularity}%`, background: popColor, borderRadius: 3 }} />
              </div>
              <span style={{ fontFamily: 'Fredoka One', fontSize: 10, color: popColor }}>{Math.round(popularity)}%</span>
            </div>
          </div>

          {/* Pro Shop Stock */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>⛳ Pro Shop</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontFamily: 'Fredoka One', fontSize: 11, color: '#93c5fd' }}>{totalStock}</span>
              {typeof ballsInStock === 'object' && (
                <span style={{ fontSize: 9 }}>
                  <span style={{ color: '#ff1a1a' }}>●{ballsInStock.red || 0}</span>{' '}
                  <span style={{ color: '#ffe000' }}>●{ballsInStock.yellow || 0}</span>{' '}
                  <span style={{ color: '#e5e7eb' }}>●{ballsInStock.white || 0}</span>
                </span>
              )}
            </div>
          </div>

          {/* In Play */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>🌐 In Play</span>
            <span style={{ fontFamily: 'Fredoka One', fontSize: 11, color: '#4ade80' }}>{totalBallsInCirculation ?? 0}</span>
          </div>

          {/* Cart */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>🚗 Cart</span>
            <span style={{ fontFamily: 'Fredoka One', fontSize: 11, color: cart.ballsLoaded >= cartCapacity ? '#fca5a5' : '#fde68a' }}>
              {cart.ballsLoaded}/{cartCapacity}{cart.ballsLoaded >= cartCapacity ? ' FULL' : ''}
            </span>
          </div>

          {/* Field */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>{uncollectedOnField === 0 ? '✅' : '⚠️'} Field</span>
            <span style={{ fontFamily: 'Fredoka One', fontSize: 11, color: uncollectedOnField === 0 ? '#4ade80' : '#fca5a5' }}>
              {uncollectedOnField === 0 ? 'Clear' : `${uncollectedOnField} balls`}
            </span>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(74,222,128,0.15)', marginBottom: 10 }} />

        {/* Dev controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 10 }}>
          {/* Speed */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: '#67e8f9' }}>⏩ Speed</span>
            <div style={{ display: 'flex', gap: 3 }}>
              {[1, 1.5, 3, 4].map(s => (
                <button key={s} onClick={() => { setGameSpeed(s); gameSpeedRef.current = s; }} style={{
                  width: 28, height: 20, borderRadius: 4, fontSize: 9,
                  fontFamily: 'Fredoka One',
                  background: gameSpeed === s ? '#0ea5e9' : '#374151',
                  color: gameSpeed === s ? 'white' : '#9ca3af',
                  border: gameSpeed === s ? '1px solid #38bdf8' : '1px solid transparent',
                  cursor: 'pointer',
                }}>{s}x</button>
              ))}
            </div>
          </div>

          {/* Easy Lv2 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: '#fde68a' }}>⚡ Easy Lv2</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => { setEasyLevelUp(v => { easyLevelUpRef.current = !v; return !v; }); }}
                style={{ width: 32, height: 18, borderRadius: 9, background: easyLevelUp ? '#22c55e' : '#374151', border: '2px solid rgba(255,255,255,0.2)', position: 'relative', cursor: 'pointer' }}>
                <div style={{ position: 'absolute', top: 1, left: easyLevelUp ? 13 : 1, width: 12, height: 12, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
              </button>
              <span style={{ fontFamily: 'Nunito', fontSize: 9, color: easyLevelUp ? '#4ade80' : '#6b7280' }}>{easyLevelUp ? 'ON' : 'OFF'}</span>
            </div>
          </div>

          {/* Hard Mode */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Nunito', fontSize: 11, color: '#fb923c' }}>🔥 Hard</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => { setHardMode(v => { hardModeRef.current = !v; return !v; }); }}
                style={{ width: 32, height: 18, borderRadius: 9, background: hardMode ? '#ef4444' : '#374151', border: '2px solid rgba(255,255,255,0.2)', position: 'relative', cursor: 'pointer' }}>
                <div style={{ position: 'absolute', top: 1, left: hardMode ? 13 : 1, width: 12, height: 12, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
              </button>
              <span style={{ fontFamily: 'Nunito', fontSize: 9, color: hardMode ? '#f97316' : '#6b7280' }}>{hardMode ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        </div>

        {/* Analytics button */}
        <button onClick={onOpenStats} style={{
          width: '100%', padding: '8px 0', borderRadius: 10,
          background: 'linear-gradient(135deg, #1e3a5f, #1e40af)',
          border: '1px solid #3b82f6',
          fontFamily: 'Fredoka One', fontSize: 12, color: '#93c5fd',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          📊 Range Analytics
        </button>
      </div>
    </motion.div>
  );
}