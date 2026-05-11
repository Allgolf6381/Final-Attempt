import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SetupScreen from '../components/game/SetupScreen';
import EquipmentSetup from '../components/game/EquipmentSetup';
import GameWorld, { W, H, HITTING_Y, HUT_X, HUT_Y, CART_PARK_X, CART_PARK_Y, FIELD_TOP, NUM_BAYS, BAYS_START_X, BAY_WIDTH, CART_HOME_X, CART_HOME_Y, COLLECTOR_DROP_X, COLLECTOR_DROP_Y, CAR_PARK_X, CAR_PARK_Y, CAR_PARK_COLS, CAR_PARK_ROWS, CAR_PARK_SLOT_W, CAR_PARK_SLOT_H, PROSHOP_ENTRANCE_X, PROSHOP_ENTRANCE_Y, FIELD_CART_PARK_X, FIELD_CART_PARK_Y } from '../components/game/GameWorld';
import TitleBanner from '../components/game/TitleBanner';
import GameHUD from '../components/game/GameHUD';
import ShopPanel from '../components/game/ShopPanel';
import StatsPanel from '../components/game/StatsPanel';
import PauseMenu from '../components/game/PauseMenu';
import LevelUpAnimation from '../components/game/LevelUpAnimation';
import SickDayModal from '../components/game/SickDayModal';
import SickDaySkipButton from '../components/game/SickDaySkipButton';
import PlayerOverlays from '../components/game/PlayerOverlays';
import WarningsPanel from '../components/game/WarningsPanel';
import GameOverlayBubbles from '../components/game/GameOverlayBubbles';
import { createInitialState, createGolfer, hitBall, addTransaction, addNotification, calcMaxGolfers, getArrivalInterval, randBetween, splitBallColors, pickBallColor, totalStock, addStock } from '../lib/gameEngine';
import { BALLS_PER_BUCKET, BUCKET_PRICE } from '../lib/gameConstants';

function computeProShopStock(s) {
  const inCirculation = s.totalBallsInCirculation || 0;
  const onField = (s.ballsOnField || []).filter(b => !b.collected).length;
  const playerCarrying = s.player?.ballsCarrying || 0;
  const collectorCarrying = s.collector?.ballsCarrying || 0;
  const tempCollectorCarrying = s.tempCollector?.ballsCarrying || 0;
  const inCart = s.cart?.ballsLoaded || 0;
  const withGolfers = (s.golfers || []).reduce((sum, g) => sum + (g.ballsRemaining || 0), 0);
  const inShop = Math.max(0, inCirculation - onField - playerCarrying - collectorCarrying - tempCollectorCarrying - inCart - withGolfers);
  const red = Math.ceil(inShop * 0.10);
  const yellow = Math.round(inShop * 0.20);
  const white = Math.max(0, inShop - red - yellow);
  return { red, yellow, white };
}

const CART_CAPACITY_NORMAL = 200;
const CART_CAPACITY_HARD = 120;
const COLLECTOR_CAPACITY_NORMAL = 100;
const COLLECTOR_CAPACITY_HARD = 60;
const BUCKET_MAX = 50;
const BOTH_BUCKETS_MAX = 100;
const SECOND_BUCKET_CHANCE = 0.25;

const CART_AT_HUT = 'at_hut';
const CART_PARKED_FIELD = 'parked_field';
const CART_DRIVING_OUT = 'driving_out';
const CART_DRIVING_BACK = 'driving_back';
const MODE_FREE = 'free';
const MODE_IN_CART = 'in_cart';
const INTERACT_DIST = 60;
// fieldBounds is computed dynamically in the game tick using live exported constants
const SAVE_KEY = 'golf_range_tycoon_saves';
const MAX_SAVES = 5;

const loadSavedGames = () => {
  try {
    const saves = localStorage.getItem(SAVE_KEY);
    return saves ? JSON.parse(saves) : [];
  } catch { return []; }
};

