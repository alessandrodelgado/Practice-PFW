/**
 * CodeLingo Storage, Authentication, Spaced Repetition (SRS) & GitHub Gist Sync
 * Works 100% offline with dual persistence (localStorage + IndexedDB) and pure-JS SHA-256.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'codelingo_db_v1';
  const SESSION_KEY = 'codelingo_session_v1';
  const IDB_NAME = 'CodeLingoOfflineDB';
  const IDB_STORE = 'kv';

  // Pure-JS SHA-256 (works on file://, http://, https://, and Node.js without external libs)
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function todayStr(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function yesterdayStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return todayStr(d);
  }

  // IndexedDB helper (gracefully degrades if unavailable, e.g., Node or private mode)
  const IDB = {
    available() {
      return typeof indexedDB !== 'undefined';
    },
    open() {
      return new Promise((resolve, reject) => {
        if (!this.available()) return resolve(null);
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              db.createObjectStore(IDB_STORE);
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        } catch (err) {
          resolve(null);
        }
      });
    },
    async set(key, value) {
      const db = await this.open().catch(() => null);
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(value, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    },
    async get(key) {
      const db = await this.open().catch(() => null);
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }
  };

  // Memory fallback for Node tests
  const memStore = {};
  const LS = {
    getItem(k) {
      try {
        if (typeof localStorage !== 'undefined') return localStorage.getItem(k);
      } catch (_) {}
      return memStore[k] || null;
    },
    setItem(k, v) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(k, v);
          return;
        }
      } catch (_) {}
      memStore[k] = v;
    },
    removeItem(k) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(k);
          return;
        }
      } catch (_) {}
      delete memStore[k];
    }
  };

  const ACHIEVEMENTS = [
    { id: 'first_lesson', title: '¡Hola Mundo!', desc: 'Completa tu primera lección', icon: '🚀' },
    { id: 'streak_3', title: 'En Racha', desc: 'Estudia 3 días seguidos', icon: '🔥' },
    { id: 'streak_7', title: 'Constancia Pro', desc: 'Alcanza una racha de 7 días', icon: '⚡' },
    { id: 'xp_250', title: 'Aprendiz Dedicado', desc: 'Consigue 250 XP', icon: '⭐' },
    { id: 'xp_1000', title: 'Desarrollador en Ascenso', desc: 'Consigue 1,000 XP', icon: '🏆' },
    { id: 'perfect_lesson', title: 'Código Impecable', desc: 'Termina una lección sin errores', icon: '💎' },
    { id: 'polyglot_3', title: 'Políglota', desc: 'Completa lecciones en 3 lenguajes distintos', icon: '🌍' },
    { id: 'reviewer', title: 'Memoria de Elefante', desc: 'Completa una sesión de Repaso Inteligente', icon: '🧠' },
    { id: 'coder_5', title: 'Manos al Teclado', desc: 'Resuelve 5 retos de código real', icon: '💻' },
    { id: 'full_track', title: 'Maestro de Ruta', desc: 'Completa todas las lecciones de una ruta', icon: '👑' }
  ];

  const LEVELS = [
    { level: 1, name: 'Novato Curioso', minXp: 0, icon: '🌱' },
    { level: 2, name: 'Explorador de Sintaxis', minXp: 100, icon: '🧭' },
    { level: 3, name: 'Aprendiz de Código', minXp: 250, icon: '⚡' },
    { level: 4, name: 'Constructor Web', minXp: 500, icon: '🛠️' },
    { level: 5, name: 'Cazador de Bugs', minXp: 900, icon: '🔍' },
    { level: 6, name: 'Programador Sólido', minXp: 1400, icon: '💻' },
    { level: 7, name: 'Ingeniero Clean Code', minXp: 2100, icon: '✨' },
    { level: 8, name: 'Arquitecto Full-Stack', minXp: 3000, icon: '🏛️' },
    { level: 9, name: 'Maestro del Código', minXp: 4500, icon: '👑' }
  ];

  function createDefaultProgress() {
    return {
      xp: 0,
      streak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      hearts: 5,
      maxHearts: 5,
      lastHeartUpdate: Date.now(),
      dailyGoal: 50,
      todayXp: 0,
      todayDate: todayStr(),
      completedLessons: {},
      srs: {},
      bookmarks: [],
      notes: {},
      achievements: [],
      stats: {
        totalCorrect: 0,
        totalWrong: 0,
        codeChallengesSolved: 0,
        reviewsCompleted: 0,
        lessonsPerfect: 0
      },
      settings: {
        theme: 'dark',
        sound: true,
        activeTrack: 'html'
      },
      githubSync: {
        token: '',
        gistId: '',
        lastSynced: null
      },
      updatedAt: Date.now()
    };
  }

  function loadRawDB() {
    const raw = LS.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.users) return parsed;
      } catch (_) {}
    }
    return { version: 1, users: {} };
  }

  let dbCache = loadRawDB();

  function persistDB() {
    const serialized = JSON.stringify(dbCache);
    LS.setItem(STORAGE_KEY, serialized);
    IDB.set(STORAGE_KEY, serialized);
  }

  async function initStorage() {
    const lsRaw = LS.getItem(STORAGE_KEY);
    const idbRaw = await IDB.get(STORAGE_KEY);
    if (!lsRaw && idbRaw) {
      try {
        dbCache = JSON.parse(idbRaw);
        LS.setItem(STORAGE_KEY, idbRaw);
      } catch (_) {}
    } else if (lsRaw && idbRaw) {
      try {
        const lsObj = JSON.parse(lsRaw);
        const idbObj = JSON.parse(idbRaw);
        // Pick whichever has more recent updates
        const lsMax = Math.max(0, ...Object.values(lsObj.users || {}).map((u) => u.progress?.updatedAt || 0));
        const idbMax = Math.max(0, ...Object.values(idbObj.users || {}).map((u) => u.progress?.updatedAt || 0));
        if (idbMax > lsMax) {
          dbCache = idbObj;
          LS.setItem(STORAGE_KEY, idbRaw);
        } else {
          dbCache = lsObj;
          IDB.set(STORAGE_KEY, lsRaw);
        }
      } catch (_) {}
    } else {
      dbCache = loadRawDB();
    }
    return dbCache;
  }

  function normalizeUsername(u) {
    return String(u || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  }

  function register(username, password, displayName) {
    const clean = normalizeUsername(username);
    if (!clean || clean.length < 3) {
      throw new Error('El usuario debe tener al menos 3 caracteres (letras, números, . _ -).');
    }
    if (!password || password.length < 4) {
      throw new Error('La contraseña debe tener al menos 4 caracteres.');
    }
    if (dbCache.users[clean]) {
      throw new Error('Ese usuario ya existe. Inicia sesión en su lugar.');
    }
    const salt = sha256(clean + ':' + Date.now() + ':' + Math.random()).slice(0, 16);
    const passwordHash = sha256(salt + ':' + password);
    dbCache.users[clean] = {
      username: clean,
      displayName: (displayName || username).trim(),
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      progress: createDefaultProgress()
    };
    persistDB();
    LS.setItem(SESSION_KEY, clean);
    IDB.set(SESSION_KEY, clean);
    return dbCache.users[clean];
  }

  function login(username, password) {
    const clean = normalizeUsername(username);
    const user = dbCache.users[clean];
    if (!user) {
      throw new Error('Usuario no encontrado. ¿Quizás necesitas crear tu cuenta primero?');
    }
    const candidate = sha256(user.salt + ':' + password);
    if (candidate !== user.passwordHash) {
      throw new Error('Contraseña incorrecta. Inténtalo de nuevo.');
    }
    // Ensure all fields exist (forward compatibility)
    user.progress = Object.assign(createDefaultProgress(), user.progress || {});
    user.progress.stats = Object.assign(createDefaultProgress().stats, user.progress.stats || {});
    user.progress.settings = Object.assign(createDefaultProgress().settings, user.progress.settings || {});
    user.progress.githubSync = Object.assign(createDefaultProgress().githubSync, user.progress.githubSync || {});
    regenerateHearts(user.progress);
    LS.setItem(SESSION_KEY, clean);
    IDB.set(SESSION_KEY, clean);
    persistDB();
    return user;
  }

  function logout() {
    LS.removeItem(SESSION_KEY);
    IDB.set(SESSION_KEY, '');
  }

  function getCurrentUser() {
    const uname = LS.getItem(SESSION_KEY);
    if (!uname || !dbCache.users[uname]) return null;
    const user = dbCache.users[uname];
    regenerateHearts(user.progress);
    return user;
  }

  function listUsers() {
    return Object.values(dbCache.users).map((u) => ({
      username: u.username,
      displayName: u.displayName,
      xp: u.progress?.xp || 0,
      streak: u.progress?.streak || 0
    }));
  }

  function regenerateHearts(progress) {
    if (!progress) return;
    const max = progress.maxHearts || 5;
    if (progress.hearts >= max) {
      progress.hearts = max;
      progress.lastHeartUpdate = Date.now();
      return;
    }
    const now = Date.now();
    const intervalMs = 15 * 60 * 1000; // 1 heart every 15 mins
    const elapsed = now - (progress.lastHeartUpdate || now);
    const gained = Math.floor(elapsed / intervalMs);
    if (gained > 0) {
      progress.hearts = Math.min(max, progress.hearts + gained);
      progress.lastHeartUpdate = now;
    }
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    let next = LEVELS[1] || null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].minXp) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const span = next ? next.minXp - current.minXp : 1;
    const pct = next ? Math.min(100, Math.round(((xp - current.minXp) / span) * 100)) : 100;
    return { current, next, pct };
  }

  function updateStreakAndXp(user, xpEarned) {
    const p = user.progress;
    const today = todayStr();
    if (p.todayDate !== today) {
      p.todayDate = today;
      p.todayXp = 0;
    }
    p.xp += xpEarned;
    p.todayXp += xpEarned;

    if (p.lastActiveDate !== today) {
      if (p.lastActiveDate === yesterdayStr()) {
        p.streak += 1;
      } else {
        p.streak = 1;
      }
      p.lastActiveDate = today;
      if (p.streak > p.longestStreak) p.longestStreak = p.streak;
    }
    p.updatedAt = Date.now();
  }

  function recordSrsResult(user, cardKey, meta, isCorrect) {
    const p = user.progress;
    if (!p.srs) p.srs = {};
    const existing = p.srs[cardKey] || {
      trackId: meta.trackId,
      lessonId: meta.lessonId,
      exerciseIndex: meta.exerciseIndex,
      box: 1,
      mistakes: 0,
      correctStreak: 0,
      nextReview: Date.now()
    };
    // Leitner intervals in hours: Box 1 -> 12h, Box 2 -> 24h, Box 3 -> 72h, Box 4 -> 168h (7d), Box 5 -> 360h (15d)
    const intervalsHours = [0, 12, 24, 72, 168, 360];
    if (isCorrect) {
      existing.box = Math.min(5, existing.box + 1);
      existing.correctStreak += 1;
      existing.nextReview = Date.now() + intervalsHours[existing.box] * 3600 * 1000;
      p.stats.totalCorrect += 1;
    } else {
      existing.box = 1;
      existing.correctStreak = 0;
      existing.mistakes += 1;
      // Review soon (immediately available in Review tab)
      existing.nextReview = Date.now() - 1000;
      p.stats.totalWrong += 1;
    }
    existing.lastPracticed = Date.now();
    p.srs[cardKey] = existing;
    p.updatedAt = Date.now();
    persistDB();
  }

  function getDueReviewItems(user, limit) {
    if (!user || !user.progress || !user.progress.srs) return [];
    const now = Date.now();
    const items = Object.entries(user.progress.srs)
      .map(([key, val]) => Object.assign({ key }, val))
      .filter((item) => item.nextReview <= now || item.box === 1)
      .sort((a, b) => a.box - b.box || a.nextReview - b.nextReview);
    return items.slice(0, limit || 10);
  }

  function checkAndUnlockAchievements(user, allTracks) {
    const p = user.progress;
    const newlyUnlocked = [];
    const unlock = (id) => {
      if (!p.achievements.includes(id)) {
        p.achievements.push(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) newlyUnlocked.push(def);
      }
    };

    const completedIds = Object.keys(p.completedLessons || {});
    if (completedIds.length >= 1) unlock('first_lesson');
    if (p.streak >= 3) unlock('streak_3');
    if (p.streak >= 7) unlock('streak_7');
    if (p.xp >= 250) unlock('xp_250');
    if (p.xp >= 1000) unlock('xp_1000');
    if (p.stats.lessonsPerfect >= 1) unlock('perfect_lesson');
    if (p.stats.reviewsCompleted >= 1) unlock('reviewer');
    if (p.stats.codeChallengesSolved >= 5) unlock('coder_5');

    if (Array.isArray(allTracks)) {
      const tracksTouched = new Set();
      let completedAnyFullTrack = false;
      for (const track of allTracks) {
        const trackLessons = track.lessons.map((l) => l.id);
        const doneCount = trackLessons.filter((id) => p.completedLessons[id]).length;
        if (doneCount > 0) tracksTouched.add(track.id);
        if (doneCount === trackLessons.length && trackLessons.length > 0) {
          completedAnyFullTrack = true;
        }
      }
      if (tracksTouched.size >= 3) unlock('polyglot_3');
      if (completedAnyFullTrack) unlock('full_track');
    }
    return newlyUnlocked;
  }

  function completeLesson(user, lessonId, scorePct, xpEarned, mistakes, allTracks) {
    const p = user.progress;
    const stars = mistakes === 0 ? 3 : scorePct >= 80 ? 2 : 1;
    const prev = p.completedLessons[lessonId];
    p.completedLessons[lessonId] = {
      stars: prev ? Math.max(prev.stars, stars) : stars,
      bestScore: prev ? Math.max(prev.bestScore, scorePct) : scorePct,
      attempts: (prev ? prev.attempts : 0) + 1,
      completedAt: new Date().toISOString()
    };
    if (mistakes === 0) p.stats.lessonsPerfect += 1;
    updateStreakAndXp(user, xpEarned);
    const newAchievements = checkAndUnlockAchievements(user, allTracks);
    persistDB();
    return { stars, newAchievements };
  }

  function saveUserProgress(user) {
    if (!user || !user.username) return;
    user.progress.updatedAt = Date.now();
    dbCache.users[user.username] = user;
    persistDB();
  }

  function exportUserBackup(user) {
    return JSON.stringify(
      {
        app: 'CodeLingo',
        version: 1,
        exportedAt: new Date().toISOString(),
        user: {
          username: user.username,
          displayName: user.displayName,
          salt: user.salt,
          passwordHash: user.passwordHash,
          createdAt: user.createdAt,
          progress: user.progress
        }
      },
      null,
      2
    );
  }

  function importUserBackup(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || parsed.app !== 'CodeLingo' || !parsed.user || !parsed.user.username) {
      throw new Error('Archivo de respaldo inválido. Asegúrate de elegir un backup de CodeLingo.');
    }
    const u = parsed.user;
    u.progress = Object.assign(createDefaultProgress(), u.progress || {});
    u.progress.updatedAt = Date.now();
    dbCache.users[u.username] = u;
    LS.setItem(SESSION_KEY, u.username);
    IDB.set(SESSION_KEY, u.username);
    persistDB();
    return u;
  }

  // Smart conflict-free merge so offline study on Phone + PC never loses progress
  function smartMergeProgress(localP, remoteP) {
    if (!remoteP) return localP;
    if (!localP) return remoteP;
    const merged = Object.assign(createDefaultProgress(), localP);
    merged.xp = Math.max(localP.xp || 0, remoteP.xp || 0);
    merged.longestStreak = Math.max(localP.longestStreak || 0, remoteP.longestStreak || 0);

    if ((remoteP.lastActiveDate || '') > (localP.lastActiveDate || '')) {
      merged.lastActiveDate = remoteP.lastActiveDate;
      merged.streak = remoteP.streak || 0;
    } else if (remoteP.lastActiveDate === localP.lastActiveDate) {
      merged.streak = Math.max(localP.streak || 0, remoteP.streak || 0);
    }

    const today = todayStr();
    const localToday = localP.todayDate === today ? localP.todayXp || 0 : 0;
    const remoteToday = remoteP.todayDate === today ? remoteP.todayXp || 0 : 0;
    merged.todayDate = today;
    merged.todayXp = Math.max(localToday, remoteToday);

    // Union of completed lessons keeping best stars & best score
    merged.completedLessons = Object.assign({}, localP.completedLessons || {});
    for (const [lid, rVal] of Object.entries(remoteP.completedLessons || {})) {
      const lVal = merged.completedLessons[lid];
      if (!lVal) {
        merged.completedLessons[lid] = rVal;
      } else {
        merged.completedLessons[lid] = {
          stars: Math.max(lVal.stars || 0, rVal.stars || 0),
          bestScore: Math.max(lVal.bestScore || 0, rVal.bestScore || 0),
          attempts: Math.max(lVal.attempts || 0, rVal.attempts || 0),
          completedAt: (rVal.completedAt || '') > (lVal.completedAt || '') ? rVal.completedAt : lVal.completedAt
        };
      }
    }

    // Union of achievements & bookmarks
    merged.achievements = Array.from(new Set([...(localP.achievements || []), ...(remoteP.achievements || [])]));
    merged.bookmarks = Array.from(new Set([...(localP.bookmarks || []), ...(remoteP.bookmarks || [])]));

    // Merge SRS keeping most recently practiced state per card
    merged.srs = Object.assign({}, localP.srs || {});
    for (const [k, rCard] of Object.entries(remoteP.srs || {})) {
      const lCard = merged.srs[k];
      if (!lCard || (rCard.lastPracticed || 0) > (lCard.lastPracticed || 0)) {
        merged.srs[k] = rCard;
      }
    }

    // Stats max
    const ls = localP.stats || {};
    const rs = remoteP.stats || {};
    merged.stats = {
      totalCorrect: Math.max(ls.totalCorrect || 0, rs.totalCorrect || 0),
      totalWrong: Math.max(ls.totalWrong || 0, rs.totalWrong || 0),
      codeChallengesSolved: Math.max(ls.codeChallengesSolved || 0, rs.codeChallengesSolved || 0),
      reviewsCompleted: Math.max(ls.reviewsCompleted || 0, rs.reviewsCompleted || 0),
      lessonsPerfect: Math.max(ls.lessonsPerfect || 0, rs.lessonsPerfect || 0)
    };

    merged.hearts = Math.max(localP.hearts ?? 5, remoteP.hearts ?? 5);
    merged.updatedAt = Math.max(localP.updatedAt || 0, remoteP.updatedAt || 0, Date.now());
    return merged;
  }

  function cleanGithubToken(raw) {
    const token = String(raw || '').replace(/\s+/g, '');
    if (!token) throw new Error('Pega tu GitHub Token (empieza por ghp_).');
    if (token.startsWith('github_pat_')) {
      throw new Error('Usaste un token Fine-grained (github_pat_). Para Gists necesitas un Token Clásico que empiece por ghp_.');
    }
    if (!token.startsWith('ghp_') && !token.startsWith('gho_')) {
      throw new Error('Ese texto no parece un token de GitHub válido: debe empezar por ghp_.');
    }
    return token;
  }

  async function findExistingGist(rawToken, username) {
    const token = cleanGithubToken(rawToken);
    const resp = await fetch('https://api.github.com/gists?per_page=100', {
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (!resp.ok) {
      let detail = '';
      try {
        const j = await resp.json();
        detail = j.message ? ` — ${j.message}` : '';
      } catch (_) {}
      throw new Error(`GitHub rechazó el token (${resp.status}${detail}). Genera un token clásico nuevo con permiso "gist".`);
    }
    const gists = await resp.json();
    const exactName = username ? `codelingo-progress-${username}.json` : null;
    for (const g of gists) {
      const files = Object.keys(g.files || {});
      if (exactName && files.includes(exactName)) return g.id;
    }
    for (const g of gists) {
      const files = Object.keys(g.files || {});
      if (files.some((f) => f.startsWith('codelingo-progress-'))) return g.id;
    }
    return '';
  }

  // Optional GitHub Gist Sync with auto-discovery and smart merge
  async function syncToGitHub(user, tokenOverride) {
    const token = cleanGithubToken(tokenOverride || user.progress.githubSync?.token || '');
    const filename = `codelingo-progress-${user.username}.json`;
    let gistId = (user.progress.githubSync?.gistId || '').trim();
    if (!gistId) {
      gistId = await findExistingGist(token, user.username);
    }

    const payload = {
      description: `CodeLingo Progress Backup (${user.username})`,
      public: false,
      files: {
        [filename]: { content: exportUserBackup(user) }
      }
    };
    const url = gistId
      ? `https://api.github.com/gists/${gistId}`
      : 'https://api.github.com/gists';
    const method = gistId ? 'PATCH' : 'POST';

    const resp = await fetch(url, {
      method,
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => resp.statusText);
      throw new Error(`Error al sincronizar con GitHub (${resp.status}): ${errTxt.slice(0, 120)}`);
    }
    const data = await resp.json();
    user.progress.githubSync = {
      token,
      gistId: data.id,
      lastSynced: new Date().toISOString()
    };
    saveUserProgress(user);
    return { gistId: data.id, url: data.html_url, syncedAt: user.progress.githubSync.lastSynced };
  }

  async function pullFromGitHub(user, tokenOverride, gistIdOverride) {
    const token = cleanGithubToken(tokenOverride || user?.progress?.githubSync?.token || '');
    let gistId = (gistIdOverride || user?.progress?.githubSync?.gistId || '').trim();
    if (!gistId) {
      gistId = await findExistingGist(token, user?.username);
    }
    if (!gistId) {
      throw new Error('Aún no existe un respaldo en tu GitHub. Entra primero a tu cuenta y actívalo en Perfil & Sync.');
    }
    const resp = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (!resp.ok) {
      throw new Error(`No se pudo descargar el Gist (${resp.status}). Verifica el Token.`);
    }
    const data = await resp.json();
    const fileEntry = Object.values(data.files || {}).find((f) => f.filename.startsWith('codelingo-progress-'));
    if (!fileEntry || !fileEntry.content) {
      throw new Error('El Gist no contiene un respaldo válido de CodeLingo.');
    }
    const imported = importUserBackup(fileEntry.content);
    if (user && user.username === imported.username) {
      imported.progress = smartMergeProgress(user.progress, imported.progress);
    }
    imported.progress.githubSync = {
      token,
      gistId,
      lastSynced: new Date().toISOString()
    };
    saveUserProgress(imported);
    return imported;
  }

  // Automatic silent two-way sync (pull + merge + push) when online & token configured
  async function autoSyncWithGitHub(user, tokenOverride) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { synced: false, offline: true };
    }
    const rawTok = (tokenOverride || user?.progress?.githubSync?.token || '').trim();
    if (!rawTok) return { synced: false, noToken: true };
    const token = cleanGithubToken(rawTok);

    let gistId = (user.progress.githubSync?.gistId || '').trim();
    if (!gistId) {
      gistId = await findExistingGist(token, user.username);
    }

    if (gistId) {
      try {
        const resp = await fetch(`https://api.github.com/gists/${gistId}`, {
          headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github+json' }
        });
        if (resp.ok) {
          const data = await resp.json();
          const fileEntry = Object.values(data.files || {}).find((f) => f.filename.startsWith('codelingo-progress-'));
          if (fileEntry && fileEntry.content) {
            const parsed = JSON.parse(fileEntry.content);
            if (parsed?.user?.progress) {
              user.progress = smartMergeProgress(user.progress, parsed.user.progress);
            }
          }
        }
      } catch (_) {}
    }

    user.progress.githubSync = Object.assign({}, user.progress.githubSync || {}, { token, gistId });
    const pushRes = await syncToGitHub(user, token);
    return { synced: true, gistId: pushRes.gistId, syncedAt: pushRes.syncedAt, user };
  }

  // 1-Click Magic Sync Link / Code (UTF-8 safe URL-safe Base64, zero tokens or servers)
  function utf8ToBase64Url(str) {
    let b64;
    if (typeof Buffer !== 'undefined') {
      b64 = Buffer.from(str, 'utf8').toString('base64');
    } else {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      b64 = btoa(bin);
    }
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToUtf8(b64url) {
    let b64 = String(b64url || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(b64, 'base64').toString('utf8');
    }
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function createMagicSyncCode(user) {
    const cleanProgress = Object.assign({}, user.progress);
    delete cleanProgress.githubSync;
    const payload = {
      v: 1,
      u: user.username,
      d: user.displayName,
      s: user.salt,
      h: user.passwordHash,
      p: cleanProgress
    };
    return utf8ToBase64Url(JSON.stringify(payload));
  }

  function importMagicSyncCode(input) {
    let raw = String(input || '').trim();
    const hashMatch = raw.match(/#sync=([A-Za-z0-9_-]+)/);
    if (hashMatch) raw = hashMatch[1];
    if (!raw) throw new Error('Pega un enlace o código de sincronización válido.');

    let parsed;
    try {
      parsed = JSON.parse(base64UrlToUtf8(raw));
    } catch (_) {
      throw new Error('El enlace o código está incompleto o dañado. Cópialo de nuevo.');
    }
    if (!parsed || !parsed.u || !parsed.p) {
      throw new Error('Código de sincronización inválido.');
    }

    const existing = dbCache.users[parsed.u];
    const incomingProgress = Object.assign(createDefaultProgress(), parsed.p);
    const finalProgress = existing
      ? smartMergeProgress(existing.progress, incomingProgress)
      : incomingProgress;

    const user = {
      username: parsed.u,
      displayName: parsed.d || parsed.u,
      salt: parsed.s || existing?.salt || '',
      passwordHash: parsed.h || existing?.passwordHash || '',
      createdAt: existing?.createdAt || new Date().toISOString(),
      progress: finalProgress
    };
    dbCache.users[user.username] = user;
    LS.setItem(SESSION_KEY, user.username);
    IDB.set(SESSION_KEY, user.username);
    persistDB();
    return user;
  }

  function resetAllForTest() {
    dbCache = { version: 1, users: {} };
    LS.removeItem(STORAGE_KEY);
    LS.removeItem(SESSION_KEY);
  }

  const api = {
    sha256,
    todayStr,
    ACHIEVEMENTS,
    LEVELS,
    initStorage,
    register,
    login,
    logout,
    getCurrentUser,
    listUsers,
    getLevelInfo,
    regenerateHearts,
    updateStreakAndXp,
    recordSrsResult,
    getDueReviewItems,
    checkAndUnlockAchievements,
    completeLesson,
    saveUserProgress,
    exportUserBackup,
    importUserBackup,
    createMagicSyncCode,
    importMagicSyncCode,
    smartMergeProgress,
    syncToGitHub,
    pullFromGitHub,
    autoSyncWithGitHub,
    resetAllForTest
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.CodeLingoStorage = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
