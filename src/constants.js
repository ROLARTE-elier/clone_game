const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;
const GROUND_Y = 380;
const GRAVITY = 0.6;

const MECH_WIDTH = 48;
const MECH_HEIGHT = 64;
const MECH_SPEED = 3;
const JUMP_FORCE = -12;

const MAX_HEALTH = 100;
const MAX_ENERGY = 100;
const ATTACK_DAMAGE = 12;
const ATTACK_COOLDOWN = 35;
const ATTACK_DURATION = 15;
const DEFEND_DAMAGE_REDUCTION = 0.3;
const HURT_INVINCIBLE = 25;
const KNOCKBACK_FORCE = 5;

const COLORS = {
  background: '#1a1a2e',
  ground: '#2d2d44',
  groundLine: '#4a4a6a',
  player1: {
    primary: '#4a9eff',
    secondary: '#2d6ab3',
    accent: '#7fc4ff',
    dark: '#1a3a66'
  },
  player2: {
    primary: '#ff4a4a',
    secondary: '#b32d2d',
    accent: '#ff7f7f',
    dark: '#661a1a'
  },
  healthBar: {
    bg: '#333344',
    fill: '#00ff88',
    border: '#00aa55'
  },
  energyBar: {
    bg: '#333344',
    fill: '#ffcc00',
    border: '#aa8800'
  },
  text: '#00ff88',
  textDim: '#008844',
  star: '#ffffff'
};

const GAME_STATE = {
  START: 'start',
  PLAYING: 'playing',
  OVER: 'over'
};

const MECH_STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  ATTACK: 'attack',
  DEFEND: 'defend',
  HURT: 'hurt'
};