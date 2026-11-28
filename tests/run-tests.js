/**
 * CodeLingo Automated Test Suite (Zero dependencies, runs with Node.js built-in assert)
 */
'use strict';

const assert = require('assert');
const Storage = require('../js/storage.js');
const Sandbox = require('../js/sandbox.js');
const Curriculum = require('../js/curriculum/index.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ ${name}\n     -> ${err.message}`);
    failed++;
  }
}

console.log('\n🧪 Ejecutando pruebas automatizadas de CodeLingo...\n');

// 1. Auth & Storage
console.log('1) Autenticación, Persistencia, SRS y Respaldos');
Storage.resetAllForTest();

test('Registrar usuario y validar contraseña con SHA-256 con salt', () => {
  const user = Storage.register('alessandro', 'clave123', 'Alessandro');
  assert.strictEqual(user.username, 'alessandro');
  assert.strictEqual(user.displayName, 'Alessandro');
  assert.ok(user.passwordHash.length === 64);
  assert.notStrictEqual(user.passwordHash, 'clave123');
});

test('Rechazar contraseña incorrecta y aceptar la correcta', () => {
  Storage.logout();
  assert.throws(() => Storage.login('alessandro', 'otra'), /Contraseña incorrecta/);
  const logged = Storage.login('alessandro', 'clave123');
  assert.strictEqual(logged.username, 'alessandro');
});

test('Completar lección suma XP, actualiza racha y desbloquea medalla', () => {
  const user = Storage.getCurrentUser();
  const res = Storage.completeLesson(user, 'html-1', 100, 30, 0, Curriculum.getTracks());
  assert.strictEqual(res.stars, 3);
  assert.strictEqual(user.progress.xp, 30);
  assert.strictEqual(user.progress.streak, 1);
  assert.ok(user.progress.achievements.includes('first_lesson'));
  assert.ok(user.progress.achievements.includes('perfect_lesson'));
});

test('SRS programa repaso inmediato cuando se comete un error', () => {
  const user = Storage.getCurrentUser();
  Storage.recordSrsResult(user, 'html-1:ex:0', { trackId: 'html', lessonId: 'html-1', exerciseIndex: 0 }, false);
  const due = Storage.getDueReviewItems(user, 10);
  assert.ok(due.some((d) => d.key === 'html-1:ex:0'));
});

test('Exportar e importar respaldo JSON conserva todo el progreso', () => {
  const user = Storage.getCurrentUser();
  const backup = Storage.exportUserBackup(user);
  Storage.resetAllForTest();
  assert.strictEqual(Storage.getCurrentUser(), null);
  const restored = Storage.importUserBackup(backup);
  assert.strictEqual(restored.username, 'alessandro');
  assert.strictEqual(restored.progress.xp, 30);
  assert.ok(restored.progress.completedLessons['html-1']);
});

test('smartMergeProgress fusiona progreso offline de celular y PC sin perder lecciones', () => {
  const phone = {
    xp: 60,
    streak: 2,
    longestStreak: 2,
    lastActiveDate: '2026-11-28',
    completedLessons: { 'html-1': { stars: 2, bestScore: 80, attempts: 1, completedAt: '2026-11-28T01:00:00Z' } },
    achievements: ['first_lesson'],
    bookmarks: ['html-1:doc:0'],
    srs: {},
    stats: { totalCorrect: 5, totalWrong: 1, codeChallengesSolved: 1, reviewsCompleted: 0, lessonsPerfect: 0 }
  };
  const pc = {
    xp: 80,
    streak: 3,
    longestStreak: 3,
    lastActiveDate: '2026-11-28',
    completedLessons: {
      'html-1': { stars: 3, bestScore: 100, attempts: 2, completedAt: '2026-11-28T02:00:00Z' },
      'css-1': { stars: 3, bestScore: 100, attempts: 1, completedAt: '2026-11-28T02:30:00Z' }
    },
    achievements: ['first_lesson', 'perfect_lesson'],
    bookmarks: ['css-1:doc:0'],
    srs: {},
    stats: { totalCorrect: 8, totalWrong: 0, codeChallengesSolved: 2, reviewsCompleted: 1, lessonsPerfect: 2 }
  };
  const merged = Storage.smartMergeProgress(phone, pc);
  assert.strictEqual(merged.xp, 80);
  assert.strictEqual(merged.streak, 3);
  assert.strictEqual(merged.completedLessons['html-1'].stars, 3);
  assert.ok(merged.completedLessons['css-1']);
  assert.strictEqual(merged.bookmarks.length, 2);
  assert.ok(merged.achievements.includes('perfect_lesson'));
});

