import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Dynamic layout — computed from window size
function getLayout() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const FIELD_TOP = 60;
  const HITTING_Y = H - 140;
  const HUT_X = W - 125;
  const HUT_Y = HITTING_Y + 30;
  const NUM_BAYS = 6;
  const BAY_WIDTH = 110;
  const BAYS_START_X = 20;
  const CART_PARK_X = W - 240;
  const CART_PARK_Y = HITTING_Y - 200;
  const FIELD_CART_PARK_X = BAYS_START_X + (NUM_BAYS * BAY_WIDTH) / 2 + 50;
  const FIELD_CART_PARK_Y = HITTING_Y - (HITTING_Y - FIELD_TOP) * 0.65;
  const COLLECTOR_DROP_X = FIELD_CART_PARK_X;
  const COLLECTOR_DROP_Y = FIELD_CART_PARK_Y;
  const BAY_AREA_WIDTH = NUM_BAYS * BAY_WIDTH;
  const CART_HOME_X = HUT_X - 100;
  const CART_HOME_Y = HUT_Y - 40;
  const CAR_PARK_X = W - 230;
  const CAR_PARK_Y = HITTING_Y - 200;
  const CAR_PARK_COLS = 4;
  const CAR_PARK_ROWS = 3;
  const CAR_PARK_SLOT_W = 44;
  const CAR_PARK_SLOT_H = 28;
  const PROSHOP_ENTRANCE_X = HUT_X + 55;
  const PROSHOP_ENTRANCE_Y = HUT_Y + 90;
  return {
    W, H, FIELD_TOP, HITTING_Y, HUT_X, HUT_Y,
    CART_PARK_X, CART_PARK_Y, COLLECTOR_DROP_X, COLLECTOR_DROP_Y,
    NUM_BAYS, BAY_WIDTH, BAYS_START_X, BAY_AREA_WIDTH,
    CART_HOME_X, CART_HOME_Y,
    CAR_PARK_X, CAR_PARK_Y, CAR_PARK_COLS, CAR_PARK_ROWS,
    CAR_PARK_SLOT_W, CAR_PARK_SLOT_H,
    PROSHOP_ENTRANCE_X, PROSHOP_ENTRANCE_Y,
    FIELD_CART_PARK_X, FIELD_CART_PARK_Y,
  };
}

// Exported constants — initialized from window size at load time
// These are used by Game.jsx for game logic. They update on resize via the hook below.
let _layout = getLayout();
export let W = _layout.W;
export let H = _layout.H;
export let FIELD_TOP = _layout.FIELD_TOP;
export let HITTING_Y = _layout.HITTING_Y;
export let HUT_X = _layout.HUT_X;
export let HUT_Y = _layout.HUT_Y;
export let CART_PARK_X = _layout.CART_PARK_X;
export let CART_PARK_Y = _layout.CART_PARK_Y;
export let COLLECTOR_DROP_X = _layout.COLLECTOR_DROP_X;
export let COLLECTOR_DROP_Y = _layout.COLLECTOR_DROP_Y;
export const NUM_BAYS = _layout.NUM_BAYS;
export const BAY_WIDTH = _layout.BAY_WIDTH;
export const BAYS_START_X = _layout.BAYS_START_X;
export let BAY_AREA_WIDTH = _layout.BAY_AREA_WIDTH;
export let CART_HOME_X = _layout.CART_HOME_X;
export let CART_HOME_Y = _layout.CART_HOME_Y;
export let CAR_PARK_X = _layout.CAR_PARK_X;
export let CAR_PARK_Y = _layout.CAR_PARK_Y;
export const CAR_PARK_COLS = _layout.CAR_PARK_COLS;
export const CAR_PARK_ROWS = _layout.CAR_PARK_ROWS;
export const CAR_PARK_SLOT_W = _layout.CAR_PARK_SLOT_W;
export const CAR_PARK_SLOT_H = _layout.CAR_PARK_SLOT_H;
export let PROSHOP_ENTRANCE_X = _layout.PROSHOP_ENTRANCE_X;
export let PROSHOP_ENTRANCE_Y = _layout.PROSHOP_ENTRANCE_Y;
export let FIELD_CART_PARK_X = _layout.FIELD_CART_PARK_X;
export let FIELD_CART_PARK_Y = _layout.FIELD_CART_PARK_Y;

function updateLayoutExports(l) {
  W = l.W; H = l.H; FIELD_TOP = l.FIELD_TOP; HITTING_Y = l.HITTING_Y;
  HUT_X = l.HUT_X; HUT_Y = l.HUT_Y;
  CART_PARK_X = l.CART_PARK_X; CART_PARK_Y = l.CART_PARK_Y;
  COLLECTOR_DROP_X = l.COLLECTOR_DROP_X; COLLECTOR_DROP_Y = l.COLLECTOR_DROP_Y;
  BAY_AREA_WIDTH = l.BAY_AREA_WIDTH;
  CART_HOME_X = l.CART_HOME_X; CART_HOME_Y = l.CART_HOME_Y;
  CAR_PARK_X = l.CAR_PARK_X; CAR_PARK_Y = l.CAR_PARK_Y;
  PROSHOP_ENTRANCE_X = l.PROSHOP_ENTRANCE_X; PROSHOP_ENTRANCE_Y = l.PROSHOP_ENTRANCE_Y;
  FIELD_CART_PARK_X = l.FIELD_CART_PARK_X; FIELD_CART_PARK_Y = l.FIELD_CART_PARK_Y;
}

