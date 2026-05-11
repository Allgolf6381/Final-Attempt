import React from 'react';
import { motion } from 'framer-motion';

export default function SickDayModal({ ballsOnField = 0, onHireTemp, onDecline, money = 0 }) {
  const tempCost = 50;
  const canAfford = money >= tempCost;

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        style={{
          background: 'linear-gradient(135deg, rgba(10,20,10,0.98), rgba(30,10,10,0.98))',
          border: '3px solid #ef4444',
          borderRadius: 24,
          padding: '36px 44px',
          maxWidth: 480,
          width: '90%',
          textAlign: 'center',
          boxShadow: '0 0 60px rgba(239,68,68,0.35), 0 12px 48px rgba(0,0,0,0.8)',
        }}
        initial={{ scale: 0.7, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      >
        {/* Header */}
        <div style={{ fontSize: 56, marginBottom: 8 }}>😷</div>
        <div style={{
          fontFamily: 'Fredoka One', fontSize: 32, color: '#ef4444',
          letterSpacing: 2, textShadow: '0 0 20px rgba(239,68,68,0.6)',
          marginBottom: 6,
        }}>
          SICK DAY!
        </div>
        <div style={{
          fontFamily: 'Fredoka One', fontSize: 16, color: '#fca5a5',
          marginBottom: 6,
        }}>
          You've exhausted yourself — the range is closed today.
        </div>
        <div style={{
          fontFamily: 'Nunito', fontSize: 13, color: 'rgba(255,255,255,0.6)',
          marginBottom: 20, lineHeight: 1.6,
        }}>
          You left the cart out <strong style={{ color: '#fbbf24' }}>twice</strong> and are now too tired to work.<br />
          You'll return tomorrow at <strong style={{ color: '#4ade80' }}>5:00 AM</strong> fully recovered.
        </div>

        {/* Warning box */}
        <div style={{
          background: 'rgba(239,68,68,0.12)',
          border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: 12,
          padding: '12px 16px',
          marginBottom: 24,
        }}>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 14, color: '#fbbf24', marginBottom: 4 }}>
            ⚠️ {ballsOnField} balls remain on the range!
          </div>
          <div style={{ fontFamily: 'Nunito', fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
            Your regular collector also has the day off.<br />
            What do you want to do?
          </div>
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* YES — hire temp */}
          <motion.button
            onClick={canAfford ? onHireTemp : undefined}
            style={{
              background: canAfford
                ? 'linear-gradient(135deg, #16a34a, #15803d)'
                : 'linear-gradient(135deg, #1f2937, #111827)',
              border: canAfford ? '2px solid rgba(255,255,255,0.2)' : '2px solid rgba(255,255,255,0.08)',
              borderRadius: 14,
              padding: '14px 20px',
              cursor: canAfford ? 'pointer' : 'not-allowed',
              boxShadow: canAfford ? '0 4px 0 #14532d, 0 6px 20px rgba(0,0,0,0.4)' : 'none',
              opacity: canAfford ? 1 : 0.55,
              position: 'relative',
              overflow: 'hidden',
            }}
            whileHover={canAfford ? { scale: 1.02, y: -1 } : {}}
            whileTap={canAfford ? { scale: 0.97, y: 2 } : {}}
          >
            <div style={{ fontFamily: 'Fredoka One', fontSize: 17, color: canAfford ? '#fff' : '#6b7280', marginBottom: 3 }}>
              👷 Hire Temporary Collector — ${tempCost}
            </div>
            <div style={{ fontFamily: 'Nunito', fontSize: 12, color: canAfford ? 'rgba(255,255,255,0.75)' : 'rgba(150,150,150,0.6)', lineHeight: 1.4 }}>
              A larger, experienced collector arrives at 5 AM, collects <strong>all</strong> balls,
              delivers them to the pro shop, and mans the counter while the range stays closed.
            </div>
            {/* Diagonal "NOT ENOUGH CASH" banner */}
            {!canAfford && (
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                <div style={{
                  position: 'absolute',
                  width: '140%',
                  background: 'rgba(239,68,68,0.88)',
                  color: '#fff',
                  fontFamily: 'Fredoka One',
                  fontSize: 15,
                  letterSpacing: 2,
                  textAlign: 'center',
                  padding: '6px 0',
                  transform: 'rotate(-18deg)',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                }}>
                  💸 NOT ENOUGH CASH!
                </div>
              </div>
            )}
          </motion.button>

          {/* NO — risk it */}
          <motion.button
            onClick={onDecline}
            style={{
              background: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
              border: '2px solid rgba(255,100,100,0.25)',
              borderRadius: 14,
              padding: '14px 20px',
              cursor: 'pointer',
              boxShadow: '0 4px 0 #450a0a, 0 6px 20px rgba(0,0,0,0.4)',
            }}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97, y: 2 }}
          >
            <div style={{ fontFamily: 'Fredoka One', fontSize: 17, color: '#fca5a5', marginBottom: 3 }}>
              🐕 Risk It — Do Nothing
            </div>
            <div style={{ fontFamily: 'Nunito', fontSize: 12, color: 'rgba(255,150,150,0.75)', lineHeight: 1.4 }}>
              A large stray dog appears at 5 AM and steals <strong>all</strong> remaining balls.
              The range stays closed and golfers will leave in a bad mood.
            </div>
          </motion.button>
        </div>

        <div style={{ fontFamily: 'Nunito', fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 18 }}>
          Game is paused — the night will fast-forward at 6× speed after you choose.
        </div>
      </motion.div>
    </motion.div>
  );
}