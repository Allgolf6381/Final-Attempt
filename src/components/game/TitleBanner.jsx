import React from 'react';
import { motion } from 'framer-motion';

// Renders a wooden-style banner in the black area above the game canvas
// Centered equidistant between Date/Time tab (left: 12 to left: 82) and Money tab (right: 356 to right: 286)
// Center of Date/Time: 12 + 35 = 47; Center of Money: 100vw - 321 ≈ center at ~50vw
export default function TitleBanner({ flagCenterX = null }) {
  if (flagCenterX === null) flagCenterX = typeof window !== 'undefined' ? window.innerWidth / 2 : 512;
  const bannerW = 560;
  const bannerH = 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, type: 'spring', stiffness: 120 }}
      className="absolute pointer-events-none z-50"
      style={{
        left: flagCenterX - bannerW / 2,
        top: 0,
        width: bannerW,
        height: bannerH,
      }}
    >
      {/* SVG wooden banner */}
      <svg viewBox="0 0 560 88" width={bannerW} height={bannerH} xmlns="http://www.w3.org/2000/svg">
        {/* Drop shadow */}
        <ellipse cx="280" cy="92" rx="230" ry="12" fill="rgba(0,0,0,0.35)" />

        {/* Left support post */}
        <rect x="8" y="54" width="22" height="36" rx="4" fill="#6b3a10" stroke="#3d1f06" strokeWidth="1.5"/>
        <rect x="10" y="56" width="8" height="32" rx="2" fill="rgba(255,255,255,0.08)"/>

        {/* Right support post */}
        <rect x="530" y="54" width="22" height="36" rx="4" fill="#6b3a10" stroke="#3d1f06" strokeWidth="1.5"/>
        <rect x="540" y="56" width="8" height="32" rx="2" fill="rgba(255,255,255,0.08)"/>

        {/* Main plank body — curved arc shape */}
        <path
          d="M18 68 Q30 12 280 6 Q530 12 542 68 Q530 82 280 78 Q30 82 18 68 Z"
          fill="url(#woodGrad)"
          stroke="#5a2d0c"
          strokeWidth="2.5"
        />

        {/* Wood grain lines */}
        <path d="M60 25 Q280 18 500 25" stroke="rgba(90,45,12,0.18)" strokeWidth="1.2" fill="none"/>
        <path d="M45 38 Q280 30 515 38" stroke="rgba(90,45,12,0.14)" strokeWidth="1" fill="none"/>
        <path d="M38 50 Q280 43 522 50" stroke="rgba(90,45,12,0.12)" strokeWidth="1" fill="none"/>
        <path d="M30 62 Q280 56 530 62" stroke="rgba(90,45,12,0.10)" strokeWidth="1" fill="none"/>

        {/* Crack / knot details */}
        <path d="M140 30 Q145 36 140 42" stroke="rgba(90,45,12,0.25)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <path d="M390 28 Q396 35 388 41" stroke="rgba(90,45,12,0.22)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <circle cx="220" cy="45" r="4" fill="rgba(90,45,12,0.15)" stroke="rgba(90,45,12,0.2)" strokeWidth="1"/>

        {/* Bottom curved lip */}
        <path
          d="M18 68 Q30 82 280 78 Q530 82 542 68"
          fill="none"
          stroke="#3d1f06"
          strokeWidth="2"
        />

        {/* Inner shadow at bottom lip */}
        <path
          d="M40 70 Q280 66 520 70"
          fill="none"
          stroke="rgba(0,0,0,0.2)"
          strokeWidth="3"
        />

        {/* Nail heads */}
        {[55, 170, 280, 390, 505].map((nx, i) => (
          <circle key={i} cx={nx} cy={i % 2 === 0 ? 22 : 64} r="3.5" fill="#8B5E3C" stroke="#3d1f06" strokeWidth="1"/>
        ))}

        {/* Text shadow */}
        <text
          x="282" y="52"
          textAnchor="middle"
          fontFamily="'Fredoka One', cursive"
          fontSize="30"
          fill="rgba(40,15,0,0.45)"
          letterSpacing="1"
        >
          ⛳ Golf Range Tycoon
        </text>

        {/* Main text */}
        <text
          x="280" y="50"
          textAnchor="middle"
          fontFamily="'Fredoka One', cursive"
          fontSize="30"
          fill="#fff8e8"
          letterSpacing="1"
          style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }}
        >
          ⛳ Golf Range Tycoon
        </text>

        {/* Gradient definition */}
        <defs>
          <linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8854a"/>
            <stop offset="35%" stopColor="#b8722e"/>
            <stop offset="70%" stopColor="#a0601e"/>
            <stop offset="100%" stopColor="#8a4f14"/>
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}