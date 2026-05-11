import { STARTING_BUDGET, BUCKET_PRICE, BALLS_PER_BUCKET, PLAYER_CARRY_MAX, CART_CAPACITY, MAX_GOLFERS, BALL_MIN_DIST_M, BALL_MAX_DIST_M } from './gameConstants';

// ── Ball stock helpers (exported for use in Game.jsx) ─────────────────────────
export function totalStock(stockObj) {
  if (!stockObj || typeof stockObj !== 'object') return stockObj || 0;
  return (stockObj.red || 0) + (stockObj.yellow || 0) + (stockObj.white || 0);
}

export function addStock(stockObj, n) {
  // Add n balls split by color ratios
  const add = splitBallColorsLocal(n);
  return {
    red:    (stockObj.red    || 0) + add.red,
    yellow: (stockObj.yellow || 0) + add.yellow,
    white:  (stockObj.white  || 0) + add.white,
  };
}

function splitBallColorsLocal(total) {
  const red = Math.ceil(total * 0.10);
  const yellow = Math.round(total * 0.20);
  const white = total - red - yellow;
  return { red, yellow, white: Math.max(0, white) };
}

// ── Helpers ──────────────────────────────────────────────────────────────────
export function randBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export function randInt(min, max) {
  return Math.floor(randBetween(min, max + 1));
}

// ── Initial Game State ────────────────────────────────────────────────────────
export function createInitialState() {
  return {
    phase: 'setup',         // 'setup' | 'playing'
    money: STARTING_BUDGET,
    day: 1,
    time: 8 * 60,           // minutes since midnight (8:00 AM)
    popularity: 0,          // 0-100
    reputation: 0,
    level: 0,               // 0: pre-setup, 1: first level, 2: unlocked collector

    // Setup tracking
    setupComplete: false,
    placedItems: [],        // items placed on map

    // Inventory — ballsInStock is { red, yellow, white }
    ballsInStock: { red: 0, yellow: 0, white: 0 },
    ballsOnField: [],       // { id, x, y, collected: false, color: 'red'|'yellow'|'white' }
    totalBallsCollected: 0,

    // Cart
    cart: {
      x: 200,
      y: 300,
      ballsLoaded: 0,
      driving: false,
      destination: null,
    },

    // Player
    player: {
      x: 180,
      y: 280,
      ballsCarrying: 0,
      walking: false,
      direction: 'right',
    },

    // Golfers
    golfers: [],
    totalGolfers: 0,
    golferQueue: [],

    // Finances
    totalRevenue: 0,
    totalCosts: 0,
    transactions: [],

    // Buildings placed
    buildings: {
      hut: null,
      carpark: null,
      toilet: null,
      hittingArea: null,
      targets: [],
      ropes: false,
    },

    // Upgrades purchased
    upgrades: [],

    // Notifications
    notifications: [],

    // Stats
    stats: {
      bucketsSOld: 0,
      drinksSOld: 0,
      snacksSOld: 0,
      ballsCollected: 0,
      golferServed: 0,
    },
  };
}

// ── Golfer logic ──────────────────────────────────────────────────────────────
let golferIdCounter = 1;

export function createGolfer(carSlot, day = 1) {
  // Swing interval shrinks each day: starts ~2000–5000ms, drops ~150ms/day, floors at 500–1500ms
  const dayFactor = Math.min(day - 1, 10); // cap at day 10 for max difficulty
  const minSwing = Math.max(400,  1200 - dayFactor * 80);
  const maxSwing = Math.max(800, 2000 - dayFactor * 120);
  return {
    id: golferIdCounter++,
    // Position — set during lifecycle phases
    x: 0, y: 0,
    // Bay assignment — set when golfer reaches a bay
    bayIndex: null,
    // Lifecycle phase: 'parking' | 'walking_to_shop' | 'queuing' | 'walking_to_bay' | 'hitting' | 'walking_to_car' | 'leaving'
    phase: 'parking',
    carSlot,
    phaseTimer: 1500, // ms before walking to shop after parking
    ballsRemaining: BALLS_PER_BUCKET,
    ballsHit: 0,
    swingTimer: 0,
    swingInterval: randBetween(minSwing, maxSwing),
    isSwinging: false,
    paid: false,
    bucketCount: 0, // how many buckets this golfer has bought so far
  };
}