export default function Game() {
  const [gameState, setGameState] = useState(createInitialState);
  const [showShop, setShowShop] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showClosedBanner, setShowClosedBanner] = useState(false);
  const [bubbleInfo, setBubbleInfo] = useState(null);
  const [floatPops, setFloatPops] = useState([]);
  const [showLevelUpAnimation, setShowLevelUpAnimation] = useState(false);
  const [savedGames, setSavedGames] = useState(() => loadSavedGames());
  const [lastSaved, setLastSaved] = useState(null);
  const [moneyFlashes, setMoneyFlashes] = useState([]);
  const [easyLevelUp, setEasyLevelUp] = useState(false);
  const easyLevelUpRef = useRef(false);
  const [hardMode, setHardMode] = useState(false);
  const hardModeRef = useRef(false);
  const [gameSpeed, setGameSpeed] = useState(1);
  const gameSpeedRef = useRef(1);
  const [showSickDayModal, setShowSickDayModal] = useState(false);
  const [showSkipToMorning, setShowSkipToMorning] = useState(false);
  const sickDayChoiceRef = useRef('none');
  const cartLeftOutCountRef = useRef(0);
  const [cartLeftOutCount, setCartLeftOutCount] = useState(0);

  const spawnMoneyFlash = useCallback((amount, x = HUT_X + 55, y = HUT_Y - 10, isNegative = false) => {
    const id = Date.now() + Math.random();
    setMoneyFlashes(prev => [...prev, { id, amount, x, y, isNegative }]);
    setTimeout(() => setMoneyFlashes(prev => prev.filter(f => f.id !== id)), 2200);
  }, []);

  const handleLevelUpComplete = useCallback(() => setShowLevelUpAnimation(false), []);

  const CART_CAPACITY = hardMode ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL;
  const COLLECTOR_CAPACITY = hardMode ? COLLECTOR_CAPACITY_HARD : COLLECTOR_CAPACITY_NORMAL;

  const playerFollowMode = useRef(false);
  const mousePos = useRef({ x: 0, y: 0 });
  const worldRef = useRef(null);
  const animFrameRef = useRef(null);
  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPaused(p => !p); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNewGame = useCallback(() => {
    setGameState(prev => ({ ...prev, phase: 'equipment_setup', level: 0, money: 2000 }));
  }, []);

  const handleEquipmentSetupComplete = useCallback(() => {
    setGameState(prev => {
      let s = {
        ...prev,
        phase: 'playing', level: 1,
        ballsInStock: { red: 0, yellow: 0, white: 0 },
        money: 0, popularity: 10,
        buildings: {
          hut: { x: HUT_X, y: HUT_Y }, carpark: true, toilet: null,
          hittingArea: { y: HITTING_Y }, targets: [50, 100, 150, 200], ropes: true, cart: true,
        },
        totalBallsInCirculation: 500,
        cart: { x: CART_HOME_X, y: CART_HOME_Y, ballsLoaded: 0, state: CART_AT_HUT, driving: false },
        player: { x: CART_HOME_X - 60, y: CART_HOME_Y, ballsCarrying: 0, mode: MODE_FREE, vx: 0, vy: 0, walking: false, facingLeft: false },
        collector: null,
        upgrades: ['pro_shop_hut', 'golf_cart', 'hitting_mats', 'distance_flags', 'ball_stock'],
      };
      s = addNotification(s, '🎉 Level 1: Range is open! Golfers arriving soon...', 'success');
      return s;
    });
  }, []);

  // ── Player + Collector + Golfer smooth movement loop ─────────────────────
  useEffect(() => {
    const tick = () => {
      animFrameRef.current = requestAnimationFrame(tick);
      if (pausedRef.current) return;
      const SPEED = 1.6 * gameSpeedRef.current;

      setGameState(prev => {
        if (prev.phase !== 'playing') return prev;
        let next = { ...prev };

        if (!prev.player.goneHome && playerFollowMode.current && prev.player.mode !== MODE_IN_CART) {
          const { x, y } = mousePos.current;
          const px = prev.player.x, py = prev.player.y;
          const dx = x - px, dy = y - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 4) {
            next.player = { ...prev.player, walking: false, vx: 0, vy: 0 };
          } else {
            next.player = {
              ...prev.player,
              x: Math.max(15, Math.min(W - 15, px + (dx / dist) * SPEED)),
              y: Math.max(FIELD_TOP + 10, Math.min(H - 30, py + (dy / dist) * SPEED)),
              vx: dx / dist, vy: dy / dist, walking: true, facingLeft: dx < 0,
            };
          }
        }

        if (prev.tempCollector && prev.tempCollector.mode !== 'manning_shop' && prev.tempCollector.mode !== 'gone_home') {
          const tc = { ...prev.tempCollector };
          const COLLECT_RADIUS = 50, TEMP_CAP = 200;
          const moveTc = (tx, ty) => {
            const dx = tx - tc.x, dy = ty - tc.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= SPEED + 2) { tc.x = tx; tc.y = ty; return 0; }
            tc.x += (dx / dist) * SPEED; tc.y += (dy / dist) * SPEED;
            tc.facingLeft = dx < 0; return dist;
          };
          if (tc.mode === 'collecting') {
            let nearest = null, nearestDist = Infinity;
            for (const b of next.ballsOnField) {
              if (b.collected) continue;
              const d = Math.sqrt((b.x - tc.x) ** 2 + (b.y - tc.y) ** 2);
              if (d < nearestDist) { nearestDist = d; nearest = b; }
            }
            if (nearest) {
              const d = moveTc(nearest.x, nearest.y);
              if (d < COLLECT_RADIUS) {
                const toCollect = next.ballsOnField.filter(b => !b.collected && Math.sqrt((b.x - tc.x) ** 2 + (b.y - tc.y) ** 2) < COLLECT_RADIUS);
                const canTake = Math.min(toCollect.length, TEMP_CAP - tc.ballsCarrying);
                const ids = new Set(toCollect.slice(0, canTake).map(b => b.id));
                next.ballsOnField = next.ballsOnField.map(b => ids.has(b.id) ? { ...b, collected: true } : b);
                tc.ballsCarrying += canTake;
              }
            } else { tc.mode = 'walking_to_proshop'; }
            if (tc.ballsCarrying >= TEMP_CAP) tc.mode = 'walking_to_proshop';
          } else if (tc.mode === 'walking_to_proshop') {
            const d = moveTc(HUT_X + 57, HUT_Y + 60);
            if (d < 40) {
              tc.ballsCarrying = 0;
              const stillOnField = next.ballsOnField.filter(b => !b.collected).length;
              tc.mode = stillOnField > 0 ? 'collecting' : 'manning_shop';
            }
          }
          next.tempCollector = tc;
        }

        if (prev.collector && prev.collector.mode !== 'gone_home') {
          const col = { ...prev.collector };
          const COLLECT_RADIUS = 45;
          const effectiveCollectorCap = hardModeRef.current ? COLLECTOR_CAPACITY_HARD : COLLECTOR_CAPACITY_NORMAL;
          const effectiveCartCap = hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL;
          const moveTo = (tx, ty) => {
            const dx = tx - col.x, dy = ty - col.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= SPEED + 2) { col.x = tx; col.y = ty; return 0; }
            col.x += (dx / dist) * SPEED; col.y += (dy / dist) * SPEED;
            col.facingLeft = dx < 0; return dist;
          };
          if (col.mode === 'collecting') {
            if (col.ballsCarrying >= effectiveCollectorCap) {
              col.mode = next.sickDay ? 'walking_to_proshop' : 'walking_to_cart';
            } else {
              let nearest = null, nearestDist = Infinity;
              for (const b of next.ballsOnField) {
                if (b.collected) continue;
                const d = Math.sqrt((b.x - col.x) ** 2 + (b.y - col.y) ** 2);
                if (d < nearestDist) { nearestDist = d; nearest = b; }
              }
              if (nearest) {
                const d = moveTo(nearest.x, nearest.y);
                if (d < COLLECT_RADIUS) {
                  const toCollect = next.ballsOnField.filter(b => !b.collected && Math.sqrt((b.x - col.x) ** 2 + (b.y - col.y) ** 2) < COLLECT_RADIUS);
                  const canTake = Math.min(toCollect.length, effectiveCollectorCap - col.ballsCarrying);
                  const ids = new Set(toCollect.slice(0, canTake).map(b => b.id));
                  next.ballsOnField = next.ballsOnField.map(b => ids.has(b.id) ? { ...b, collected: true } : b);
                  col.ballsCarrying += canTake;
                  next.stats = { ...next.stats, ballsCollected: (next.stats.ballsCollected || 0) + canTake, currentLevelBallsCollected: (next.stats.currentLevelBallsCollected || 0) + canTake };
                }
              } else if (next.sickDay && col.ballsCarrying > 0) {
                col.mode = 'walking_to_proshop';
              } else if (next.sickDay && col.ballsCarrying === 0 && next.ballsOnField.filter(b => !b.collected).length === 0) {
                col.mode = 'manning_shop';
              }
            }
          } else if (col.mode === 'walking_to_cart') {
            const d = moveTo(COLLECTOR_DROP_X, COLLECTOR_DROP_Y);
            if (d < 20) {
              const cartAtDrop = next.cart.state === 'parked_field' && Math.sqrt((next.cart.x - COLLECTOR_DROP_X) ** 2 + (next.cart.y - COLLECTOR_DROP_Y) ** 2) < 80 && next.cart.ballsLoaded < effectiveCartCap;
              col.mode = cartAtDrop ? 'offloading' : 'waiting_for_cart';
            }
          } else if (col.mode === 'waiting_for_cart') {
            const cartAtDrop = next.cart.state === 'parked_field' && Math.sqrt((next.cart.x - COLLECTOR_DROP_X) ** 2 + (next.cart.y - COLLECTOR_DROP_Y) ** 2) < 80 && next.cart.ballsLoaded < effectiveCartCap;
            if (cartAtDrop) col.mode = 'offloading';
          } else if (col.mode === 'offloading') {
            const spaceInCart = effectiveCartCap - next.cart.ballsLoaded;
            const transfer = Math.min(col.ballsCarrying, spaceInCart);
            next.cart = { ...next.cart, ballsLoaded: next.cart.ballsLoaded + transfer };
            col.ballsCarrying -= transfer;
            col.mode = col.ballsCarrying > 0 ? 'waiting_for_cart' : 'collecting';
          } else if (col.mode === 'manning_shop') {
            col.x = PROSHOP_ENTRANCE_X; col.y = PROSHOP_ENTRANCE_Y - 20;
          } else if (col.mode === 'walking_to_proshop') {
            const d = moveTo(HUT_X + 57, HUT_Y + 60);
            if (d < 20) {
              col.ballsCarrying = 0;
              if (next.sickDay) {
                const stillOnField = next.ballsOnField.filter(b => !b.collected).length;
                col.mode = stillOnField > 0 ? 'collecting' : 'manning_shop';
              } else { col.mode = 'walking_to_carpark'; }
            }
          } else if (col.mode === 'walking_to_carpark') {
            const carParkCentreX = CAR_PARK_X + (CAR_PARK_COLS * CAR_PARK_SLOT_W) / 2;
            const carParkCentreY = CAR_PARK_Y + (CAR_PARK_ROWS * (CAR_PARK_SLOT_H + 4)) / 2;
            const d = moveTo(carParkCentreX, carParkCentreY);
            if (d < 20) col.mode = 'gone_home';
          }
          next.collector = col;
        }

        if (prev.dog) {
          const dog = { ...prev.dog };
          const DOG_SPEED = 1.8;
          if (dog.runningAway) {
            dog.x += DOG_SPEED * 3; dog.facingLeft = false;
            next.dog = dog.x > W + 60 ? null : dog;
          } else {
            const dx = (dog.targetX || dog.x) - dog.x, dy = (dog.targetY || dog.y) - dog.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 10) { dog.targetX = randBetween(60, W - 60); dog.targetY = randBetween(FIELD_TOP + 20, HITTING_Y - 20); }
            else { dog.x += (dx / dist) * DOG_SPEED; dog.y += (dy / dist) * DOG_SPEED; dog.facingLeft = dx < 0; }
            if (!dog.retired) {
              const targetBalls = next.ballsOnField.filter(b => !b.collected && b.color === 'red');
              if (targetBalls.length > 0) {
                let nearestBall = null, nearestBallDist = Infinity;
                for (const b of targetBalls) { const d = Math.sqrt((b.x - dog.x) ** 2 + (b.y - dog.y) ** 2); if (d < nearestBallDist) { nearestBallDist = d; nearestBall = b; } }
                dog.targetX = nearestBall.x; dog.targetY = nearestBall.y;
                if (nearestBallDist < 35) { next.ballsOnField = next.ballsOnField.map(b => b.id === nearestBall.id ? { ...b, collected: true } : b); dog.stolen = (dog.stolen || 0) + 1; next.totalBallsInCirculation = Math.max(0, (next.totalBallsInCirculation || 0) - 1); }
              }
            }
            next.dog = dog;
          }
        }

        if (prev.sickDayDog) {
          const sdog = { ...prev.sickDayDog };
          const SDOG_SPEED = 2.2;
          if (sdog.runningAway) {
            sdog.x += SDOG_SPEED * 3; sdog.facingLeft = false;
            next.sickDayDog = sdog.x > W + 80 ? null : sdog;
          } else {
            const targetBalls = next.ballsOnField.filter(b => !b.collected);
            if (targetBalls.length > 0) {
              let nearest = null, nearestDist = Infinity;
              for (const b of targetBalls) { const d = Math.sqrt((b.x - sdog.x) ** 2 + (b.y - sdog.y) ** 2); if (d < nearestDist) { nearestDist = d; nearest = b; } }
              const dx = nearest.x - sdog.x, dy = nearest.y - sdog.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > 4) { sdog.x += (dx / dist) * SDOG_SPEED; sdog.y += (dy / dist) * SDOG_SPEED; sdog.facingLeft = dx < 0; }
              if (nearestDist < 40) { next.ballsOnField = next.ballsOnField.map(b => b.id === nearest.id ? { ...b, collected: true } : b); sdog.stolen = (sdog.stolen || 0) + 1; next.totalBallsInCirculation = Math.max(0, (next.totalBallsInCirculation || 0) - 1); }
            } else { sdog.runningAway = true; }
            next.sickDayDog = sdog;
          }
        }

        next.golfers = prev.golfers.map(g => {
          let tx, ty;
          if (g.phase === 'walking_to_shop' || g.phase === 'walking_to_shop_exit') { tx = PROSHOP_ENTRANCE_X; ty = PROSHOP_ENTRANCE_Y; }
          else if (g.phase === 'walking_to_bay') { tx = BAYS_START_X + g.bayIndex * BAY_WIDTH + BAY_WIDTH / 2; ty = HITTING_Y + 22; }
          else if (g.phase === 'waiting_for_bay') { tx = g.waitX ?? (BAYS_START_X + 3 * BAY_WIDTH + BAY_WIDTH / 2); ty = g.waitY ?? (HITTING_Y + 80); }
          else if (g.phase === 'walking_to_car') { const col = g.carSlot % CAR_PARK_COLS; const row = Math.floor(g.carSlot / CAR_PARK_COLS); tx = CAR_PARK_X + col * CAR_PARK_SLOT_W + CAR_PARK_SLOT_W / 2; ty = CAR_PARK_Y + 20 + row * (CAR_PARK_SLOT_H + 4) + CAR_PARK_SLOT_H / 2; }
          else return g;
          const dx = tx - g.x, dy = ty - g.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= SPEED + 2) return { ...g, x: tx, y: ty }; // snap to target to avoid jitter
          return { ...g, x: g.x + (dx / dist) * SPEED, y: g.y + (dy / dist) * SPEED };
        });

        return next;
      });
    };
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  // ── Proximity detection ───────────────────────────────────────────────────
  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    const interval = setInterval(() => {
      const s = stateRef.current;
      if (s.phase !== 'playing') return;
      const { player, cart } = s;
      if (player.mode === MODE_IN_CART) return;
      const distTo = (tx, ty) => Math.sqrt((player.x - tx) ** 2 + (player.y - ty) ** 2);
      const cartDist = distTo(cart.x, cart.y);
      const hutDist = distTo(HUT_X + 57, HUT_Y + 60);
      if (!playerFollowMode.current) return;
      if (s.player.goneHome) return;

      const hasCollector = !!(s.collector);
      const isMorningWindow = !s.isRangeOpen && s.time >= 5 * 60 && s.time < 8 * 60;
      const isAfterClose = !s.isRangeOpen && s.time >= 17 * 60;
      const canPickUpBalls = isMorningWindow || (!isAfterClose && !(hasCollector && s.isRangeOpen));
      if (canPickUpBalls) {
        setGameState(prev => {
          if (prev.player.ballsCarrying >= BOTH_BUCKETS_MAX) return prev;
          const nearBalls = prev.ballsOnField.filter(b => !b.collected && Math.sqrt((b.x - prev.player.x) ** 2 + (b.y - prev.player.y) ** 2) < 38);
          if (nearBalls.length === 0) return prev;
          const canCollect = BOTH_BUCKETS_MAX - prev.player.ballsCarrying;
          const toCollect = nearBalls.slice(0, canCollect);
          const ids = new Set(toCollect.map(b => b.id));
          let ns = {
            ...prev,
            player: { ...prev.player, ballsCarrying: prev.player.ballsCarrying + toCollect.length },
            ballsOnField: prev.ballsOnField.map(b => ids.has(b.id) ? { ...b, collected: true } : b),
            stats: { ...prev.stats, ballsCollected: (prev.stats.ballsCollected || 0) + toCollect.length, currentLevelBallsCollected: (prev.stats.currentLevelBallsCollected || 0) + toCollect.length },
          };
          if (ns.player.ballsCarrying >= BOTH_BUCKETS_MAX) ns = addNotification(ns, '🪣 Buckets full! Go to the Pro Shop.', 'warning');
          return ns;
        });
      }

      const playerCarrying = s.player.ballsCarrying;
      const playerNearShop = hutDist < INTERACT_DIST + 30;
      if (s.playerInShop !== playerNearShop) setGameState(prev => ({ ...prev, playerInShop: playerNearShop }));
      const hasCollectorHired = !!(s.collector);

      if (s.mustDriveCartHome) {
        if (cart.state === CART_PARKED_FIELD && cartDist < INTERACT_DIST) setBubbleInfo({ target: 'cart', message: '🚜 Drive Cart Home! (7 PM)' });
        else if (cart.state === CART_PARKED_FIELD) setBubbleInfo({ target: 'cart', message: '🌙 Go to cart — drive it home!' });
        else setBubbleInfo(null);
        return;
      }

      if (hutDist < INTERACT_DIST && playerCarrying > 0) { setBubbleInfo({ target: 'hut', message: `🏠 Offload ${playerCarrying} balls!` }); }
      else if (s.cartAccessBlocked && cart.state === CART_PARKED_FIELD && cartDist < INTERACT_DIST) { setBubbleInfo({ target: 'cart', message: '🚜 Drive Cart Back! (Overnight)' }); }
      else if (cart.state === CART_AT_HUT && cartDist < INTERACT_DIST && !s.isRangeOpen) { setBubbleInfo({ target: 'cart', message: '🚜 Climb In Cart!' }); }
      else if (hasCollectorHired && s.isRangeOpen && cart.state === CART_AT_HUT && cartDist < INTERACT_DIST) {
        const collectorBalls = s.collector ? s.collector.ballsCarrying : 0;
        const colCap = hardModeRef.current ? COLLECTOR_CAPACITY_HARD : COLLECTOR_CAPACITY_NORMAL;
        setBubbleInfo({ target: 'cart', message: collectorBalls >= colCap ? '🚜 Drive to Collector!' : `⏳ Collector: ${collectorBalls}/${colCap}` });
      } else if (cart.state === CART_AT_HUT && cartDist < INTERACT_DIST && s.isRangeOpen && !hasCollectorHired) {
        setBubbleInfo({ target: 'cart', message: '🚜 Drive Cart to Field!' });
      } else if (cart.state === CART_PARKED_FIELD && cartDist < INTERACT_DIST) {
        const effectiveCartCap = hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL;
        const spaceInCart = effectiveCartCap - cart.ballsLoaded;
        if (hasCollectorHired && cart.ballsLoaded >= effectiveCartCap) setBubbleInfo({ target: 'cart', message: '🚜 Cart FULL — Drive Back!' });
        else if (hasCollectorHired) setBubbleInfo({ target: 'cart', message: `⛳ Cart: ${cart.ballsLoaded}/${effectiveCartCap}` });
        else if (playerCarrying > 0 && spaceInCart === 0) setBubbleInfo({ target: 'cart', message: '🚜 Cart Full! Drive Back to Hut!' });
        else if (playerCarrying > 0) setBubbleInfo({ target: 'cart', message: `🪣 Offload ${Math.min(playerCarrying, spaceInCart)} balls (${cart.ballsLoaded}/${effectiveCartCap})` });
        else if (cart.ballsLoaded >= effectiveCartCap) setBubbleInfo({ target: 'cart', message: '🚜 Cart FULL! Drive Back to Hut!' });
        else if (cart.ballsLoaded > 0) setBubbleInfo({ target: 'cart', message: `⛳ Cart: ${cart.ballsLoaded}/${effectiveCartCap} — Keep collecting!` });
        else setBubbleInfo({ target: 'cart', message: '🚜 Cart empty' });
      } else if (cart.state === CART_AT_HUT && hutDist < INTERACT_DIST && playerCarrying === 0) {
        setBubbleInfo({ target: 'hut', message: '🏠 Pro Shop' });
      } else { setBubbleInfo(null); }
    }, 200);
    return () => clearInterval(interval);
  }, [gameState.phase]);

  // ── Cart drive helper ─────────────────────────────────────────────────────
  const driveCartBack = useCallback((startX, startY) => {
    let progress = 0;
    const driveBack = setInterval(() => {
      progress += 0.04;
      const cx = startX + (CART_HOME_X - startX) * Math.min(1, progress);
      const cy = startY + (CART_HOME_Y - startY) * Math.min(1, progress);
      setGameState(prev => {
        const updates = { cart: { ...prev.cart, x: cx, y: cy } };
        if (prev.player.mode === MODE_IN_CART) updates.player = { ...prev.player, x: cx, y: cy };
        return { ...prev, ...updates };
      });
      if (progress >= 1) {
        clearInterval(driveBack);
        setGameState(prev => {
          const delivered = prev.cart.ballsLoaded;
          const playerBalls = prev.player.mode === MODE_IN_CART ? prev.player.ballsCarrying : 0;
          const afterClose = !prev.isRangeOpen && prev.time >= 17 * 60;
          let ns = { ...prev, cart: { ...prev.cart, x: CART_HOME_X, y: CART_HOME_Y, ballsLoaded: 0, state: CART_AT_HUT, driving: false } };
          if (prev.player.mode === MODE_IN_CART) {
            if (afterClose) {
              // Cart returned after close — player goes home
              ns.player = { ...prev.player, goneHome: true, walking: false, mode: MODE_FREE, ballsCarrying: 0 };
            } else {
              ns.player = { ...prev.player, x: CART_HOME_X + 50, y: CART_HOME_Y, mode: MODE_FREE, ballsCarrying: 0 };
            }
          }
          ns = addNotification(ns, `🏠 Delivered ${delivered + playerBalls} balls to shop!`, 'success');
          if (prev.mustDriveCartHome) { ns.mustDriveCartHome = false; ns = addNotification(ns, afterClose ? `✅ Cart returned! Heading home for the night.` : `✅ Cart returned! You can stay and watch the range tonight.`, 'success'); }
          return ns;
        });
      }
    }, 50);
  }, []);

  // ── Cart interaction ──────────────────────────────────────────────────────
  const handleCartInteract = useCallback(() => {
    const s = stateRef.current;
    const { cart, player } = s;
    const distToCart = Math.sqrt((player.x - cart.x) ** 2 + (player.y - cart.y) ** 2);
    if (distToCart > INTERACT_DIST + 20) return;
    if (player.mode === MODE_IN_CART) return;

    if (s.cartAccessBlocked && cart.state === CART_PARKED_FIELD) {
      if (s.time < 5 * 60) { setBubbleInfo({ target: 'cart', message: '🚫 Come back at 5 AM!' }); return; }
      setBubbleInfo(null);
      setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y }, cart: { ...prev.cart, state: CART_DRIVING_BACK, driving: true } }));
      driveCartBack(s.cart.x, s.cart.y);
      setGameState(prev => ({ ...prev, cartAccessBlocked: false }));
      return;
    }

    if (s.mustDriveCartHome && cart.state === CART_PARKED_FIELD) {
      setBubbleInfo(null);
      setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y }, cart: { ...prev.cart, state: CART_DRIVING_BACK, driving: true } }));
      driveCartBack(s.cart.x, s.cart.y);
      return;
    }

    const hasCollector = !!(s.collector);
    if (hasCollector && s.isRangeOpen) {
      if (cart.state === CART_AT_HUT) {
        const colCapNow = hardModeRef.current ? COLLECTOR_CAPACITY_HARD : COLLECTOR_CAPACITY_NORMAL;
        if (!s.collector || s.collector.ballsCarrying < colCapNow) { setBubbleInfo({ target: 'cart', message: `⏳ Wait for collector (${colCapNow} balls)` }); return; }
        setBubbleInfo(null);
        setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y }, cart: { ...prev.cart, state: CART_DRIVING_OUT, driving: true } }));
        let progress = 0; const startX = s.cart.x, startY = s.cart.y;
        const drive = setInterval(() => {
         progress += 0.04;
         const cx = startX + (FIELD_CART_PARK_X - startX) * Math.min(1, progress);
         const cy = startY + (FIELD_CART_PARK_Y - startY) * Math.min(1, progress);
         setGameState(prev => ({ ...prev, cart: { ...prev.cart, x: cx, y: cy }, player: { ...prev.player, x: cx, y: cy } }));
         if (progress >= 1) {
           clearInterval(drive);
           setGameState(prev => {
             const collectorBalls = prev.collector ? prev.collector.ballsCarrying : 0;
             const toLoad = Math.min(collectorBalls, hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL);
             let ns = { ...prev, cart: { ...prev.cart, x: FIELD_CART_PARK_X, y: FIELD_CART_PARK_Y, ballsLoaded: toLoad, state: CART_PARKED_FIELD, driving: false }, player: { ...prev.player, x: FIELD_CART_PARK_X + 50, y: FIELD_CART_PARK_Y, mode: MODE_FREE }, collector: prev.collector ? { ...prev.collector, ballsCarrying: collectorBalls - toLoad, mode: 'collecting' } : null };
             ns = addNotification(ns, `⛳ ${toLoad} balls loaded into cart. Drive cart back when it's full (${hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL} balls)!`, 'success');
             return ns;
           });
         }
        }, 50);
        return;
      }
      if (cart.state === CART_PARKED_FIELD && cart.ballsLoaded >= (hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL)) {
        setBubbleInfo(null);
        setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y }, cart: { ...prev.cart, state: CART_DRIVING_BACK, driving: true } }));
        driveCartBack(s.cart.x, s.cart.y);
        return;
      }
      return;
    }

    if (cart.state === CART_AT_HUT) {
      setBubbleInfo(null);
      setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: cart.x, y: cart.y }, cart: { ...prev.cart, state: CART_DRIVING_OUT, driving: true } }));
      let progress = 0; const startX = s.cart.x, startY = s.cart.y;
      const drive = setInterval(() => {
        progress += 0.04;
        const cx = startX + (FIELD_CART_PARK_X - startX) * Math.min(1, progress);
        const cy = startY + (FIELD_CART_PARK_Y - startY) * Math.min(1, progress);
        setGameState(prev => ({ ...prev, cart: { ...prev.cart, x: cx, y: cy }, player: { ...prev.player, x: cx, y: cy } }));
        if (progress >= 1) {
          clearInterval(drive);
          setGameState(prev => { let ns = { ...prev, cart: { ...prev.cart, x: FIELD_CART_PARK_X, y: FIELD_CART_PARK_Y, state: CART_PARKED_FIELD, driving: false }, player: { ...prev.player, x: FIELD_CART_PARK_X + 50, y: FIELD_CART_PARK_Y, mode: MODE_FREE } }; ns = addNotification(ns, `✅ Cart parked! Collect balls and offload. Drive back when full (${hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL} balls).`, 'success'); return ns; });
        }
      }, 50);
    } else if (cart.state === CART_PARKED_FIELD) {
      const cartCap = hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL;
      const spaceInCart = cartCap - cart.ballsLoaded;
      const actualOffload = Math.min(player.ballsCarrying, spaceInCart);
      const newCartLoaded = cart.ballsLoaded + actualOffload;
      if (newCartLoaded === 0 && player.ballsCarrying === 0) { setBubbleInfo({ target: 'cart', message: 'Nothing to offload!' }); return; }
      setBubbleInfo(null);
      if (newCartLoaded >= cartCap) {
        setGameState(prev => { const cap = hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL; const prevActualOffload = Math.min(prev.player.ballsCarrying, cap - prev.cart.ballsLoaded); return { ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y, ballsCarrying: prev.player.ballsCarrying - prevActualOffload }, cart: { ...prev.cart, ballsLoaded: prev.cart.ballsLoaded + prevActualOffload, state: CART_DRIVING_BACK, driving: true } }; });
        driveCartBack(s.cart.x, s.cart.y);
      } else if (player.ballsCarrying > 0) {
        setGameState(prev => { const cap = hardModeRef.current ? CART_CAPACITY_HARD : CART_CAPACITY_NORMAL; const prevActualOffload = Math.min(prev.player.ballsCarrying, cap - prev.cart.ballsLoaded); return { ...prev, player: { ...prev.player, ballsCarrying: prev.player.ballsCarrying - prevActualOffload }, cart: { ...prev.cart, ballsLoaded: prev.cart.ballsLoaded + prevActualOffload } }; });
        setBubbleInfo({ target: 'cart', message: `⛳ ${newCartLoaded}/${cartCap} — Keep collecting!` });
      } else if (cart.ballsLoaded > 0) {
        setGameState(prev => ({ ...prev, player: { ...prev.player, mode: MODE_IN_CART, x: prev.cart.x, y: prev.cart.y }, cart: { ...prev.cart, state: CART_DRIVING_BACK, driving: true } }));
        driveCartBack(s.cart.x, s.cart.y);
      }
    }
  }, [driveCartBack]);

  const handleHutInteract = useCallback(() => {
    const s = stateRef.current;
    const hutDist = Math.sqrt((s.player.x - (HUT_X + 57)) ** 2 + (s.player.y - (HUT_Y + 60)) ** 2);
    if (hutDist > INTERACT_DIST + 20 || s.player.ballsCarrying === 0) return;
    setGameState(prev => {
      if (prev.player.ballsCarrying === 0) return prev;
      const balls = prev.player.ballsCarrying;
      let ns = { ...prev, player: { ...prev.player, ballsCarrying: 0 }, playerInShop: true };
      ns = addNotification(ns, `🏠 Offloaded ${balls} balls to pro shop!`, 'success');
      return ns;
    });
    setBubbleInfo(null);
  }, []);

  const getWorldPos = useCallback((e) => {
    if (!worldRef.current) return { x: 0, y: 0 };
    const rect = worldRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const isPlayerClicked = useCallback((e) => {
    const pos = getWorldPos(e);
    const { player } = stateRef.current;
    return Math.sqrt((pos.x - player.x) ** 2 + (pos.y - player.y) ** 2) < 30;
  }, [getWorldPos]);

  const handleWorldClick = useCallback((e) => {
    if (isPlayerClicked(e)) {
      playerFollowMode.current = !playerFollowMode.current;
      if (!playerFollowMode.current) setGameState(prev => ({ ...prev, player: { ...prev.player, walking: false, vx: 0, vy: 0 } }));
    }
  }, [isPlayerClicked]);

  const handleMouseMove = useCallback((e) => {
    if (!playerFollowMode.current) return;
    mousePos.current = getWorldPos(e);
  }, [getWorldPos]);

  // ── Main game tick ────────────────────────────────────────────────────────
  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    const tick = setInterval(() => {
      if (pausedRef.current) return;
      setGameState(prev => {
        let s = { ...prev };
        s.ballsOnField = s.ballsOnField.filter(b => !b.collected);
        const hasFloodlights = (s.upgrades || []).includes('better_lights');
        const OPEN_HOUR = 8, CLOSE_HOUR = hasFloodlights ? 22 : 17;
        const isOpen = s.time >= OPEN_HOUR * 60 && s.time < CLOSE_HOUR * 60;
        const tickMins = isOpen ? 5 : 60;
        const prevTime = s.time;
        s.time = (s.time + tickMins) % (24 * 60);

        if (s.time < prevTime) { s.day += 1; s = addNotification(s, `☀️ Day ${s.day} begins!`, 'info'); }

        const justOpened = prevTime < OPEN_HOUR * 60 && s.time >= OPEN_HOUR * 60;
        if (justOpened) {
          if (s.sickDay || s.tempCollector) { s = addNotification(s, `😷 Range closed — ${s.tempCollector ? 'temp collector managing shop' : 'owner is sick'}.`, 'warning'); }
          else { s = addNotification(s, `🏌️ Range is now open!`, 'success'); if (s.collector && s.collector.mode === 'gone_home') s.collector = { ...s.collector, mode: 'collecting', x: BAYS_START_X + 100, y: HITTING_Y - 60 }; }
          if (s.dog) s.dog = null;
        }

        const at5pmSickDay = prevTime < 17 * 60 && s.time >= 17 * 60 && s.tempCollector;
        if (at5pmSickDay) { s.tempCollector = null; s = addNotification(s, `👷 Temp collector finished for the day.`, 'info'); }

        const closingAt5 = prevTime < 17 * 60 && s.time >= 17 * 60;
        if (closingAt5) {
          s = addNotification(s, `🌙 Range closing! Golfers at bays may hit until 7 PM.`, 'info');
          s.golfers = s.golfers.map(g => (g.phase === 'walking_to_bay' || g.phase === 'queuing' || g.phase === 'walking_to_shop') ? { ...g, phase: 'walking_to_shop_exit' } : g);
          setShowClosedBanner(true); setTimeout(() => setShowClosedBanner(false), 3000);
        }

        const at7pm = prevTime < 19 * 60 && s.time >= 19 * 60;
        if (at7pm) {
          s = addNotification(s, `🌙 7 PM! All golfers must leave.`, 'warning');
          s.golfers = s.golfers.map(g => {
            if (g.phase === 'hitting' && g.ballsRemaining > 0) return { ...g, phase: 'walking_to_shop_exit', ballsRemaining: 0, isSwinging: false };
            if (g.phase !== 'leaving' && g.phase !== 'walking_to_shop_exit' && g.phase !== 'walking_to_car') return { ...g, phase: 'walking_to_shop_exit' };
            return g;
          });
          if (s.collector) s.collector = { ...s.collector, mode: s.collector.ballsCarrying > 0 ? 'walking_to_proshop' : 'walking_to_carpark' };
          s.hadFirstNight = true; s.morningCollectionDone = false;
          const redOnField = s.ballsOnField.filter(b => b.color === 'red').length;
          s.dog = { x: 50, y: FIELD_TOP + 80, facingLeft: false, targetX: 200, targetY: FIELD_TOP + 120, stolen: 0, stealCooldown: 0 };
          if (s.cart.state === CART_PARKED_FIELD || s.cart.state === CART_DRIVING_OUT) { s.mustDriveCartHome = true; s = addNotification(s, `🚜 Drive the cart back first, then you can go home! 🐕 Dog spotted — ${redOnField} red balls at risk!`, 'warning'); }
          else if (s.cart.state === CART_DRIVING_BACK) { s.mustDriveCartHome = false; /* player goes home once driveCartBack completes */ s = addNotification(s, `🌙 Cart on its way back. 🐕 Dog spotted! ${redOnField} red balls at risk!`, 'warning'); }
          else { s.mustDriveCartHome = false; s.player = { ...s.player, goneHome: true, walking: false, mode: MODE_FREE, ballsCarrying: 0 }; s = addNotification(s, `🌙 You went home. 🐕 Dog spotted! ${redOnField} red balls at risk!`, 'warning'); }
        }

        const atMidnight = prevTime < 24 * 60 - 1 && s.time < prevTime && s.time < 60;
        if (atMidnight && s.mustDriveCartHome) {
          cartLeftOutCountRef.current = (cartLeftOutCountRef.current || 0) + 1;
          setCartLeftOutCount(cartLeftOutCountRef.current);
          s.cartAccessBlocked = true; s.mustDriveCartHome = false;
          if (cartLeftOutCountRef.current >= 2) {
            s.sickDay = true; s.player = { ...s.player, goneHome: true, walking: false, mode: MODE_FREE, ballsCarrying: 0 };
            if (s.collector) s.collector = { ...s.collector, mode: 'on_sick_leave' };
            setBubbleInfo(null); setPaused(true); setShowSickDayModal(true);
            s = addNotification(s, `😷 Too exhausted! Sick day tomorrow. Choose what happens to your balls!`, 'warning');
          } else {
            s.player = { ...s.player, goneHome: false };
            s = addNotification(s, `😴 Cart left out! Strike ${cartLeftOutCountRef.current}/2. One more and you'll take a sick day!`, 'warning');
          }
        }

        const at3am = prevTime < 3 * 60 && s.time >= 3 * 60;
        if (at3am && s.dog) s.dog = { ...s.dog, retired: true };

        const at5am = prevTime < 5 * 60 && s.time >= 5 * 60;
        if (at5am) {
          if (s.sickDay && !s.sickDayChoiceApplied) {
            s.cartAccessBlocked = false;
            const choice = sickDayChoiceRef.current;
            const uncollectedCount = s.ballsOnField.filter(b => !b.collected).length;
            if (choice === 'hire_temp') {
              s.tempCollector = { x: 30, y: HITTING_Y - 80, ballsCarrying: 0, mode: 'collecting', facingLeft: false, isTemp: true };
              s = addTransaction(s, -50, `👷 Temp collector wage`);
              s = addNotification(s, `👷 Temp collector arrived! Collecting ${uncollectedCount} balls. Range closed today.`, 'success');
              setTimeout(() => spawnMoneyFlash(50, 30, HITTING_Y - 80, true), 200);
              if (s.collector && s.collector.mode === 'on_sick_leave') s.collector = { ...s.collector, mode: 'gone_home' };
            } else if (choice === 'dog_steals') {
              s.sickDayDog = { x: 30, y: FIELD_TOP + 80, facingLeft: false, stolen: 0, runningAway: false };
              s = addNotification(s, `🐕 A huge Snoopy-like dog is on the field stealing ALL balls! Active until 5 AM.`, 'warning');
              if (s.collector && s.collector.mode === 'on_sick_leave') s.collector = { ...s.collector, mode: 'gone_home' };
            } else {
              s.totalBallsInCirculation = Math.max(0, (s.totalBallsInCirculation || 0) - s.ballsOnField.filter(b => !b.collected).length);
              s.ballsOnField = s.ballsOnField.map(b => ({ ...b, collected: true }));
              if (s.collector && s.collector.mode === 'on_sick_leave') s.collector = { ...s.collector, mode: 'gone_home' };
            }
            sickDayChoiceRef.current = 'none'; s.sickDayChoiceApplied = true;
            setShowSkipToMorning(true);
            s = addNotification(s, `😴 Still recovering... Skip to tomorrow morning when you feel better.`, 'warning');
          } else if (s.sickDay && s.sickDayChoiceApplied) {
            s.sickDay = false; s.sickDayChoiceApplied = false; s.playerEnergy = 3; cartLeftOutCountRef.current = 0; setCartLeftOutCount(0); s.tempCollector = null;
            if (s.sickDayDog) s.sickDayDog = { ...s.sickDayDog, runningAway: true };
            if (s.collector) s.collector = { ...s.collector, mode: 'gone_home' };
            s.player = { ...s.player, goneHome: false, x: HUT_X + 55, y: HUT_Y + 50, walking: false, mode: MODE_FREE, ballsCarrying: 0 };
            setShowSkipToMorning(false);
            s = addNotification(s, `😊 Back to work! Fully recovered. Ball collector has the day off.`, 'success');
          } else {
            s.player = { ...s.player, goneHome: false, x: HUT_X + 55, y: HUT_Y + 50, walking: false, mode: MODE_FREE, ballsCarrying: 0 };
            s = addNotification(s, s.cartAccessBlocked ? `😴 5 AM! Drive the cart back, then collect balls before 8 AM.` : `☀️ 5 AM! Collect all balls before the range opens at 8 AM.`, s.cartAccessBlocked ? 'warning' : 'info');
          }
        }

        const at8am = prevTime < 8 * 60 && s.time >= 8 * 60;
        if (at8am) {
          if (s.collector && s.collector.mode !== 'gone_home' && s.day > 1) {
            const wage = 25;
            if (s.money >= wage) {
              s = addTransaction(s, -wage, `👷 Collector wage`); s = addNotification(s, `👷 Collector wage: -$${wage}`, 'warning');
              const colX = s.collector.x ?? (BAYS_START_X + 100), colY = (s.collector.y ?? (HITTING_Y - 60)) - 50;
              setTimeout(() => spawnMoneyFlash(wage, colX, colY, true), 400);
            } else { s.collector = null; s.upgrades = (s.upgrades || []).filter(u => u !== 'hire_collector'); s = addNotification(s, `⚠️ Can't pay collector! They quit.`, 'warning'); }
          }
          if (s.dog) { const stolenCount = s.dog.stolen || 0; s.dog = { ...s.dog, runningAway: true }; if (stolenCount > 0) s = addNotification(s, `🐕 The dog ran away! ${stolenCount} red balls stolen.`, 'warning'); }
          if (s.player.ballsCarrying > 0) s.player = { ...s.player, ballsCarrying: 0 };
          if (s.cartAccessBlocked && s.cart.state === CART_AT_HUT) s.cartAccessBlocked = false;
        }

        const uncollectedOnField = s.ballsOnField.filter(b => !b.collected).length;
        if (s.time >= 5 * 60 && !s.morningCollectionDone && uncollectedOnField === 0 && s.day > 1) {
          const derived = computeProShopStock(s);
          const grandTotal = totalStock(derived);
          if (grandTotal > 0) s = addNotification(s, `✅ Field clear! ${grandTotal} balls in shop. Golfers arriving at 8 AM!`, 'success');
          s.morningCollectionDone = true;
        }

        const justClosed = prevTime < CLOSE_HOUR * 60 && s.time >= CLOSE_HOUR * 60;
        if (justClosed) {
          s = addNotification(s, `🌙 Range is now closed!`, 'info');
          s.golfers = s.golfers.map(g => (g.phase !== 'leaving' && g.phase !== 'hitting' && g.phase !== 'walking_to_shop_exit' && g.phase !== 'walking_to_car') ? { ...g, phase: 'walking_to_shop_exit' } : g);
        }
        s.isRangeOpen = isOpen;
        if (s.popularity < 100) s.popularity = Math.min(100, s.popularity + 0.05);

        const ARRIVE_DIST = 1.6 * gameSpeedRef.current + 4;
        const carSlotPos = (slot) => { const col = slot % CAR_PARK_COLS, row = Math.floor(slot / CAR_PARK_COLS); return { x: CAR_PARK_X + col * CAR_PARK_SLOT_W + CAR_PARK_SLOT_W / 2, y: CAR_PARK_Y + 20 + row * (CAR_PARK_SLOT_H + 4) + CAR_PARK_SLOT_H / 2 }; };
        const atTarget = (g, tx, ty) => Math.sqrt((g.x - tx) ** 2 + (g.y - ty) ** 2) <= ARRIVE_DIST;

        const updatedGolfers = s.golfers.reduce((acc, g) => {
          if (g.phase === 'leaving') { acc.push(g); return acc; }
          if (g.phase === 'parking') {
            const newTimer = (g.phaseTimer || 0) - 2000;
            if (newTimer <= 0) { const { x, y } = carSlotPos(g.carSlot); acc.push(s.sickDay || s.tempCollector ? { ...g, phase: 'walking_to_car', x, y, phaseTimer: 0, angryEmoji: true } : { ...g, phase: 'walking_to_shop', x, y, phaseTimer: 0 }); }
            else acc.push({ ...g, phaseTimer: newTimer });
            return acc;
          }
          const isLevel2 = s.level >= 2;
          const getFreeBay = () => {
            const usedBays = new Set(acc.filter(o => o.phase === 'hitting' || o.phase === 'walking_to_bay').map(o => o.bayIndex));
            s.golfers.forEach(o => { if (o.id !== g.id && !acc.find(a => a.id === o.id) && (o.phase === 'hitting' || o.phase === 'walking_to_bay')) usedBays.add(o.bayIndex); });
            for (let i = 0; i < NUM_BAYS; i++) { if (!usedBays.has(i)) return i; } return null;
          };
          const trySellBucket = () => {
            if (s.sickDay || s.tempCollector) return null;
            if (totalStock(computeProShopStock(s)) < BALLS_PER_BUCKET) return null;
            const bucketColors = splitBallColors(BALLS_PER_BUCKET);
            s = addTransaction(s, BUCKET_PRICE, `🏌️ Golfer paid for bucket`);
            s.stats = { ...s.stats, bucketsSOld: (s.stats.bucketsSOld || 0) + 1, golferServed: (s.stats.golferServed || 0) + 1 };
            spawnMoneyFlash(BUCKET_PRICE);
            return { bucketColors };
          };
          const getWaitingZonePos = (queueIndex) => { const BAY_4_X = BAYS_START_X + 3 * BAY_WIDTH + BAY_WIDTH / 2; return { x: BAY_4_X + queueIndex * 28, y: HITTING_Y + 80 }; };

          if (g.phase === 'walking_to_shop') {
            if (!atTarget(g, PROSHOP_ENTRANCE_X, PROSHOP_ENTRANCE_Y)) { acc.push(g); return acc; }
            if (s.sickDay || s.tempCollector) { acc.push({ ...g, phase: 'walking_to_shop_exit', angryEmoji: true }); return acc; }
            if (!isLevel2) {
              if (s.collector && !s.playerInShop) { acc.push({ ...g, phase: 'queuing', waitingForStaff: true }); return acc; }
              const freeBay = getFreeBay();
              if (freeBay !== null) { const sale = trySellBucket(); if (sale) { acc.push({ ...g, phase: 'walking_to_bay', bayIndex: freeBay, paid: true, bucketColors: sale.bucketColors, ballsRemaining: BALLS_PER_BUCKET, bucketCount: (g.bucketCount || 0) + 1 }); } else acc.push({ ...g, phase: 'queuing', waitingForStaff: false }); }
              else acc.push({ ...g, phase: 'queuing', waitingForStaff: false });
              return acc;
            }
            if (!s.playerInShop) { acc.push({ ...g, phase: 'queuing', waitingForStaff: true }); return acc; }
            const freeBay = getFreeBay();
            if (freeBay !== null) { const sale = trySellBucket(); if (sale) acc.push({ ...g, phase: 'walking_to_bay', bayIndex: freeBay, paid: true, bucketColors: sale.bucketColors, ballsRemaining: BALLS_PER_BUCKET, bucketCount: (g.bucketCount || 0) + 1 }); else acc.push({ ...g, phase: 'queuing', waitingForStaff: false }); }
            else { const sale = trySellBucket(); if (sale) { const waitingInZone = acc.filter(o => o.phase === 'waiting_for_bay').length; const { x: wx, y: wy } = getWaitingZonePos(waitingInZone); acc.push({ ...g, phase: 'waiting_for_bay', paid: true, bucketColors: sale.bucketColors, ballsRemaining: BALLS_PER_BUCKET, bucketCount: (g.bucketCount || 0) + 1, waitX: wx, waitY: wy }); } else acc.push({ ...g, phase: 'queuing', waitingForStaff: false }); }
            return acc;
          }
          if (g.phase === 'waiting_for_bay') {
            const freeBay = getFreeBay();
            if (freeBay !== null) acc.push({ ...g, phase: 'walking_to_bay', bayIndex: freeBay });
            else { const waitingInZone = acc.filter(o => o.phase === 'waiting_for_bay').length; const { x: wx, y: wy } = getWaitingZonePos(waitingInZone); acc.push({ ...g, waitX: wx, waitY: wy }); }
            return acc;
          }
          if (g.phase === 'queuing') {
            if (s.sickDay || s.tempCollector) { acc.push({ ...g, phase: 'walking_to_shop_exit', angryEmoji: true }); return acc; }
            if (!isLevel2 && s.collector && !s.playerInShop) { acc.push(g); return acc; }
            if (isLevel2 && g.waitingForStaff && !s.playerInShop) { acc.push(g); return acc; }
            const freeBay = getFreeBay();
            if (freeBay !== null) {
              const canServe = isLevel2 ? s.playerInShop : (!s.collector || s.playerInShop);
              if (canServe) { const sale = trySellBucket(); if (sale) { acc.push({ ...g, phase: 'walking_to_bay', bayIndex: freeBay, paid: true, bucketColors: sale.bucketColors, ballsRemaining: BALLS_PER_BUCKET, bucketCount: (g.bucketCount || 0) + 1, waitingForStaff: false }); return acc; } }
            } else if (isLevel2 && s.playerInShop && !g.waitingForStaff) {
              const sale = trySellBucket();
              if (sale) { const waitingInZone = acc.filter(o => o.phase === 'waiting_for_bay').length; const { x: wx, y: wy } = getWaitingZonePos(waitingInZone); acc.push({ ...g, phase: 'waiting_for_bay', paid: true, bucketColors: sale.bucketColors, ballsRemaining: BALLS_PER_BUCKET, bucketCount: (g.bucketCount || 0) + 1, waitingForStaff: false, waitX: wx, waitY: wy }); return acc; }
            }
            acc.push(g); return acc;
          }
          if (g.phase === 'walking_to_bay') {
            const bayX = BAYS_START_X + g.bayIndex * BAY_WIDTH + BAY_WIDTH / 2, bayY = HITTING_Y + 22;
            if (!atTarget(g, bayX, bayY)) { acc.push(g); return acc; }
            acc.push({ ...g, x: bayX, y: bayY, phase: 'hitting', swingTimer: 0 }); return acc;
          }
          if (g.phase === 'hitting') {
            if (g.ballsRemaining <= 0) { acc.push(isOpen && (g.bucketCount || 0) < 2 && Math.random() < SECOND_BUCKET_CHANCE && totalStock(computeProShopStock(s)) >= BALLS_PER_BUCKET ? { ...g, phase: 'walking_to_shop', isSwinging: false } : { ...g, phase: 'walking_to_shop_exit', isSwinging: false }); return acc; }
            let timer = (g.swingTimer || 0), ballsFired = 0;
            const gx = BAYS_START_X + g.bayIndex * BAY_WIDTH + BAY_WIDTH / 2, gy = HITTING_Y + 22;
            while (timer >= 2000 && g.ballsRemaining - ballsFired > 0) { const color = pickBallColor(g.bucketColors || splitBallColors(BALLS_PER_BUCKET)); const fb = { left: 80, right: W - 10, top: FIELD_TOP + 10, bottom: HITTING_Y - 10 }; s.ballsOnField = [...s.ballsOnField, hitBall({ ...g, x: gx, y: gy }, {}, fb, color)]; ballsFired++; timer -= 2000; }
            acc.push({ ...g, swingTimer: timer + 2000, ballsRemaining: g.ballsRemaining - ballsFired, ballsHit: (g.ballsHit || 0) + ballsFired, isSwinging: ballsFired > 0 }); return acc;
          }
          if (g.phase === 'walking_to_shop_exit') { if (!atTarget(g, PROSHOP_ENTRANCE_X, PROSHOP_ENTRANCE_Y)) { acc.push(g); return acc; } acc.push({ ...g, phase: 'walking_to_car' }); return acc; }
          if (g.phase === 'walking_to_car') { const { x: slotX, y: slotY } = carSlotPos(g.carSlot); if (!atTarget(g, slotX, slotY)) { acc.push(g); return acc; } acc.push({ ...g, x: slotX, y: slotY, phase: 'leaving', leaveTimer: 1500 }); return acc; }
          acc.push(g); return acc;
        }, []);

        const updatedGolfersWithTimeout = updatedGolfers.map(g => {
          if (g.phase === 'queuing' && g.waitingForStaff) {
            const queueTicks = (g.queueTicks || 0) + 1;
            if (queueTicks > 5) return { ...g, phase: 'walking_to_shop_exit', queueTicks: 0, angryEmoji: true };
            return { ...g, queueTicks };
          }
          return g;
        });
        s.golfers = updatedGolfersWithTimeout.filter(g => g.phase !== 'leaving' || (g.leaveTimer - 1000) > 0).map(g => g.phase === 'leaving' ? { ...g, leaveTimer: g.leaveTimer - 1000 } : g);
        s.ballsOnField = s.ballsOnField.filter(b => !b.collected);

        const lvlBallsNeeded = easyLevelUpRef.current ? 20 : 500;
        const lvlMoneyNeeded = easyLevelUpRef.current ? 50 : 100;
        if (s.level === 1 && (s.stats?.currentLevelBallsCollected || 0) >= lvlBallsNeeded && s.money >= lvlMoneyNeeded) {
          s.level = 2; s.stats = { ...s.stats, currentLevelBallsCollected: 0 };
          s = addNotification(s, '🎉 Level 2 unlocked! Ball Collector now available!', 'success');
          setShowLevelUpAnimation(true);
        }
        return s;
      });
    }, Math.round(2000 / gameSpeed));
    return () => clearInterval(tick);
  }, [gameState.phase, gameSpeed]);

  // ── Golfer arrivals ───────────────────────────────────────────────────────
  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    const totalSlots = CAR_PARK_COLS * CAR_PARK_ROWS;
    const trySpawnGolfer = (prev) => {
      const usedSlots = new Set(prev.golfers.map(g => g.carSlot));
      let freeSlot = null;
      for (let i = 0; i < totalSlots; i++) { if (!usedSlots.has(i)) { freeSlot = i; break; } }
      const hasFL = (prev.upgrades || []).includes('better_lights');
      const closeH = hasFL ? 22 : 17;
      const rangeOpen = prev.time >= 8 * 60 && prev.time < closeH * 60;
      const maxG = Math.min(calcMaxGolfers(prev.popularity), totalSlots);
      const isFirstDayBeforeNight = prev.day === 1 && !prev.hadFirstNight;
      const morningReady = prev.morningCollectionDone === true || isFirstDayBeforeNight;
      const sickDayCanArrive = prev.sickDay && prev.morningCollectionDone;
      const tempCollectorCanArrive = !!prev.tempCollector && prev.morningCollectionDone;
      if (!rangeOpen || !morningReady || (prev.sickDay && !sickDayCanArrive && !tempCollectorCanArrive) || prev.golfers.length >= maxG || freeSlot === null) return prev;
      const newGolfer = createGolfer(freeSlot, prev.day);
      let s = { ...prev, golfers: [...prev.golfers, newGolfer], totalGolfers: prev.totalGolfers + 1 };
      s = addNotification(s, `🚗 New golfer arrived!`, 'info');
      return s;
    };
    const schedule = (immediate = false) => {
      const state = stateRef.current;
      const ballsOnField = state.ballsOnField.filter(b => !b.collected).length;
      const interval = immediate ? 100 : Math.round(getArrivalInterval(state.popularity, ballsOnField, state.day) / gameSpeedRef.current);
      const t = setTimeout(() => {
        if (pausedRef.current) { schedule(); return; }
        setGameState(prev => { const next = trySpawnGolfer(prev); schedule(); return next; });
      }, interval);
      return t;
    };
    const t = schedule(true);
    return () => clearTimeout(t);
  }, [gameState.phase]);

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = useCallback(() => {
    try {
      const current = stateRef.current;
      let saves = loadSavedGames();
      const saveData = { ...current, timestamp: Date.now() };
      if (saves.length >= MAX_SAVES) {
        if (!window.confirm(`You have ${MAX_SAVES} saved games. Replace the oldest one?`)) return;
        saves.shift();
      }
      saves.unshift(saveData);
      localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
      setSavedGames(saves); setLastSaved(Date.now());
      setGameState(prev => addNotification(prev, '💾 Game saved!', 'success'));
    } catch (e) {}
  }, []);

  // ── Shop buy ──────────────────────────────────────────────────────────────
  const handleShopBuy = useCallback((item) => {
    setGameState(prev => {
      if (prev.money < item.cost) return prev;
      let s = addTransaction(prev, -item.cost, `🏪 ${item.name}`);
      s.upgrades = [...(s.upgrades || []), item.id];
      if (item.id === 'more_balls_500') s.totalBallsInCirculation = (s.totalBallsInCirculation || 0) + 500;
      if (item.id === 'more_balls_50') s.totalBallsInCirculation = (s.totalBallsInCirculation || 0) + 50;
      if (item.id === 'hire_collector') {
        const signOnFee = 25;
        s = addTransaction(s, -signOnFee, `👷 Collector sign-on fee`);
        s.collector = { x: BAYS_START_X + 100, y: HITTING_Y - 60, ballsCarrying: 0, mode: 'collecting', facingLeft: false };
        setTimeout(() => spawnMoneyFlash(signOnFee, BAYS_START_X + 100, HITTING_Y - 80, true), 300);
      }
      s = addNotification(s, `✅ ${item.name} purchased!`, 'success');
      return s;
    });
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  if (gameState.phase === 'setup') {
    return <SetupScreen
      onNewGame={handleNewGame}
      onLoadGame={(index) => { const saves = loadSavedGames(); if (saves[index]) { const save = { ...saves[index] }; delete save.timestamp; setGameState(save); setSavedGames(saves); } }}
      hasSave={savedGames.length > 0}
      savedGames={savedGames}
    />;
  }

  if (gameState.phase === 'equipment_setup') {
    return <EquipmentSetup money={gameState.money} onComplete={handleEquipmentSetupComplete} />;
  }

  const hasFloodlights = (gameState.upgrades || []).includes('better_lights');
  const closeHour = hasFloodlights ? 22 : 17;
  const isRangeOpen = gameState.time >= 8 * 60 && gameState.time < closeHour * 60;
  const nightAlpha = isRangeOpen ? 0 : 0.62;

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: '#071a07' }}>
      {/* Level badge */}
      <div className="absolute flex items-center justify-center pointer-events-none"
        style={{ top: 12, right: 44, zIndex: 60 }}>
        <div style={{ background: 'linear-gradient(135deg, #14532d, #166534)', border: '2px solid #4ade80', borderRadius: 12, width: 70, height: 70, textAlign: 'center', boxShadow: '0 0 16px rgba(74,222,128,0.4), 0 4px 12px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 9, color: 'rgba(134,239,172,0.7)', letterSpacing: 1 }}>LEVEL</div>
          <div style={{ fontFamily: 'Fredoka One', fontSize: 28, color: '#4ade80', lineHeight: 1, textShadow: '0 0 12px rgba(74,222,128,0.6)' }}>{gameState.level || 1}</div>
        </div>
      </div>

      {/* Game viewport — full screen */}
      <div className="absolute inset-0">
        <div className="relative" style={{ width: '100vw', height: '100vh' }}>
          <TitleBanner flagCenterX={typeof window !== 'undefined' ? window.innerWidth / 2 : 512} />
          <GameWorld
            state={{ ...gameState, ballsInStock: computeProShopStock(gameState) }}
            worldRef={worldRef}
            onWorldClick={handleWorldClick}
            onWorldMouseMove={handleMouseMove}
            onCartInteract={handleCartInteract}
            onHutInteract={handleHutInteract}
            bubbleInfo={bubbleInfo}
            isRangeOpen={isRangeOpen}
            dog={gameState.dog}
            sickDayDog={gameState.sickDayDog}
            tempCollector={gameState.tempCollector}
          />
          <motion.div className="fixed inset-0 pointer-events-none z-40" animate={{ opacity: nightAlpha }} transition={{ duration: 1.5 }} style={{ background: 'rgba(5, 10, 30, 1)' }} />

          {/* Range Closed sign */}
          <AnimatePresence>
            {showClosedBanner && (
              <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 45 }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}>
                <div style={{ background: 'linear-gradient(135deg, rgba(10,20,10,0.92), rgba(5,15,5,0.96))', border: '3px solid #ef4444', borderRadius: 20, padding: '28px 52px', textAlign: 'center', boxShadow: '0 0 40px rgba(239,68,68,0.4), 0 8px 32px rgba(0,0,0,0.7)' }}>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>🌙</div>
                  <div style={{ fontFamily: 'Fredoka One', fontSize: 42, color: '#ef4444', letterSpacing: 2, textShadow: '0 0 20px rgba(239,68,68,0.6)' }}>RANGE CLOSED</div>
                  <div style={{ fontFamily: 'Nunito', fontSize: 15, color: 'rgba(255,255,255,0.6)', marginTop: 8, letterSpacing: 1 }}>Opens at 8:00 AM</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <GameHUD
            state={{ ...gameState, ballsInStock: computeProShopStock(gameState) }}
            onOpenShop={() => setShowShop(true)}
            onOpenStats={() => { setPaused(true); setShowStats(true); }}
            onPause={() => setPaused(p => !p)}
            paused={paused}
            currentLevelBallsCollected={gameState.stats?.currentLevelBallsCollected || 0}
            collectorBallsCollected={gameState.stats?.ballsCollected || 0}
            cartCapacity={CART_CAPACITY}
            collectorCapacity={COLLECTOR_CAPACITY}
            gameSpeed={gameSpeed}
            setGameSpeed={setGameSpeed}
            gameSpeedRef={gameSpeedRef}
            easyLevelUp={easyLevelUp}
            setEasyLevelUp={setEasyLevelUp}
            easyLevelUpRef={easyLevelUpRef}
            hardMode={hardMode}
            setHardMode={setHardMode}
            hardModeRef={hardModeRef}
          />

          <GameOverlayBubbles
            gameState={gameState}
            hardMode={hardMode}
            showSickDayModal={showSickDayModal}
            CART_CAPACITY_HARD={CART_CAPACITY_HARD}
            CART_CAPACITY_NORMAL={CART_CAPACITY_NORMAL}
            floatPops={floatPops}
          />

          <PlayerOverlays player={gameState.player} playerEnergy={gameState.playerEnergy} mustDriveCartHome={gameState.mustDriveCartHome} cartLeftOutCount={cartLeftOutCount} />

          <SickDaySkipButton
            visible={!!(gameState.sickDay && gameState.sickDayChoiceApplied && gameState.time >= 10 * 60 && !showSickDayModal)}
            onSkip={() => {
              setGameState(prev => {
                let s = { ...prev, time: 5 * 60, day: prev.day + 1, sickDay: false, sickDayChoiceApplied: false, playerEnergy: 3, tempCollector: null, sickDayDog: prev.sickDayDog ? { ...prev.sickDayDog, runningAway: true } : null, collector: prev.collector ? { ...prev.collector, mode: 'gone_home' } : null, player: { ...prev.player, goneHome: false, x: HUT_X + 55, y: HUT_Y + 50, walking: false, mode: MODE_FREE, ballsCarrying: 0 } };
                cartLeftOutCountRef.current = 0; setCartLeftOutCount(0);
                return addNotification(s, `😊 Back to work! Fully recovered. Day ${s.day} begins!`, 'success');
              });
              setShowSkipToMorning(false);
            }}
          />


        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showShop && <ShopPanel state={{ ...gameState, ballsInStock: computeProShopStock(gameState) }} onBuy={handleShopBuy} onClose={() => setShowShop(false)} playerInShop={gameState.playerInShop} cartAtHut={gameState.cart?.state === CART_AT_HUT} />}
        {showStats && <StatsPanel state={gameState} onClose={() => { setShowStats(false); setPaused(false); }} />}
      </AnimatePresence>

      {/* Money flash animations */}
      <AnimatePresence>
        {moneyFlashes.map(f => (
          <motion.div key={f.id} className="fixed pointer-events-none z-[70] font-fredoka text-xl"
            style={{ left: f.x, top: f.y, color: f.isNegative ? '#fca5a5' : '#fde047', textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}
            initial={{ opacity: 1, y: 0, scale: 1 }} animate={{ opacity: 0, y: -200, scale: 1.2 }} exit={{ opacity: 0 }}
            transition={{ duration: f.isNegative ? 2.0 : 1.4, ease: 'easeOut' }}>
            {f.isNegative ? `-$${f.amount}` : `+$${f.amount}`}
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {showLevelUpAnimation && <LevelUpAnimation level={gameState.level} onComplete={handleLevelUpComplete} />}
      </AnimatePresence>

      <AnimatePresence>
        {showSickDayModal && (
          <SickDayModal
            ballsOnField={gameState.ballsOnField?.filter(b => !b.collected).length || 0}
            money={gameState.money}
            onHireTemp={() => { sickDayChoiceRef.current = 'hire_temp'; setShowSickDayModal(false); setPaused(false); }}
            onDecline={() => { sickDayChoiceRef.current = 'dog_steals'; setShowSickDayModal(false); setPaused(false); }}
          />
        )}
      </AnimatePresence>

      {/* Warnings panel */}
      {(() => {
        const warnings = [];
        if (gameState.phase === 'playing') {
          const totalInPlay = gameState.totalBallsInCirculation || 0;
          if (totalInPlay < 300 && totalInPlay > 0) warnings.push({ id: 'low_stock', message: `⛳ Ball stock critically low! Only ${totalInPlay} in play.`, hint: '👉 Buy more stock from the Shop!' });
        }
        return <WarningsPanel warnings={warnings} />;
      })()}

      <PauseMenu
        visible={paused && !showShop && !showStats && !showSickDayModal}
        onResume={() => setPaused(false)}
        onSave={handleSave}
        lastSaved={lastSaved}
        onNewGame={() => { setPaused(false); setGameState(createInitialState()); }}
        onExit={() => { setPaused(false); const freshSaves = loadSavedGames(); setSavedGames(freshSaves); setGameState(createInitialState()); }}
      />
    </div>
  );
}