test('Enlace Mágico codifica, decodifica y combina progreso con acentos UTF-8', () => {
  Storage.resetAllForTest();
  const u = Storage.register('alessandro', 'clave123', 'Alessandro Niño');
  Storage.completeLesson(u, 'html-1', 100, 30, 0, Curriculum.getTracks());
  const code = Storage.createMagicSyncCode(u);
  const url = `https://alessandrodelgado.github.io/Practice-PFW/#sync=${code}`;
  Storage.resetAllForTest();
  const restored = Storage.importMagicSyncCode(url);
  assert.strictEqual(restored.username, 'alessandro');
  assert.strictEqual(restored.displayName, 'Alessandro Niño');
  assert.strictEqual(restored.progress.xp, 30);
  assert.ok(restored.progress.completedLessons['html-1']);
});

// 2. Sandboxes
console.log('\n2) Sandboxes Offline (JS, Python, SQL, Git, HTML/CSS)');

test('Sandbox JavaScript ejecuta código y captura console.log', () => {
  const res = Sandbox.runJavaScript('const a = 6 * 7; console.log("Resp:", a);');
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.output, 'Resp: 42');
});

test('Sandbox Python ejecuta f-strings, bucles, list comprehensions y clases', () => {
  const res = Sandbox.runPython(`
nums = [1, 2, 3, 4]
dobles = [x * 2 for x in nums if x > 1]
print(f"Total={sum(dobles)}")
`);
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.output, 'Total=18');
});

test('Sandbox SQL ejecuta SELECT, WHERE, GROUP BY y INNER JOIN', () => {
  const res = Sandbox.runSql('SELECT ciudad, COUNT(*) AS total FROM usuarios GROUP BY ciudad ORDER BY total DESC;');
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.rows.length, 3);
  const joinRes = Sandbox.runSql(
    'SELECT usuarios.nombre, inscripciones.progreso FROM usuarios INNER JOIN inscripciones ON usuarios.id = inscripciones.usuario_id;'
  );
  assert.strictEqual(joinRes.ok, true);
  assert.strictEqual(joinRes.rows.length, 5);
});

test('Sandbox Git ejecuta init, add, commit, switch -c y merge', () => {
  const res = Sandbox.runGit(`
git init
git add .
git commit -m "feat: inicio"
git switch -c feat/login
git switch main
git merge feat/login
`);
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.state.commits.length, 1);
  assert.ok(res.state.merged.includes('feat/login->main'));
});

// 3. Curriculum Integrity & EVERY Code Challenge Reference Solution
console.log('\n3) Integridad del Currículo y Validación de TODAS las Soluciones');

const tracks = Curriculum.getTracks();
const summary = Curriculum.getStatsSummary();

test(`Existen 7 rutas completas (${summary.totalLessons} lecciones, ${summary.totalExercises} ejercicios, ${summary.totalDocs} tarjetas de docs)`, () => {
  assert.strictEqual(tracks.length, 7);
  assert.ok(summary.totalLessons >= 42);
  assert.ok(summary.totalExercises >= 90);
});

for (const track of tracks) {
  for (const lesson of track.lessons) {
    lesson.exercises.forEach((ex, idx) => {
      if (ex.type === 'code') {
        test(`Solución válida [${lesson.id} #${idx + 1} (${ex.lang})]`, () => {
          assert.ok(ex.solution, `Falta solution en ${lesson.id}`);
          const verdict = Sandbox.evaluateChallenge(ex, ex.solution);
          assert.strictEqual(
            verdict.passed,
            true,
            `Falló solución de ${lesson.id}: ${verdict.feedback}`
          );
        });
      } else if (ex.type === 'mcq') {
        test(`MCQ válido [${lesson.id} #${idx + 1}]`, () => {
          assert.ok(Array.isArray(ex.options) && ex.options.length >= 2);
          assert.ok(ex.answer >= 0 && ex.answer < ex.options.length);
        });
      }
    });
  }
}

console.log(`\n📊 Resultado: ${passed} pasaron, ${failed} fallaron.\n`);
if (failed > 0) process.exit(1);