export default function GameWorld({
  state,
  worldRef,
  onWorldClick,
  onWorldMouseMove,
  onCartInteract,
  onHutInteract,
  bubbleInfo,
  isRangeOpen = true,
  dog = null,
  sickDayDog = null,
  tempCollector = null,
}) {
  const [layout, setLayout] = useState(getLayout);
  useEffect(() => {
    const onResize = () => {
      const l = getLayout();
      updateLayoutExports(l);
      setLayout(l);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { W: lW, H: lH, FIELD_TOP: lFT, HITTING_Y: lHY, HUT_X: lHX, HUT_Y: lHHY,
    CART_PARK_X: lCPX, CAR_PARK_X: lCarX, CAR_PARK_Y: lCarY,
    BAY_AREA_WIDTH: lBAW, NUM_BAYS: lNB, BAY_WIDTH: lBW, BAYS_START_X: lBSX,
    CAR_PARK_COLS: lCPC, CAR_PARK_ROWS: lCPR, CAR_PARK_SLOT_W: lCSW, CAR_PARK_SLOT_H: lCSH,
  } = layout;

  const { buildings, golfers, ballsOnField, player, cart, collector } = state;

  return (
    <div
      ref={worldRef}
      className="relative overflow-hidden select-none"
      style={{ width: lW, height: lH, cursor: 'crosshair' }}
      onClick={onWorldClick}
      onMouseMove={onWorldMouseMove}
      onTouchMove={onWorldMouseMove}
    >
      {/* Sky — day or night, fills entire canvas */}
      <motion.div className="absolute inset-0"
        animate={{ background: isRangeOpen
          ? 'linear-gradient(180deg, #1e90ff 0%, #56c8f5 40%, #a8e6ff 70%, #d4f1ff 100%)'
          : 'linear-gradient(180deg, #020818 0%, #0a1628 40%, #0d1f38 70%, #111827 100%)'
        }}
        transition={{ duration: 1.5 }}
      />

      {/* Animated Clouds */}
      <Cloud x={60}  y={18} scale={1.3} speed={0.18} />
      <Cloud x={300} y={10} scale={1.0} speed={0.12} />
      <Cloud x={lW * 0.64} y={22} scale={1.2} speed={0.15} />
      <Cloud x={lW * 0.86} y={12} scale={0.85} speed={0.22} />

      {/* Sun */}
      <div className="absolute pointer-events-none" style={{
        right: 60, top: 14, width: 44, height: 44,
        background: 'radial-gradient(circle, #ffe066 30%, #fbbf24 70%, rgba(251,191,36,0) 100%)',
        borderRadius: '50%',
        boxShadow: '0 0 24px 8px rgba(255,220,50,0.45)',
      }} />

      {/* Main fairway — solid rich green, from FIELD_TOP to bottom */}
      <div className="absolute" style={{
        left: 0, top: lFT, width: lW, height: lHY - lFT,
        background: '#2d8a3e',
      }} />

      {/* Subtle mowing stripes */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="absolute" style={{
          left: 0,
          top: lFT + i * ((lHY - lFT) / 12),
          width: lW,
          height: (lHY - lFT) / 12,
          background: i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
        }} />
      ))}

      {/* Distance markers */}
      {[50, 100, 150, 200].map((dist) => {
        const pct = dist / 250;
        const y = lHY - (lHY - lFT) * pct;
        return (
          <React.Fragment key={dist}>
            <div className="absolute" style={{
              left: 0, top: y, width: lBAW + lBSX, height: 1,
              borderTop: '1px dashed rgba(255,255,255,0.22)',
            }} />
            <div className="absolute text-xs font-fredoka text-white/60" style={{
              left: 6, top: y - 13, textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
            }}>
              {dist}m
            </div>
            {buildings.targets && buildings.targets.includes(dist) && (
              <TargetFlag x={lBSX + lBAW / 2} y={y} dist={dist} />
            )}
          </React.Fragment>
        );
      })}

      {/* Car Park */}
      {buildings.carpark && <CarPark golfers={golfers} layout={layout} />}

      {/* Concrete base — fills from hitting mats to bottom of screen */}
      <div className="absolute" style={{
        left: 0, top: lHY, width: lW, height: lH - lHY,
        background: 'linear-gradient(180deg, #c8c4be 0%, #9e9890 100%)',
      }} />

      {/* Hitting Mat Platform */}
      <HittingPlatform golfers={golfers} layout={layout} />

      {/* Golfers — renders all lifecycle states */}
      {golfers.map((golfer) => (
        <Golfer key={golfer.id} golfer={golfer} />
      ))}

      {/* Golf balls on field */}
      {ballsOnField.filter(b => !b.collected).map(ball => (
        <GolfBall key={ball.id} ball={ball} onClick={(e) => e.stopPropagation()} />
      ))}

      {/* Golf Cart */}
      {buildings.cart && (
        <GolfCart cart={cart} onClick={(e) => { e.stopPropagation(); onCartInteract && onCartInteract(); }} />
      )}

      {/* Pro Shop Hut — bottom right next to mats */}
      {buildings.hut && (
        <div onClick={(e) => { e.stopPropagation(); onHutInteract && onHutInteract(); }}
          style={{ position: 'absolute', left: 0, top: 0 }}>
          <ProShopHut pos={buildings.hut} stock={state.ballsInStock} />
        </div>
      )}

      {/* Player character — hidden when gone home (10 PM – 6 AM) */}
      {!player.goneHome && <PlayerCharacter player={player} />}

      {/* Ball Collector NPC */}
      {collector && collector.mode !== 'gone_home' && (
        <CollectorCharacter collector={collector} />
      )}

      {/* Dog NPC — normal night dog (steals red balls only) */}
      {dog && <DogCharacter dog={dog} />}

      {/* Sick Day Dog — Snoopy-style, steals ALL balls */}
      {sickDayDog && <SnoopyDogCharacter dog={sickDayDog} />}

      {/* Temp Collector NPC — large, collects balls then mans pro shop on sick days */}
      {tempCollector && tempCollector.mode !== 'gone_home' && (
        <TempCollectorCharacter collector={tempCollector} />
      )}

      {/* Ambient sunlight overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at 55% 0%, rgba(255,240,160,0.10) 0%, transparent 65%)',
      }} />

      {/* Speech bubble — position based on target */}
      {bubbleInfo && (
        <div
          className="absolute"
          style={{
            left: bubbleInfo.target === 'hut' ? lHX + 57 - 50 : cart.x - 50,
            top: bubbleInfo.target === 'hut' ? lHHY - 42 : cart.y - 62,
            background: 'white', border: '2px solid #22c55e',
            borderRadius: 10, padding: '5px 12px',
            fontSize: 11, fontFamily: 'Fredoka One', color: '#166534',
            whiteSpace: 'nowrap', zIndex: 60,
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            cursor: bubbleInfo.target === 'hut' ? 'pointer' : 'pointer',
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (bubbleInfo.target === 'hut') { onHutInteract && onHutInteract(); }
            else { onCartInteract && onCartInteract(); }
          }}
        >
          {bubbleInfo.message}
          <div style={{
            position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)',
            width: 0, height: 0,
            borderLeft: '6px solid transparent', borderRight: '6px solid transparent',
            borderTop: '8px solid #22c55e',
          }} />
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function GolfBallOnTee({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Tee stem */}
      <rect x="18.5" y="24" width="3" height="10" rx="1.5" fill="#c8884a" />
      {/* Tee base */}
      <ellipse cx="20" cy="34" rx="5" ry="2" fill="#a06030" />
      {/* Ball */}
      <circle cx="20" cy="17" r="12" fill="url(#teeballGrad)" />
      {/* Dimples */}
      <circle cx="16" cy="13" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="21" cy="11" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="25" cy="14" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="15" cy="18" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="20" cy="19" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="25" cy="19" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="17" cy="23" r="1.5" fill="rgba(160,160,160,0.5)" />
      <circle cx="23" cy="23" r="1.5" fill="rgba(160,160,160,0.5)" />
      {/* Shine */}
      <ellipse cx="15" cy="12" rx="4" ry="3" fill="rgba(255,255,255,0.65)" />
      <defs>
        <radialGradient id="teeballGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="#d1d5db" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Cloud({ x, y, scale = 1, speed = 0.2 }) {
  return (
    <motion.div className="absolute pointer-events-none" style={{ left: x, top: y }}
      animate={{ x: [0, 28, 0] }}
      transition={{ duration: 22 / speed, repeat: Infinity, ease: 'easeInOut' }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'left top' }}>
        <div style={{ position: 'relative', width: 110, height: 44 }}>
          <div style={{
            position: 'absolute', bottom: 0, left: 8, width: 90, height: 26,
            borderRadius: 22, background: 'rgba(255,255,255,0.92)',
            boxShadow: '0 3px 10px rgba(0,0,0,0.08)',
          }} />
          <div style={{
            position: 'absolute', bottom: 16, left: 18, width: 50, height: 34,
            borderRadius: 28, background: 'rgba(255,255,255,0.95)',
          }} />
          <div style={{
            position: 'absolute', bottom: 10, left: 50, width: 40, height: 28,
            borderRadius: 22, background: 'rgba(255,255,255,0.88)',
          }} />
        </div>
      </div>
    </motion.div>
  );
}

// Hitting mats platform — 6 bays, compact, with rope barrier at front
function HittingPlatform({ golfers = [], layout }) {
  const { HITTING_Y, BAY_AREA_WIDTH, BAYS_START_X, NUM_BAYS, BAY_WIDTH } = layout;
  const matH = 64;
  const matY = HITTING_Y;
  const concreteH = matH + 8;

  return (
    <div className="absolute pointer-events-none" style={{ left: 0, top: matY, width: BAY_AREA_WIDTH + BAYS_START_X * 2, height: concreteH }}>
      {/* Concrete base */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, #c8c4be 0%, #9e9890 100%)',
        borderTop: '3px solid rgba(0,0,0,0.18)',
      }} />
      {/* Gold rope at front */}
      <div style={{
        position: 'absolute', top: 0, left: 0, width: BAY_AREA_WIDTH + BAYS_START_X * 2, height: 5,
        background: 'linear-gradient(90deg, #b8860b, #ffd700, #b8860b)',
        boxShadow: '0 2px 6px rgba(184,134,11,0.5)',
      }} />
      {/* Rope posts */}
      {Array.from({ length: NUM_BAYS + 1 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute', top: -4, left: BAYS_START_X + i * BAY_WIDTH - 3,
          width: 6, height: 14, background: '#b8860b', borderRadius: 3,
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
        }} />
      ))}
      {/* Individual hitting mats */}
      {Array.from({ length: NUM_BAYS }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: BAYS_START_X + i * BAY_WIDTH + 6,
          top: 8,
          width: BAY_WIDTH - 12,
          height: matH - 10,
          background: 'linear-gradient(180deg, #1a6b3a 0%, #145228 100%)',
          borderRadius: 5,
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 3px 6px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)',
        }}>
          {/* Turf texture */}
          <div style={{
            position: 'absolute', inset: 4,
            background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.04) 3px, rgba(255,255,255,0.04) 4px)',
          }} />
          {/* Tee marker */}
          <div style={{
            position: 'absolute', bottom: 6, left: '50%', transform: 'translateX(-50%)',
            width: 10, height: 10, background: '#fbbf24', borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.3)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          }} />
          {/* Bay number */}
          <div style={{
            position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)',
            color: 'rgba(255,255,255,0.5)', fontSize: 9, fontFamily: 'Fredoka One',
          }}>
            {i + 1}
          </div>
          {/* Ball count for the golfer in this bay */}
          {(() => {
            const g = golfers.find(g => g.bayIndex === i && g.phase === 'hitting');
            if (!g) return null;
            return (
              <div style={{
                position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.65)', color: '#86efac',
                fontSize: 8, padding: '1px 5px', borderRadius: 4,
                fontFamily: 'Fredoka One', whiteSpace: 'nowrap',
              }}>
                {g.ballsRemaining}⛳
              </div>
            );
          })()}
        </div>
      ))}
    </div>
  );
}