// ── Ball color helpers ─────────────────────────────────────────────────────────
// Returns { red, yellow, white } counts summing to total, with red rounded up.
export function splitBallColors(total) {
  const red = Math.ceil(total * 0.10);
  const yellow = Math.round(total * 0.20);
  const white = total - red - yellow;
  return { red, yellow, white: Math.max(0, white) };
}

// Given a stock object {red,yellow,white} build a color pool array then pick one.
export function pickBallColor(stockObj) {
  if (!stockObj || typeof stockObj !== 'object') return 'white';
  const pool = [];
  for (let i = 0; i < (stockObj.red || 0); i++) pool.push('red');
  for (let i = 0; i < (stockObj.yellow || 0); i++) pool.push('yellow');
  for (let i = 0; i < (stockObj.white || 0); i++) pool.push('white');
  if (pool.length === 0) return 'white';
  return pool[Math.floor(Math.random() * pool.length)];
}

export function hitBall(golfer, hittingAreaBounds, fieldBounds, color = 'white') {
  const distM = randBetween(BALL_MIN_DIST_M, BALL_MAX_DIST_M);
  const angle = randBetween(-25, 25); // degrees from straight ahead
  const radians = (angle * Math.PI) / 180;
  const dist = distM * 2; // scale: 2px per meter on field

  const bx = golfer.x + Math.sin(radians) * dist;
  const by = golfer.y - Math.cos(radians) * dist; // negative = further up field

  // Clamp within field bounds
  const clampedX = Math.max(fieldBounds.left + 5, Math.min(fieldBounds.right - 5, bx));
  const clampedY = Math.max(fieldBounds.top + 5, Math.min(fieldBounds.bottom - 10, by));

  return {
    id: Date.now() + Math.random(),
    x: clampedX,
    y: clampedY,
    teeX: golfer.x,
    teeY: golfer.y,
    collected: false,
    golferId: golfer.id,
    color,
    born: Date.now(),
  };
}

// ── Economy helpers ───────────────────────────────────────────────────────────
export function addTransaction(state, amount, label) {
  const tx = { amount, label, time: state.time, day: state.day };
  return {
    ...state,
    money: state.money + amount,
    totalRevenue: amount > 0 ? state.totalRevenue + amount : state.totalRevenue,
    totalCosts: amount < 0 ? state.totalCosts + Math.abs(amount) : state.totalCosts,
    transactions: [tx, ...state.transactions].slice(0, 50),
  };
}

export function addNotification(state, message, type = 'info') {
  const notif = { id: Date.now(), message, type, timestamp: Date.now() };
  return {
    ...state,
    notifications: [notif, ...state.notifications].slice(0, 8),
  };
}

// ── Popularity calculation ────────────────────────────────────────────────────
export function calcMaxGolfers(popularity) {
  // Minimum 3 golfers at start, scales up to MAX_GOLFERS at full popularity
  return Math.max(3, Math.floor(3 + (popularity / 100) * (MAX_GOLFERS - 3)));
}

export function getArrivalInterval(popularity, ballsOnFieldCount = 0, day = 1) {
  // Base interval decreases with popularity: 12s at 0%, 4s at 100%
  const baseInterval = Math.max(4000, 12000 - (popularity / 100) * 8000);

  // Day scaling: each day reduces interval by up to 500ms, capped at day 10 (5s faster)
  const dayFactor = Math.min(day - 1, 10);
  const dayBonus = dayFactor * 500; // up to 5000ms faster by day 10

  // If few balls on field, golfers arrive faster (encourage collection)
  const collectionBonus = Math.max(0, 1 - (ballsOnFieldCount / 30)) * 2000;

  // Never go below 2s between arrivals
  return Math.max(2000, baseInterval - dayBonus - collectionBonus);
}