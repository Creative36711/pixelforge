'use strict';

(async function () {
  const gameSlug = 'slot-crawl';
  const BASE_W = 1600;
  const BASE_H = 900;
  const SAFE_MARGIN_X = 28;
  const SAFE_MARGIN_Y = 28;
  const LOG_VISIBLE_ROWS = 7;
  const POOL_ICON_LIMIT = 12;
  const IS_TOUCH_DEVICE = typeof window !== 'undefined' && (('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0);
  const IS_MOBILE = typeof window !== 'undefined' && ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
  const LOW_POWER_MODE = typeof navigator !== 'undefined' && (IS_MOBILE || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4));
  const MAX_RENDER_RESOLUTION = LOW_POWER_MODE ? 1.25 : 2;
  const BACKGROUND_PARTICLE_COUNT = LOW_POWER_MODE ? 34 : 90;
  const BURST_MULTIPLIER = LOW_POWER_MODE ? 0.55 : 1;

  const THEME = {
    ink: 0xfff5e8,
    muted: 0xcbc0de,
    gold: 0xf7c96a,
    goldBright: 0xffecae,
    red: 0xff647f,
    green: 0x68ea90,
    blue: 0x66d8ff,
    cyan: 0x70f3ff,
    violet: 0xb887ff,
    violetDark: 0x2a123d,
    panel: 0x12091f,
    panel2: 0x211033,
    panel3: 0x34194e,
    shadow: 0x05020a,
  };

  const BETS = {
    copper: { id: 'copper', icon: '🪙', name: 'Медь', ratingMult: 1.0, hpMult: 0.70, restHeal: 3, startHP: 9, accent: 0xd97706, desc: ['Лёгкий вход', 'Старт HP: 9', 'Передышка: +3 HP'] },
    silver: { id: 'silver', icon: '🥈', name: 'Серебро', ratingMult: 1.4, hpMult: 0.78, restHeal: 2, startHP: 8, accent: 0x94a3b8, desc: ['Стабильный темп', 'Старт HP: 8', 'Передышка: +2 HP'] },
    gold: { id: 'gold', icon: '🥇', name: 'Золото', ratingMult: 2.0, hpMult: 0.78, restHeal: 1, startHP: 8, accent: 0xf59e0b, desc: ['Высокий риск', 'Старт HP: 8', 'Передышка: +1 HP'] },
    crystal: { id: 'crystal', icon: '💎', name: 'Кристалл', ratingMult: 3.0, hpMult: 0.80, restHeal: 1, startHP: 8, accent: 0x38bdf8, desc: ['Без сердец', 'Старт HP: 8', 'Передышка: +1 HP'] },
  };

  const SYMBOLS = {
    blade: { id: 'blade', icon: '⚔️', name: 'Клинок', risk: 'safe', short: '1 / 2 / 4 урона' },
    shield: { id: 'shield', icon: '🛡️', name: 'Щит', risk: 'safe', short: '1 / 2 / 3 блока' },
    heart: { id: 'heart', icon: '❤️', name: 'Сердце', risk: 'safe', short: '0 / 1 / 2 лечения' },
    coin: { id: 'coin', icon: '💰', name: 'Монета', risk: 'safe', short: '+20 / +50 / +150' },
    arrow: { id: 'arrow', icon: '🏹', name: 'Стрела', risk: 'safe', short: 'Игнор блока · 1 / 2 / 4' },
    crit: { id: 'crit', icon: '💥', name: 'Крит', risk: 'unstable', short: 'Сильный удар или промах' },
    chaos: { id: 'chaos', icon: '🎲', name: 'Хаос', risk: 'unstable', short: 'Случайный бонус или штраф' },
    vortex: { id: 'vortex', icon: '🌀', name: 'Вихрь', risk: 'unstable', short: 'Очки и перемешивание' },
    bomb: { id: 'bomb', icon: '💣', name: 'Бомба', risk: 'risky', short: 'Бьёт врага и тебя' },
    curse: { id: 'curse', icon: '☠️', name: 'Проклятие', risk: 'risky', short: 'Мощно бьёт и исчезает' },
    eye: { id: 'eye', icon: '👁️', name: 'Всевидящий', risk: 'risky', short: 'Показывает будущие спины' },
  };

  const SYMBOL_IMAGES = {
    blade: 'art/blade.png',
    shield: 'art/shield.png',
    heart: 'art/heart.png',
    coin: 'art/coin.png',
    arrow: 'art/arrow.png',
    crit: 'art/crit.png',
    chaos: 'art/chaos.png',
    vortex: 'art/vortex.png',
    bomb: 'art/bomb.png',
    curse: 'art/curse.png',
    eye: 'art/eye.png',
  };
  const BET_IMAGES = {
    copper: 'art/bet_copper.png',
    silver: 'art/bet_silver.png',
    gold: 'art/bet_gold.png',
    crystal: 'art/bet_crystal.png',
  };
  const MONSTER_IMAGES = {
    1: 'art/goblin.png',
    2: 'art/skeleton.png',
    3: 'art/slime.png',
    4: 'art/orc.png',
    5: 'art/troll.png',
    6: 'art/mage.png',
    7: 'art/golem.png',
    8: 'art/vampire.png',
    9: 'art/assassin.png',
    10: 'art/lich.png',
  };
  const BACKDROP_IMAGE = 'art/dungeon_backdrop.png';

  const FLOORS = {
    1: { name: 'Гоблин-разведчик', glyph: '👺', hp: 6, trait: 'Нет спецспособности', dmg: 1, aura: '#38b000', aura2: '#a3e635' },
    2: { name: 'Скелет', glyph: '💀', hp: 8, trait: 'Нет спецспособности', dmg: 1, aura: '#9ca3af', aura2: '#d1d5db' },
    3: { name: 'Ядовитый слизень', glyph: '🟢', hp: 7, trait: 'Яд: +1 урон каждые 3 хода', dmg: 1, aura: '#84cc16', aura2: '#bef264' },
    4: { name: 'Орк-воин', glyph: '👹', hp: 9, trait: 'Блок: каждый 3-й ход', dmg: 1, blockEvery: 3, aura: '#f97316', aura2: '#fdba74' },
    5: { name: 'Мини-босс: Тролль', glyph: '🧌', hp: 11, trait: 'Реген: +2 HP каждые 3 хода', dmg: 1, mini: true, aura: '#16a34a', aura2: '#facc15' },
    6: { name: 'Тёмный маг', glyph: '🧙', hp: 12, trait: 'Проклятие: каждый 4-й ход отключает 1-й символ', dmg: 1, aura: '#7c3aed', aura2: '#c084fc' },
    7: { name: 'Каменный голем', glyph: '🗿', hp: 12, trait: 'Блок: каждый 2-й ход', dmg: 1, blockEvery: 2, aura: '#64748b', aura2: '#cbd5e1' },
    8: { name: 'Вампир', glyph: '🧛', hp: 11, trait: 'Вампиризм: хилится на нанесённый урон', dmg: 1, aura: '#ef4444', aura2: '#fda4af' },
    9: { name: 'Теневой ассасин', glyph: '🥷', hp: 10, trait: 'Засада: первый ход наносит ×2 урон', dmg: 1, aura: '#0f172a', aura2: '#c084fc' },
    10: { name: 'Босс: Лич', glyph: '☠️', hp: 14, trait: 'Фаза 2: блок каждый 4-й ход; Фаза 3: проклятие + реген', dmg: 1, boss: true, phases: [8, 6, 5], aura: '#7e22ce', aura2: '#e879f9' },
  };

  const OFFERS = {
    1: ['blade', 'blade', 'shield', 'heart', 'arrow', 'arrow'],
    2: ['blade', 'shield', 'heart', 'arrow', 'arrow'],
    3: ['arrow', 'heart', 'crit', 'chaos', 'vortex'],
    4: ['arrow', 'arrow', 'crit', 'chaos', 'vortex'],
    5: ['blade', 'shield', 'crit', 'chaos', 'vortex'],
    6: ['crit', 'chaos', 'vortex', 'bomb', 'eye'],
    7: ['chaos', 'bomb', 'curse', 'eye'],
    8: ['bomb', 'curse', 'eye', 'crit'],
    9: ['curse', 'eye', 'bomb'],
  };

  const START_POOL = ['blade', 'blade', 'shield', 'shield', 'heart', 'arrow'];
  const FLOOR_RATING_REWARDS = [0, 2, 3, 4, 5, 8, 6, 7, 8, 9, 15];
  const DEATH_MODIFIERS = { copper: 0.45, silver: 0.45, gold: 0.40, crystal: 0.35 };
  const VICTORY_BONUSES = { copper: 90, silver: 95, gold: 105, crystal: 120 };
  const EXIT_RISK_CAPS = { copper: 1.00, silver: 1.05, gold: 1.10, crystal: 1.15 };

  const manifestFallback = JSON.parse(document.getElementById('asset-manifest')?.textContent || '{"music":[],"sfx":[]}');

  const fmt = (n) => Math.floor(n).toLocaleString('ru-RU');
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let app;
  let viewport;
  let particlesLayer;
  let fxLayer;
  let bgSprite = null;
  let bgShade = null;
  let globalEventsBound = false;
  let ui = {};
  let state = null;
  let selectedBet = 'gold';
  let selectedRewardSymbol = null;
  let selectedRewardReel = null;
  let spinLock = false;
  let booted = false;
  let assetTextures = {};
  let betTextures = {};
  let monsterTextures = {};
  let backdropTexture = null;
  let emberTexture;
  let audioCtx = null;
  let manifest = manifestFallback;
  let musicTracks = {};
  let sfxAudio = {};
  let currentMusicId = null;
  let assetBase = '';
  let appHost = null;
  let resizeObserver = null;
  let resizeQueued = false;

  let _pf_token = null;
  let _pf_apiBase = null;
  let _pf_nonce = null;
  let _pf_hmacSecret = null;
  let _pf_startTime = Date.now();
  let _pf_sessionReady = false;
  let _pf_resultSubmitted = false;
  let _pf_startedByPlatform = false;

  const symbolTexture = (id) => assetTextures[id] || createFallbackSymbolTexture(id);
  const symbolEmoji = (id) => SYMBOLS[id]?.icon || '✦';
  const riskTint = (risk) => ({ safe: 0x7fe7ff, unstable: 0xffde7e, risky: 0xff8ca2 }[risk] || THEME.gold);

  function resolveAssetUrl(path) {
    const value = String(path || '');
    if (!value) return value;
    if (/^(?:https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('blob:')) return value;
    if (!assetBase) return value;
    return `${assetBase.replace(/\/?$/, '/')}${value.replace(/^\//, '')}`;
  }

  window.addEventListener('message', async (e) => {
    if (e.data && e.data.type === 'PIXELFORGE_INIT') {
      _pf_startedByPlatform = true;
      _pf_token = e.data.token;
      _pf_apiBase = e.data.apiBase;
      await startSession();
    }
  });
  window.parent?.postMessage({ type: 'PIXELFORGE_READY' }, '*');

  setupApp();
  showBootText('Загрузка магических катушек…');
  setTimeout(async () => {
    if (!_pf_startedByPlatform) await boot();
  }, 350);

  async function boot() {
    if (booted) return;
    booted = true;
    await loadAssets();
    generateInternalTextures();
    buildScene();
    bindGlobalEvents();
    renderBetSelection();
    showBetScreen();
  }

  async function startSession() {
    if (!_pf_token || !_pf_apiBase) {
      await boot();
      return;
    }
    try {
      const r = await fetch(`${_pf_apiBase}/api/game-sessions/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${_pf_token}` },
        body: JSON.stringify({ gameSlug }),
      });
      if (!r.ok) throw new Error('session');
      const d = await r.json();
      _pf_nonce = d.nonce;
      _pf_hmacSecret = d.hmacSecret;
      _pf_sessionReady = true;
    } catch (_) {}
    await boot();
  }

  function setupApp() {
    appHost = document.getElementById('app');
    app = new PIXI.Application({
      width: 1,
      height: 1,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, MAX_RENDER_RESOLUTION),
    });
    setupCursorTheme();
    app.view.setAttribute('aria-label', 'Slot Crawl game canvas');
    app.view.setAttribute('tabindex', '0');
    appHost.appendChild(app.view);
    viewport = new PIXI.Container();
    app.stage.addChild(viewport);
    bindGlobalEvents();
    syncCanvasSize();
  }

  function showBootText(text) {
    app.stage.removeChildren();
    viewport.removeChildren();
    app.stage.addChild(viewport);
    const t = new PIXI.Text(text, new PIXI.TextStyle({
      fill: THEME.ink,
      fontFamily: 'Arial',
      fontSize: 34,
      fontWeight: '700',
      dropShadow: true,
      dropShadowBlur: 10,
      dropShadowDistance: 0,
      dropShadowColor: '#000000',
    }));
    t.anchor.set(0.5);
    t.x = BASE_W / 2;
    t.y = BASE_H / 2;
    viewport.addChild(t);
    resizeViewport();
  }

  async function loadAssets() {
    manifest = await loadManifest();
    assetBase = String(manifest.assetBase || '').trim();
    await loadSymbolTextures();
    await loadBetTextures();
    await loadMonsterTextures();
    await loadBackdropTexture();
    loadAudio();
  }

  async function loadManifest() {
    try {
      const res = await fetch('assets.json');
      if (!res.ok) throw new Error('manifest');
      return await res.json();
    } catch (_) {
      return manifestFallback;
    }
  }

  async function loadSymbolTextures() {
    for (const [id, url] of Object.entries(SYMBOL_IMAGES)) {
      try {
        assetTextures[id] = await PIXI.Assets.load(resolveAssetUrl(url));
      } catch (_) {
        assetTextures[id] = createFallbackSymbolTexture(id);
      }
    }
  }

  async function loadBetTextures() {
    for (const [id, url] of Object.entries(BET_IMAGES)) {
      try {
        betTextures[id] = await PIXI.Assets.load(resolveAssetUrl(url));
      } catch (_) {
        betTextures[id] = null;
      }
    }
  }

  async function loadMonsterTextures() {
    for (const [floor, url] of Object.entries(MONSTER_IMAGES)) {
      try {
        monsterTextures[floor] = await PIXI.Assets.load(resolveAssetUrl(url));
      } catch (_) {
        monsterTextures[floor] = null;
      }
    }
  }

  async function loadBackdropTexture() {
    try {
      backdropTexture = await PIXI.Assets.load(resolveAssetUrl(BACKDROP_IMAGE));
    } catch (_) {
      backdropTexture = null;
    }
  }

  function generateInternalTextures() {
    for (const bet of Object.values(BETS)) {
      if (!betTextures[bet.id]) betTextures[bet.id] = makeBetTexture(bet);
    }
    for (const [floor, def] of Object.entries(FLOORS)) {
      if (!monsterTextures[floor]) monsterTextures[floor] = makeMonsterTexture(def);
    }
    Object.values(betTextures).forEach((tex) => {
      if (tex && tex.baseTexture) tex.baseTexture.scaleMode = PIXI.SCALE_MODES.LINEAR;
    });
    emberTexture = makeCircleTexture(14, '#ffd76a');
  }

  function loadAudio() {
    manifest.music?.forEach((t) => {
      const a = new Audio(resolveAssetUrl(t.url));
      a.loop = !!t.loop;
      a.volume = t.volume ?? 0.4;
      musicTracks[t.id] = a;
    });
    manifest.sfx?.forEach((s) => {
      const a = new Audio(resolveAssetUrl(s.url));
      a.volume = s.volume ?? 0.6;
      sfxAudio[s.id] = a;
    });
  }

  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function beep(freq = 440, dur = 0.08, type = 'square', vol = 0.045) {
    try {
      ensureAudio();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = vol;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      o.stop(audioCtx.currentTime + dur + 0.02);
    } catch (_) {}
  }

  function fallbackSfx(id) {
    const map = {
      sfx_spin_start: [180, 0.09, 'sawtooth'],
      sfx_reel_stop: [520, 0.04, 'square'],
      sfx_match_pair: [660, 0.08, 'triangle'],
      sfx_match_triple: [880, 0.16, 'triangle'],
      sfx_no_match: [220, 0.05, 'sine'],
      sfx_attack_hit: [140, 0.07, 'square'],
      sfx_shield_block: [300, 0.09, 'triangle'],
      sfx_player_heal: [720, 0.11, 'sine'],
      sfx_player_hit: [110, 0.11, 'sawtooth'],
      sfx_player_death: [70, 0.35, 'sawtooth'],
      sfx_enemy_death: [90, 0.22, 'triangle'],
      sfx_symbol_pick: [620, 0.09, 'sine'],
      sfx_symbol_risky: [420, 0.14, 'sawtooth'],
      sfx_bomb_explode: [80, 0.25, 'sawtooth'],
      sfx_chaos_trigger: [500, 0.20, 'square'],
      sfx_curse_trigger: [160, 0.20, 'sawtooth'],
      sfx_boss_spawn: [100, 0.35, 'sawtooth'],
      sfx_floor_clear: [740, 0.16, 'triangle'],
      sfx_coin: [980, 0.08, 'square'],
      sfx_victory: [900, 0.28, 'triangle'],
    };
    beep(...(map[id] || [440, 0.08, 'sine']));
  }

  function playSfx(id) {
    const a = sfxAudio[id];
    if (a) {
      try {
        const c = a.cloneNode();
        c.play().catch(() => fallbackSfx(id));
      } catch (_) { fallbackSfx(id); }
    } else fallbackSfx(id);
  }

  function switchMusic(id) {
    if (currentMusicId === id) return;
    if (currentMusicId && musicTracks[currentMusicId]) {
      musicTracks[currentMusicId].pause();
      musicTracks[currentMusicId].currentTime = 0;
    }
    currentMusicId = id;
    const t = musicTracks[id];
    if (t) {
      t.currentTime = 0;
      t.play().catch(() => {});
    }
  }

  function musicForFloor(floor) {
    if (floor === 10 || floor === 5) return 'bgm_boss';
    if (floor >= 6) return 'bgm_tension';
    return 'bgm_dungeon';
  }

  function bindGlobalEvents() {
    if (globalEventsBound) return;
    globalEventsBound = true;
    const queueResize = () => requestCanvasResize();
    window.addEventListener('resize', queueResize);
    window.addEventListener('orientationchange', queueResize);
    window.visualViewport?.addEventListener('resize', queueResize);
    document.addEventListener('fullscreenchange', queueResize);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && ui.spinBtn?.visible && !ui.rewardOverlay.visible && !ui.resultOverlay.visible) {
        e.preventDefault();
        spin();
      }
      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && ui.resultOverlay.visible) {
        e.preventDefault();
        resetToBet();
      }
    });
    app.stage.eventMode = 'static';
    app.view.addEventListener('wheel', handleCanvasWheel, { passive: false });
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    if (appHost && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(queueResize);
      resizeObserver.observe(appHost);
      resizeObserver.observe(document.documentElement);
    }
    requestCanvasResize();
  }

  function setupCursorTheme() {
    const rootStyle = getComputedStyle(document.documentElement);
    const defaultCursor = rootStyle.getPropertyValue('--cursor-default').trim() || 'auto';
    const pointerCursor = rootStyle.getPropertyValue('--cursor-pointer').trim() || 'pointer';
    document.documentElement.style.cursor = defaultCursor;
    document.body.style.cursor = defaultCursor;
    app.renderer.events.cursorStyles.default = defaultCursor;
    app.renderer.events.cursorStyles.pointer = pointerCursor;
    app.view.style.cursor = defaultCursor;
  }

  function requestCanvasResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      syncCanvasSize();
    });
  }

  function syncCanvasSize() {
    if (!appHost || !app) return;
    const rect = appHost.getBoundingClientRect();
    const fallbackW = document.documentElement.clientWidth || window.innerWidth || BASE_W;
    const fallbackH = document.documentElement.clientHeight || window.innerHeight || BASE_H;
    const width = Math.max(1, Math.round(rect.width || fallbackW));
    const height = Math.max(1, Math.round(rect.height || fallbackH));
    app.renderer.resolution = Math.min(window.devicePixelRatio || 1, MAX_RENDER_RESOLUTION);
    app.renderer.resize(width, height);
    resizeBackground(width, height);
    resizeViewport(width, height);
  }

  function resizeViewport(screenW, screenH) {
    if (!viewport) return;
    const width = screenW || app.view.clientWidth || app.renderer.width / app.renderer.resolution || BASE_W;
    const height = screenH || app.view.clientHeight || app.renderer.height / app.renderer.resolution || BASE_H;
    const usableW = Math.max(1, width - SAFE_MARGIN_X * 2);
    const usableH = Math.max(1, height - SAFE_MARGIN_Y * 2);
    const scale = Math.min(usableW / BASE_W, usableH / BASE_H);
    viewport.scale.set(scale);
    viewport.x = Math.round((width - BASE_W * scale) / 2);
    viewport.y = Math.round((height - BASE_H * scale) / 2);
  }

  function buildScene() {
    app.stage.removeChildren();
    viewport.removeChildren();
    ui = {};

    buildBackground();
    app.stage.addChild(viewport);

    ui.betScreen = new PIXI.Container();
    ui.battleScreen = new PIXI.Container();
    ui.rewardOverlay = buildRewardOverlay();
    ui.resultOverlay = buildResultOverlay();
    ui.fx = fxLayer = new PIXI.Container();

    viewport.addChild(ui.betScreen, ui.battleScreen, ui.rewardOverlay, ui.resultOverlay, ui.fx);

    buildBetScreen();
    buildBattleScreen();

    ui.rewardOverlay.visible = false;
    ui.resultOverlay.visible = false;
    resizeBackground(app.renderer.width / app.renderer.resolution, app.renderer.height / app.renderer.resolution);
  }

  function buildBackground() {
    bgSprite = new PIXI.Sprite(backdropTexture || makeBackgroundTexture(BASE_W, BASE_H));
    app.stage.addChild(bgSprite);

    bgShade = new PIXI.Graphics();
    app.stage.addChild(bgShade);

    particlesLayer = new PIXI.Container();
    viewport.addChild(particlesLayer);

    const particleList = [];
    for (let i = 0; i < BACKGROUND_PARTICLE_COUNT; i++) {
      const s = new PIXI.Sprite(emberTexture);
      s.anchor.set(0.5);
      s.alpha = 0.12 + Math.random() * 0.4;
      s.scale.set(0.12 + Math.random() * 0.45);
      s.tint = i % 3 === 0 ? THEME.gold : (i % 3 === 1 ? THEME.violet : THEME.blue);
      s.x = Math.random() * BASE_W;
      s.y = Math.random() * BASE_H;
      particlesLayer.addChild(s);
      particleList.push({ s, speed: 0.2 + Math.random() * 0.9, drift: (Math.random() - 0.5) * 0.5, phase: Math.random() * Math.PI * 2 });
    }
    let particleTick = 0;
    app.ticker.add((ticker) => {
      particleTick += 1;
      if (LOW_POWER_MODE && particleTick % 2 !== 0) return;
      const dt = ticker.deltaTime;
      for (const p of particleList) {
        p.phase += 0.01 * dt;
        p.s.y -= p.speed * dt;
        p.s.x += Math.sin(p.phase) * 0.22 + p.drift * dt;
        p.s.alpha = 0.08 + (Math.sin(p.phase) * 0.5 + 0.5) * 0.35;
        if (p.s.y < -10) {
          p.s.y = BASE_H + 10;
          p.s.x = Math.random() * BASE_W;
        }
        if (p.s.x < -10) p.s.x = BASE_W + 10;
        if (p.s.x > BASE_W + 10) p.s.x = -10;
      }
    });
  }

  function resizeBackground(screenW, screenH) {
    if (!bgSprite || !bgShade) return;
    const width = screenW || app.renderer.width / app.renderer.resolution || BASE_W;
    const height = screenH || app.renderer.height / app.renderer.resolution || BASE_H;
    bgSprite.x = 0;
    bgSprite.y = 0;
    bgSprite.width = width;
    bgSprite.height = height;
    bgShade.clear();
    bgShade.beginFill(0x000000, 0.28);
    bgShade.drawRect(0, 0, width, height);
    bgShade.endFill();
    bgShade.beginFill(THEME.violet, 0.07);
    bgShade.drawRect(0, 0, width, height);
    bgShade.endFill();
  }

  function buildBetScreen() {
    const c = ui.betScreen;

    const title = createText('SLOT CRAWL', 68, THEME.goldBright, { weight: '900', letterSpacing: 5, drop: true });
    title.anchor.set(0.5, 0);
    title.x = BASE_W / 2;
    title.y = 40;

    const sub = createText('Собери свою сборку барабанов, спустись как можно глубже и забери банк вовремя.', 22, THEME.ink, { align: 'center', width: 980 });
    sub.anchor.set(0.5, 0);
    sub.x = BASE_W / 2;
    sub.y = 112;
    sub.alpha = 0.92;

    const heroPanel = createPanel(500, 610);
    heroPanel.x = 70;
    heroPanel.y = 180;
    c.addChild(heroPanel);

    const heroGlow = new PIXI.Graphics();
    heroGlow.beginFill(THEME.violet, 0.06);
    heroGlow.drawCircle(250, 248, 112);
    heroGlow.endFill();
    heroGlow.beginFill(THEME.gold, 0.05);
    heroGlow.drawCircle(250, 248, 86);
    heroGlow.endFill();
    heroGlow.lineStyle(2, THEME.goldBright, 0.14);
    heroGlow.drawCircle(250, 248, 98);
    heroGlow.lineStyle(1, THEME.violet, 0.18);
    heroGlow.drawCircle(250, 248, 120);
    heroPanel.addChild(heroGlow);

    const heroOver = createText('Выбор сложности', 18, THEME.muted, { weight: '800' });
    heroOver.x = 36;
    heroOver.y = 28;
    heroPanel.addChild(heroOver);

    const heroTitle = createText('Выберите ставку', 40, THEME.ink, { weight: '900', width: 420 });
    heroTitle.x = 34;
    heroTitle.y = 54;
    heroPanel.addChild(heroTitle);

    const heroText = createText('Каждая ставка меняет темп забега, запас прочности и общую жёсткость пути к Личу.', 20, THEME.muted, { width: 420, lineHeight: 28 });
    heroText.x = 36;
    heroText.y = 108;
    heroPanel.addChild(heroText);

    ui.betHeroMedal = new PIXI.Sprite(betTextures[selectedBet]);
    ui.betHeroMedal.anchor.set(0.5);
    ui.betHeroMedal.x = 250;
    ui.betHeroMedal.y = 246;
    fitSprite(ui.betHeroMedal, 150, 150);
    heroPanel.addChild(ui.betHeroMedal);

    ui.betHeroName = createText('', 32, THEME.goldBright, { weight: '900', align: 'center', width: 420 });
    ui.betHeroName.anchor.set(0.5, 0);
    ui.betHeroName.x = 250;
    ui.betHeroName.y = 352;
    heroPanel.addChild(ui.betHeroName);

    ui.betHeroMult = createText('', 17, THEME.ink, { weight: '800', align: 'center', width: 420, lineHeight: 20 });
    ui.betHeroMult.anchor.set(0.5, 0);
    ui.betHeroMult.x = 250;
    ui.betHeroMult.y = 394;
    heroPanel.addChild(ui.betHeroMult);

    const betDescFrame = createInset(430, 112, 0x1a0e2b);
    betDescFrame.x = 35;
    betDescFrame.y = 442;
    heroPanel.addChild(betDescFrame);
    ui.betHeroBullets = [];
    for (let i = 0; i < 3; i++) {
      const row = createText('', 17, THEME.ink, { width: 380, lineHeight: 23 });
      row.x = 18;
      row.y = 16 + i * 28;
      betDescFrame.addChild(row);
      ui.betHeroBullets.push(row);
    }

    ui.startRunBtn = makeButton({ label: 'НАЧАТЬ ЗАБЕГ', subLabel: 'Войти в подземелье', width: 430, height: 78, primary: true, onPress: startRun });
    ui.startRunBtn.x = 35;
    ui.startRunBtn.y = 560;
    heroPanel.addChild(ui.startRunBtn);

    const gridPanel = createPanel(890, 610, THEME.panel2);
    gridPanel.x = 610;
    gridPanel.y = 180;
    c.addChild(gridPanel);

    const gridGlow = new PIXI.Graphics();
    gridGlow.beginFill(THEME.violet, 0.045);
    gridGlow.drawRoundedRect(24, 118, 842, 454, 24);
    gridGlow.endFill();
    gridGlow.lineStyle(1, THEME.goldBright, 0.08);
    gridGlow.drawRoundedRect(24, 118, 842, 454, 24);
    gridPanel.addChild(gridGlow);

    const gridTitle = createText('Доступные ставки', 34, THEME.ink, { weight: '900' });
    gridTitle.x = 34;
    gridTitle.y = 28;
    gridPanel.addChild(gridTitle);

    const gridSub = createText('Медь прощает ошибки, Серебро держит ритм, Золото давит, а Кристалл почти не оставляет права на промах.', 18, THEME.muted, { width: 780, lineHeight: 24 });
    gridSub.x = 36;
    gridSub.y = 72;
    gridPanel.addChild(gridSub);

    ui.betCards = [];
    const betIds = Object.keys(BETS);
    betIds.forEach((id, idx) => {
      const bet = BETS[id];
      const card = makeBetCard(bet, 392, 214);
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      card.x = 34 + col * 430;
      card.y = 128 + row * 222;
      card.onPress = () => {
        selectedBet = bet.id;
        renderBetSelection();
      };
      gridPanel.addChild(card);
      ui.betCards.push(card);
    });

    ui.betSelectedText = createText('Выбранная ставка отобразится слева.', 18, THEME.muted, { align: 'center', width: 860 });
    ui.betSelectedText.anchor.set(0.5, 0);
    ui.betSelectedText.x = 445;
    ui.betSelectedText.y = 580;
    gridPanel.addChild(ui.betSelectedText);

    c.addChild(title, sub);
  }

  function buildBattleScreen() {
    const c = ui.battleScreen;

    const title = createText('Slot Crawl', 32, THEME.goldBright, { weight: '800', letterSpacing: 2, drop: true });
    title.x = 40;
    title.y = 24;
    c.addChild(title);

    const top = new PIXI.Container();
    top.y = 72;
    c.addChild(top);

    const hpPanel = createPanel(420, 84); hpPanel.x = 30; hpPanel.y = 0;
    const floorPanel = createPanel(320, 84); floorPanel.x = 480; floorPanel.y = 0;
    const scorePanel = createPanel(750, 84); scorePanel.x = 820; scorePanel.y = 0;
    top.addChild(hpPanel, floorPanel, scorePanel);

    ui.hpText = createText('', 26, THEME.ink, { weight: '800' }); ui.hpText.x = 22; ui.hpText.y = 16; hpPanel.addChild(ui.hpText);
    ui.blockText = createText('', 20, THEME.blue, { weight: '700' }); ui.blockText.x = 22; ui.blockText.y = 46; hpPanel.addChild(ui.blockText);
    ui.playerBar = createBar(150, 14, 0x0b0912, 0x2bdc7b); ui.playerBar.container.x = 246; ui.playerBar.container.y = 28; hpPanel.addChild(ui.playerBar.container);

    ui.floorText = createText('', 28, THEME.ink, { weight: '800', align: 'center', width: 280 }); ui.floorText.x = 20; ui.floorText.y = 14; floorPanel.addChild(ui.floorText);
    ui.betText = createText('', 18, THEME.goldBright, { weight: '700', align: 'center', width: 280 }); ui.betText.x = 20; ui.betText.y = 46; floorPanel.addChild(ui.betText);

    ui.scoreText = createText('', 32, THEME.goldBright, { weight: '900' }); ui.scoreText.x = 104; ui.scoreText.y = 14; scorePanel.addChild(ui.scoreText);
    const bankLabel = createText('Банк', 16, THEME.muted, { weight: '700' }); bankLabel.x = 22; bankLabel.y = 23; scorePanel.addChild(bankLabel);
    ui.riskText = createText('', 22, THEME.violet, { weight: '800' }); ui.riskText.x = 418; ui.riskText.y = 20; scorePanel.addChild(ui.riskText);
    const riskLabel = createText('Риск сборки', 16, THEME.muted, { weight: '700' }); riskLabel.x = 304; riskLabel.y = 24; scorePanel.addChild(riskLabel);
    ui.statusMini = createText(IS_TOUCH_DEVICE ? 'Tap — spin' : 'Space — spin', 16, THEME.muted, { weight: '700' }); ui.statusMini.x = 580; ui.statusMini.y = 24; scorePanel.addChild(ui.statusMini);

    const leftX = 30, centerX = 410, rightX = 1200, panelsY = 184;
    const left = createPanel(350, 686); left.x = leftX; left.y = panelsY; c.addChild(left);
    const center = createPanel(760, 686); center.x = centerX; center.y = panelsY; c.addChild(center);
    const right = createPanel(370, 686); right.x = rightX; right.y = panelsY; c.addChild(right);

    const enemyTitle = createText('Противник', 26, THEME.ink, { weight: '800' }); enemyTitle.x = 26; enemyTitle.y = 22; left.addChild(enemyTitle);
    ui.enemySpriteHolder = new PIXI.Container(); ui.enemySpriteHolder.x = 175; ui.enemySpriteHolder.y = 220; left.addChild(ui.enemySpriteHolder);
    ui.enemySprite = new PIXI.Sprite();
    ui.enemySprite.anchor.set(0.5);
    ui.enemySpriteHolder.addChild(ui.enemySprite);
    ui.enemyAuraRing = new PIXI.Graphics(); left.addChild(ui.enemyAuraRing);
    ui.enemyName = createText('', 28, THEME.goldBright, { weight: '800', align: 'center', width: 300 }); ui.enemyName.anchor.set(0.5, 0); ui.enemyName.x = 175; ui.enemyName.y = 338; left.addChild(ui.enemyName);
    ui.bossPhase = createText('', 18, THEME.red, { weight: '800', align: 'center', width: 300 }); ui.bossPhase.anchor.set(0.5, 0); ui.bossPhase.x = 175; ui.bossPhase.y = 372; left.addChild(ui.bossPhase);
    ui.enemyTrait = createText('', 17, THEME.muted, { align: 'center', width: 292, lineHeight: 22 }); ui.enemyTrait.anchor.set(0.5, 0); ui.enemyTrait.x = 175; ui.enemyTrait.y = 402; left.addChild(ui.enemyTrait);
    ui.enemyBar = createBar(292, 16, 0x0b0912, 0xff5b70); ui.enemyBar.container.x = 29; ui.enemyBar.container.y = 492; left.addChild(ui.enemyBar.container);
    ui.enemyHpText = createText('', 17, THEME.ink, { weight: '700', align: 'center', width: 292 }); ui.enemyHpText.x = 29; ui.enemyHpText.y = 516; left.addChild(ui.enemyHpText);

    const nextPanel = createInset(294, 112); nextPanel.x = 28; nextPanel.y = 548; left.addChild(nextPanel);
    const nextTitle = createText('Следующий ход врага', 17, THEME.muted, { weight: '700' }); nextTitle.x = 16; nextTitle.y = 12; nextPanel.addChild(nextTitle);
    ui.enemyNextAction = createText('', 20, THEME.goldBright, { weight: '800', width: 260, lineHeight: 25 }); ui.enemyNextAction.x = 16; ui.enemyNextAction.y = 38; nextPanel.addChild(ui.enemyNextAction);

    const futureTitle = createText('Предвидение', 21, THEME.ink, { weight: '800' }); futureTitle.x = 28; futureTitle.y = 20; center.addChild(futureTitle);
    ui.futurePanel = createInset(704, 84); ui.futurePanel.x = 28; ui.futurePanel.y = 54; center.addChild(ui.futurePanel);
    ui.futureText = createText('Пока пусто. Символ глаза покажет будущие спины.', 16, THEME.muted, { width: 670, lineHeight: 20 }); ui.futureText.x = 16; ui.futureText.y = 12; ui.futurePanel.addChild(ui.futureText);
    ui.futureIcons = new PIXI.Container(); ui.futureIcons.x = 16; ui.futureIcons.y = 44; ui.futurePanel.addChild(ui.futureIcons);

    ui.reels = [];
    const reelXs = [86, 286, 486];
    reelXs.forEach((x) => {
      const reel = createReel();
      reel.container.x = x;
      reel.container.y = 164;
      center.addChild(reel.container);
      ui.reels.push(reel);
    });

    ui.spinBtn = makeButton({ label: 'S P I N', subLabel: 'Крутить барабаны', width: 320, height: 78, primary: true, onPress: spin });
    ui.spinBtn.x = 220;
    ui.spinBtn.y = 406;
    center.addChild(ui.spinBtn);

    ui.poolCards = [];
    [0, 1, 2].forEach((idx) => {
      const panel = createInset(220, 136, idx === 1 ? THEME.panel3 : THEME.panel2);
      panel.x = 28 + idx * 242;
      panel.y = 514;
      center.addChild(panel);
      const titleText = createText(`Барабан ${idx + 1}`, 19, THEME.ink, { weight: '800' }); titleText.x = 14; titleText.y = 10; panel.addChild(titleText);
      const countText = createText('', 14, THEME.muted, { weight: '700' }); countText.x = 146; countText.y = 14; panel.addChild(countText);
      const icons = new PIXI.Container(); icons.x = 14; icons.y = 42; panel.addChild(icons);
      const iconSlots = [];
      for (let i = 0; i < POOL_ICON_LIMIT; i++) {
        const holder = new PIXI.Graphics();
        holder.beginFill(0xffffff, 0.05);
        holder.lineStyle(1, 0xffffff, 0.07);
        holder.drawRoundedRect(0, 0, 32, 32, 10);
        holder.endFill();
        holder.x = (i % 4) * 46;
        holder.y = Math.floor(i / 4) * 34;
        holder.visible = false;
        const spr = createSymbolSprite('blade', 24);
        spr.x = 16;
        spr.y = 16;
        holder.addChild(spr);
        icons.addChild(holder);
        iconSlots.push({ holder, spr });
      }
      const moreText = createText('', 14, THEME.goldBright, { weight: '900' });
      moreText.x = 162; moreText.y = 90; moreText.visible = false; icons.addChild(moreText);
      ui.poolCards.push({ panel, titleText, countText, icons, iconSlots, moreText });
    });

    const actionTitle = createText('Ход', 26, THEME.ink, { weight: '800' }); actionTitle.x = 24; actionTitle.y = 22; right.addChild(actionTitle);
    ui.actionBox = createInset(320, 108); ui.actionBox.x = 24; ui.actionBox.y = 58; right.addChild(ui.actionBox);
    ui.actionTitle = createText('Готов к спину', 24, THEME.goldBright, { weight: '900', width: 284, lineHeight: 28 }); ui.actionTitle.x = 16; ui.actionTitle.y = 14; ui.actionBox.addChild(ui.actionTitle);
    ui.actionDetail = createText('Результат хода появится здесь.', 16, THEME.ink, { width: 284, lineHeight: 20 }); ui.actionDetail.x = 16; ui.actionDetail.y = 52; ui.actionBox.addChild(ui.actionDetail);

    const logWrap = createInset(320, 238); logWrap.x = 24; logWrap.y = 184; right.addChild(logWrap);
    const logTitle = createText('Боевой журнал', 19, THEME.ink, { weight: '800' }); logTitle.x = 16; logTitle.y = 12; logWrap.addChild(logTitle);
    const logHint = createText('Колёсико мыши — прокрутка', 11, THEME.muted, { weight: '700' }); logHint.x = 16; logHint.y = 34; logWrap.addChild(logHint);
    ui.logViewport = new PIXI.Container();
    ui.logViewport.x = 14;
    ui.logViewport.y = 58;
    ui.logHitRect = { x: rightX + 24 + 14, y: panelsY + 184 + 58, w: 288, h: 156 };
    logWrap.addChild(ui.logViewport);
    ui.logContent = new PIXI.Container();
    ui.logViewport.addChild(ui.logContent);
    ui.logMask = new PIXI.Graphics();
    ui.logMask.beginFill(0xffffff);
    ui.logMask.drawRoundedRect(0, 0, 288, 156, 12);
    ui.logMask.endFill();
    ui.logViewport.addChild(ui.logMask);
    ui.logContent.mask = ui.logMask;
    ui.logTexts = [];
    for (let i = 0; i < LOG_VISIBLE_ROWS; i++) {
      const txt = createText('', 13, THEME.ink, { lineHeight: 16 });
      txt.x = 0;
      txt.y = i * 22;
      txt.alpha = 0.98 - i * 0.07;
      ui.logContent.addChild(txt);
      ui.logTexts.push(txt);
    }
    ui.logShadowTop = new PIXI.Graphics();
    ui.logShadowTop.beginFill(0x12091f, 0.46); ui.logShadowTop.drawRect(0, 0, 288, 10); ui.logShadowTop.endFill(); ui.logShadowTop.visible = false; ui.logViewport.addChild(ui.logShadowTop);
    ui.logShadowBottom = new PIXI.Graphics();
    ui.logShadowBottom.beginFill(0x12091f, 0.46); ui.logShadowBottom.drawRect(0, 146, 288, 10); ui.logShadowBottom.endFill(); ui.logShadowBottom.visible = false; ui.logViewport.addChild(ui.logShadowBottom);
    ui.logUp = createText('▲', 13, THEME.goldBright, { weight: '900' }); ui.logUp.x = 284; ui.logUp.y = 8; ui.logUp.anchor.set(1, 0); ui.logViewport.addChild(ui.logUp);
    ui.logDown = createText('▼', 13, THEME.goldBright, { weight: '900' }); ui.logDown.x = 284; ui.logDown.y = 136; ui.logDown.anchor.set(1, 0); ui.logViewport.addChild(ui.logDown);

    const guideWrap = createInset(320, 214); guideWrap.x = 24; guideWrap.y = 442; right.addChild(guideWrap);
    const guideTitle = createText('Символы', 21, THEME.ink, { weight: '800' }); guideTitle.x = 16; guideTitle.y = 12; guideWrap.addChild(guideTitle);
    ui.guideRows = [];
    Object.keys(SYMBOLS).forEach((id, idx) => {
      const row = new PIXI.Container();
      row.x = 14;
      row.y = 42 + idx * 15;
      const dot = createSymbolSprite(id, 14); dot.x = 8; dot.y = 7; row.addChild(dot);
      const line = createText(`${SYMBOLS[id].name} — ${SYMBOLS[id].short}`, 11, idx < 5 ? THEME.ink : (idx < 8 ? THEME.goldBright : 0xffa6bd), { lineHeight: 12 });
      line.x = 20;
      line.y = 0;
      row.addChild(line);
      guideWrap.addChild(row);
      ui.guideRows.push(row);
    });

    setAction('Готов к спину', 'Результат хода появится здесь.', false);
  }

  function buildRewardOverlay() {
    const overlay = createModalOverlay();
    const panel = createPanel(1180, 704); panel.x = 210; panel.y = 98; overlay.addChild(panel);

    const title = createText('Выбери символ', 42, THEME.goldBright, { weight: '900' }); title.x = 50; title.y = 28; panel.addChild(title);
    const subtitle = createText('', 20, THEME.ink, { width: 1080, lineHeight: 26 }); subtitle.x = 52; subtitle.y = 84; panel.addChild(subtitle);

    const offerWrap = new PIXI.Container(); offerWrap.x = 52; offerWrap.y = 160; panel.addChild(offerWrap);
    const offers = [];
    for (let i = 0; i < 3; i++) {
      const card = makeRewardCard(330, 236);
      card.x = i * 348;
      offerWrap.addChild(card);
      offers.push(card);
    }

    const reelsTitle = createText('Куда добавить символ?', 26, THEME.ink, { weight: '800' }); reelsTitle.x = 52; reelsTitle.y = 418; panel.addChild(reelsTitle);
    const reelWrap = new PIXI.Container(); reelWrap.x = 52; reelWrap.y = 458; panel.addChild(reelWrap);
    const reelCards = [];
    for (let i = 0; i < 3; i++) {
      const card = makeReelPickCard(330, 92);
      card.x = i * 348;
      reelWrap.addChild(card);
      reelCards.push(card);
    }

    const exitBtn = makeButton({ label: 'Забрать банк', subLabel: 'Выйти из подземелья', width: 300, height: 78, danger: true, onPress: () => endRun('exit') });
    exitBtn.x = 288;
    exitBtn.y = 602;
    panel.addChild(exitBtn);

    const continueBtn = makeButton({ label: 'Следующий этаж', subLabel: 'Новая схватка', width: 300, height: 78, primary: true, onPress: nextFloor });
    continueBtn.x = 592;
    continueBtn.y = 602;
    panel.addChild(continueBtn);

    overlay.panel = panel;
    overlay.title = title;
    overlay.subtitle = subtitle;
    overlay.offerCards = offers;
    overlay.reelCards = reelCards;
    overlay.continueBtn = continueBtn;
    overlay.exitBtn = exitBtn;
    return overlay;
  }

  function buildResultOverlay() {
    const overlay = createModalOverlay();
    const panel = createPanel(920, 560); panel.x = 340; panel.y = 170; overlay.addChild(panel);

    const title = createText('', 50, THEME.goldBright, { weight: '900', align: 'center', width: 820 });
    title.anchor.set(0.5, 0);
    title.x = 460;
    title.y = 36;
    panel.addChild(title);

    const statsWrap = createInset(760, 272); statsWrap.x = 80; statsWrap.y = 132; panel.addChild(statsWrap);
    const labels = ['Этаж достигнут', 'Очки', 'Ставка', 'Банк / риск', 'Прогресс', '+ Рейтинг'];
    const rows = [];
    labels.forEach((label, idx) => {
      const y = 20 + idx * 40;
      const l = createText(label, 22, idx === labels.length - 1 ? THEME.goldBright : THEME.muted, { weight: '700' });
      l.x = 18; l.y = y; statsWrap.addChild(l);
      const v = createText('', 24, THEME.ink, { weight: '800', align: 'right', width: 360 });
      v.x = 380; v.y = y; statsWrap.addChild(v);
      rows.push(v);
    });

    const submitStatus = createText('', 18, THEME.muted, { align: 'center', width: 760 });
    submitStatus.anchor.set(0.5, 0);
    submitStatus.x = 460;
    submitStatus.y = 420;
    panel.addChild(submitStatus);

    const newRunBtn = makeButton({ label: 'НОВЫЙ ЗАБЕГ', subLabel: 'Ещё один спуск', width: 320, height: 84, primary: true, onPress: resetToBet });
    newRunBtn.x = 300;
    newRunBtn.y = 455;
    panel.addChild(newRunBtn);

    overlay.panel = panel;
    overlay.title = title;
    overlay.rows = rows;
    overlay.submitStatus = submitStatus;
    overlay.newRunBtn = newRunBtn;
    return overlay;
  }

  function showBetScreen() {
    ui.betScreen.visible = true;
    ui.battleScreen.visible = false;
    ui.rewardOverlay.visible = false;
    ui.resultOverlay.visible = false;
  }

  function showBattleScreen() {
    ui.betScreen.visible = false;
    ui.battleScreen.visible = true;
    ui.rewardOverlay.visible = false;
    ui.resultOverlay.visible = false;
  }

  function resetToBet() {
    _pf_resultSubmitted = false;
    _pf_startTime = Date.now();
    selectedRewardSymbol = null;
    selectedRewardReel = null;
    spinLock = false;
    state = null;
    switchMusic('bgm_dungeon');
    showBetScreen();
    renderBetSelection();
  }

  function renderBetSelection() {
    ui.betCards.forEach((card) => card.setSelected(card.bet.id === selectedBet));
    const b = BETS[selectedBet];
    if (ui.betHeroMedal) {
      ui.betHeroMedal.texture = betTextures[b.id];
      fitSprite(ui.betHeroMedal, 150, 150);
      pulse(ui.betHeroMedal, 1.02, 180);
    }
    if (ui.betHeroName) ui.betHeroName.text = b.name;
    if (ui.betHeroMult) ui.betHeroMult.text = `Рейтинг ×${b.ratingMult.toFixed(1)} · старт HP ${b.startHP}`;
    if (ui.betHeroBullets?.length) {
      ui.betHeroBullets[0].text = `• ${b.desc[0]}`;
      ui.betHeroBullets[1].text = `• ${b.desc[1]}`;
      ui.betHeroBullets[2].text = `• ${b.desc[2]}`;
    }
    if (ui.betSelectedText) ui.betSelectedText.text = `Сейчас выбрано: ${b.name}`;
  }

  function startRun() {
    ensureAudio();
    _pf_startTime = Date.now();
    spinLock = false;
    const b = BETS[selectedBet];
    state = {
      config: { betLevel: b.id, betMultiplier: b.ratingMult, hpMult: b.hpMult },
      currentFloor: 1,
      playerHP: b.startHP,
      playerMaxHP: b.startHP,
      hpCap: 8,
      enemyHP: 0,
      enemyMaxHP: 0,
      reels: [
        { pool: [...START_POOL], current: 'blade' },
        { pool: [...START_POOL], current: 'blade' },
        { pool: [...START_POOL], current: 'shield' },
      ],
      score: 0,
      spinsCount: 0,
      block: 0,
      freeNextSpin: false,
      precogQueue: [],
      floorSpin: 0,
      enemyFlags: {},
      lastReadyAt: Date.now(),
      runEnded: false,
      log: [],
      logScroll: 0,
      lastAction: { title: 'Забег начался', detail: 'Нажми SPIN — каждый результат даёт эффект.', bad: false },
    };
    setupFloor(1);
    showBattleScreen();
    pushLog('Забег начался. Собирай слоты и дожми Лича.');
    setAction('Готов к спину', 'Каждый результат даст эффект.', false);
    render();
  }

  function setupFloor(floor) {
    state.currentFloor = floor;
    state.floorSpin = 0;
    state.block = 0;
    state.enemyFlags = { bossPhase: 0 };
    state.freeNextSpin = false;
    state.precogQueue = [];
    const fl = FLOORS[floor];
    if (fl.boss) {
      state.bossPhases = fl.phases.map((h) => Math.ceil(h * state.config.hpMult));
      state.enemyMaxHP = state.bossPhases[0];
      state.enemyHP = state.enemyMaxHP;
      playSfx('sfx_boss_spawn');
    } else {
      state.enemyMaxHP = Math.ceil(fl.hp * state.config.hpMult);
      state.enemyHP = state.enemyMaxHP;
    }
    switchMusic(musicForFloor(floor));
  }

  function render() {
    if (!state) return;
    const fl = FLOORS[state.currentFloor];
    const bet = BETS[state.config.betLevel];

    ui.hpText.text = `${'♥'.repeat(Math.max(0, state.playerHP))}${'♡'.repeat(Math.max(0, state.playerMaxHP - state.playerHP))}`;
    ui.blockText.text = state.block > 0 ? `Блок: ${state.block}` : 'Блок: 0';
    ui.playerBar.set(state.playerHP / Math.max(1, state.playerMaxHP));
    ui.floorText.text = `Этаж ${state.currentFloor}/10`;
    ui.betText.text = `${bet.name} ×${bet.ratingMult.toFixed(1)}`;
    ui.scoreText.text = fmt(state.score);
    ui.riskText.text = `×${calcRiskBonus().toFixed(1)}`;
    ui.statusMini.text = state.freeNextSpin ? 'Бесплатный спин готов' : (IS_TOUCH_DEVICE ? 'Tap — spin' : 'Space — spin');
    ui.statusMini.style.fill = state.freeNextSpin ? '#9dffb6' : '#cbc0de';

    if (ui.enemySprite.texture !== monsterTextures[state.currentFloor]) {
      ui.enemySprite.texture = monsterTextures[state.currentFloor];
      fitSprite(ui.enemySprite, 220, 220);
    }

    ui.enemyName.text = clipText(fl.name, 28);
    ui.enemyTrait.text = clipText(fl.trait, 64);
    ui.enemyBar.set(state.enemyHP / Math.max(1, state.enemyMaxHP));
    ui.enemyHpText.text = `${Math.max(0, state.enemyHP)} / ${state.enemyMaxHP} HP`;
    ui.bossPhase.text = fl.boss ? `Фаза ${state.enemyFlags.bossPhase + 1} / 3` : '';

    drawAuraRing(ui.enemyAuraRing, 175, 218, 122, fl.aura, fl.aura2);

    ui.reels.forEach((reel, i) => reel.setStatic(state.reels[i].current));
    renderEnemyNextAction();
    renderFuture();
    renderPools();
    renderLog();
    setAction(state.lastAction.title, state.lastAction.detail, state.lastAction.bad);
    ui.spinBtn.setDisabled(spinLock || state.runEnded || ui.rewardOverlay.visible || ui.resultOverlay.visible);
  }

  function renderEnemyNextAction() {
    ui.enemyNextAction.text = enemyActionText(state.floorSpin + 1);
  }

  function renderFuture() {
    ui.futureIcons.removeChildren();
    if (!state.precogQueue.length) {
      ui.futureText.text = '👁️ Пока пусто. Символ глаз покажет будущие спины.';
      return;
    }
    ui.futureText.text = `Показано спинов: ${state.precogQueue.length}`;
    state.precogQueue.forEach((result, idx) => {
      const chip = createMiniFutureChip(idx + 1, result);
      chip.x = idx * 216;
      chip.y = 0;
      ui.futureIcons.addChild(chip);
    });
  }

  function renderPools() {
    ui.poolCards.forEach((card, idx) => {
      const pool = state.reels[idx].pool;
      card.countText.text = `${pool.length} симв.`;
      card.iconSlots.forEach((slot, i) => {
        const id = pool[i];
        slot.holder.visible = !!id;
        if (!id) return;
        if (slot.spr.texture !== symbolTexture(id)) {
          slot.spr.texture = symbolTexture(id);
          fitSprite(slot.spr, 24, 24);
          slot.spr.x = 16;
          slot.spr.y = 16;
        }
      });
      if (pool.length > POOL_ICON_LIMIT) {
        card.moreText.text = `+${pool.length - POOL_ICON_LIMIT}`;
        card.moreText.visible = true;
      } else {
        card.moreText.visible = false;
      }
    });
  }

  function renderLog() {
    const ordered = [...state.log].reverse();
    const maxScroll = Math.max(0, ordered.length - LOG_VISIBLE_ROWS);
    state.logScroll = clamp(state.logScroll || 0, 0, maxScroll);
    const lines = ordered.slice(state.logScroll, state.logScroll + LOG_VISIBLE_ROWS);
    ui.logTexts.forEach((txt, idx) => {
      txt.text = clipText(lines[idx] || '', 34);
    });
    if (ui.logShadowTop) ui.logShadowTop.visible = state.logScroll > 0;
    if (ui.logShadowBottom) ui.logShadowBottom.visible = state.logScroll < maxScroll;
    if (ui.logUp) ui.logUp.visible = state.logScroll > 0;
    if (ui.logDown) ui.logDown.visible = state.logScroll < maxScroll;
  }

  function pushLog(text) {
    if (!state) return;
    state.log.push(`• ${text}`);
    if (state.log.length > 80) state.log.shift();
    state.logScroll = 0;
    if (ui.logTexts) renderLog();
  }

  function setAction(title, detail = '', bad = false) {
    if (state) state.lastAction = { title, detail, bad };
    if (!ui.actionTitle) return;
    ui.actionTitle.text = clipText(title, 26);
    ui.actionDetail.text = clipText(detail, 80);
    ui.actionTitle.style.fill = bad ? '#ff98ab' : '#ffecae';
    pulse(ui.actionBox, 1.03, 160);
  }

  function enemyBlockEvery() {
    const fl = FLOORS[state.currentFloor];
    if (state.currentFloor === 10 && state.enemyFlags?.bossPhase === 1) return 4;
    return fl.blockEvery || 0;
  }

  function enemyBlocksOnTurn(turn = state.floorSpin) {
    const n = enemyBlockEvery();
    return n > 0 && turn > 0 && turn % n === 0;
  }

  function enemyDamageForTurn(turn = state.floorSpin) {
    const fl = FLOORS[state.currentFloor];
    let dmg = fl.boss ? 2 + state.enemyFlags.bossPhase : fl.dmg;
    if (state.currentFloor === 3) dmg += Math.floor(turn / 3);
    if (state.currentFloor === 9 && turn === 1) dmg *= 2;
    return dmg;
  }

  function enemySpecialText(turn = state.floorSpin + 1) {
    const parts = [];
    if (enemyBlocksOnTurn(turn)) parts.push('БЛОК');
    if (state.currentFloor === 3 && Math.floor(turn / 3) > 0) parts.push(`ЯД +${Math.floor(turn / 3)}`);
    if (state.currentFloor === 5 && turn % 3 === 0) parts.push('РЕГЕН +2');
    if (state.currentFloor === 6 && turn % 4 === 0) parts.push('ПРОКЛЯТИЕ');
    if (state.currentFloor === 9 && turn === 1) parts.push('ЗАСАДА ×2');
    if (state.currentFloor === 10 && state.enemyFlags?.bossPhase === 2 && turn % 3 === 0) parts.push('ПРОКЛЯТИЕ + РЕГЕН');
    return parts;
  }

  function enemyActionText(turn = state.floorSpin + 1) {
    const parts = enemySpecialText(turn);
    const base = `${parts.length ? parts.join(' + ') + ' + ' : ''}⚔ ${enemyDamageForTurn(turn)} урона`;
    return base;
  }

  function getMatchType(result) {
    const [a, b, c] = result;
    if (a === b && b === c) return 'triple';
    if (a === b || a === c || b === c) return 'pair';
    return 'none';
  }

  function matchingSymbol(result) {
    const [a, b, c] = result;
    if (a === b || a === c) return a;
    if (b === c) return b;
    return null;
  }

  async function spin() {
    if (spinLock || !state || state.runEnded || ui.rewardOverlay.visible || ui.resultOverlay.visible) return;
    ensureAudio();
    spinLock = true;
    ui.spinBtn.setDisabled(true);

    playSfx('sfx_spin_start');
    state.spinsCount += 1;
    state.floorSpin += 1;
    const result = state.precogQueue.length ? state.precogQueue.shift() : state.reels.map((r) => pick(r.pool));

    const spinPromises = ui.reels.map((reel, i) => reel.spinTo(result[i], state.reels[i].pool, 900 + i * 230));
    await Promise.all(spinPromises);
    result.forEach((id, i) => { state.reels[i].current = id; });
    result.forEach((_, i) => setTimeout(() => playSfx('sfx_reel_stop'), i * 80));

    await sleep(130);
    pushLog(`Спин ${state.floorSpin}: ${result.map(symbolEmoji).join(' ')}`);

    if (state.block > 0) pushLog(`Активный щит: ${state.block}.`);
    if (Date.now() - state.lastReadyAt < 3000) {
      state.score += 10;
      pushLog('Бонус скорости: +10 очков.');
    }

    const matchType = getMatchType(result);
    if (matchType === 'triple') {
      state.score += 30;
      playSfx('sfx_match_triple');
      ui.reels.forEach((reel) => reel.flash(THEME.gold));
      setAction('Тройка!', `${result.map(symbolEmoji).join(' ')} · +30 очков`, false);
      pushLog('Тройка! +30 очков.');
    } else if (matchType === 'pair') {
      playSfx('sfx_match_pair');
      ui.reels.forEach((reel, i) => { if (result[i] === matchingSymbol(result)) reel.flash(THEME.blue); });
      setAction('Пара!', `${result.map(symbolEmoji).join(' ')} · парный эффект`, false);
      pushLog('Пара символов — сильный эффект.');
    } else {
      playSfx('sfx_no_match');
      setAction('Одиночные эффекты', `${result.map(symbolEmoji).join(' ')} · каждый символ отдельно`, false);
      pushLog('Совпадений нет — все символы срабатывают поодиночке.');
    }

    await applySpinResult(result, matchType);
    render();

    if (state.playerHP <= 0) {
      pushLog('HP игрока упало до нуля.');
      spinLock = false;
      await endRun('death');
      return;
    }

    if (state.enemyHP <= 0) {
      await enemyDefeated();
      return;
    }

    if (!state.freeNextSpin) {
      await sleep(260);
      enemyAttack();
    } else {
      state.freeNextSpin = false;
      setAction('Бесплатный спин', 'Враг пропускает ответ.', false);
      pushLog('Враг пропускает ответ — бесплатный спин.');
    }

    render();
    if (state.playerHP <= 0) {
      spinLock = false;
      await endRun('death');
      return;
    }

    state.lastReadyAt = Date.now();
    spinLock = false;
    ui.spinBtn.setDisabled(false);
    render();
  }

  async function applySpinResult(result, matchType) {
    let off = -1;
    if ((state.currentFloor === 6 && state.floorSpin % 4 === 0) || (state.currentFloor === 10 && state.enemyFlags.bossPhase === 2 && state.floorSpin % 3 === 0)) {
      off = 0;
      pushLog(`Проклятие отключает ${symbolEmoji(result[0])}.`);
      setAction('Проклятие', `Первый символ на спине отключён: ${symbolEmoji(result[0])}`, true);
    }

    if (matchType === 'triple') {
      if (off >= 0) await applySymbol(result[0], 'pair');
      else await applySymbol(result[0], 'triple');
    } else if (matchType === 'pair') {
      const paired = matchingSymbol(result);
      const pairIdx = result.map((x, i) => x === paired ? i : -1).filter((i) => i >= 0);
      const active = pairIdx.filter((i) => i !== off);
      const single = [0, 1, 2].find((i) => !pairIdx.includes(i));
      if (active.length >= 2) await applySymbol(paired, 'pair');
      else if (active.length === 1) await applySymbol(paired, 'single');
      if (single !== undefined && single !== off) await applySymbol(result[single], 'single');
    } else {
      for (let i = 0; i < 3; i++) if (i !== off) await applySymbol(result[i], 'single');
    }
    removeUsedCurses(result);
  }

  function powerLabel(power) {
    return power === 'triple' ? 'Тройка' : power === 'pair' ? 'Пара' : 'Одиночный';
  }

  async function applySymbol(id, power) {
    const label = `${powerLabel(power)} ${SYMBOLS[id].name}`;
    switch (id) {
      case 'blade': damageEnemy(power === 'triple' ? 4 : power === 'pair' ? 2 : 1, false, label); break;
      case 'shield': addBlock(power === 'triple' ? 3 : power === 'pair' ? 2 : 1, label); break;
      case 'heart': heal(power === 'triple' ? 2 : power === 'pair' ? 1 : 0, label); break;
      case 'coin': addScore(power === 'triple' ? 150 : power === 'pair' ? 50 : 20, label); playSfx('sfx_coin'); break;
      case 'arrow': damageEnemy(power === 'triple' ? 4 : power === 'pair' ? 2 : 1, true, `${label} — игнор блока`); break;
      case 'crit':
        if (power === 'single') {
          if (Math.random() < 0.5) damageEnemy(2, false, label);
          else pushLog(`${label}: промах.`);
        } else if (Math.random() < 0.5) {
          damageEnemy(power === 'triple' ? 8 : 4, false, label);
        } else {
          damageSelf(power === 'triple' ? 2 : 1, `${label}: откат`);
          pushLog(`${label}: удар ушёл в тебя.`);
        }
        break;
      case 'chaos': playSfx('sfx_chaos_trigger'); chaos(power, label); break;
      case 'vortex': vortex(power, label); break;
      case 'bomb': playSfx('sfx_bomb_explode'); damageEnemy(power === 'triple' ? 8 : power === 'pair' ? 5 : 2, false, label); damageSelf(power === 'triple' ? 3 : power === 'pair' ? 2 : 1, `${label}: взрыв`); break;
      case 'curse': playSfx('sfx_curse_trigger'); damageEnemy(power === 'triple' ? 12 : power === 'pair' ? 7 : 3, false, label); pushLog('Проклятие исчезает из барабана.'); break;
      case 'eye': eye(power, label); break;
    }
    await sleep(260);
  }

  function damageEnemy(amount, ignoreBlock, label = 'Атака') {
    amount = Math.floor(amount);
    if (amount <= 0) return;
    if (enemyBlocksOnTurn(state.floorSpin) && !ignoreBlock) {
      pushLog(`${label}: враг полностью блокирует удар.`);
      setAction('Блок врага', `${label} не пробивает защиту.`, true);
      return;
    }
    if (enemyBlocksOnTurn(state.floorSpin) && ignoreBlock) pushLog(`${label}: удар игнорирует блок.`);
    state.enemyHP = Math.max(0, state.enemyHP - amount);
    playSfx('sfx_attack_hit');
    pushLog(`${label}: ${amount} урона врагу.`);
    setAction('Урон врагу', `${label}: −${amount} HP`, false);
    spawnFloatingText(`-${amount}`, 210, 350, THEME.goldBright, 40);
    spawnBurst(210, 260, THEME.gold, 16);
  }

  function damageSelf(amount, label = 'Саморанение') {
    const before = state.playerHP;
    state.playerHP = Math.max(0, state.playerHP - amount);
    playSfx('sfx_player_hit');
    pushLog(`${label}: ${before - state.playerHP} урона по тебе.`);
    setAction('Опасный символ', `${before - state.playerHP} урона игроку`, true);
    spawnFloatingText(`-${before - state.playerHP} HP`, 240, 102, THEME.red, 34);
    spawnBurst(210, 110, THEME.red, 12);
  }

  function addBlock(amount, label = 'Щит') {
    state.block += amount;
    playSfx('sfx_shield_block');
    pushLog(`${label}: блок +${amount}.`);
    setAction('Щит поднят', `${label}: +${amount} блока`, false);
    spawnFloatingText(`+${amount} блок`, 240, 110, THEME.blue, 28);
  }

  function heal(amount, label = 'Лечение') {
    if (amount <= 0) {
      pushLog(`${label}: одиночный символ не лечит.`);
      return;
    }
    if (state.config.betLevel === 'crystal') {
      pushLog(`${label}: на Кристалле лечение отключено.`);
      setAction('Кристалл', 'Лечение на этой ставке не работает.', true);
      return;
    }
    const before = state.playerHP;
    state.playerHP = Math.min(state.hpCap, state.playerHP + amount);
    state.playerMaxHP = Math.max(state.playerMaxHP, state.playerHP);
    playSfx('sfx_player_heal');
    pushLog(`${label}: +${state.playerHP - before} HP.`);
    setAction('Лечение', `${label}: +${state.playerHP - before} HP`, false);
    spawnFloatingText(`+${state.playerHP - before} HP`, 240, 110, THEME.green, 30);
  }

  function addScore(amount, source) {
    state.score += amount;
    pushLog(`${source}: +${amount} очков.`);
    spawnFloatingText(`+${amount}`, 966, 115, THEME.goldBright, 28);
  }

  function chaos(power, label) {
    if (power === 'single') {
      const effect = pick(['d', 'h', 'b']);
      if (effect === 'd') damageEnemy(rand(1, 3), false, label);
      else if (effect === 'h') heal(1, label);
      else addBlock(rand(1, 2), label);
      return;
    }
    const mult = power === 'triple' ? 3 : 2;
    if (Math.random() < 0.3) {
      damageSelf(power === 'triple' ? 2 : 1, `${label}: плохой исход`);
      pushLog(`${label}: хаос обернулся против тебя.`);
      return;
    }
    const effect = pick(['d', 'h', 'b', 's']);
    if (effect === 'd') damageEnemy(rand(1, 3) * mult, false, label);
    else if (effect === 'h') heal(mult, label);
    else if (effect === 'b') addBlock(rand(1, 2) * mult, label);
    else addScore(30 * mult, label);
  }

  function vortex(power, label) {
    shuffle(state.reels[0].pool);
    shuffle(state.reels[1].pool);
    shuffle(state.reels[2].pool);
    addScore(power === 'triple' ? 300 : power === 'pair' ? 100 : 30, label);
    if (power === 'triple') state.freeNextSpin = true;
    pushLog(`${label}: барабаны перемешаны.${power === 'triple' ? ' Бесплатный спин!' : ''}`);
    setAction('Вихрь', power === 'triple' ? 'Перемешивание и бесплатный спин.' : 'Барабаны перемешаны.', false);
  }

  function eye(power, label) {
    const n = power === 'single' ? 1 : 3;
    state.precogQueue = [];
    for (let i = 0; i < n; i++) state.precogQueue.push(state.reels.map((r) => pick(r.pool)));
    if (power === 'triple') addScore(500, label);
    pushLog(`${label}: открыто будущих спинов — ${n}.`);
    setAction('Предвидение', `Показаны следующие ${n} спина.`, false);
  }

  function removeUsedCurses(result) {
    result.forEach((id, i) => {
      if (id === 'curse') {
        const pool = state.reels[i].pool;
        const at = pool.indexOf('curse');
        if (at >= 0) pool.splice(at, 1);
      }
    });
  }

  function enemyAttack() {
    const fl = FLOORS[state.currentFloor];
    const incoming = enemyDamageForTurn(state.floorSpin);
    if (enemyBlocksOnTurn(state.floorSpin)) pushLog('Враг усиливает защиту в этот ход.');
    pushLog(`${fl.name} атакует: ${incoming} урона.`);
    const beforeBlock = state.block;
    const blocked = Math.min(beforeBlock, incoming);
    const taken = incoming - blocked;
    state.block = 0;

    if (blocked) {
      playSfx('sfx_shield_block');
      pushLog(`Щит поглощает ${blocked} урона.`);
    }
    if (taken > 0) {
      const before = state.playerHP;
      state.playerHP = Math.max(0, state.playerHP - taken);
      playSfx('sfx_player_hit');
      pushLog(`Игрок получает ${before - state.playerHP} урона.`);
      setAction('Ответ врага', `${fl.name} нанёс ${before - state.playerHP} урона`, true);
      spawnFloatingText(`-${before - state.playerHP} HP`, 240, 112, THEME.red, 34);
      spawnBurst(210, 110, THEME.red, 12);
    } else {
      pushLog('Щит сдержал весь входящий урон.');
      setAction('Щит выдержал', 'Враг не пробил твою защиту.', false);
    }

    if (state.currentFloor === 8 && taken > 0) {
      state.enemyHP = Math.min(state.enemyMaxHP, state.enemyHP + taken);
      pushLog(`Вампиризм: враг лечится на ${taken}.`);
    }
    if (state.currentFloor === 5 && state.floorSpin % 3 === 0 && state.enemyHP > 0) {
      state.enemyHP = Math.min(state.enemyMaxHP, state.enemyHP + 2);
      pushLog('Тролль регенерирует +2 HP.');
    }
    if (state.currentFloor === 10 && state.enemyFlags.bossPhase === 2 && state.floorSpin % 3 === 0 && state.enemyHP > 0) {
      state.enemyHP = Math.min(state.enemyMaxHP, state.enemyHP + 2);
      pushLog('Лич регенерирует +2 HP.');
    }
  }

  async function enemyDefeated() {
    const fl = FLOORS[state.currentFloor];
    if (fl.boss && state.enemyFlags.bossPhase < 2) {
      state.enemyFlags.bossPhase += 1;
      state.enemyMaxHP = state.bossPhases[state.enemyFlags.bossPhase];
      state.enemyHP = state.enemyMaxHP;
      pushLog(`Лич переходит в фазу ${state.enemyFlags.bossPhase + 1}.`);
      setAction('Фаза босса', `Лич возвращается с ${state.enemyMaxHP} HP`, true);
      playSfx('sfx_boss_spawn');
      spinLock = false;
      render();
      ui.spinBtn.setDisabled(false);
      return;
    }

    playSfx('sfx_enemy_death');
    state.score += 100 * state.currentFloor + 50;
    if (fl.mini) state.score += 500;
    if (fl.boss) state.score += 2000;
    pushLog(`Враг повержен. Награда: +${100 * state.currentFloor + 50}${fl.mini ? ' +500' : ''}${fl.boss ? ' +2000' : ''}.`);
    setAction('Победа на этаже', `${fl.name} пал. Выбери новый символ.`, false);
    spawnBurst(210, 250, THEME.goldBright, 30);

    if (state.currentFloor === 10) {
      playSfx('sfx_victory');
      switchMusic('bgm_victory');
      spinLock = false;
      await endRun('victory');
      return;
    }

    playSfx('sfx_floor_clear');
    renderReward();
    ui.rewardOverlay.visible = true;
    render();
    spinLock = false;
  }

  function renderReward() {
    selectedRewardSymbol = null;
    selectedRewardReel = null;
    const ex = previewRatingForOutcome('exit');
    const de = previewRatingForOutcome('death', Math.min(10, state.currentFloor + 1));
    const vi = previewRatingForOutcome('victory', 10);
    ui.rewardOverlay.subtitle.text = `Этаж ${state.currentFloor} пройден. Выбери символ для усиления сборки.\nВыход сейчас: +${ex.rating} · поражение дальше: ~+${de.rating} · победа: ~+${vi.rating}`;
    ui.rewardOverlay.continueBtn.setDisabled(true);
    ui.rewardOverlay.exitBtn.setLabel(`Забрать +${ex.rating}`);
    ui.rewardOverlay.exitBtn.setSubLabel('Выйти из подземелья');

    const pool = [...OFFERS[state.currentFloor]];
    const offers = [];
    while (offers.length < 3 && pool.length) offers.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);

    ui.rewardOverlay.offerCards.forEach((card, idx) => {
      const id = offers[idx];
      card.setSymbol(id);
      card.setSelected(false);
      card.onPress = () => {
        selectedRewardSymbol = id;
        ui.rewardOverlay.offerCards.forEach((c) => c.setSelected(c === card));
        checkRewardReady();
      };
    });

    ui.rewardOverlay.reelCards.forEach((card, idx) => {
      card.setPool(idx, state.reels[idx].pool);
      card.setSelected(false);
      card.onPress = () => {
        selectedRewardReel = idx;
        ui.rewardOverlay.reelCards.forEach((c) => c.setSelected(c === card));
        checkRewardReady();
      };
    });
  }

  function checkRewardReady() {
    ui.rewardOverlay.continueBtn.setDisabled(!(selectedRewardSymbol && selectedRewardReel !== null));
  }

  function nextFloor() {
    if (!(selectedRewardSymbol && selectedRewardReel !== null)) return;
    state.reels[selectedRewardReel].pool.push(selectedRewardSymbol);
    const symbol = SYMBOLS[selectedRewardSymbol];
    playSfx(symbol.risk === 'safe' ? 'sfx_symbol_pick' : 'sfx_symbol_risky');
    pushLog(`Добавлен ${symbol.name} в барабан ${selectedRewardReel + 1}.`);
    const rest = BETS[state.config.betLevel].restHeal || 0;
    if (rest > 0) {
      const before = state.playerHP;
      state.playerHP = Math.min(state.playerMaxHP, state.playerHP + rest);
      pushLog(`Передышка: +${state.playerHP - before} HP.`);
    }
    setupFloor(state.currentFloor + 1);
    state.lastReadyAt = Date.now();
    ui.rewardOverlay.visible = false;
    render();
  }

  function calcRiskBonus() {
    const all = state.reels.flatMap((r) => r.pool);
    const unstable = all.filter((id) => SYMBOLS[id].risk === 'unstable').length;
    const risky = all.filter((id) => SYMBOLS[id].risk === 'risky').length;
    const ub = unstable >= 9 ? 1.8 : unstable >= 6 ? 1.5 : unstable >= 3 ? 1.2 : 1;
    const rb = risky >= 5 ? 2 : risky >= 3 ? 1.6 : risky >= 1 ? 1.3 : 1;
    return +(ub * rb).toFixed(2);
  }

  function appliedRiskBonusForOutcome(outcome, bonus) {
    if (outcome !== 'victory') return 1;
    const scale = ({ copper: 0.25, silver: 0.5, gold: 0.75, crystal: 1 }[state.config.betLevel]) ?? 0.25;
    return 1 + (bonus - 1) * scale;
  }

  function clearedFloorsForOutcome(outcome, floor) {
    if (outcome === 'victory') return 10;
    if (outcome === 'exit') return Math.max(0, floor);
    return Math.max(0, floor - 1);
  }

  function ratingBankForClearedFloors(cleared) {
    let bank = 0;
    for (let f = 1; f <= Math.min(10, cleared); f++) bank += FLOOR_RATING_REWARDS[f] || 0;
    return bank;
  }

  function previewRatingForOutcome(outcome, floor = state.currentFloor) {
    const cleared = clearedFloorsForOutcome(outcome, floor);
    const bank = ratingBankForClearedFloors(cleared);
    const bet = state.config.betMultiplier;
    const bonus = calcRiskBonus();
    let applied = 1;
    let raw = 0;
    if (outcome === 'victory') {
      applied = appliedRiskBonusForOutcome('victory', bonus);
      raw = (bank + VICTORY_BONUSES[state.config.betLevel]) * bet * applied;
    } else if (outcome === 'exit') {
      applied = Math.min(bonus, EXIT_RISK_CAPS[state.config.betLevel]);
      raw = bank * bet * applied;
    } else {
      raw = bank * bet * DEATH_MODIFIERS[state.config.betLevel];
    }
    return { rating: Math.max(0, Math.floor(raw)), bank, cleared, appliedRiskBonus: applied, symbolRiskBonus: bonus };
  }

  function computeResult(outcome) {
    const currentFloor = state.currentFloor;
    if (outcome !== 'death') state.score += state.playerHP * 100;
    const prev = previewRatingForOutcome(outcome, currentFloor);
    return {
      outcome,
      currentFloor,
      score: state.score,
      betMultiplier: state.config.betMultiplier,
      symbolRiskBonus: calcRiskBonus(),
      appliedRiskBonus: prev.appliedRiskBonus,
      completionPercent: outcome === 'victory' ? 100 : Math.min(99, Math.floor((prev.cleared / 10) * 100)),
      ratingChange: prev.rating,
      baseRating: outcome === 'victory' ? prev.bank + VICTORY_BONUSES[state.config.betLevel] : prev.bank,
      ratingBank: prev.bank,
      clearedFloors: prev.cleared,
    };
  }

  async function endRun(outcome) {
    if (!state || state.runEnded) return;
    state.runEnded = true;
    spinLock = true;
    ui.spinBtn.setDisabled(true);
    if (outcome === 'death') playSfx('sfx_player_death');
    const res = computeResult(outcome);
    showResultScreen(res);
    await submitResult(res.completionPercent, res.ratingChange);
  }

  function showResultScreen(res) {
    const bet = BETS[state.config.betLevel];
    ui.resultOverlay.visible = true;
    ui.rewardOverlay.visible = false;
    ui.resultOverlay.title.text = res.outcome === 'victory' ? 'ПОДЗЕМЕЛЬЕ ПОКОРЕНО' : res.outcome === 'exit' ? 'ЗАБЕГ ЗАВЕРШЁН' : 'ПАЛ В БОЮ';
    ui.resultOverlay.rows[0].text = `${res.currentFloor} / 10`;
    ui.resultOverlay.rows[1].text = fmt(res.score);
    ui.resultOverlay.rows[2].text = `${bet.name} ×${bet.ratingMult.toFixed(1)}`;
    ui.resultOverlay.rows[3].text = `банк ${res.ratingBank} · риск ×${res.symbolRiskBonus.toFixed(1)} → ×${res.appliedRiskBonus.toFixed(1)}`;
    ui.resultOverlay.rows[4].text = `${res.completionPercent}%`;
    ui.resultOverlay.rows[5].text = `+${fmt(res.ratingChange)}`;
    ui.resultOverlay.submitStatus.text = '';
  }

  async function signPayload(payloadString, secret) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadString));
    return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function submitResult(completionPercent, ratingChange) {
    if (!_pf_token || !_pf_apiBase || !_pf_sessionReady) {
      ui.resultOverlay.submitStatus.text = 'Платформа не подключена: результат показан локально.';
      return null;
    }
    if (_pf_resultSubmitted) return null;
    _pf_resultSubmitted = true;
    const playTimeSeconds = Math.floor((Date.now() - _pf_startTime) / 1000);
    const sparksChange = 0;
    const payloadString = [gameSlug, completionPercent, ratingChange, sparksChange, playTimeSeconds, _pf_nonce].join(':');
    try {
      const signature = await signPayload(payloadString, _pf_hmacSecret);
      const r = await fetch(`${_pf_apiBase}/api/game-results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${_pf_token}` },
        body: JSON.stringify({ gameSlug, completionPercent, ratingChange, sparksChange, playTimeSeconds, nonce: _pf_nonce, signature }),
      });
      if (!r.ok) throw new Error('submit');
      ui.resultOverlay.submitStatus.text = 'Результат отправлен на платформу ✅';
      return await r.json();
    } catch (_) {
      ui.resultOverlay.submitStatus.text = 'Не удалось отправить результат.';
      return null;
    }
  }

  function createPanel(width, height, color = THEME.panel) {
    const c = new PIXI.Container();
    const g = new PIXI.Graphics();
    c.addChild(g);
    c.graphics = g;
    c.redraw = () => {
      g.clear();
      g.beginFill(0x000000, 0.22);
      g.drawRoundedRect(8, 10, width, height, 24);
      g.endFill();
      g.lineStyle(2, THEME.goldBright, 0.45);
      g.beginFill(color, 0.94);
      g.drawRoundedRect(0, 0, width, height, 24);
      g.endFill();
      g.lineStyle(1, 0xffffff, 0.05);
      g.drawRoundedRect(10, 10, width - 20, height - 20, 16);
    };
    c.redraw();
    return c;
  }

  function createInset(width, height, color = 0x1b0f2c) {
    const c = new PIXI.Container();
    const g = new PIXI.Graphics();
    g.beginFill(0x05020a, 0.22);
    g.drawRoundedRect(5, 7, width, height, 18);
    g.endFill();
    g.lineStyle(1.5, THEME.gold, 0.18);
    g.beginFill(color, 0.88);
    g.drawRoundedRect(0, 0, width, height, 18);
    g.endFill();
    g.lineStyle(1, 0xffffff, 0.04);
    g.drawRoundedRect(8, 8, width - 16, height - 16, 12);
    c.addChild(g);
    return c;
  }

  function createBar(width, height, bgColor, fillColor) {
    const container = new PIXI.Container();
    const bg = new PIXI.Graphics();
    bg.beginFill(bgColor, 1);
    bg.drawRoundedRect(0, 0, width, height, height / 2);
    bg.endFill();
    container.addChild(bg);

    const fill = new PIXI.Graphics();
    container.addChild(fill);

    const shine = new PIXI.Graphics();
    shine.beginFill(0xffffff, 0.1);
    shine.drawRoundedRect(2, 2, width - 4, Math.max(2, height / 2 - 1), height / 2);
    shine.endFill();
    container.addChild(shine);

    return {
      container,
      set(v) {
        const amount = clamp(v, 0, 1);
        fill.clear();
        if (amount <= 0) return;
        fill.beginFill(fillColor, 0.98);
        fill.drawRoundedRect(0, 0, width * amount, height, height / 2);
        fill.endFill();
        fill.beginFill(0xffffff, 0.14);
        fill.drawRoundedRect(2, 2, Math.max(0, width * amount - 4), Math.max(2, height / 2 - 1), height / 2);
        fill.endFill();
      },
    };
  }

  function createText(text, size, fill, options = {}) {
    const style = new PIXI.TextStyle({
      fontFamily: options.fontFamily || 'Arial',
      fontSize: size,
      fontWeight: options.weight || '600',
      fill,
      align: options.align || 'left',
      wordWrap: !!options.width,
      wordWrapWidth: options.width || 0,
      lineHeight: options.lineHeight || Math.round(size * 1.15),
      letterSpacing: options.letterSpacing || 0,
      dropShadow: !!options.drop,
      dropShadowBlur: options.drop ? 14 : 0,
      dropShadowDistance: 0,
      dropShadowColor: '#000000',
    });
    return new PIXI.Text(text, style);
  }

  function makeButton({ label, subLabel = '', width, height, primary = false, danger = false, onPress = null }) {
    const c = new PIXI.Container();
    const bg = new PIXI.Graphics();
    const compact = height <= 80;
    const labelText = createText(label, compact ? 25 : 28, primary ? 0x281400 : THEME.ink, { weight: '900', align: 'center', width: width - 30 });
    const subText = createText(subLabel, compact ? 13 : 16, primary ? 0x5a3200 : THEME.muted, { weight: '700', align: 'center', width: width - 30 });
    labelText.anchor.set(0.5, 0.5);
    subText.anchor.set(0.5, 0.5);
    labelText.x = width / 2;
    labelText.y = compact ? height / 2 - 12 : height / 2 - 10;
    subText.x = width / 2;
    subText.y = compact ? height / 2 + 14 : height / 2 + 20;
    c.addChild(bg, labelText, subText);
    c.labelText = labelText;
    c.subText = subText;
    c.onPress = onPress;
    c._state = { disabled: false, hovered: false, selected: false, primary, danger };
    c.interactive = true;
    c.buttonMode = true;
    c.cursor = 'pointer';

    c.redraw = () => {
      bg.clear();
      const disabled = c._state.disabled;
      const hovered = c._state.hovered;
      const selected = c._state.selected;
      const main = danger ? 0x6e2031 : primary ? 0xf2ba52 : 0x351f55;
      const stroke = danger ? 0xff8faa : primary ? 0xffedb0 : selected ? THEME.goldBright : 0xcbb7ff;
      const txt = danger ? '#fff2f3' : primary ? '#2b1600' : '#fff5ea';
      labelText.style.fill = txt;
      subText.style.fill = danger ? '#ffc5cf' : primary ? '#5a3200' : '#d6c7ef';
      bg.beginFill(0x000000, 0.20);
      bg.drawRoundedRect(4, 6, width, height, 18);
      bg.endFill();
      bg.lineStyle(selected ? 3 : 2, stroke, disabled ? 0.24 : hovered ? 0.95 : 0.65);
      bg.beginFill(main, disabled ? 0.32 : 0.96);
      bg.drawRoundedRect(0, 0, width, height, 18);
      bg.endFill();
      c.alpha = disabled ? 0.55 : 1;
    };

    c.setDisabled = (v) => { c._state.disabled = !!v; c.redraw(); };
    c.setSelected = (v) => { c._state.selected = !!v; c.redraw(); };
    c.setLabel = (t) => { c.labelText.text = t; };
    c.setSubLabel = (t) => { c.subText.text = t; };

    c.on('pointerover', () => {
      if (c._state.disabled) return;
      c._state.hovered = true;
      c.scale.set(1.02);
      c.redraw();
    });
    c.on('pointerout', () => {
      c._state.hovered = false;
      c.scale.set(1);
      c.redraw();
    });
    c.on('pointerdown', () => { if (!c._state.disabled) c.scale.set(0.985); });
    c.on('pointerup', () => {
      if (c._state.disabled) return;
      c.scale.set(c._state.hovered ? 1.02 : 1);
      c.onPress?.();
    });
    c.on('pointerupoutside', () => { c.scale.set(c._state.hovered ? 1.02 : 1); });

    c.redraw();
    return c;
  }

  function makeBetCard(bet, width, height) {
    const c = new PIXI.Container();
    const shadow = new PIXI.Graphics();
    const bg = new PIXI.Graphics();
    const badgePlate = new PIXI.Graphics();
    const divider = new PIXI.Graphics();
    const glow = new PIXI.Graphics();
    const shimmer = new PIXI.Graphics();
    const medal = new PIXI.Sprite(betTextures[bet.id]);
    medal.anchor.set(0.5);
    medal.x = 90;
    medal.y = 94;
    fitSprite(medal, 28, 28);

    const title = createText(bet.name, 24, THEME.ink, { weight: '900', width: 166 });
    title.x = 204;
    title.y = 18;

    const mult = createText(`Рейтинг ×${bet.ratingMult.toFixed(1)}`, 18, THEME.goldBright, { weight: '800', width: 166 });
    mult.x = 204;
    mult.y = 48;

    const descRows = bet.desc.map((line, idx) => {
      const row = createText(`• ${line}`, 13, THEME.muted, { width: 166, lineHeight: 17 });
      row.x = 204;
      row.y = 92 + idx * 22;
      return row;
    });

    c.addChild(shadow, bg, glow, badgePlate, shimmer, divider, medal, title, mult, ...descRows);
    c.bet = bet;
    c._selected = false;
    c._hovered = false;
    c.interactive = true;
    c.buttonMode = true;
    c.cursor = 'pointer';
    c.onPress = null;

    c.redraw = () => {
      shadow.clear();
      shadow.beginFill(0x000000, c._selected ? 0.28 : 0.18);
      shadow.drawRoundedRect(6, 8, width, height, 20);
      shadow.endFill();

      bg.clear();
      bg.lineStyle(c._selected ? 3 : 2, c._selected ? THEME.goldBright : (c._hovered ? 0xe7d8ff : 0xffffff), c._selected ? 0.95 : c._hovered ? 0.30 : 0.14);
      bg.beginFill(THEME.panel2, 0.97);
      bg.drawRoundedRect(0, 0, width, height, 20);
      bg.endFill();

      if (c._selected || c._hovered) {
        bg.beginFill(bet.accent, c._selected ? 0.16 : 0.08);
        bg.drawRoundedRect(10, 10, width - 20, height - 20, 16);
        bg.endFill();
      }

      glow.clear();
      if (c._selected || c._hovered) {
        glow.beginFill(bet.accent, c._selected ? 0.09 : 0.05);
        glow.drawCircle(94, 106, c._selected ? 64 : 58);
        glow.endFill();
      }

      badgePlate.clear();
      badgePlate.lineStyle(1.5, c._selected ? THEME.goldBright : 0xffffff, c._selected ? 0.42 : 0.12);
      badgePlate.beginFill(0x0f0818, 0.88);
      badgePlate.drawRoundedRect(18, 18, 144, 152, 22);
      badgePlate.endFill();
      badgePlate.beginFill(bet.accent, c._selected ? 0.14 : 0.06);
      badgePlate.drawRoundedRect(28, 30, 124, 128, 18);
      badgePlate.endFill();

      shimmer.clear();
      shimmer.beginFill(0xffffff, c._selected ? 0.10 : c._hovered ? 0.06 : 0.03);
      shimmer.drawRoundedRect(36, 36, 108, 18, 10);
      shimmer.endFill();

      divider.clear();
      divider.lineStyle(1, 0xffffff, 0.07);
      divider.moveTo(182, 22);
      divider.lineTo(182, height - 22);
      divider.moveTo(200, 78);
      divider.lineTo(width - 24, 78);
    };

    c.setSelected = (v) => {
      const changed = c._selected !== !!v;
      c._selected = !!v;
      medal.scale.set(v ? 1.08 : 1);
      c.redraw();
      if (changed && v) {
        pulse(c, 1.018, 220);
        pulse(medal, 1.10, 240);
      }
    };

    c.on('pointerover', () => {
      c._hovered = true;
      c.scale.set(1.012);
      c.redraw();
    });
    c.on('pointerout', () => {
      c._hovered = false;
      c.scale.set(1);
      c.redraw();
    });
    c.on('pointertap', () => c.onPress?.());
    c.redraw();
    return c;
  }

  function makeRewardCard(width, height) {
    const c = new PIXI.Container();
    const bg = new PIXI.Graphics();
    const icon = createSymbolSprite('blade', 78); icon.x = 58; icon.y = 58;
    const title = createText('', 26, THEME.ink, { weight: '900', width: width - 104 }); title.x = 102; title.y = 24;
    const desc = createText('', 16, THEME.muted, { width: width - 40, lineHeight: 22 }); desc.x = 20; desc.y = 98;
    const risk = createText('', 15, THEME.goldBright, { weight: '800' }); risk.x = 20; risk.y = 198;
    c.addChild(bg, icon, title, desc, risk);
    c.icon = icon; c.title = title; c.desc = desc; c.risk = risk; c._selected = false; c.symbolId = null;
    c.interactive = true; c.buttonMode = true; c.cursor = 'pointer';
    c.redraw = () => {
      const r = c.symbolId ? SYMBOLS[c.symbolId].risk : 'safe';
      const accent = riskTint(r);
      bg.clear();
      bg.beginFill(0x000000, 0.24); bg.drawRoundedRect(5, 8, width, height, 22); bg.endFill();
      bg.lineStyle(c._selected ? 3 : 2, c._selected ? THEME.goldBright : accent, c._selected ? 0.92 : 0.35);
      bg.beginFill(THEME.panel2, 0.92); bg.drawRoundedRect(0, 0, width, height, 22); bg.endFill();
      bg.beginFill(accent, 0.08); bg.drawRoundedRect(10, 10, width - 20, 62, 16); bg.endFill();
    };
    c.setSymbol = (id) => {
      c.symbolId = id;
      c.icon.texture = symbolTexture(id);
      fitSprite(c.icon, 78, 78);
      c.title.text = SYMBOLS[id].name;
      c.desc.text = symbolDescription(id);
      c.risk.text = SYMBOLS[id].risk === 'safe' ? 'Безопасный' : SYMBOLS[id].risk === 'unstable' ? 'Нестабильный' : 'Рискованный';
      c.risk.style.fill = PIXI.utils.hex2string(riskTint(SYMBOLS[id].risk));
      c.redraw();
    };
    c.setSelected = (v) => { c._selected = !!v; c.scale.set(v ? 1.018 : 1); c.redraw(); };
    c.on('pointerover', () => { if (!c._selected) c.scale.set(1.01); });
    c.on('pointerout', () => { if (!c._selected) c.scale.set(1); });
    c.on('pointertap', () => c.onPress?.());
    c.redraw();
    return c;
  }

  function makeReelPickCard(width, height) {
    const c = new PIXI.Container();
    const bg = new PIXI.Graphics();
    const title = createText('', 24, THEME.ink, { weight: '900' }); title.x = 18; title.y = 14;
    const count = createText('', 16, THEME.muted, { weight: '700' }); count.x = 198; count.y = 18;
    const icons = new PIXI.Container(); icons.x = 18; icons.y = 48;
    c.addChild(bg, title, count, icons);
    c.icons = icons; c._selected = false; c.interactive = true; c.buttonMode = true; c.cursor = 'pointer';
    c.redraw = () => {
      bg.clear();
      bg.beginFill(0x000000, 0.24); bg.drawRoundedRect(4, 6, width, height, 20); bg.endFill();
      bg.lineStyle(c._selected ? 3 : 2, c._selected ? THEME.goldBright : 0xffffff, c._selected ? 0.92 : 0.18);
      bg.beginFill(THEME.panel2, 0.9); bg.drawRoundedRect(0, 0, width, height, 20); bg.endFill();
      bg.beginFill(0xffffff, 0.05); bg.drawRoundedRect(10, 10, width - 20, 28, 12); bg.endFill();
    };
    c.setPool = (idx, pool) => {
      title.text = `Барабан ${idx + 1}`;
      count.text = `${pool.length} симв.`;
      icons.removeChildren();
      pool.slice(0, 8).forEach((id, i) => {
        const spr = createSymbolSprite(id, 26);
        spr.x = i * 34 + 12;
        spr.y = 13;
        icons.addChild(spr);
      });
      c.redraw();
    };
    c.setSelected = (v) => { c._selected = !!v; c.scale.set(v ? 1.02 : 1); c.redraw(); };
    c.on('pointerover', () => { if (!c._selected) c.scale.set(1.01); });
    c.on('pointerout', () => { if (!c._selected) c.scale.set(1); });
    c.on('pointertap', () => c.onPress?.());
    c.redraw();
    return c;
  }

  function createReel() {
    const width = 190;
    const height = 218;
    const c = new PIXI.Container();
    const bg = new PIXI.Graphics();
    bg.beginFill(0x000000, 0.28); bg.drawRoundedRect(8, 10, width, height, 28); bg.endFill();
    bg.lineStyle(3, THEME.goldBright, 0.76); bg.beginFill(0x110818, 0.98); bg.drawRoundedRect(0, 0, width, height, 28); bg.endFill();
    bg.lineStyle(1, 0xffffff, 0.12); bg.drawRoundedRect(10, 10, width - 20, height - 20, 22);
    c.addChild(bg);

    const glow = new PIXI.Graphics();
    glow.beginFill(THEME.gold, 0.08); glow.drawRoundedRect(14, 14, width - 28, height - 28, 20); glow.endFill();
    c.addChild(glow);

    const strip = new PIXI.Container();
    const mask = new PIXI.Graphics();
    mask.beginFill(0xffffff); mask.drawRoundedRect(18, 18, width - 36, height - 36, 18); mask.endFill();
    c.addChild(strip, mask);
    strip.mask = mask;

    const centerLine = new PIXI.Graphics();
    centerLine.lineStyle(2, THEME.goldBright, 0.6);
    centerLine.moveTo(24, height / 2 - 62); centerLine.lineTo(width - 24, height / 2 - 62);
    centerLine.moveTo(24, height / 2 + 62); centerLine.lineTo(width - 24, height / 2 + 62);
    c.addChild(centerLine);

    const obj = {
      container: c,
      strip,
      width,
      height,
      staticSprite: null,
      setStatic(id) {
        strip.removeChildren();
        strip.y = 0;
        if (!this.staticSprite) {
          this.staticSprite = createSymbolSprite(id, 118);
          this.staticSprite.x = width / 2;
          this.staticSprite.y = height / 2;
        }
        this.staticSprite.texture = symbolTexture(id);
        fitSprite(this.staticSprite, 118, 118);
        this.staticSprite.x = width / 2;
        this.staticSprite.y = height / 2;
        strip.addChild(this.staticSprite);
      },
      async spinTo(finalId, pool, duration) {
        const step = 138;
        const cycles = [pick(pool)];
        const extraCycles = LOW_POWER_MODE ? 12 : 21;
        const extraRand = LOW_POWER_MODE ? 3 : 5;
        for (let i = 0; i < extraCycles + Math.floor(Math.random() * extraRand); i++) cycles.push(pick(pool));
        cycles.push(finalId, pick(pool));
        strip.removeChildren();
        cycles.forEach((id, i) => {
          const spr = createSymbolSprite(id, 114);
          spr.x = width / 2;
          spr.y = i * step;
          spr.alpha = 0.95;
          strip.addChild(spr);
        });
        const targetIndex = cycles.length - 2;
        const fromY = height / 2 - step;
        const toY = height / 2 - targetIndex * step;
        strip.y = fromY;
        await tween(duration, (t) => {
          const e = easeOutCubic(t);
          strip.y = fromY + (toY - fromY) * e;
          c.scale.set(1 + Math.sin(t * Math.PI) * (LOW_POWER_MODE ? 0.016 : 0.03));
        });
        c.scale.set(1);
        this.setStatic(finalId);
      },
      flash(color) {
        pulse(c, 1.06, 160);
        spawnBurst(c.x + width / 2 + 415, c.y + height / 2 + 170, color, 10);
      },
    };
    obj.setStatic('blade');
    return obj;
  }

  function createModalOverlay() {
    const overlay = new PIXI.Container();
    overlay.interactive = true;
    const fade = new PIXI.Graphics();
    fade.beginFill(0x000000, 0.64);
    fade.drawRect(0, 0, BASE_W, BASE_H);
    fade.endFill();
    overlay.addChild(fade);
    return overlay;
  }

  function createSymbolSprite(id, size) {
    const s = new PIXI.Sprite(symbolTexture(id));
    s.anchor.set(0.5);
    s.roundPixels = LOW_POWER_MODE;
    fitSprite(s, size, size);
    return s;
  }

  function createMiniFutureChip(index, result) {
    const c = new PIXI.Container();
    const bg = new PIXI.Graphics();
    bg.lineStyle(1.5, THEME.gold, 0.28);
    bg.beginFill(0x12091f, 0.9);
    bg.drawRoundedRect(0, 0, 196, 26, 12);
    bg.endFill();
    c.addChild(bg);
    const num = createText(`${index}.`, 16, THEME.goldBright, { weight: '900' }); num.x = 8; num.y = 4; c.addChild(num);
    result.forEach((id, i) => {
      const s = createSymbolSprite(id, 16);
      s.x = 42 + i * 22;
      s.y = 13;
      c.addChild(s);
    });
    return c;
  }

  function fitSprite(sprite, maxW, maxH) {
    const w = sprite.texture?.width || 1;
    const h = sprite.texture?.height || 1;
    const scale = Math.min(maxW / w, maxH / h);
    sprite.width = Math.max(1, Math.round(w * scale));
    sprite.height = Math.max(1, Math.round(h * scale));
  }

  function makeBackgroundTexture(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, '#1a0c2d');
    g.addColorStop(0.45, '#090412');
    g.addColorStop(1, '#030207');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);

    const r1 = ctx.createRadialGradient(width * 0.5, height * 0.08, 10, width * 0.5, height * 0.08, width * 0.45);
    r1.addColorStop(0, 'rgba(255,214,110,0.22)');
    r1.addColorStop(0.3, 'rgba(154,82,255,0.12)');
    r1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = r1;
    ctx.fillRect(0, 0, width, height);

    const r2 = ctx.createRadialGradient(width * 0.18, height * 0.75, 10, width * 0.18, height * 0.75, width * 0.22);
    r2.addColorStop(0, 'rgba(109,238,255,0.10)');
    r2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = r2;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    for (let x = 0; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    for (let i = 0; i < 160; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const a = 0.08 + Math.random() * 0.16;
      const radius = Math.random() * 1.8 + 0.4;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    return PIXI.Texture.from(canvas);
  }

  function makeCircleTexture(size, color) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    return PIXI.Texture.from(canvas);
  }

  function makeBetTexture(bet) {
    const palette = {
      copper: { a: '#ffd2a4', b: '#b66721', c: '#6f3208' },
      silver: { a: '#f6fbff', b: '#a7b7cb', c: '#40546d' },
      gold: { a: '#fff2aa', b: '#f2ad1d', c: '#7b4b05' },
      crystal: { a: '#e2fbff', b: '#37cbff', c: '#0f538d' },
    }[bet.id];
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.translate(80, 80);
    ctx.shadowBlur = 14;
    ctx.shadowColor = 'rgba(0,0,0,0.30)';

    const outer = ctx.createLinearGradient(-60, -60, 60, 60);
    outer.addColorStop(0, palette.a);
    outer.addColorStop(1, palette.b);
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255,245,220,0.92)';
    ctx.stroke();

    const inner = ctx.createRadialGradient(-10, -10, 8, 0, 0, 42);
    inner.addColorStop(0, 'rgba(255,255,255,0.95)');
    inner.addColorStop(0.2, palette.a);
    inner.addColorStop(1, palette.c);
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(-10, -16, 22, 10, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = palette.c;
    ctx.fillStyle = 'rgba(255,248,235,0.98)';

    if (bet.id === 'copper') {
      for (let i = 0; i < 3; i++) {
        const y = 10 - i * 10;
        ctx.beginPath();
        ctx.ellipse(0, y, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.rect(-22, y, 44, 6);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, y + 6, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    } else if (bet.id === 'silver') {
      ctx.beginPath();
      ctx.arc(-4, 0, 22, -1.3, 1.2);
      ctx.arc(8, 0, 16, 1.2, -1.3, true);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(12, -2, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.40)';
      ctx.fill();
    } else if (bet.id === 'gold') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / 4;
        const r = i % 2 === 0 ? 28 : 12;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = palette.b;
      ctx.fill();
    } else if (bet.id === 'crystal') {
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(22, -6); ctx.lineTo(14, 28); ctx.lineTo(-14, 28); ctx.lineTo(-22, -6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(0, 28); ctx.moveTo(-22, -6); ctx.lineTo(22, -6); ctx.moveTo(-14, 28); ctx.lineTo(14, 28);
      ctx.stroke();
    }

    return PIXI.Texture.from(canvas);
  }

  function makeMonsterTexture(def) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    ctx.translate(160, 160);

    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 140);
    glow.addColorStop(0, hexToRgba(def.aura2, 0.9));
    glow.addColorStop(0.28, hexToRgba(def.aura, 0.5));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 136, 0, Math.PI * 2); ctx.fill();

    ctx.lineWidth = 14;
    const ring = ctx.createLinearGradient(-120, -120, 120, 120);
    ring.addColorStop(0, '#fff0b4');
    ring.addColorStop(1, '#c9831e');
    ctx.strokeStyle = ring;
    ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.stroke();

    ctx.lineWidth = 6;
    ctx.strokeStyle = hexToRgba(def.aura2, 0.8);
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.stroke();

    const inner = ctx.createRadialGradient(0, -20, 18, 0, 0, 112);
    inner.addColorStop(0, 'rgba(255,255,255,0.24)');
    inner.addColorStop(0.18, hexToRgba(def.aura2, 0.65));
    inner.addColorStop(0.72, hexToRgba(def.aura, 0.96));
    inner.addColorStop(1, 'rgba(7,4,14,1)');
    ctx.fillStyle = inner;
    ctx.beginPath(); ctx.arc(0, 0, 100, 0, Math.PI * 2); ctx.fill();

    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 - Math.PI / 2;
      const x = Math.cos(ang) * 122;
      const y = Math.sin(ang) * 122;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = ring;
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(12, 0); ctx.lineTo(0, 16); ctx.lineTo(-12, 0); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const radius = 16 + Math.random() * 72;
      ctx.fillStyle = hexToRgba(def.aura2, 0.35 + Math.random() * 0.3);
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * radius, Math.sin(ang) * radius, Math.random() * 3 + 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.font = '110px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff7ed';
    ctx.fillText(def.glyph, 0, 8);

    return PIXI.Texture.from(canvas);
  }

  function createFallbackSymbolTexture(id) {
    const label = (SYMBOLS[id]?.name || id).slice(0, 1).toUpperCase();
    const risk = SYMBOLS[id]?.risk || 'safe';
    const color = riskTint(risk);
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.translate(96, 96);
    const grad = ctx.createRadialGradient(0, -10, 12, 0, 0, 90);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.15, hexToRgba(PIXI.utils.hex2string(color), 1));
    grad.addColorStop(1, '#13091f');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = '#f6d890'; ctx.stroke();
    ctx.fillStyle = '#1a0c2d'; ctx.font = '900 86px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 10);
    return PIXI.Texture.from(canvas);
  }

  function drawAuraRing(g, cx, cy, r, color1, color2) {
    g.clear();
    g.lineStyle(3, PIXI.utils.string2hex(color1), 0.35);
    g.drawCircle(cx, cy, r);
    g.lineStyle(1.5, PIXI.utils.string2hex(color2), 0.48);
    g.drawCircle(cx, cy, r + 10);
  }

  function symbolDescription(id) {
    return {
      blade: 'Одиночный: 1 урон · Пара: 2 · Тройка: 4',
      shield: 'Одиночный: 1 блок · Пара: 2 · Тройка: 3',
      heart: 'Одиночный: 0 · Пара: +1 HP · Тройка: +2 HP',
      coin: 'Одиночный: +20 · Пара: +50 · Тройка: +150',
      arrow: '1 / 2 / 4 урона, игнор блока',
      crit: 'Сильный удар или промах',
      chaos: 'Случайный бонус или откат',
      vortex: 'Очки, перемешивание, иногда бесплатный спин',
      bomb: 'Бьёт врага и тебя',
      curse: 'Мощно бьёт и удаляется',
      eye: 'Показывает будущие спины',
    }[id] || '';
  }

  function spawnFloatingText(text, x, y, color, size = 32) {
    const t = createText(text, size, color, { weight: '900', drop: true });
    t.anchor.set(0.5);
    t.x = x;
    t.y = y;
    fxLayer.addChild(t);
    tween(900, (p) => {
      const e = easeOutCubic(p);
      t.y = y - 60 * e;
      t.alpha = 1 - p;
      t.scale.set(0.8 + 0.25 * Math.sin(p * Math.PI));
    }).then(() => t.destroy());
  }

  function handleCanvasWheel(event) {
    if (!state || !ui.logViewport || !ui.logHitRect || !ui.battleScreen.visible || ui.rewardOverlay.visible || ui.resultOverlay.visible) return;
    const rect = app.view.getBoundingClientRect();
    const local = screenToViewportLocal(event.clientX - rect.left, event.clientY - rect.top);
    const hit = ui.logHitRect;
    if (local.x < hit.x || local.x > hit.x + hit.w || local.y < hit.y || local.y > hit.y + hit.h) return;
    const ordered = [...state.log].reverse();
    const maxScroll = Math.max(0, ordered.length - LOG_VISIBLE_ROWS);
    if (!maxScroll) return;
    event.preventDefault();
    state.logScroll = clamp((state.logScroll || 0) + (event.deltaY > 0 ? 1 : -1), 0, maxScroll);
    renderLog();
  }

  function screenToViewportLocal(screenX, screenY) {
    const scale = viewport.scale.x || 1;
    return {
      x: (screenX - viewport.x) / scale,
      y: (screenY - viewport.y) / scale,
    };
  }

  function clipText(text, maxChars) {
    const str = String(text || '');
    return str.length > maxChars ? `${str.slice(0, maxChars - 1)}…` : str;
  }

  function spawnBurst(x, y, color, count = 12) {
    const actualCount = Math.max(4, Math.round(count * BURST_MULTIPLIER));
    for (let i = 0; i < actualCount; i++) {
      const s = new PIXI.Sprite(emberTexture);
      s.anchor.set(0.5);
      s.tint = color;
      s.x = x;
      s.y = y;
      s.alpha = 0.9;
      s.scale.set(0.12 + Math.random() * 0.3);
      fxLayer.addChild(s);
      const angle = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 70;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      tween(700 + Math.random() * 300, (p) => {
        const e = easeOutCubic(p);
        s.x = x + dx * e;
        s.y = y + dy * e;
        s.alpha = 0.9 - p;
      }).then(() => s.destroy());
    }
  }

  function pulse(target, scale = 1.05, duration = 160) {
    const sx = target.scale.x;
    const sy = target.scale.y;
    tween(duration, (p) => {
      const boost = Math.sin(p * Math.PI);
      target.scale.set(sx + (scale - sx) * boost, sy + (scale - sy) * boost);
    }).then(() => target.scale.set(sx, sy));
  }

  function tween(duration, onUpdate) {
    return new Promise((resolve) => {
      const start = performance.now();
      function frame(now) {
        const t = clamp((now - start) / duration, 0, 1);
        onUpdate(t);
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function hexToRgba(hex, alpha) {
    const c = PIXI.utils.string2hex(hex);
    const r = (c >> 16) & 255;
    const g = (c >> 8) & 255;
    const b = c & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }
})();