function TargetFlag({ x, y, dist }) {
  return (
    <div className="absolute pointer-events-none" style={{ left: x - 8, top: y - 58 }}>
      <div style={{ width: 3, height: 58, background: '#d1d5db', margin: '0 auto' }} />
      <div style={{
        position: 'absolute', top: 0, left: 3, width: 22, height: 15,
        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
        clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
      }} />
      <div style={{
        position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)',
        width: 30, height: 30, background: 'rgba(0,0,0,0.65)',
        border: '2px solid #ef4444', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 8, color: 'white', fontFamily: 'Fredoka One',
      }}>
        {dist}m
      </div>
    </div>
  );
}

// Farmville-style cartoon hut — positioned bottom right
function ProShopHut({ pos, stock }) {
  return (
    <motion.div className="absolute" style={{ left: pos.x, top: pos.y }}
      initial={{ scale: 0 }} animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}>
      {/* Drop shadow */}
      <div style={{
        position: 'absolute', bottom: -10, left: 10, right: 10, height: 18,
        background: 'rgba(0,0,0,0.22)', borderRadius: '50%', filter: 'blur(7px)',
      }} />
      {/* Building body */}
      <div style={{
        width: 110, height: 82,
        background: 'linear-gradient(160deg, #ffe9a0 0%, #fcd05a 55%, #e8a916 100%)',
        borderRadius: '7px 7px 3px 3px',
        border: '2.5px solid #a16207',
        position: 'relative',
        boxShadow: '4px 5px 0 rgba(0,0,0,0.28)',
      }}>
        {/* Roof */}
        <div style={{
          position: 'absolute', top: -34, left: -10, right: -10, height: 38,
          background: 'linear-gradient(160deg, #e53e3e 0%, #f56565 50%, #c53030 100%)',
          clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
          filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))',
        }} />
        {/* Chimney */}
        <div style={{
          position: 'absolute', top: -42, left: 30, width: 12, height: 18,
          background: '#c53030', border: '1px solid #a02020', borderRadius: '2px 2px 0 0',
        }} />
        {/* Window left */}
        <div style={{
          position: 'absolute', top: 10, left: 8, width: 28, height: 22,
          background: 'linear-gradient(135deg, #bae6fd 40%, #7dd3fc 100%)',
          border: '2px solid #a16207', borderRadius: 3,
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15)',
        }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: '#a16207' }} />
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: '#a16207' }} />
        </div>
        {/* Door */}
        <div style={{
          position: 'absolute', bottom: 0, right: 14, width: 24, height: 38,
          background: 'linear-gradient(160deg, #92400e, #6b2d0e)',
          border: '2px solid #6b2d0e', borderRadius: '4px 4px 0 0',
          boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.25)',
        }}>
          <div style={{
            position: 'absolute', right: 4, top: '45%', transform: 'translateY(-50%)',
            width: 6, height: 6, background: '#fbbf24', borderRadius: '50%',
            boxShadow: '0 0 3px rgba(251,191,36,0.6)',
          }} />
        </div>
        {/* Sign */}
        <div style={{
          position: 'absolute', top: -11, left: '50%', transform: 'translateX(-50%)',
          background: '#14532d', border: '1px solid #22c55e',
          borderRadius: 5, padding: '1px 7px',
          fontSize: 7.5, color: '#bbf7d0', fontFamily: 'Fredoka One',
          whiteSpace: 'nowrap', letterSpacing: 0.4,
        }}>
          ⛳ PRO SHOP
        </div>
        {/* Stock badge */}
        {stock > 0 && (
          <div style={{
            position: 'absolute', top: -4, right: -6,
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            color: 'white', fontSize: 7.5,
            borderRadius: '50%', width: 18, height: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Fredoka One', border: '1.5px solid white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
          }}>
            {stock > 99 ? '99+' : stock}
          </div>
        )}
      </div>
    </motion.div>
  );
}

const BALL_COLORS = {
  red:    { main: '#ff1a1a', shine: '#ff8080', border: 'rgba(200,0,0,0.5)' },
  yellow: { main: '#ffe000', shine: '#fff176', border: 'rgba(180,140,0,0.4)' },
  white:  { main: '#e2e8f0', shine: '#ffffff',  border: 'rgba(0,0,0,0.15)' },
};

function GolfBall({ ball, onClick }) {
  const teeX = ball.teeX ?? ball.x;
  const teeY = ball.teeY ?? HITTING_Y + 22;
  const midX = (teeX + ball.x) / 2;
  const midY = Math.min(teeY, ball.y) - 80;
  const colors = BALL_COLORS[ball.color] || BALL_COLORS.white;

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ zIndex: 20, width: 10, height: 10, left: teeX - 5, top: teeY - 5 }}
      onClick={onClick}
      animate={{
        left: [teeX - 5, midX - 4, ball.x - 5],
        top:  [teeY - 5, midY - 4, ball.y - 5],
        scale: [0.6, 0.5, 1],
        opacity: [1, 1, 1],
      }}
      transition={{ duration: 0.9, ease: 'easeOut', times: [0, 0.45, 1] }}
    >
      <div style={{
        width: 10, height: 10,
        background: `radial-gradient(circle at 33% 33%, ${colors.shine} 20%, ${colors.main} 80%)`,
        borderRadius: '50%',
        border: `1px solid ${colors.border}`,
        boxShadow: `1px 2px 3px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.5)`,
      }} />
    </motion.div>
  );
}

