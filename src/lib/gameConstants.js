// Game world dimensions (meters → pixels at 3px per meter)
export const SCALE = 3; // pixels per meter
export const RANGE_WIDTH_M = 50;   // 50m wide
export const RANGE_LENGTH_M = 300; // 300m long
export const RANGE_WIDTH_PX = RANGE_WIDTH_M * SCALE * 4;   // scaled for display
export const RANGE_LENGTH_PX = RANGE_LENGTH_M * SCALE;

// Starting conditions
export const STARTING_BUDGET = 400; // just enough for essential Level 1 equipment
export const BUCKET_PRICE = 10;       // $ per bucket
export const BALLS_PER_BUCKET = 30;

// Player carrying capacity
export const PLAYER_CARRY_MAX = 100;  // balls before needing to unload
export const CART_CAPACITY = 1000;    // balls cart can hold

// Golfer settings
export const MAX_GOLFERS = 20;
export const GOLFER_ARRIVAL_BASE_INTERVAL = 12000; // ms between arrivals (early game)
export const GOLFER_ARRIVAL_MIN_INTERVAL = 4000;   // ms at max popularity

// Ball distances
export const BALL_MIN_DIST_M = 20;
export const BALL_MAX_DIST_M = 250;
export const TARGET_DISTANCES = [50, 100, 150, 200];

// Shop items costs
export const SHOP_ITEMS = {
  hut: { name: 'Pro Shop Hut', cost: 800, emoji: '🏠', desc: 'Sell balls, drinks & snacks' },
  ropes: { name: 'Lane Ropes', cost: 150, emoji: '🟡', desc: 'Designate hitting lanes' },
  balls: { name: 'Golf Balls (500)', cost: 200, emoji: '⛳', desc: '500 range golf balls' },
  fridge: { name: 'Mini Fridge', cost: 180, emoji: '🧊', desc: 'Store cold drinks' },
  snack_rack: { name: 'Snack Rack', cost: 120, emoji: '🍫', desc: 'Display snacks & crisps' },
  carpark: { name: 'Car Park', cost: 0, emoji: '🚗', desc: 'Free dirt car park' },
  toilet: { name: 'Porter Loo', cost: 0, emoji: '🚻', desc: 'Free portable toilet' },
  targets: { name: 'Target Flags', cost: 0, emoji: '🚩', desc: 'Distance target flags' },
  cart: { name: 'Golf Cart', cost: 0, emoji: '🚜', desc: 'FREE - collect balls' },
};

// Snack shop stock
export const SHOP_STOCK = {
  balls_bucket: { name: 'Ball Bucket', price: 10, cost: 2, emoji: '⛳' },
  cold_drink: { name: 'Cold Drink', price: 3, cost: 1, emoji: '🥤' },
  chocolate: { name: 'Chocolate', price: 2, cost: 0.5, emoji: '🍫' },
  crisps: { name: 'Crisps', price: 2, cost: 0.5, emoji: '🥔' },
};

// Colors
export const COLORS = {
  grass: '#22c55e',
  grassLight: '#4ade80',
  grassDark: '#16a34a',
  fairway: '#86efac',
  dirt: '#a16207',
  sand: '#fde68a',
  sky: '#0ea5e9',
  hutBrown: '#92400e',
  hutRoof: '#dc2626',
  flagRed: '#ef4444',
  white: '#ffffff',
  gold: '#f59e0b',
  cartYellow: '#fbbf24',
};

// Setup phases
export const GAME_PHASES = {
  SETUP: 'setup',
  PLAYING: 'playing',
};

// Layout placement zones (as % of canvas)
export const PLACEMENT_ZONES = {
  hitting_area: { x: 5, y: 20, w: 90, h: 60, label: 'Hitting Area' },
  hut: { x: 3, y: 10, w: 15, h: 20, label: 'Pro Shop' },
  carpark: { x: 3, y: 70, w: 20, h: 25, label: 'Car Park' },
  toilet: { x: 80, y: 70, w: 10, h: 15, label: 'Toilets' },
};