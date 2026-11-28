/**
 * CodeLingo Main UI Application Controller
 */
(function () {
  'use strict';

  const Storage = window.CodeLingoStorage;
  const Audio = window.CodeLingoAudio;
  const Sandbox = window.CodeLingoSandbox;
  const Curriculum = window.CodeLingoCurriculum;

  const state = {
    user: null,
    authMode: 'login',
    view: 'learn',
    docsFilterTrack: 'all',
    docsSearch: '',
    docsOnlyBookmarks: false,
    sandboxLang: 'javascript',
    sandboxCode: '',
    // Active lesson/review session
    session: null
  };

  // ==================== HELPERS ====================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRichText(text) {
    return escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
  }

  function updateOfflineBadge() {
    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const el = $('offline-indicator');
    const side = $('sidebar-offline-status');
    if (el) el.textContent = online ? '🟢 En línea · Offline listo' : '✈️ Modo Sin Conexión';
    if (side) side.textContent = online ? '🟢 En línea · Caché offline activa' : '✈️ Trabajando 100% sin conexión';
  }

  // ==================== AUTH FLOW ====================
  function renderSavedAccounts() {
    const users = Storage.listUsers();
    const wrap = $('saved-accounts');
    const list = $('saved-accounts-list');
    if (!users.length) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    list.innerHTML = users
      .map(
        (u) =>
          `<button type="button" class="account-pill" data-pick-user="${escapeHtml(u.username)}">👤 ${escapeHtml(u.displayName)} (⚡${u.xp})</button>`
      )
      .join('');
    list.querySelectorAll('[data-pick-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setAuthMode('login');
        $('input-username').value = btn.getAttribute('data-pick-user');
        $('input-password').focus();
      });
    });
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    $('tab-login').classList.toggle('active', mode === 'login');
    $('tab-register').classList.toggle('active', mode === 'register');
    $('field-display-name').classList.toggle('hidden', mode === 'login');
    $('auth-submit-btn').textContent =
      mode === 'login' ? 'Entrar y Seguir Aprendiendo' : 'Crear Cuenta y Empezar';
    $('auth-error').classList.add('hidden');
  }

  function showAuthScreen() {
    $('auth-screen').classList.remove('hidden');
    $('app-shell').classList.add('hidden');
    $('lesson-overlay').classList.add('hidden');
    renderSavedAccounts();
    const users = Storage.listUsers();
    setAuthMode(users.length ? 'login' : 'register');
  }

  function enterApp(user) {
    state.user = user;
    applyTheme(user.progress.settings.theme);
    Audio.setEnabled(user.progress.settings.sound !== false);
    $('auth-screen').classList.add('hidden');
    $('app-shell').classList.remove('hidden');
    updateTopbarStats();
    navigateTo(state.view || 'learn');
    triggerBackgroundSync(false);
  }

  let syncInFlight = false;
  async function triggerBackgroundSync(notifyOnSuccess) {
    if (!state.user || syncInFlight) return;
    if (!state.user.progress.githubSync?.token) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    syncInFlight = true;
    const badge = $('offline-indicator');
    if (badge) badge.textContent = '☁️ Sincronizando...';
    try {
      const res = await Storage.autoSyncWithGitHub(state.user);
      if (res.synced) {
        updateTopbarStats();
        if (state.view === 'learn') renderLearnView();
        else if (state.view === 'profile') renderProfileView();
        if (badge) badge.textContent = '☁️ Sincronizado · Offline listo';
        if (notifyOnSuccess) showToast('☁️ Progreso sincronizado con tu GitHub');
      }
    } catch (_) {
      updateOfflineBadge();
    } finally {
      syncInFlight = false;
    }
  }

  function updateTopbarStats() {
    if (!state.user) return;
    Storage.regenerateHearts(state.user.progress);
    const p = state.user.progress;
    $('stat-streak').textContent = p.streak;
    $('stat-xp').textContent = p.xp;
    $('stat-hearts').textContent = p.hearts;

    const dueCount = Storage.getDueReviewItems(state.user, 20).length;
    [$('side-review-badge'), $('mob-review-badge')].forEach((b) => {
      if (!b) return;
      b.textContent = dueCount;
      b.classList.toggle('hidden', dueCount === 0);
    });
  }

  // ==================== NAVIGATION ====================
  function navigateTo(view) {
    state.view = view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });
    updateTopbarStats();
    if (view === 'learn') renderLearnView();
    else if (view === 'review') renderReviewView();
    else if (view === 'docs') renderDocsView();
    else if (view === 'sandbox') renderSandboxView();
    else if (view === 'profile') renderProfileView();
    window.scrollTo(0, 0);
  }

  // ==================== VIEW 1: LEARN PATH (DUOLINGO) ====================
  function renderLearnView() {
    const tracks = Curriculum.getTracks();
    const activeTrackId = state.user.progress.settings.activeTrack || 'html';
    const track = Curriculum.findTrack(activeTrackId);
    const p = state.user.progress;

    const today = Storage.todayStr();
    const todayXp = p.todayDate === today ? p.todayXp : 0;
    const goal = p.dailyGoal || 50;
    const goalPct = Math.min(100, Math.round((todayXp / goal) * 100));

    const completedInTrack = track.lessons.filter((l) => p.completedLessons[l.id]).length;
    const trackPct = Math.round((completedInTrack / track.lessons.length) * 100);

    // Group lessons by level (Básico, Intermedio, Avanzado)
    const levels = ['Básico', 'Intermedio', 'Avanzado'];
    let firstIncompleteFound = false;

    let pathHtml = '';
    const offsets = ['', 'offset-left', '', 'offset-right'];
    let globalIdx = 0;

    for (const lvl of levels) {
      const lvlLessons = track.lessons.filter((l) => l.level === lvl);
      if (!lvlLessons.length) continue;
      pathHtml += `<div class="unit-divider">Nivel ${lvl}</div><div class="learning-path">`;
      for (const lesson of lvlLessons) {
        const done = p.completedLessons[lesson.id];
        let nodeState = 'state-open';
        if (done) nodeState = 'state-done';
        else if (!firstIncompleteFound) {
          nodeState = 'state-current';
          firstIncompleteFound = true;
        }
        const offsetClass = offsets[globalIdx % offsets.length];
        globalIdx++;
        const stars = done ? '⭐'.repeat(done.stars) + '☆'.repeat(3 - done.stars) : '☆☆☆';
        const icon = done ? '✓' : nodeState === 'state-current' ? '▶' : track.icon;

        pathHtml += `
          <div class="path-node-wrap ${offsetClass}">
            <button class="path-node-btn ${nodeState}" data-start-lesson="${lesson.id}" aria-label="${escapeHtml(lesson.title)}">
              ${icon}
            </button>
            <div class="node-stars">${stars}</div>
            <div class="node-label">${escapeHtml(lesson.title)}</div>
            <div class="node-sub">${escapeHtml(lesson.subtitle)} · +${lesson.xp} XP</div>
          </div>
        `;
      }
      pathHtml += `</div>`;
    }

    $('page-content').innerHTML = `
      <div class="track-scroll" role="tablist" aria-label="Rutas de aprendizaje">
        ${tracks
          .map(
            (t) => `
          <button type="button" class="track-chip ${t.id === track.id ? 'active' : ''}"
                  style="--track-color:${t.color}" data-pick-track="${t.id}">
            <span>${t.icon}</span>
            <span>${escapeHtml(t.name)}</span>
          </button>`
          )
          .join('')}
      </div>

      <div class="daily-goal-card">
        <div style="flex:1;min-width:190px;">
          <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.9rem;">
            <span>🎯 Meta diaria de estudio</span>
            <span>${todayXp} / ${goal} XP</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${goalPct}%"></div>
          </div>
        </div>
        <div style="font-size:0.82rem;color:var(--text-muted);font-weight:700;">
          ${goalPct >= 100 ? '🎉 ¡Meta cumplida hoy!' : '¡Sigue así!'}
        </div>
      </div>

      <div class="track-banner" style="background:linear-gradient(135deg, ${track.color}, #1e293b);">
        <div>
          <h2>${track.icon} Ruta ${escapeHtml(track.name)}</h2>
          <p>${escapeHtml(track.tagline)}</p>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-size:1.5rem;font-weight:900;">${trackPct}%</div>
          <div style="font-size:0.78rem;opacity:0.9;">${completedInTrack}/${track.lessons.length} lecciones</div>
        </div>
      </div>

      ${pathHtml}
    `;

    $('page-content').querySelectorAll('[data-pick-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.tap();
        state.user.progress.settings.activeTrack = btn.getAttribute('data-pick-track');
        Storage.saveUserProgress(state.user);
        renderLearnView();
      });
    });

    $('page-content').querySelectorAll('[data-start-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.tap();
        startLesson(btn.getAttribute('data-start-lesson'));
      });
    });
  }

  // ==================== LESSON PLAYER ====================
  function startLesson(lessonId) {
    if (state.user.progress.hearts <= 0) {
      showToast('❤️ Sin vidas. ¡Haz un Repaso Rápido para recuperarlas gratis!');
      navigateTo('review');
      return;
    }
    const found = Curriculum.findLesson(lessonId);
    if (!found) return;

    const steps = [];
    found.lesson.docs.forEach((doc, idx) => {
      steps.push({ kind: 'doc', doc, docKey: `${found.lesson.id}:doc:${idx}` });
    });
    found.lesson.exercises.forEach((ex, idx) => {
      steps.push({
        kind: 'exercise',
        exercise: ex,
        exerciseIndex: idx,
        cardKey: `${found.lesson.id}:ex:${idx}`
      });
    });

    state.session = {
      mode: 'lesson',
      track: found.track,
      lesson: found.lesson,
      steps,
      stepIdx: 0,
      mistakes: 0,
      correctCount: 0,
      totalExercises: found.lesson.exercises.length,
      answered: false,
      lastCorrect: false,
      selectedMcq: null,
      blockOrder: [],
      blockPool: [],
      codeValue: '',
      fillValue: '',
      runResult: null,
      feedbackText: ''
    };

    $('lesson-overlay').classList.remove('hidden');
    prepareStep();
  }

  function startReviewSession(refillHeartsMode) {
    const due = Storage.getDueReviewItems(state.user, 6);
    const steps = [];

    for (const item of due) {
      const found = Curriculum.findLesson(item.lessonId);
      if (found && found.lesson.exercises[item.exerciseIndex]) {
        steps.push({
          kind: 'exercise',
          exercise: found.lesson.exercises[item.exerciseIndex],
          exerciseIndex: item.exerciseIndex,
          trackId: found.track.id,
          lessonId: found.lesson.id,
          cardKey: item.key
        });
      }
    }

    // If no SRS items yet, pull random exercises from completed or starter lessons
    if (steps.length < 4) {
      const allTracks = Curriculum.getTracks();
      const pool = [];
      for (const t of allTracks) {
        for (const l of t.lessons.slice(0, 2)) {
          l.exercises.forEach((ex, idx) => {
            pool.push({
              kind: 'exercise',
              exercise: ex,
              exerciseIndex: idx,
              trackId: t.id,
              lessonId: l.id,
              cardKey: `${l.id}:ex:${idx}`
            });
          });
        }
      }
      for (const item of shuffle(pool)) {
        if (steps.length >= 5) break;
        if (!steps.some((s) => s.cardKey === item.cardKey)) steps.push(item);
      }
    }

    state.session = {
      mode: 'review',
      refillHearts: !!refillHeartsMode,
      track: { name: 'Repaso Inteligente', icon: '🧠', id: 'review' },
      lesson: { id: 'review', title: 'Sesión de Memoria Espaciada', xp: 25 },
      steps,
      stepIdx: 0,
      mistakes: 0,
      correctCount: 0,
      totalExercises: steps.length,
      answered: false,
      lastCorrect: false,
      selectedMcq: null,
      blockOrder: [],
      blockPool: [],
      codeValue: '',
      fillValue: '',
      runResult: null,
      feedbackText: ''
    };

    $('lesson-overlay').classList.remove('hidden');
    prepareStep();
  }

  function prepareStep() {
    const s = state.session;
    if (!s) return;
    if (s.stepIdx >= s.steps.length) {
      renderLessonComplete();
      return;
    }

    const step = s.steps[s.stepIdx];
    s.answered = false;
    s.lastCorrect = false;
    s.selectedMcq = null;
    s.runResult = null;
    s.feedbackText = '';
    s.fillValue = '';

    if (step.kind === 'exercise') {
      const ex = step.exercise;
      if (ex.type === 'blocks') {
        s.blockOrder = [];
        const allToks = [...ex.tokens, ...(ex.distractors || [])];
        s.blockPool = shuffle(allToks.map((text, idx) => ({ id: idx, text })));
      } else if (ex.type === 'code') {
        s.codeValue = ex.starterCode || '';
      }
    }

    renderLessonStep();
  }

  function renderLessonStep() {
    const s = state.session;
    const step = s.steps[s.stepIdx];
    const pct = Math.round((s.stepIdx / s.steps.length) * 100);
    $('lesson-progress-fill').style.width = `${pct}%`;
    $('lesson-hearts').textContent = state.user.progress.hearts;

    const body = $('lesson-body');
    const footer = $('lesson-footer');
    const footerInner = $('lesson-footer-inner');
    footer.className = 'lesson-footer';

    if (step.kind === 'doc') {
      const d = step.doc;
      const isBookmarked = state.user.progress.bookmarks.includes(step.docKey);
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="step-badge">📖 Documentación Divertida · ${escapeHtml(s.lesson.title)}</span>
          <button id="bookmark-doc-btn" class="btn btn-ghost btn-sm" type="button">
            ${isBookmarked ? '🔖 Guardado' : '📑 Guardar'}
          </button>
        </div>
        <div class="doc-card">
          <h3>${escapeHtml(d.title)}</h3>
          <p>${formatRichText(d.body)}</p>
          ${d.code ? `<div class="code-block">${escapeHtml(d.code)}</div>` : ''}
          ${d.goodPractice ? `<div class="callout callout-good"><strong>✅ Buena Práctica:</strong> ${formatRichText(d.goodPractice)}</div>` : ''}
          ${d.avoid ? `<div class="callout callout-avoid"><strong>❌ Evita esto:</strong> ${formatRichText(d.avoid)}</div>` : ''}
          ${d.tip ? `<div class="callout callout-tip"><strong>💡 Pro Tip:</strong> ${formatRichText(d.tip)}</div>` : ''}
        </div>
      `;

      $('bookmark-doc-btn').addEventListener('click', () => {
        const bm = state.user.progress.bookmarks;
        const idx = bm.indexOf(step.docKey);
        if (idx === -1) {
          bm.push(step.docKey);
          showToast('🔖 Guardado en tu Biblioteca de Docs');
        } else {
          bm.splice(idx, 1);
        }
        Storage.saveUserProgress(state.user);
        renderLessonStep();
      });

      footerInner.innerHTML = `
        <button id="doc-next-btn" class="btn btn-primary btn-block" type="button">
          ${s.steps[s.stepIdx + 1]?.kind === 'doc' ? 'Siguiente Concepto →' : '¡Entendido, a practicar! 🚀'}
        </button>
      `;
      $('doc-next-btn').addEventListener('click', () => {
        Audio.tap();
        s.stepIdx++;
        prepareStep();
      });
      return;
    }

    // Exercise Step
    const ex = step.exercise;
    if (ex.type === 'mcq') {
      body.innerHTML = `
        <span class="step-badge">🎯 Quiz Rápido</span>
        <h2 style="margin:0 0 10px;font-size:1.25rem;">${formatRichText(ex.prompt)}</h2>
        ${ex.code ? `<div class="code-block">${escapeHtml(ex.code)}</div>` : ''}
        <div class="mcq-list">
          ${ex.options
            .map((opt, idx) => {
              let cls = '';
              if (s.answered) {
                if (idx === ex.answer) cls = 'correct';
                else if (idx === s.selectedMcq) cls = 'wrong';
              } else if (idx === s.selectedMcq) {
                cls = 'selected';
              }
              return `
                <button type="button" class="mcq-option ${cls}" data-mcq-idx="${idx}" ${s.answered ? 'disabled' : ''}>
                  <span class="mcq-key">${idx + 1}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>`;
            })
            .join('')}
        </div>
      `;
      body.querySelectorAll('[data-mcq-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Audio.tap();
          s.selectedMcq = parseInt(btn.getAttribute('data-mcq-idx'), 10);
          renderLessonStep();
        });
      });
    } else if (ex.type === 'blocks') {
      body.innerHTML = `
        <span class="step-badge">🧩 Ordena el Código</span>
        <h2 style="margin:0 0 8px;font-size:1.2rem;">${formatRichText(ex.prompt)}</h2>
        <p style="margin:0;font-size:0.85rem;color:var(--text-muted);">Toca los bloques en el orden correcto. Toca uno arriba para quitarlo.</p>
        <div class="blocks-answer-zone" id="blocks-answer">
          ${
            s.blockOrder.length
              ? s.blockOrder
                  .map(
                    (item, pos) =>
                      `<button type="button" class="token-chip in-answer" data-rm-pos="${pos}" ${s.answered ? 'disabled' : ''}>${escapeHtml(item.text)}</button>`
                  )
                  .join('')
              : '<span style="color:#64748b;font-size:0.86rem;">Toca los bloques de abajo aquí...</span>'
          }
        </div>
        <div class="blocks-bank" id="blocks-bank">
          ${s.blockPool
            .map((item) => {
              const used = s.blockOrder.some((b) => b.id === item.id);
              return `<button type="button" class="token-chip ${used ? 'used' : ''}" data-add-id="${item.id}" ${s.answered ? 'disabled' : ''}>${escapeHtml(item.text)}</button>`;
            })
            .join('')}
        </div>
      `;
      body.querySelectorAll('[data-add-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Audio.tap();
          const id = parseInt(btn.getAttribute('data-add-id'), 10);
          const tok = s.blockPool.find((x) => x.id === id);
          if (tok && !s.blockOrder.some((b) => b.id === id)) {
            s.blockOrder.push(tok);
            renderLessonStep();
          }
        });
      });
      body.querySelectorAll('[data-rm-pos]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Audio.tap();
          s.blockOrder.splice(parseInt(btn.getAttribute('data-rm-pos'), 10), 1);
          renderLessonStep();
        });
      });
    } else if (ex.type === 'fill') {
      body.innerHTML = `
        <span class="step-badge">✍️ Completa el Código</span>
        <h2 style="margin:0 0 10px;font-size:1.2rem;">${formatRichText(ex.prompt)}</h2>
        <div class="fill-box">${escapeHtml(ex.before)}<input id="fill-input" class="fill-input" type="text" value="${escapeHtml(s.fillValue)}" placeholder="${escapeHtml(ex.placeholder || '...')}" autocomplete="off" autocapitalize="off" spellcheck="false" ${s.answered ? 'disabled' : ''}>${escapeHtml(ex.after)}</div>
      `;
      const inp = $('fill-input');
      if (inp && !s.answered) {
        inp.focus();
        inp.addEventListener('input', (e) => {
          s.fillValue = e.target.value;
          const checkBtn = $('check-answer-btn');
          if (checkBtn) checkBtn.disabled = !s.fillValue.trim();
        });
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && s.fillValue.trim()) checkCurrentExercise();
        });
      }
    } else if (ex.type === 'code') {
      const symbols = getQuickSymbols(ex.lang);
      const sqlSchemaHint =
        ex.lang === 'sql'
          ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px;">Tablas disponibles: <code>usuarios(id, nombre, ciudad, edad, activo)</code> · <code>cursos(id, titulo, categoria, precio)</code> · <code>inscripciones(id, usuario_id, curso_id, progreso)</code></div>`
          : '';

      body.innerHTML = `
        <span class="step-badge">💻 Reto de Código Real (${ex.lang.toUpperCase()})</span>
        <h2 style="margin:0 0 8px;font-size:1.18rem;">${formatRichText(ex.prompt)}</h2>
        ${sqlSchemaHint}
        <div class="editor-wrap">
          <div class="editor-toolbar">
            ${symbols.map((sym) => `<button type="button" class="sym-btn" data-insert-sym="${escapeHtml(sym)}">${escapeHtml(sym === '    ' ? 'Tab' : sym)}</button>`).join('')}
          </div>
          <textarea id="code-editor" class="code-textarea" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Escribe tu código aquí...">${escapeHtml(s.codeValue)}</textarea>
        </div>
        <div class="editor-actions">
          <button id="btn-run-code" class="btn btn-blue btn-sm" type="button">▶ Ejecutar</button>
          <button id="btn-hint-code" class="btn btn-ghost btn-sm" type="button">💡 Pista</button>
          <button id="btn-solution-code" class="btn btn-ghost btn-sm" type="button">👀 Ver solución</button>
        </div>
        <div id="code-run-output"></div>
      `;

      const editor = $('code-editor');
      editor.addEventListener('input', (e) => {
        s.codeValue = e.target.value;
      });
      editor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          insertAtCursor(editor, '  ');
          s.codeValue = editor.value;
        }
      });
      body.querySelectorAll('[data-insert-sym]').forEach((btn) => {
        btn.addEventListener('click', () => {
          insertAtCursor(editor, btn.getAttribute('data-insert-sym'));
          s.codeValue = editor.value;
        });
      });

      $('btn-run-code').addEventListener('click', () => {
        const res = Sandbox.evaluateChallenge(ex, s.codeValue);
        s.runResult = res.runResult;
        renderRunOutput($('code-run-output'), ex.lang, res.runResult);
      });
      $('btn-hint-code').addEventListener('click', () => {
        showToast('💡 ' + (ex.hint || 'Revisa la documentación de esta lección.'));
      });
      $('btn-solution-code').addEventListener('click', () => {
        s.codeValue = ex.solution || '';
        editor.value = s.codeValue;
        showToast('👀 Solución cargada. Estúdiala y ejecútala para practicar.');
      });

      if (s.runResult) {
        renderRunOutput($('code-run-output'), ex.lang, s.runResult);
      }
    }

    // Footer buttons & feedback
    if (!s.answered) {
      let canCheck = true;
      if (ex.type === 'mcq') canCheck = s.selectedMcq !== null;
      else if (ex.type === 'blocks') canCheck = s.blockOrder.length > 0;
      else if (ex.type === 'fill') canCheck = s.fillValue.trim().length > 0;

      footerInner.innerHTML = `
        <button id="check-answer-btn" class="btn btn-primary btn-block" type="button" ${canCheck ? '' : 'disabled'}>
          ${ex.type === 'code' ? '▶ Probar y Comprobar Código' : 'Comprobar Respuesta'}
        </button>
      `;
      $('check-answer-btn').addEventListener('click', checkCurrentExercise);
    } else {
      footer.classList.add(s.lastCorrect ? 'feedback-ok' : 'feedback-err');
      footerInner.innerHTML = `
        <div class="feedback-msg">
          <strong>${s.lastCorrect ? '🎉 ¡Correcto!' : '💡 Casi — aprende de esto:'}</strong>
          <span>${formatRichText(s.feedbackText)}</span>
        </div>
        <button id="continue-step-btn" class="btn ${s.lastCorrect ? 'btn-primary' : 'btn-danger'} btn-block" type="button">
          Continuar →
        </button>
      `;
      $('continue-step-btn').addEventListener('click', () => {
        Audio.tap();
        if (state.user.progress.hearts <= 0 && s.mode === 'lesson') {
          showToast('❤️ Te quedaste sin vidas. ¡Practica en Repaso para recuperarlas!');
          closeLessonOverlay();
          navigateTo('review');
          return;
        }
        s.stepIdx++;
        prepareStep();
      });
    }
  }

  function getQuickSymbols(lang) {
    if (lang === 'html') return ['<', '>', '/', '=', '"', '<h1>', '<p>', '    '];
    if (lang === 'css') return ['{', '}', ':', ';', '.', '#', 'var(', '    '];
    if (lang === 'sql') return ['SELECT ', 'FROM ', 'WHERE ', '=', "'", '*', ';', 'GROUP BY '];
    if (lang === 'git') return ['git ', 'add .', 'commit -m ""', 'switch -c ', 'merge ', 'push '];
    return ['(', ')', '{', '}', '[', ']', '=', '=>', ':', ';', '"', "'", '    '];
  }

  function insertAtCursor(textarea, text) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const val = textarea.value;
    textarea.value = val.slice(0, start) + text + val.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start + text.length;
    textarea.focus();
  }

  function renderRunOutput(container, lang, runResult) {
    if (!container || !runResult) return;
    if (!runResult.ok) {
      container.innerHTML = `<div class="output-panel error">❌ ${escapeHtml(runResult.error)}</div>`;
      return;
    }
    if (lang === 'html' || lang === 'css') {
      const iframe = document.createElement('iframe');
      iframe.className = 'preview-iframe';
      iframe.setAttribute('sandbox', '');
      iframe.srcdoc = runResult.previewDoc;
      container.innerHTML = '<div style="font-size:0.78rem;color:var(--text-muted);margin-top:8px;">Vista previa en vivo:</div>';
      container.appendChild(iframe);
      return;
    }
    if (lang === 'sql') {
      if (runResult.rows && runResult.rows.length) {
        const cols = runResult.columns;
        const thead = `<tr>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>`;
        const tbody = runResult.rows
          .map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(r[c])}</td>`).join('')}</tr>`)
          .join('');
        container.innerHTML = `
          <div class="output-panel">
            <div style="margin-bottom:6px;color:#38bdf8;">${escapeHtml(runResult.message)}</div>
            <table class="sql-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>
          </div>`;
      } else {
        container.innerHTML = `<div class="output-panel">${escapeHtml(runResult.message || 'Sin filas devueltas.')}</div>`;
      }
      return;
    }
    container.innerHTML = `<div class="output-panel">${escapeHtml(runResult.output || '(ejecutado sin salida en consola)')}</div>`;
  }

  function checkCurrentExercise() {
    const s = state.session;
    const step = s.steps[s.stepIdx];
    const ex = step.exercise;
    let isCorrect = false;
    let feedback = ex.explanation || '';

    if (ex.type === 'mcq') {
      isCorrect = s.selectedMcq === ex.answer;
    } else if (ex.type === 'blocks') {
      const userSeq = s.blockOrder.map((b) => b.text).join(' ');
      const expectedSeq = ex.tokens.join(' ');
      isCorrect = userSeq === expectedSeq;
      if (!isCorrect) feedback = `Orden correcto: ${expectedSeq}. ${feedback}`;
    } else if (ex.type === 'fill') {
      const val = s.fillValue.trim();
      isCorrect = ex.accepted.some((acc) => acc.toLowerCase() === val.toLowerCase());
      if (!isCorrect) feedback = `Respuesta esperada: ${ex.accepted[0]}. ${feedback}`;
    } else if (ex.type === 'code') {
      const evalRes = Sandbox.evaluateChallenge(ex, s.codeValue);
      s.runResult = evalRes.runResult;
      isCorrect = evalRes.passed;
      feedback = isCorrect ? `${evalRes.feedback} ${ex.explanation || ''}` : evalRes.feedback;
      if (isCorrect) state.user.progress.stats.codeChallengesSolved += 1;
    }

    s.answered = true;
    s.lastCorrect = isCorrect;
    s.feedbackText = feedback;

    // Record SRS spaced repetition
    Storage.recordSrsResult(
      state.user,
      step.cardKey,
      {
        trackId: step.trackId || s.track.id,
        lessonId: step.lessonId || s.lesson.id,
        exerciseIndex: step.exerciseIndex
      },
      isCorrect
    );

    if (isCorrect) {
      s.correctCount++;
      Audio.correct();
    } else {
      s.mistakes++;
      Audio.wrong();
      if (s.mode === 'lesson') {
        state.user.progress.hearts = Math.max(0, state.user.progress.hearts - 1);
        state.user.progress.lastHeartUpdate = Date.now();
        Storage.saveUserProgress(state.user);
      }
    }

    renderLessonStep();
  }

  function renderLessonComplete() {
    const s = state.session;
    Audio.complete();
    $('lesson-progress-fill').style.width = '100%';
    const scorePct = s.totalExercises ? Math.round((s.correctCount / s.totalExercises) * 100) : 100;
    const baseXp = s.lesson.xp || 25;
    const bonus = s.mistakes === 0 ? 10 : 0;
    const totalXp = baseXp + bonus;

    let stars = 3;
    let newAchievements = [];

    if (s.mode === 'lesson') {
      const res = Storage.completeLesson(
        state.user,
        s.lesson.id,
        scorePct,
        totalXp,
        s.mistakes,
        Curriculum.getTracks()
      );
      stars = res.stars;
      newAchievements = res.newAchievements;
    } else {
      state.user.progress.stats.reviewsCompleted += 1;
      if (s.refillHearts || state.user.progress.hearts < state.user.progress.maxHearts) {
        state.user.progress.hearts = state.user.progress.maxHearts;
      }
      Storage.updateStreakAndXp(state.user, totalXp);
      newAchievements = Storage.checkAndUnlockAchievements(state.user, Curriculum.getTracks());
      Storage.saveUserProgress(state.user);
    }

    $('lesson-body').innerHTML = `
      <div class="celebration">
        <div class="trophy">${s.mistakes === 0 ? '🏆' : '🎉'}</div>
        <h2>${s.mode === 'lesson' ? '¡Lección Completada!' : '¡Repaso Completado!'}</h2>
        <p style="color:var(--text-muted);margin:0 0 18px;">${escapeHtml(s.lesson.title)}</p>
        <div style="font-size:2rem;margin-bottom:16px;">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <div class="stats-grid" style="max-width:460px;margin:0 auto 18px;">
          <div class="stat-box"><div class="big" style="color:var(--gold);">+${totalXp}</div><div class="lbl">XP Ganados</div></div>
          <div class="stat-box"><div class="big" style="color:var(--green);">${scorePct}%</div><div class="lbl">Precisión</div></div>
          <div class="stat-box"><div class="big" style="color:#fb923c;">🔥 ${state.user.progress.streak}</div><div class="lbl">Racha</div></div>
          <div class="stat-box"><div class="big" style="color:var(--red);">❤️ ${state.user.progress.hearts}</div><div class="lbl">Vidas</div></div>
        </div>
        ${
          newAchievements.length
            ? `<div class="card" style="max-width:460px;margin:0 auto;border-color:var(--gold);">
                <h3>🏅 ¡Nueva(s) Medalla(s) Desbloqueada(s)!</h3>
                ${newAchievements.map((a) => `<div style="margin:6px 0;">${a.icon} <strong>${escapeHtml(a.title)}</strong> — ${escapeHtml(a.desc)}</div>`).join('')}
              </div>`
            : ''
        }
      </div>
    `;

    $('lesson-footer').className = 'lesson-footer';
    $('lesson-footer-inner').innerHTML = `
      <button id="finish-lesson-btn" class="btn btn-primary btn-block" type="button">Volver al Mapa</button>
    `;
    $('finish-lesson-btn').addEventListener('click', () => {
      closeLessonOverlay();
      navigateTo(s.mode === 'review' ? 'review' : 'learn');
    });
    triggerBackgroundSync(false);
  }

  function closeLessonOverlay() {
    state.session = null;
    $('lesson-overlay').classList.add('hidden');
    updateTopbarStats();
  }

  // ==================== VIEW 2: SPACED REPETITION REVIEW ====================
  function renderReviewView() {
    const p = state.user.progress;
    const due = Storage.getDueReviewItems(state.user, 20);
    const totalTracked = Object.keys(p.srs || {}).length;
    const mastered = Object.values(p.srs || {}).filter((x) => x.box >= 4).length;

    $('page-content').innerHTML = `
      <div class="card">
        <h3>🧠 Repaso Inteligente (Memoria Espaciada)</h3>
        <p style="color:var(--text-muted);line-height:1.6;">
          Nuestro algoritmo <strong>Leitner (SRS)</strong> recuerda exactamente qué conceptos te costaron más y te los vuelve a preguntar justo antes de que los olvides. Además, completar un repaso <strong>restaura todas tus vidas ❤️</strong>.
        </p>
        <div class="stats-grid">
          <div class="stat-box"><div class="big" style="color:var(--blue);">${due.length}</div><div class="lbl">Pendientes Hoy</div></div>
          <div class="stat-box"><div class="big" style="color:var(--green);">${mastered}</div><div class="lbl">Dominados</div></div>
          <div class="stat-box"><div class="big">${totalTracked}</div><div class="lbl">Conceptos Practicados</div></div>
          <div class="stat-box"><div class="big" style="color:var(--red);">❤️ ${p.hearts}/${p.maxHearts}</div><div class="lbl">Vidas Actuales</div></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button id="btn-start-review" class="btn btn-primary" type="button">🧠 Iniciar Repaso (+25 XP)</button>
          <button id="btn-refill-hearts" class="btn btn-blue" type="button">❤️ Practicar y Recargar Vidas</button>
        </div>
      </div>

      ${
        due.length
          ? `<div class="card">
              <h3>📌 Conceptos por reforzar</h3>
              ${due
                .slice(0, 8)
                .map((item) => {
                  const found = Curriculum.findLesson(item.lessonId);
                  const title = found ? `${found.track.icon} ${found.lesson.title}` : item.lessonId;
                  return `<div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
                    <span>${escapeHtml(title)}</span>
                    <span style="font-size:0.8rem;color:var(--text-muted);">Nivel memoria ${item.box}/5 · Errores: ${item.mistakes}</span>
                  </div>`;
                })
                .join('')}
            </div>`
          : `<div class="card" style="text-align:center;color:var(--text-muted);">
              ¡Tu memoria está al día! Completa más lecciones o inicia una práctica libre arriba.
            </div>`
      }
    `;

    $('btn-start-review').addEventListener('click', () => startReviewSession(false));
    $('btn-refill-hearts').addEventListener('click', () => startReviewSession(true));
  }

  // ==================== VIEW 3: INTERACTIVE DOCS LIBRARY ====================
  function renderDocsView() {
    const tracks = Curriculum.getTracks();
    const bookmarks = state.user.progress.bookmarks || [];
    let items = Curriculum.searchDocs(state.docsSearch);
    if (state.docsFilterTrack !== 'all') {
      items = items.filter((it) => it.trackId === state.docsFilterTrack);
    }
    if (state.docsOnlyBookmarks) {
      items = items.filter((it) => bookmarks.includes(it.key));
    }

    $('page-content').innerHTML = `
      <div class="card">
        <h3>📚 Biblioteca de Documentación y Buenas Prácticas</h3>
        <p style="color:var(--text-muted);margin:0 0 12px;">Consulta cualquier concepto al instante sin conexión, busca por palabra clave o filtra tus guardados.</p>
        <div class="search-bar">
          <input id="docs-search-input" type="search" value="${escapeHtml(state.docsSearch)}" placeholder="Buscar: flexbox, join, closure, git stash, PEP 8...">
          <select id="docs-track-select" style="padding:10px 12px;border-radius:12px;border:2px solid var(--border);background:var(--bg);">
            <option value="all" ${state.docsFilterTrack === 'all' ? 'selected' : ''}>Todas las rutas</option>
            ${tracks.map((t) => `<option value="${t.id}" ${state.docsFilterTrack === t.id ? 'selected' : ''}>${t.icon} ${escapeHtml(t.name)}</option>`).join('')}
          </select>
          <button id="docs-bm-toggle" class="btn ${state.docsOnlyBookmarks ? 'btn-blue' : 'btn-ghost'} btn-sm" type="button">
            🔖 Guardados (${bookmarks.length})
          </button>
        </div>
      </div>

      ${
        items.length
          ? items
              .map((it) => {
                const isBm = bookmarks.includes(it.key);
                return `
                  <article class="doc-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                      <span class="step-badge" style="margin:0;">${it.trackIcon} ${escapeHtml(it.trackName)} · ${escapeHtml(it.level)}</span>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-ghost btn-sm" data-bm-key="${it.key}">${isBm ? '🔖 Guardado' : '📑 Guardar'}</button>
                        <button class="btn btn-primary btn-sm" data-practice-lesson="${it.lessonId}">Practicar</button>
                      </div>
                    </div>
                    <h3>${escapeHtml(it.doc.title)}</h3>
                    <p>${formatRichText(it.doc.body)}</p>
                    ${it.doc.code ? `<div class="code-block">${escapeHtml(it.doc.code)}</div>` : ''}
                    ${it.doc.goodPractice ? `<div class="callout callout-good"><strong>✅ Buena práctica:</strong> ${formatRichText(it.doc.goodPractice)}</div>` : ''}
                    ${it.doc.avoid ? `<div class="callout callout-avoid"><strong>❌ Evita esto:</strong> ${formatRichText(it.doc.avoid)}</div>` : ''}
                    ${it.doc.tip ? `<div class="callout callout-tip"><strong>💡 Pro Tip:</strong> ${formatRichText(it.doc.tip)}</div>` : ''}
                  </article>`;
              })
              .join('')
          : '<div class="card" style="text-align:center;color:var(--text-muted);">No se encontraron tarjetas con ese filtro.</div>'
      }
    `;

    $('docs-search-input').addEventListener('input', (e) => {
      state.docsSearch = e.target.value;
      renderDocsView();
      const inp = $('docs-search-input');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });
    $('docs-track-select').addEventListener('change', (e) => {
      state.docsFilterTrack = e.target.value;
      renderDocsView();
    });
    $('docs-bm-toggle').addEventListener('click', () => {
      state.docsOnlyBookmarks = !state.docsOnlyBookmarks;
      renderDocsView();
    });
    $('page-content').querySelectorAll('[data-bm-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-bm-key');
        const bm = state.user.progress.bookmarks;
        const idx = bm.indexOf(key);
        if (idx === -1) bm.push(key);
        else bm.splice(idx, 1);
        Storage.saveUserProgress(state.user);
        renderDocsView();
      });
    });
    $('page-content').querySelectorAll('[data-practice-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => startLesson(btn.getAttribute('data-practice-lesson')));
    });
  }

  // ==================== VIEW 4: FREE OFFLINE SANDBOX ====================
  const SANDBOX_STARTERS = {
    javascript: `// Sandbox JavaScript Offline\nconst lenguajes = ["HTML", "CSS", "JS", "Python", "SQL", "Git"];\nconst mensaje = lenguajes.map((l, i) => \`\${i + 1}. \${l}\`).join("\\n");\nconsole.log("Mi ruta de aprendizaje:\\n" + mensaje);`,
    python: `# Sandbox Python Offline\nnums = [1, 2, 3, 4, 5]\ncuadrados = [n * n for n in nums]\nprint(f"Cuadrados: {cuadrados}")\nprint(f"Suma total: {sum(cuadrados)}")`,
    html: `<h1 style="color:#58cc02">¡Hola desde CodeLingo!</h1>\n<p>Edita este HTML y presiona <strong>Ejecutar</strong>.</p>\n<button style="padding:8px 14px;border-radius:8px;">Botón de prueba</button>`,
    css: `.card {\n  background: #0f172a;\n  color: #f8fafc;\n  padding: 20px;\n  border-radius: 16px;\n}\n.btn {\n  background: #58cc02;\n  border: none;\n  padding: 10px 16px;\n  border-radius: 10px;\n  font-weight: bold;\n}`,
    sql: `-- Tablas: usuarios, cursos, inscripciones\nSELECT ciudad, COUNT(*) AS usuarios\nFROM usuarios\nGROUP BY ciudad\nORDER BY usuarios DESC;`,
    git: `# Terminal Git Virtual\ngit init\ngit status\ngit add .\ngit commit -m "feat: primer commit de prueba"\ngit switch -c feat/experimento\ngit branch`
  };

  function renderSandboxView() {
    if (!state.sandboxCode) state.sandboxCode = SANDBOX_STARTERS[state.sandboxLang];
    const langs = [
      { id: 'javascript', label: '⚡ JS' },
      { id: 'python', label: '🐍 Python' },
      { id: 'html', label: '🧱 HTML' },
      { id: 'css', label: '🎨 CSS' },
      { id: 'sql', label: '🗄️ SQL' },
      { id: 'git', label: '🌿 Git' }
    ];
    const symbols = getQuickSymbols(state.sandboxLang);

    $('page-content').innerHTML = `
      <div class="card">
        <h3>💻 Laboratorio Libre (100% Offline)</h3>
        <p style="color:var(--text-muted);margin:0 0 12px;">Experimenta sin límites con cualquiera de los 6 entornos integrados.</p>
        <div class="track-scroll">
          ${langs
            .map(
              (l) =>
                `<button type="button" class="track-chip ${l.id === state.sandboxLang ? 'active' : ''}" data-sb-lang="${l.id}">${l.label}</button>`
            )
            .join('')}
        </div>

        <div class="editor-wrap">
          <div class="editor-toolbar">
            ${symbols.map((sym) => `<button type="button" class="sym-btn" data-sb-sym="${escapeHtml(sym)}">${escapeHtml(sym === '    ' ? 'Tab' : sym)}</button>`).join('')}
          </div>
          <textarea id="sb-editor" class="code-textarea" style="min-height:200px;" spellcheck="false" autocapitalize="off">${escapeHtml(state.sandboxCode)}</textarea>
        </div>

        <div class="editor-actions">
          <button id="sb-run-btn" class="btn btn-primary" type="button">▶ Ejecutar Código</button>
          <button id="sb-reset-btn" class="btn btn-ghost btn-sm" type="button">↺ Cargar Ejemplo</button>
        </div>

        <div id="sb-output"></div>
      </div>
    `;

    const ed = $('sb-editor');
    ed.addEventListener('input', (e) => (state.sandboxCode = e.target.value));
    $('page-content').querySelectorAll('[data-sb-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sandboxLang = btn.getAttribute('data-sb-lang');
        state.sandboxCode = SANDBOX_STARTERS[state.sandboxLang];
        renderSandboxView();
      });
    });
    $('page-content').querySelectorAll('[data-sb-sym]').forEach((btn) => {
      btn.addEventListener('click', () => {
        insertAtCursor(ed, btn.getAttribute('data-sb-sym'));
        state.sandboxCode = ed.value;
      });
    });
    $('sb-reset-btn').addEventListener('click', () => {
      state.sandboxCode = SANDBOX_STARTERS[state.sandboxLang];
      renderSandboxView();
    });
    $('sb-run-btn').addEventListener('click', () => {
      Audio.tap();
      const res = Sandbox.evaluateChallenge({ lang: state.sandboxLang }, state.sandboxCode);
      renderRunOutput($('sb-output'), state.sandboxLang, res.runResult);
    });
  }

  // ==================== VIEW 5: PROFILE, BACKUP & GITHUB SYNC ====================
  function renderProfileView() {
    const u = state.user;
    const p = u.progress;
    const lvl = Storage.getLevelInfo(p.xp);
    const summary = Curriculum.getStatsSummary();
    const completedCount = Object.keys(p.completedLessons || {}).length;
    const accuracy =
      p.stats.totalCorrect + p.stats.totalWrong > 0
        ? Math.round((p.stats.totalCorrect / (p.stats.totalCorrect + p.stats.totalWrong)) * 100)
        : 100;

    $('page-content').innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h2 style="margin:0;">${lvl.current.icon} ${escapeHtml(u.displayName)}</h2>
            <div style="color:var(--text-muted);font-size:0.88rem;">@${escapeHtml(u.username)} · Nivel ${lvl.current.level}: <strong>${escapeHtml(lvl.current.name)}</strong></div>
          </div>
          <button id="btn-logout" class="btn btn-ghost btn-sm" type="button">🚪 Cerrar Sesión</button>
        </div>
        <div style="margin-top:14px;">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;">
            <span>Progreso al siguiente nivel</span>
            <span>${p.xp} XP ${lvl.next ? `/ ${lvl.next.minXp} XP` : '(Nivel Máximo)'}</span>
          </div>
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${lvl.pct}%"></div></div>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-box"><div class="big" style="color:var(--gold);">⚡ ${p.xp}</div><div class="lbl">XP Totales</div></div>
        <div class="stat-box"><div class="big" style="color:#fb923c;">🔥 ${p.streak}</div><div class="lbl">Racha (Máx ${p.longestStreak})</div></div>
        <div class="stat-box"><div class="big" style="color:var(--green);">${completedCount}/${summary.totalLessons}</div><div class="lbl">Lecciones</div></div>
        <div class="stat-box"><div class="big" style="color:var(--blue);">${accuracy}%</div><div class="lbl">Precisión</div></div>
      </div>

      <div class="card">
        <h3>🏅 Medallas (${p.achievements.length}/${Storage.ACHIEVEMENTS.length})</h3>
        <div class="ach-grid">
          ${Storage.ACHIEVEMENTS.map((a) => {
            const ok = p.achievements.includes(a.id);
            return `<div class="ach-card ${ok ? 'unlocked' : ''}">
              <div class="ach-ico">${a.icon}</div>
              <div class="ach-title">${escapeHtml(a.title)}</div>
              <div class="ach-desc">${escapeHtml(a.desc)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <h3>⚙️ Preferencias</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button id="btn-toggle-theme" class="btn btn-ghost btn-sm" type="button">
            ${p.settings.theme === 'light' ? '🌙 Cambiar a Modo Oscuro' : '☀️ Cambiar a Modo Claro'}
          </button>
          <button id="btn-toggle-sound" class="btn btn-ghost btn-sm" type="button">
            ${p.settings.sound !== false ? '🔊 Sonido: Activado' : '🔇 Sonido: Silenciado'}
          </button>
          <label style="font-size:0.86rem;font-weight:700;display:inline-flex;align-items:center;gap:6px;">
            Meta diaria:
            <select id="select-daily-goal" style="padding:7px 10px;border-radius:10px;border:2px solid var(--border);background:var(--bg);">
              ${[30, 50, 100, 150].map((g) => `<option value="${g}" ${p.dailyGoal === g ? 'selected' : ''}>${g} XP</option>`).join('')}
            </select>
          </label>
        </div>
      </div>

      <div class="card">
        <h3>🔗 Pasar Progreso entre Celular y PC (Enlace Mágico — 1 clic)</h3>
        <p style="color:var(--text-muted);font-size:0.88rem;line-height:1.55;">
          Tu progreso se guarda automáticamente sin internet en este dispositivo.
          Para llevarlo a tu <strong>PC o celular</strong>, toca el botón verde, mándate el enlace por WhatsApp/Telegram y ábrelo en el otro dispositivo: <strong>tu cuenta y XP se cargan y combinan solos en 1 segundo</strong>.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <button id="btn-copy-magic-link" class="btn btn-primary" type="button">🔗 Copiar Enlace con mi Progreso</button>
          ${typeof navigator !== 'undefined' && navigator.share ? '<button id="btn-share-magic-link" class="btn btn-blue btn-sm" type="button">📤 Enviar por WhatsApp / Compartir</button>' : ''}
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px;margin-bottom:14px;">
          <div class="field" style="margin-bottom:8px;">
            <label for="profile-magic-input">¿Traes un enlace desde otro dispositivo? Pégalo aquí para combinarlo:</label>
            <input id="profile-magic-input" type="text" placeholder="https://.../#sync=...">
          </div>
          <button id="btn-apply-magic-link" class="btn btn-blue btn-sm" type="button">✨ Combinar Progreso</button>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
          <button id="btn-export-json" class="btn btn-ghost btn-sm" type="button">⬇️ Descargar Respaldo (.json)</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            ⬆️ Importar Respaldo (.json)
            <input id="profile-import-file" type="file" accept=".json" class="hidden">
          </label>
        </div>
      </div>
    `;

    $('btn-logout').addEventListener('click', () => {
      Storage.logout();
      state.user = null;
      showAuthScreen();
    });

    $('btn-toggle-theme').addEventListener('click', () => {
      p.settings.theme = p.settings.theme === 'light' ? 'dark' : 'light';
      applyTheme(p.settings.theme);
      Storage.saveUserProgress(u);
      renderProfileView();
    });

    $('btn-toggle-sound').addEventListener('click', () => {
      p.settings.sound = p.settings.sound === false;
      Audio.setEnabled(p.settings.sound);
      Storage.saveUserProgress(u);
      renderProfileView();
    });

    $('select-daily-goal').addEventListener('change', (e) => {
      p.dailyGoal = parseInt(e.target.value, 10);
      Storage.saveUserProgress(u);
      showToast(`🎯 Meta diaria actualizada a ${p.dailyGoal} XP`);
    });

    $('btn-export-json').addEventListener('click', () => {
      const json = Storage.exportUserBackup(u);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codelingo-backup-${u.username}-${Storage.todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('💾 Respaldo descargado correctamente.');
    });

    $('profile-import-file').addEventListener('change', (e) => {
      handleBackupFileImport(e.target.files?.[0]);
    });

    function buildMagicUrl() {
      const code = Storage.createMagicSyncCode(u);
      const base = location.href.split('#')[0];
      return `${base}#sync=${code}`;
    }

    $('btn-copy-magic-link').addEventListener('click', async () => {
      const url = buildMagicUrl();
      try {
        await navigator.clipboard.writeText(url);
        showToast('🔗 ¡Enlace copiado! Mándatelo por WhatsApp y ábrelo en tu otro dispositivo.');
      } catch (_) {
        window.prompt('Copia este enlace y ábrelo en tu otro dispositivo:', url);
      }
    });

    const shareBtn = $('btn-share-magic-link');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const url = buildMagicUrl();
        try {
          await navigator.share({
            title: 'Mi progreso de CodeLingo',
            text: `Progreso de ${u.displayName} (${p.xp} XP) en CodeLingo:`,
            url
          });
        } catch (_) {}
      });
    }

    $('btn-apply-magic-link').addEventListener('click', () => {
      try {
        const merged = Storage.importMagicSyncCode($('profile-magic-input').value);
        state.user = merged;
        Audio.complete();
        showToast(`✨ ¡Progreso combinado! Ahora tienes ⚡ ${merged.progress.xp} XP.`);
        updateTopbarStats();
        renderProfileView();
      } catch (err) {
        showToast('❌ ' + err.message);
      }
    });
  }

  function handleBackupFileImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = Storage.importUserBackup(String(reader.result));
        showToast(`✅ Progreso de ${imported.displayName} restaurado.`);
        enterApp(imported);
      } catch (err) {
        showToast('❌ ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    await Storage.initStorage();

    // Register Service Worker for 100% offline PWA support (only on http/https)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('online', () => {
      updateOfflineBadge();
      triggerBackgroundSync(true);
    });
    window.addEventListener('offline', updateOfflineBadge);
    updateOfflineBadge();

    // Auth events
    $('tab-login').addEventListener('click', () => setAuthMode('login'));
    $('tab-register').addEventListener('click', () => setAuthMode('register'));
    $('auth-import-file').addEventListener('change', (e) => handleBackupFileImport(e.target.files?.[0]));
    $('auth-magic-toggle-btn').addEventListener('click', () => {
      $('auth-magic-box').classList.toggle('hidden');
    });
    $('auth-magic-go-btn').addEventListener('click', () => {
      const errBox = $('auth-error');
      errBox.classList.add('hidden');
      try {
        const restored = Storage.importMagicSyncCode($('auth-magic-input').value);
        Audio.complete();
        showToast(`✨ ¡Progreso de ${restored.displayName} cargado (⚡ ${restored.progress.xp} XP)!`);
        enterApp(restored);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    $('auth-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const uname = $('input-username').value;
      const pwd = $('input-password').value;
      const dname = $('input-display-name').value;
      const errBox = $('auth-error');
      errBox.classList.add('hidden');
      try {
        const user =
          state.authMode === 'register'
            ? Storage.register(uname, pwd, dname)
            : Storage.login(uname, pwd);
        Audio.complete();
        enterApp(user);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    // Global nav events
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.tap();
        navigateTo(btn.getAttribute('data-view'));
      });
    });

    $('stat-hearts-btn').addEventListener('click', () => {
      navigateTo('review');
    });

    $('lesson-close-btn').addEventListener('click', () => {
      closeLessonOverlay();
    });

    // Auto-import if opened via Magic Sync Link (#sync=...)
    if (location.hash && location.hash.startsWith('#sync=')) {
      try {
        const synced = Storage.importMagicSyncCode(location.hash);
        if (history && history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search);
        }
        Audio.complete();
        enterApp(synced);
        showToast(`✨ ¡Progreso sincronizado! Bienvenido, ${synced.displayName} (⚡ ${synced.progress.xp} XP).`);
        return;
      } catch (err) {
        showToast('❌ ' + err.message);
      }
    }

    // Auto-login if session exists
    const current = Storage.getCurrentUser();
    if (current) enterApp(current);
    else showAuthScreen();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