// Car park visual — top right
function CarPark({ golfers, layout }) {
  const { CAR_PARK_X, CAR_PARK_Y, CAR_PARK_COLS, CAR_PARK_ROWS, CAR_PARK_SLOT_W, CAR_PARK_SLOT_H } = layout;
  const slots = Array.from({ length: CAR_PARK_COLS * CAR_PARK_ROWS });
  const parkedCars = golfers.filter(g => g.carSlot !== undefined && g.carSlot !== null && (g.phase === 'parking' || g.phase === 'walking_to_shop' || g.phase === 'queuing' || g.phase === 'walking_to_bay' || g.phase === 'hitting' || g.phase === 'walking_to_car'));
  const carColors = ['#e74c3c','#3498db','#f39c12','#9b59b6','#1abc9c','#e67e22','#2ecc71','#e91e63','#00bcd4','#ff5722','#607d8b','#795548'];

  return (
    <div className="absolute pointer-events-none" style={{
      left: CAR_PARK_X - 8, top: CAR_PARK_Y - 4,
      width: CAR_PARK_COLS * CAR_PARK_SLOT_W + 20,
      zIndex: 15,
    }}>
      {/* Sign */}
      <div style={{
        background: '#1e3a5f', border: '1px solid #3b82f6',
        borderRadius: 4, padding: '1px 6px', fontSize: 7.5,
        color: '#bfdbfe', fontFamily: 'Fredoka One',
        marginBottom: 3, display: 'inline-block',
      }}>🚗 CAR PARK</div>
      {/* Tarmac */}
      <div style={{
        background: 'linear-gradient(180deg, #374151 0%, #1f2937 100%)',
        borderRadius: 4, border: '1px solid rgba(255,255,255,0.08)',
        padding: 4,
        display: 'grid',
        gridTemplateColumns: `repeat(${CAR_PARK_COLS}, ${CAR_PARK_SLOT_W}px)`,
        gap: 3,
      }}>
        {slots.map((_, i) => {
          const col = i % CAR_PARK_COLS;
          const row = Math.floor(i / CAR_PARK_COLS);
          const parked = parkedCars.find(g => g.carSlot === i);
          return (
            <div key={i} style={{
              width: CAR_PARK_SLOT_W - 2, height: CAR_PARK_SLOT_H,
              background: parked ? 'transparent' : 'rgba(255,255,255,0.04)',
              border: '1px dashed rgba(255,255,255,0.15)',
              borderRadius: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              position: 'relative',
            }}>
              {parked && (
                <svg width="36" height="20" viewBox="0 0 36 20" fill="none">
                  <ellipse cx="18" cy="14" rx="15" ry="7" fill={carColors[parked.id % carColors.length]} />
                  <ellipse cx="18" cy="10" rx="9" ry="6" fill={carColors[(parked.id + 3) % carColors.length]} opacity="0.9" />
                  <ellipse cx="14" cy="8" rx="4" ry="2" fill="rgba(186,230,253,0.75)" />
                  <circle cx="8" cy="17" r="3" fill="#1f2937" /><circle cx="8" cy="17" r="1.5" fill="#6b7280" />
                  <circle cx="28" cy="17" r="3" fill="#1f2937" /><circle cx="28" cy="17" r="1.5" fill="#6b7280" />
                </svg>
              )}
              {!parked && (
                <div style={{ fontSize: 7, color: 'rgba(255,255,255,0.2)', fontFamily: 'Fredoka One' }}>{i + 1}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Golfer — handles all lifecycle phases: arriving, walking_to_shop, queuing, walking_to_bay, hitting, walking_to_car, leaving
function Golfer({ golfer }) {
  const bayIndex = golfer.bayIndex ?? 0;
  const bayX = BAYS_START_X + bayIndex * BAY_WIDTH + BAY_WIDTH / 2;
  const bayY = HITTING_Y + 22;

  const colors = ['#ef4444','#3b82f6','#f59e0b','#8b5cf6','#ec4899','#14b8a6'];
  const shirtColor = colors[golfer.id % colors.length];
  const hatColors = ['#1e3a5f','#7c2d12','#14532d','#4c1d95','#831843','#134e4a'];
  const hatColor = hatColors[golfer.id % hatColors.length];

  // Determine render position based on phase
  const phase = golfer.phase || 'hitting';
  const renderX = (phase === 'hitting') ? bayX : (golfer.x || bayX);
  const renderY = (phase === 'hitting') ? bayY : (golfer.y || bayY);
  const isSwinging = phase === 'hitting' && golfer.isSwinging;

  // Don't render if parked or leaving
  if (phase === 'parking' || phase === 'leaving') return null;

  // waiting_for_bay: render at their wait position
  const renderXFinal = phase === 'waiting_for_bay' ? (golfer.waitX ?? renderX) : renderX;
  const renderYFinal = phase === 'waiting_for_bay' ? (golfer.waitY ?? renderY) : renderY;

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: renderXFinal - 14, top: renderYFinal - 44, zIndex: 30 }}
      animate={isSwinging ? { rotate: [0, -22, 38, 0] } : { rotate: 0 }}
      transition={{ duration: 0.55 }}
    >
      {/* Oval shadow */}
      <div style={{
        position: 'absolute', bottom: -3, left: '50%', transform: 'translateX(-50%)',
        width: 22, height: 8, background: 'rgba(0,0,0,0.28)',
        borderRadius: '50%', filter: 'blur(3px)',
      }} />

      {/* === Farmville-style character === */}
      <svg width="28" height="52" viewBox="0 0 28 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Legs */}
        <rect x="8" y="36" width="5" height="14" rx="2.5" fill="#3b82f6" />
        <rect x="15" y="36" width="5" height="14" rx="2.5" fill="#3b82f6" />
        {/* Boots */}
        <ellipse cx="10.5" cy="50" rx="4" ry="2.5" fill="#5c3317" />
        <ellipse cx="17.5" cy="50" rx="4" ry="2.5" fill="#5c3317" />
        {/* Body / shirt */}
        <rect x="5" y="22" width="18" height="16" rx="5" fill={shirtColor} />
        {/* Shirt collar shadow */}
        <rect x="11" y="22" width="6" height="4" rx="1" fill="rgba(0,0,0,0.12)" />
        {/* Belt */}
        <rect x="5" y="35" width="18" height="3" rx="1.5" fill="#78350f" />
        <rect x="12" y="35" width="4" height="3" rx="1" fill="#fbbf24" />
        {/* Arms */}
        <rect x="0" y="24" width="6" height="3" rx="1.5" fill={shirtColor} />
        <rect x="22" y="24" width="6" height="3" rx="1.5" fill={shirtColor} />
        {/* Hands */}
        <circle cx="2" cy="27" r="2.5" fill="#f4c28a" />
        <circle cx="26" cy="27" r="2.5" fill="#f4c28a" />
        {/* Neck */}
        <rect x="11" y="17" width="6" height="6" rx="2" fill="#f4c28a" />
        {/* Head */}
        <ellipse cx="14" cy="12" rx="9" ry="10" fill="#f4c28a" />
        {/* Hair */}
        <ellipse cx="14" cy="4" rx="9" ry="5" fill="#5c3317" />
        {/* Hat */}
        <rect x="6" y="1" width="16" height="6" rx="2" fill={hatColor} />
        <rect x="4" y="4" width="20" height="3" rx="1.5" fill={hatColor} />
        {/* Eyes */}
        <circle cx="10.5" cy="13" r="1.5" fill="#1f2937" />
        <circle cx="17.5" cy="13" r="1.5" fill="#1f2937" />
        {/* Eye shine */}
        <circle cx="11" cy="12.5" r="0.5" fill="white" />
        <circle cx="18" cy="12.5" r="0.5" fill="white" />
        {/* Smile */}
        <path d="M11 16 Q14 18.5 17 16" stroke="#c0735a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        {/* Cheeks */}
        <ellipse cx="9" cy="16" rx="2" ry="1.2" fill="rgba(255,100,100,0.25)" />
        <ellipse cx="19" cy="16" rx="2" ry="1.2" fill="rgba(255,100,100,0.25)" />
        {/* Golf club — only show when hitting */}
        {phase === 'hitting' && (
          <line x1="26" y1="27" x2={isSwinging ? "20" : "30"} y2={isSwinging ? "42" : "50"}
            stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>

      {/* Angry emoji — shown when turned away on sick day */}
      {golfer.angryEmoji && (phase === 'walking_to_shop_exit' || phase === 'walking_to_car') && (
        <div style={{
          position: 'absolute', top: -24, left: '50%', transform: 'translateX(-50%)',
          fontSize: 18, lineHeight: 1, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.5))',
        }}>😡</div>
      )}
      {/* Queue indicator */}
      {phase === 'queuing' && (
        <div style={{
          position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)',
          background: '#f59e0b', color: 'white', fontSize: 7,
          padding: '1px 4px', borderRadius: 4, fontFamily: 'Fredoka One',
          whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}>⏳ Waiting</div>
      )}
      {/* Waiting for bay indicator */}
      {phase === 'waiting_for_bay' && (
        <div style={{
          position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)',
          background: '#3b82f6', color: 'white', fontSize: 7,
          padding: '1px 4px', borderRadius: 4, fontFamily: 'Fredoka One',
          whiteSpace: 'nowrap', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }}>🏌️ Ready</div>
      )}
    </motion.div>
  );
}

// VW Beetle-style cart
function GolfCart({ cart, onClick }) {
  return (
    <motion.div className="absolute cursor-pointer"
      style={{ left: cart.x - 40, top: cart.y - 32, zIndex: 25 }}
      onClick={onClick}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.95 }}>
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -6, left: 10, right: 10, height: 12,
        background: 'rgba(0,0,0,0.25)', borderRadius: '50%', filter: 'blur(5px)',
      }} />

      {/* SVG VW Beetle */}
      <svg width="80" height="52" viewBox="0 0 80 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Body — blue beetle shape */}
        <ellipse cx="40" cy="30" rx="36" ry="18" fill="#4a9edd" />
        {/* Top dome */}
        <ellipse cx="40" cy="22" rx="22" ry="14" fill="#5baee8" />
        {/* Body highlight */}
        <ellipse cx="36" cy="20" rx="10" ry="5" fill="rgba(255,255,255,0.22)" />
        {/* Underbody */}
        <rect x="6" y="34" width="68" height="10" rx="4" fill="#2d7ab8" />

        {/* Front windscreen */}
        <ellipse cx="56" cy="22" rx="11" ry="9" fill="rgba(186,230,253,0.82)" />
        <ellipse cx="56" cy="22" rx="11" ry="9" fill="none" stroke="#2d7ab8" strokeWidth="1.5" />
        {/* Rear window */}
        <ellipse cx="26" cy="22" rx="9" ry="7" fill="rgba(186,230,253,0.70)" />
        <ellipse cx="26" cy="22" rx="9" ry="7" fill="none" stroke="#2d7ab8" strokeWidth="1.5" />

        {/* Front bumper */}
        <rect x="64" y="30" width="12" height="5" rx="2.5" fill="#c8c8c8" stroke="#9ca3af" strokeWidth="1" />
        {/* Rear bumper */}
        <rect x="4" y="30" width="12" height="5" rx="2.5" fill="#c8c8c8" stroke="#9ca3af" strokeWidth="1" />

        {/* Headlights */}
        <circle cx="70" cy="28" r="4" fill="#fef9c3" stroke="#d97706" strokeWidth="1.2" />
        <circle cx="70" cy="28" r="2.5" fill="#fbbf24" />
        {/* Tail lights */}
        <circle cx="10" cy="28" r="3.5" fill="#fca5a5" stroke="#dc2626" strokeWidth="1" />

        {/* VW logo on bonnet */}
        <circle cx="62" cy="22" r="4" fill="white" opacity="0.6" />
        <text x="62" y="24.5" textAnchor="middle" fontSize="5" fill="#1e3a8a" fontWeight="bold">VW</text>

        {/* Stripe along middle */}
        <rect x="6" y="31.5" width="68" height="2" fill="rgba(255,255,255,0.25)" rx="1" />

        {/* Wheels */}
        <circle cx="20" cy="44" r="8" fill="#1f2937" stroke="#6b7280" strokeWidth="2" />
        <circle cx="20" cy="44" r="4" fill="#9ca3af" />
        <circle cx="20" cy="44" r="2" fill="#6b7280" />

        <circle cx="60" cy="44" r="8" fill="#1f2937" stroke="#6b7280" strokeWidth="2" />
        <circle cx="60" cy="44" r="4" fill="#9ca3af" />
        <circle cx="60" cy="44" r="2" fill="#6b7280" />

        {/* Wheel arches */}
        <path d="M10 38 Q20 32 30 38" stroke="#2d7ab8" strokeWidth="3" fill="none" />
        <path d="M50 38 Q60 32 70 38" stroke="#2d7ab8" strokeWidth="3" fill="none" />
      </svg>

      {/* Ball count badge */}
      {cart.ballsLoaded > 0 && (
        <div style={{
          position: 'absolute', top: -14, right: -2,
          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          color: 'white', fontSize: 8,
          padding: '1px 5px', borderRadius: 5,
          fontFamily: 'Fredoka One', border: '1.5px solid white',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap',
        }}>
          {cart.ballsLoaded}⛳
        </div>
      )}
    </motion.div>
  );
}

