import React from 'react';

export default function DevPanel({ gameSpeed, setGameSpeed, gameSpeedRef, easyLevelUp, setEasyLevelUp, easyLevelUpRef, hardMode, setHardMode, hardModeRef, onOpenStats, onOpenShop }) {
  return (
    <div className="fixed right-0 top-0 bottom-0 z-50 flex flex-col justify-end gap-3 p-3 pointer-events-none"
      style={{ width: 'calc((100vw - 900px) / 2)', minWidth: 0 }}>

      {/* DEV toggles */}
      <div className="game-panel rounded-xl px-2 py-2 flex flex-col gap-2 pointer-events-auto">

        {/* Game Speed */}
        <div className="flex flex-col gap-1">
          <span className="font-nunito text-xs text-cyan-300">⏩ Speed</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(s => (
              <button
                key={s}
                onClick={() => { setGameSpeed(s); gameSpeedRef.current = s; }}
                style={{
                  flex: 1, padding: '2px 0', borderRadius: 5, fontSize: 10,
                  fontFamily: 'Fredoka One',
                  background: gameSpeed === s ? '#0ea5e9' : '#374151',
                  color: gameSpeed === s ? 'white' : '#9ca3af',
                  border: gameSpeed === s ? '1.5px solid #38bdf8' : '1.5px solid transparent',
                  cursor: 'pointer',
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Easy Level Up */}
        <div className="flex items-center gap-2">
          <span className="font-nunito text-xs text-yellow-300">⚡ Easy Lv2</span>
          <button
            onClick={() => { setEasyLevelUp(v => { easyLevelUpRef.current = !v; return !v; }); }}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: easyLevelUp ? '#22c55e' : '#374151',
              border: '2px solid rgba(255,255,255,0.2)',
              position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0,
            }}
          >
            <div style={{
              position: 'absolute', top: 2, left: easyLevelUp ? 16 : 2,
              width: 12, height: 12, borderRadius: '50%',
              background: 'white', transition: 'left 0.2s',
            }} />
          </button>
          <span className="font-nunito text-xs" style={{ color: easyLevelUp ? '#4ade80' : '#6b7280' }}>
            {easyLevelUp ? 'ON' : 'OFF'}
          </span>
        </div>

        {/* Hard Mode */}
        <div className="flex items-center gap-2">
          <span className="font-nunito text-xs text-orange-300">🔥 Hard</span>
          <button
            onClick={() => { setHardMode(v => { hardModeRef.current = !v; return !v; }); }}
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: hardMode ? '#ef4444' : '#374151',
              border: '2px solid rgba(255,255,255,0.2)',
              position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0,
            }}
          >
            <div style={{
              position: 'absolute', top: 2, left: hardMode ? 16 : 2,
              width: 12, height: 12, borderRadius: '50%',
              background: 'white', transition: 'left 0.2s',
            }} />
          </button>
          <span className="font-nunito text-xs" style={{ color: hardMode ? '#f97316' : '#6b7280' }}>
            {hardMode ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>

      <button onClick={onOpenStats}
        className="game-panel rounded-xl px-2 py-2 hover:bg-green-900/50 transition-colors text-center pointer-events-auto flex flex-col items-center gap-0.5">
        <span className="text-base">📊</span>
      </button>
      <button onClick={onOpenShop}
        className="game-panel rounded-xl px-2 py-2 text-white flex flex-col items-center gap-0.5 pointer-events-auto hover:bg-green-900/50 transition-colors">
        <span className="text-base">🏪</span>
        <span className="font-fredoka text-xs text-green-300">Shop</span>
      </button>
    </div>
  );
}