// Ball Collector NPC — orange vest worker
function CollectorCharacter({ collector }) {
  const waiting = collector.mode === 'waiting_for_cart';
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: collector.x - 14, top: collector.y - 44, zIndex: 35 }}
      animate={waiting ? { y: [0, -3, 0] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -3, left: '50%', transform: 'translateX(-50%)',
        width: 20, height: 7, background: 'rgba(0,0,0,0.28)',
        borderRadius: '50%', filter: 'blur(3px)',
      }} />
      <svg width="28" height="52" viewBox="0 0 28 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Legs */}
        <rect x="8" y="36" width="5" height="14" rx="2.5" fill="#1e3a5f" />
        <rect x="15" y="36" width="5" height="14" rx="2.5" fill="#1e3a5f" />
        {/* Boots */}
        <ellipse cx="10.5" cy="50" rx="4" ry="2.5" fill="#374151" />
        <ellipse cx="17.5" cy="50" rx="4" ry="2.5" fill="#374151" />
        {/* Orange hi-vis vest */}
        <rect x="5" y="22" width="18" height="16" rx="5" fill="#f97316" />
        <rect x="5" y="22" width="18" height="16" rx="5" fill="none" stroke="#ea580c" strokeWidth="1" />
        {/* Vest stripes */}
        <rect x="5" y="30" width="18" height="2.5" rx="1" fill="#fef08a" opacity="0.8" />
        {/* Belt */}
        <rect x="5" y="35" width="18" height="3" rx="1.5" fill="#78350f" />
        {/* Arms */}
        <rect x="0" y="24" width="6" height="3" rx="1.5" fill="#f97316" />
        <rect x="22" y="24" width="6" height="3" rx="1.5" fill="#f97316" />
        {/* Hands */}
        <circle cx="2" cy="27" r="2.5" fill="#f4c28a" />
        <circle cx="26" cy="27" r="2.5" fill="#f4c28a" />
        {/* Neck */}
        <rect x="11" y="17" width="6" height="6" rx="2" fill="#f4c28a" />
        {/* Head */}
        <ellipse cx="14" cy="12" rx="9" ry="10" fill="#f4c28a" />
        {/* Hard hat */}
        <ellipse cx="14" cy="5" rx="10" ry="5.5" fill="#fbbf24" />
        <rect x="4" y="7" width="20" height="3.5" rx="1.5" fill="#fbbf24" />
        {/* Hat brim shadow */}
        <ellipse cx="14" cy="8" rx="10" ry="2" fill="rgba(0,0,0,0.1)" />
        {/* Eyes */}
        <circle cx="10.5" cy="13" r="1.5" fill="#1f2937" />
        <circle cx="17.5" cy="13" r="1.5" fill="#1f2937" />
        <circle cx="11" cy="12.5" r="0.5" fill="white" />
        <circle cx="18" cy="12.5" r="0.5" fill="white" />
        {/* Expression — waiting = worried, collecting = smile */}
        {waiting
          ? <path d="M11 17 Q14 15 17 17" stroke="#c0735a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          : <path d="M11 16 Q14 18.5 17 16" stroke="#c0735a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        }
        <ellipse cx="9" cy="16" rx="2" ry="1.2" fill="rgba(255,100,100,0.25)" />
        <ellipse cx="19" cy="16" rx="2" ry="1.2" fill="rgba(255,100,100,0.25)" />
      </svg>
      {/* Balls carrying badge */}
      {collector.ballsCarrying > 0 && (
        <div style={{
          position: 'absolute', top: -26, left: '50%', transform: 'translateX(-50%)',
          background: '#f97316', color: 'white',
          padding: '2px 8px', borderRadius: 7,
          fontFamily: 'Fredoka One', border: '2px solid rgba(255,255,255,0.4)',
          whiteSpace: 'nowrap', boxShadow: '0 3px 8px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <GolfBallOnTee size={18} />
          <span style={{ fontSize: 13 }}>{collector.ballsCarrying}</span>
        </div>
      )}
      {/* Waiting indicator */}
      {waiting && (
        <div style={{
          position: 'absolute', top: -26, left: '50%', transform: 'translateX(-50%)',
          background: '#ef4444', color: 'white',
          fontSize: 8, padding: '1px 5px', borderRadius: 5,
          fontFamily: 'Fredoka One', whiteSpace: 'nowrap',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        }}>
          ⏳ Waiting...
        </div>
      )}
    </motion.div>
  );
}

// Dog character — friendly beagle-style pup that steals balls at night
function DogCharacter({ dog, scale = 1 }) {
  const facingLeft = dog.facingLeft;
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: dog.x - 22 * scale, top: dog.y - 28 * scale, zIndex: 38,
        transform: `scaleX(${facingLeft ? -scale : scale}) scaleY(${scale})`,
        transformOrigin: 'top left',
      }}
      animate={dog.runningAway ? { x: [0, 20, 0, 20], y: [0, -4, 0, -4] } : { x: [0, 1, -1, 0], y: [0, -2, 0] }}
      transition={{ duration: dog.runningAway ? 0.3 : 1.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)',
        width: 30, height: 10, background: 'rgba(0,0,0,0.3)',
        borderRadius: '50%', filter: 'blur(4px)',
      }} />
      <svg width="44" height="36" viewBox="0 0 44 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Body */}
        <ellipse cx="22" cy="24" rx="16" ry="10" fill="#C8762A" />
        {/* White belly */}
        <ellipse cx="22" cy="26" rx="10" ry="7" fill="#F5E6C8" />
        {/* Back leg */}
        <ellipse cx="10" cy="33" rx="4" ry="3" fill="#A85E1C" />
        <rect x="7" y="28" width="6" height="8" rx="3" fill="#A85E1C" />
        {/* Front leg */}
        <ellipse cx="32" cy="33" rx="4" ry="3" fill="#C8762A" />
        <rect x="29" y="27" width="6" height="8" rx="3" fill="#C8762A" />
        {/* Back leg 2 */}
        <rect x="12" y="27" width="5" height="8" rx="2.5" fill="#C8762A" />
        {/* Front leg 2 */}
        <rect x="27" y="26" width="5" height="9" rx="2.5" fill="#A85E1C" />
        {/* Tail — wagging */}
        <motion.path
          d="M38 20 Q46 12 42 8"
          stroke="#C8762A" strokeWidth="4" strokeLinecap="round" fill="none"
          animate={{ d: ['M38 20 Q46 12 42 8', 'M38 20 Q44 14 44 8', 'M38 20 Q46 12 42 8'] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
        {/* Head */}
        <ellipse cx="9" cy="16" rx="10" ry="9" fill="#C8762A" />
        {/* White snout */}
        <ellipse cx="4" cy="18" rx="6" ry="5" fill="#F5E6C8" />
        {/* Nose */}
        <ellipse cx="2" cy="17" rx="3" ry="2.5" fill="#2d1b0e" />
        <ellipse cx="1.5" cy="16.5" rx="1" ry="0.8" fill="rgba(255,255,255,0.4)" />
        {/* Tongue */}
        <path d="M3 19.5 Q4 22 5 19.5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" fill="#ef4444" />
        {/* Eye */}
        <circle cx="8" cy="13" r="3.5" fill="white" />
        <circle cx="8" cy="13" r="2.5" fill="#2d1b0e" />
        <circle cx="9" cy="12" r="1" fill="white" />
        {/* Eyebrow — excited */}
        <path d="M5 10 Q8 8.5 11 10" stroke="#5c3317" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        {/* Floppy ear */}
        <ellipse cx="14" cy="10" rx="5" ry="8" fill="#7B3F0E" transform="rotate(20 14 10)" />
        {/* Blue collar */}
        <rect x="3" y="21" width="12" height="3.5" rx="1.75" fill="#3b82f6" />
        <circle cx="9" cy="22.8" r="1.5" fill="#93c5fd" />
        {/* White chest patch */}
        <ellipse cx="9" cy="18" rx="3.5" ry="3" fill="#F5E6C8" opacity="0.7" />
        {/* Brown saddle patch on back */}
        <ellipse cx="24" cy="18" rx="8" ry="5" fill="#7B3F0E" opacity="0.6" />
      </svg>
      {/* Stolen ball indicator */}
      {(dog.stolen || 0) > 0 && (
        <div style={{
          position: 'absolute', top: -18, left: '50%', transform: `translateX(-50%) ${facingLeft ? 'scaleX(-1)' : ''}`,
          background: '#ef4444', color: 'white',
          fontSize: 8, padding: '1px 5px', borderRadius: 5,
          fontFamily: 'Fredoka One', whiteSpace: 'nowrap',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        }}>
          🐕 -{dog.stolen}⛳
        </div>
      )}
    </motion.div>
  );
}

// Snoopy-style sick day dog — large, white with black patches, steals ALL balls
function SnoopyDogCharacter({ dog }) {
  const facingLeft = dog.facingLeft;
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: dog.x - 38, top: dog.y - 50, zIndex: 39,
        transform: `scaleX(${facingLeft ? -1 : 1})`,
        transformOrigin: 'center bottom',
      }}
      animate={dog.runningAway
        ? { x: [0, 30, 0, 30], y: [0, -6, 0, -6] }
        : { x: [0, 2, -2, 0], y: [0, -3, 0] }}
      transition={{ duration: dog.runningAway ? 0.25 : 1.0, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
        width: 56, height: 14, background: 'rgba(0,0,0,0.3)',
        borderRadius: '50%', filter: 'blur(6px)',
      }} />
      <svg width="76" height="58" viewBox="0 0 76 58" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Body — large, white */}
        <ellipse cx="38" cy="38" rx="28" ry="17" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        {/* Black saddle patch */}
        <ellipse cx="42" cy="30" rx="16" ry="10" fill="#1f2937" opacity="0.85" />
        {/* Belly tint */}
        <ellipse cx="38" cy="42" rx="18" ry="10" fill="#f9fafb" />
        {/* Back legs */}
        <rect x="10" y="44" width="10" height="14" rx="5" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        <ellipse cx="15" cy="58" rx="7" ry="4" fill="#d1d5db" />
        <rect x="18" y="42" width="9" height="14" rx="4.5" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        <ellipse cx="22" cy="56" rx="6" ry="3.5" fill="#d1d5db" />
        {/* Front legs */}
        <rect x="46" y="43" width="10" height="15" rx="5" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        <ellipse cx="51" cy="58" rx="7" ry="4" fill="#d1d5db" />
        <rect x="56" y="41" width="9" height="15" rx="4.5" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        <ellipse cx="61" cy="56" rx="6" ry="3.5" fill="#d1d5db" />
        {/* Tail — wagging */}
        <motion.path
          d="M68 30 Q80 18 74 10"
          stroke="white" strokeWidth="6" strokeLinecap="round" fill="none"
          animate={{ d: ['M68 30 Q80 18 74 10', 'M68 30 Q78 20 76 10', 'M68 30 Q80 18 74 10'] }}
          transition={{ duration: 0.45, repeat: Infinity }}
        />
        {/* Head — large round Snoopy head */}
        <ellipse cx="14" cy="24" rx="16" ry="18" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        {/* Black ear — floppy */}
        <ellipse cx="22" cy="12" rx="9" ry="13" fill="#1f2937" transform="rotate(15 22 12)" />
        {/* Snout — long Snoopy style */}
        <ellipse cx="4" cy="28" rx="10" ry="8" fill="white" stroke="#e5e7eb" strokeWidth="1" />
        {/* Nose */}
        <ellipse cx="1" cy="25" rx="4" ry="3.5" fill="#1f2937" />
        <ellipse cx="0.5" cy="24" rx="1.5" ry="1" fill="rgba(255,255,255,0.5)" />
        {/* Open mouth / tongue — excited */}
        <path d="M2 30 Q6 35 10 30" stroke="#1f2937" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <ellipse cx="6" cy="33" rx="3.5" ry="2.5" fill="#ef4444" />
        {/* Eye — classic Snoopy dot eye */}
        <circle cx="12" cy="20" r="4" fill="white" />
        <circle cx="12" cy="20" r="3" fill="#1f2937" />
        <circle cx="13.2" cy="19" r="1.2" fill="white" />
        {/* Red collar */}
        <rect x="4" y="35" width="20" height="4" rx="2" fill="#dc2626" />
        <circle cx="14" cy="37" r="2" fill="#fbbf24" />
        {/* Black spot on body */}
        <ellipse cx="30" cy="44" rx="6" ry="4" fill="#1f2937" opacity="0.6" />
      </svg>
      {/* Stolen balls badge */}
      {(dog.stolen || 0) > 0 && (
        <div style={{
          position: 'absolute', top: -22, left: '50%',
          transform: `translateX(-50%) ${facingLeft ? 'scaleX(-1)' : ''}`,
          background: '#7c3aed', color: 'white',
          fontSize: 10, padding: '2px 7px', borderRadius: 6,
          fontFamily: 'Fredoka One', whiteSpace: 'nowrap',
          boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
        }}>
          🐕 -{dog.stolen}⛳
        </div>
      )}
    </motion.div>
  );
}

// Large Temp Collector — bigger, burlier character who mans the shop on sick days
function TempCollectorCharacter({ collector }) {
  const isCollecting = collector.mode === 'collecting' || collector.mode === 'walking_to_proshop';
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: collector.x - 20, top: collector.y - 60, zIndex: 37 }}
      animate={collector.mode === 'manning_shop' ? { y: [0, -3, 0] } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)',
        width: 32, height: 10, background: 'rgba(0,0,0,0.3)',
        borderRadius: '50%', filter: 'blur(4px)',
      }} />
      <svg width="40" height="70" viewBox="0 0 40 70" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Legs */}
        <rect x="9" y="46" width="8" height="20" rx="4" fill="#1e3a5f" />
        <rect x="23" y="46" width="8" height="20" rx="4" fill="#1e3a5f" />
        {/* Boots */}
        <ellipse cx="13" cy="66" rx="6" ry="3.5" fill="#374151" />
        <ellipse cx="27" cy="66" rx="6" ry="3.5" fill="#374151" />
        {/* Large orange hi-vis body */}
        <rect x="5" y="26" width="30" height="22" rx="7" fill="#f97316" />
        <rect x="5" y="26" width="30" height="22" rx="7" fill="none" stroke="#ea580c" strokeWidth="1.5" />
        {/* Hi-vis stripes */}
        <rect x="5" y="37" width="30" height="3.5" rx="1.5" fill="#fef08a" opacity="0.85" />
        {/* Belt */}
        <rect x="5" y="45" width="30" height="4" rx="2" fill="#78350f" />
        <rect x="17" y="45" width="6" height="4" rx="1.5" fill="#fbbf24" />
        {/* Big arms */}
        <rect x="-2" y="28" width="9" height="5" rx="2.5" fill="#f97316" />
        <rect x="33" y="28" width="9" height="5" rx="2.5" fill="#f97316" />
        {/* Hands */}
        <circle cx="1" cy="33" r="4" fill="#c8a07a" />
        <circle cx="39" cy="33" r="4" fill="#c8a07a" />
        {/* Neck */}
        <rect x="15" y="20" width="10" height="8" rx="3" fill="#c8a07a" />
        {/* Large head */}
        <ellipse cx="20" cy="13" rx="13" ry="13" fill="#c8a07a" />
        {/* Big hard hat */}
        <ellipse cx="20" cy="5" rx="14" ry="6.5" fill="#fbbf24" />
        <rect x="5" y="7.5" width="30" height="4.5" rx="2" fill="#fbbf24" />
        <ellipse cx="20" cy="9.5" rx="14" ry="2.5" fill="rgba(0,0,0,0.1)" />
        {/* Thick eyebrows */}
        <rect x="10" y="13" width="6" height="2" rx="1" fill="#5c3317" />
        <rect x="24" y="13" width="6" height="2" rx="1" fill="#5c3317" />
        {/* Eyes */}
        <circle cx="13" cy="17" r="2.5" fill="#1f2937" />
        <circle cx="27" cy="17" r="2.5" fill="#1f2937" />
        <circle cx="13.8" cy="16.2" r="1" fill="white" />
        <circle cx="27.8" cy="16.2" r="1" fill="white" />
        {/* Serious mouth */}
        <rect x="14" y="22" width="12" height="2" rx="1" fill="#7c3a1e" />
        {/* Stubble */}
        <ellipse cx="20" cy="21" rx="5" ry="2" fill="rgba(90,50,20,0.15)" />
        {/* Cheeks */}
        <ellipse cx="10" cy="19" rx="3" ry="2" fill="rgba(200,100,80,0.2)" />
        <ellipse cx="30" cy="19" rx="3" ry="2" fill="rgba(200,100,80,0.2)" />
      </svg>
      {/* "TEMP" badge or ball count when collecting */}
      {isCollecting && collector.ballsCarrying > 0 ? (
        <div style={{
          position: 'absolute', top: -22, left: '50%', transform: 'translateX(-50%)',
          background: '#f97316', color: 'white',
          padding: '2px 8px', borderRadius: 7,
          fontFamily: 'Fredoka One', border: '2px solid rgba(255,255,255,0.4)',
          whiteSpace: 'nowrap', boxShadow: '0 3px 8px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', gap: 4, fontSize: 13,
        }}>
          ⛳ {collector.ballsCarrying}
        </div>
      ) : (
        <div style={{
          position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)',
          background: collector.mode === 'manning_shop' ? '#dc2626' : '#7c3aed', color: 'white',
          fontSize: 9, padding: '2px 6px', borderRadius: 5,
          fontFamily: 'Fredoka One', whiteSpace: 'nowrap',
          boxShadow: '0 2px 6px rgba(0,0,0,0.4)', border: '1.5px solid rgba(255,255,255,0.3)',
        }}>
          {collector.mode === 'manning_shop' ? '😷 RANGE CLOSED' : '👷 TEMP'}
        </div>
      )}
    </motion.div>
  );
}

// Farmville-style player character — female, styled like the screenshot
function PlayerCharacter({ player }) {
  const facingLeft = player.facingLeft;

  return (
    <motion.div className="absolute" style={{
      left: player.x - 18, top: player.y - 52, zIndex: 40,
      transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
    }}>
      {/* Glow when carrying balls */}
      {player.ballsCarrying > 0 && (
        <div style={{
          position: 'absolute', inset: -8,
          background: 'rgba(34,197,94,0.28)', borderRadius: '50%', filter: 'blur(8px)',
        }} />
      )}
      {/* Shadow */}
      <div style={{
        position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)',
        width: 26, height: 10, background: 'rgba(0,0,0,0.3)',
        borderRadius: '50%', filter: 'blur(3px)',
      }} />

      {/* SVG character — styled after the Farmville girl screenshot */}
      <svg width="36" height="60" viewBox="0 0 36 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Legs / jeans */}
        <rect x="9" y="40" width="7" height="17" rx="3" fill="#5b8dd9" />
        <rect x="20" y="40" width="7" height="17" rx="3" fill="#5b8dd9" />
        {/* Boots */}
        <ellipse cx="12.5" cy="57" rx="5" ry="3" fill="#7c4a1e" />
        <ellipse cx="23.5" cy="57" rx="5" ry="3" fill="#7c4a1e" />
        {/* Boot highlight */}
        <ellipse cx="11" cy="55.5" rx="2" ry="1" fill="rgba(255,255,255,0.18)" />
        <ellipse cx="22" cy="55.5" rx="2" ry="1" fill="rgba(255,255,255,0.18)" />
        {/* Body — red plaid shirt */}
        <rect x="6" y="25" width="24" height="18" rx="6" fill="#c0392b" />
        {/* Shirt plaid lines */}
        <line x1="14" y1="25" x2="14" y2="43" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="22" y1="25" x2="22" y2="43" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="6" y1="31" x2="30" y2="31" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        <line x1="6" y1="37" x2="30" y2="37" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        {/* Belt */}
        <rect x="6" y="40" width="24" height="3.5" rx="1.5" fill="#5c3317" />
        <rect x="15" y="40" width="6" height="3.5" rx="1" fill="#d4a017" />
        {/* Arms */}
        <rect x="0" y="27" width="8" height="4" rx="2" fill="#c0392b" />
        <rect x="28" y="27" width="8" height="4" rx="2" fill="#c0392b" />
        {/* Hands */}
        <circle cx="2.5" cy="31" r="3" fill="#f4c28a" />
        <circle cx="33.5" cy="31" r="3" fill="#f4c28a" />
        {/* Neck */}
        <rect x="14" y="20" width="8" height="7" rx="3" fill="#f4c28a" />
        {/* Head */}
        <ellipse cx="18" cy="13" rx="11" ry="12" fill="#f4c28a" />
        {/* Hair — dark brown, shoulder length */}
        <ellipse cx="18" cy="4.5" rx="11" ry="6.5" fill="#5c2e0e" />
        <rect x="6" y="6" width="5" height="14" rx="2.5" fill="#5c2e0e" />
        <rect x="25" y="6" width="5" height="14" rx="2.5" fill="#5c2e0e" />
        {/* Hair shine */}
        <ellipse cx="15" cy="3.5" rx="4" ry="2" fill="rgba(255,255,255,0.18)" />
        {/* Eyes */}
        <circle cx="13.5" cy="14" r="2" fill="#2d1b0e" />
        <circle cx="22.5" cy="14" r="2" fill="#2d1b0e" />
        {/* Eye whites */}
        <circle cx="13.5" cy="14" r="2.5" fill="white" opacity="0.3" />
        <circle cx="22.5" cy="14" r="2.5" fill="white" opacity="0.3" />
        {/* Pupils */}
        <circle cx="13.5" cy="14" r="1.5" fill="#2d1b0e" />
        <circle cx="22.5" cy="14" r="1.5" fill="#2d1b0e" />
        {/* Eye shine */}
        <circle cx="14.2" cy="13.2" r="0.6" fill="white" />
        <circle cx="23.2" cy="13.2" r="0.6" fill="white" />
        {/* Eyelashes top */}
        <line x1="11.5" y1="12" x2="13" y2="11.2" stroke="#2d1b0e" strokeWidth="0.8" />
        <line x1="15.5" y1="11.5" x2="14" y2="11.2" stroke="#2d1b0e" strokeWidth="0.8" />
        <line x1="20.5" y1="12" x2="22" y2="11.2" stroke="#2d1b0e" strokeWidth="0.8" />
        <line x1="24.5" y1="11.5" x2="23" y2="11.2" stroke="#2d1b0e" strokeWidth="0.8" />
        {/* Nose */}
        <ellipse cx="18" cy="16.5" rx="1.5" ry="1" fill="rgba(180,100,60,0.35)" />
        {/* Smile */}
        <path d="M14 19.5 Q18 22.5 22 19.5" stroke="#c0735a" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        {/* Cheeks */}
        <ellipse cx="11" cy="17.5" rx="2.5" ry="1.5" fill="rgba(255,120,100,0.28)" />
        <ellipse cx="25" cy="17.5" rx="2.5" ry="1.5" fill="rgba(255,120,100,0.28)" />
      </svg>

      {/* Carried balls indicator — flipped back so it reads correctly */}
      {player.ballsCarrying > 0 && (
        <div style={{
          position: 'absolute', top: -26, left: '50%', transform: `translateX(-50%) ${facingLeft ? 'scaleX(-1)' : ''}`,
          background: '#22c55e',
          padding: '2px 8px', borderRadius: 7,
          fontFamily: 'Fredoka One', border: '2px solid rgba(255,255,255,0.4)',
          whiteSpace: 'nowrap', boxShadow: '0 3px 8px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <GolfBallOnTee size={18} />
          <span style={{ fontSize: 13, color: 'white' }}>{player.ballsCarrying}</span>
        </div>
      )}
    </motion.div>
  );
}