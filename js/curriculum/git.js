(function (global) {
  'use strict';

  const track = {
    id: 'git',
    name: 'Git & GitHub',
    icon: '🌿',
    color: '#fb7185',
    tagline: 'Control de versiones profesional: commits, ramas, merges y trabajo en equipo.',
    lessons: [
      {
        id: 'git-1',
        level: 'Básico',
        title: '¿Qué es Git? El ciclo `init → add → commit`',
        subtitle: 'Tu máquina del tiempo para nunca perder código.',
        xp: 20,
        docs: [
          {
            title: 'Las 3 zonas de Git',
            body: 'Git funciona como tomar una foto de tu proyecto:\n1. **Working Directory**: donde editas archivos.\n2. **Staging Area** (`git add`): el escenario donde pones lo que saldrá en la foto.\n3. **Repository** (`git commit`): el álbum permanente de fotos (commits).',
            code: 'git init\ngit status\ngit add .\ngit commit -m "feat: agregar pantalla de inicio"',
            goodPractice: 'Haz commits pequeños y frecuentes con mensajes claros que expliquen el **qué y por qué**.',
            avoid: 'Mensajes vagos como `git commit -m "cambios"` o `"arreglado final v2"`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué comando mueve tus cambios al Staging Area antes de hacer commit?',
            options: ['git push', 'git add', 'git init', 'git log'],
            answer: 1,
            explanation: '`git add` prepara (stage) los archivos que entrarán en el próximo commit.'
          },
          {
            type: 'blocks',
            prompt: 'Ordena el flujo básico para guardar tu primer cambio en Git:',
            tokens: ['git init', 'git add .', 'git commit -m "Inicial"'],
            distractors: ['git merge'],
            explanation: 'Primero inicializas (`init`), luego preparas archivos (`add`), y finalmente guardas la foto (`commit`).'
          },
          {
            type: 'code',
            lang: 'git',
            prompt: 'En la terminal Git simulada, inicializa el repo (`git init`), añade los cambios (`git add .`) y crea un commit con `git commit -m "Primer commit"`.',
            starterCode: 'git init\n',
            solution: 'git init\ngit add .\ngit commit -m "Primer commit"',
            initialGit: { initialized: false, modified: ['index.html'] },
            hint: 'Ejecuta 3 líneas: git init, git add ., git commit -m "Primer commit"',
            validate: (code, res) => {
              if (!res.state.initialized) return 'Primero ejecuta git init.';
              if (res.state.commits.length < 1) return 'Falta hacer el commit con git add . y git commit -m "...".';
              return true;
            },
            explanation: '¡Tu primer repositorio y commit realizados en la terminal virtual!'
          }
        ]
      },
      {
        id: 'git-2',
        level: 'Básico',
        title: 'Inspeccionar Cambios (`status`, `log`, `.gitignore`)',
        subtitle: 'Mantén tu repositorio limpio y libre de basura o contraseñas.',
        xp: 25,
        docs: [
          {
            title: '`.gitignore`: lo que NUNCA debes subir',
            body: 'Usa `git status` antes de cada paso para saber exactamente dónde estás, y `git log` para ver el historial. El archivo **`.gitignore`** le dice a Git qué carpetas ignorar (como `node_modules/` o `.env` con contraseñas).',
            code: '# Ejemplo de .gitignore\nnode_modules/\n.env\n*.log\ndist/',
            goodPractice: 'Crea `.gitignore` ANTES de tu primer commit. **Nunca** subas archivos `.env` ni tokens privados a GitHub.',
            tip: '`git log --oneline` muestra cada commit en una sola línea súper legible.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué archivo debes poner SIEMPRE en `.gitignore` por seguridad?',
            options: ['README.md', 'index.html', '.env (con claves y contraseñas)', 'package.json'],
            answer: 2,
            explanation: 'Subir `.env` expone tus credenciales y API keys al historial de Git.'
          },
          {
            type: 'fill',
            prompt: 'Completa el comando para revisar en qué rama estás y qué archivos fueron modificados:',
            before: 'git ',
            after: '',
            accepted: ['status'],
            placeholder: 'comando',
            explanation: '`git status` es tu mejor amigo: úsalo constantemente.'
          }
        ]
      },
      {
        id: 'git-3',
        level: 'Intermedio',
        title: 'Ramas (`branch`, `switch`, `checkout`)',
        subtitle: 'Experimenta y desarrolla nuevas funciones sin romper `main`.',
        xp: 30,
        docs: [
          {
            title: 'Un universo paralelo para cada feature',
            body: 'Una **rama** (branch) te permite trabajar en una funcionalidad aislada mientras `main` sigue funcionando perfecta. Cuando terminas, la fusionas.',
            code: '# Crear y cambiarse a una rama nueva (forma moderna)\ngit switch -c feature/login\n\n# Forma clásica equivalente\ngit checkout -b feature/login\n\n# Volver a main\ngit switch main',
            goodPractice: 'Mantén `main` siempre estable y desplegable. Crea ramas con nombres claros: `feat/login`, `fix/boton-pago`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué comando crea la rama `feat/quiz` y te cambia a ella en un solo paso?',
            options: ['git branch feat/quiz', 'git switch -c feat/quiz', 'git merge feat/quiz', 'git add feat/quiz'],
            answer: 1,
            explanation: '`git switch -c nombre` (o `git checkout -b nombre`) crea la rama y cambia a ella inmediatamente.'
          },
          {
            type: 'code',
            lang: 'git',
            prompt: 'Crea y cámbiate a una rama llamada `feat/perfil`, añade los cambios y haz un commit en esa rama.',
            starterCode: 'git switch -c feat/perfil\n',
            solution: 'git switch -c feat/perfil\ngit add .\ngit commit -m "feat: agregar perfil"',
            initialGit: { initialized: true, modified: ['perfil.js'], branches: ['main'], currentBranch: 'main' },
            hint: 'Usa git switch -c feat/perfil (o git checkout -b feat/perfil), luego git add . y git commit -m "...".',
            validate: (code, res) => {
              if (res.state.currentBranch !== 'feat/perfil') return 'Debes estar en la rama feat/perfil.';
              if (!res.state.commits.some((c) => c.branch === 'feat/perfil')) return 'Haz al menos un commit dentro de feat/perfil.';
              return true;
            },
            explanation: '¡Ramas dominadas! Ahora puedes desarrollar sin miedo a romper `main`.'
          }
        ]
      },
      {
        id: 'git-4',
        level: 'Intermedio',
        title: 'Fusiones (`merge`) y Resolución de Conflictos',
        subtitle: 'Integra el trabajo de tus ramas de vuelta a `main`.',
        xp: 30,
        docs: [
          {
            title: 'Cómo hacer `git merge` sin estrés',
            body: 'Para traer los cambios de `feat/login` hacia `main`, primero cámbiate a la rama receptora (`main`) y luego ejecuta `git merge feat/login`.',
            code: 'git switch main\ngit merge feat/login',
            goodPractice: 'Si ocurre un conflicto, Git marca `<<<<<<<`, `=======`, `>>>>>>>`. No entres en pánico: elige el código correcto, borra los marcadores y haz `git add` + `git commit`.'
          }
        ],
        exercises: [
          {
            type: 'code',
            lang: 'git',
            prompt: 'Estás en `feat/ui`. Vuelve a `main` y fusiona `feat/ui` dentro de `main`.',
            starterCode: '',
            solution: 'git switch main\ngit merge feat/ui',
            initialGit: { initialized: true, branches: ['main', 'feat/ui'], currentBranch: 'feat/ui', modified: [] },
            hint: 'Ejecuta: git switch main y luego git merge feat/ui',
            validate: (code, res) => {
              if (res.state.currentBranch !== 'main') return 'Primero cámbiate a main.';
              if (!res.state.merged.includes('feat/ui->main')) return 'Falta fusionar feat/ui en main con git merge feat/ui.';
              return true;
            },
            explanation: '¡Fusión limpia completada!'
          }
        ]
      },
      {
        id: 'git-5',
        level: 'Avanzado',
        title: 'Remotos y GitHub (`clone`, `push`, `pull`)',
        subtitle: 'Sincroniza tu código entre tu PC, GitHub y otros dispositivos.',
        xp: 35,
        docs: [
          {
            title: 'Local vs Remoto (`origin`)',
            body: '**Git** es la herramienta en tu máquina; **GitHub** es el servidor en la nube (`origin`).\n- `git pull`: descarga e integra cambios de GitHub a tu PC.\n- `git push`: sube tus commits locales a GitHub.',
            code: '# Conectar y subir rama main por primera vez\ngit branch -M main\ngit push -u origin main\n\n# Traer cambios antes de trabajar\ngit pull origin main',
            goodPractice: 'Asegúrate de trabajar en la rama por defecto de tu repo (`main`) para que los archivos aparezcan de inmediato en GitHub.',
            avoid: 'Usar `git push --force` en ramas compartidas como `main` (puede sobrescribir el historial).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'Si tu repo de GitHub usa `main` por defecto pero subes tu código a `master`, ¿qué pasa?',
            options: [
              'GitHub borra el código',
              'Los archivos quedan en otra rama y no se ven en la vista principal de `main`',
              'Se fusionan solos automáticamente',
              'Da error de conexión'
            ],
            answer: 1,
            explanation: '¡Justo lo que te pasó hace un momento! Por eso siempre verificamos estar en `main` (`git branch -M main`).'
          },
          {
            type: 'code',
            lang: 'git',
            prompt: 'Prepara los archivos modificados, haz commit y súbelos al remoto con `git push origin main`.',
            starterCode: '',
            solution: 'git add .\ngit commit -m "docs: actualizar README"\ngit push origin main',
            initialGit: { initialized: true, branches: ['main'], currentBranch: 'main', modified: ['README.md'] },
            hint: 'git add .\ngit commit -m "mensaje"\ngit push origin main',
            validate: (code, res) => {
              if (res.state.commits.length < 1) return 'Primero haz add y commit.';
              if (!res.state.pushed) return 'Falta subir con git push origin main.';
              return true;
            },
            explanation: '¡Sincronizado con GitHub como un pro!'
          }
        ]
      },
      {
        id: 'git-6',
        level: 'Avanzado',
        title: 'Conventional Commits y `git stash`',
        subtitle: 'Guarda trabajo a medias sin hacer commits rotos y escribe historiales impecables.',
        xp: 40,
        docs: [
          {
            title: '`git stash` y Conventional Commits',
            body: '¿Necesitas cambiar de rama urgente pero tu código está a medias? Usa **`git stash`** para guardarlo en un cajón temporal y **`git stash pop`** para sacarlo luego.\nAdemás, usa **Conventional Commits**: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`.',
            code: 'git stash       # guarda cambios sin commitear\ngit switch main # cambia tranquilo de rama\ngit switch feat/busqueda\ngit stash pop   # recupera tus cambios exactos',
            goodPractice: 'Prefijos estándar: `feat:` (nueva función), `fix:` (corrección de bug), `refactor:` (mejora interna sin cambiar comportamiento).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué prefijo de Conventional Commits usarías al corregir un error en el botón de login?',
            options: ['feat: login', 'fix: corregir validación en botón de login', 'docs: login', 'style: login'],
            answer: 1,
            explanation: '`fix:` indica claramente en el historial que se corrigió un bug.'
          },
          {
            type: 'code',
            lang: 'git',
            prompt: 'Guarda tus cambios temporales en el stash (`git stash`) y luego recupéralos (`git stash pop`).',
            starterCode: '',
            solution: 'git stash\ngit stash pop',
            initialGit: { initialized: true, modified: ['app.js'] },
            hint: 'Escribe git stash en una línea y git stash pop en la siguiente.',
            validate: (code, res) => {
              if (!res.executed.includes('git stash') || !res.executed.includes('git stash pop')) {
                return 'Ejecuta tanto git stash como git stash pop.';
              }
              return true;
            },
            explanation: '¡Ruta Git & GitHub completada! Controlas tu código como un ingeniero senior.'
          }
        ]
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = track;
  } else {
    global.CodeLingoTracks = global.CodeLingoTracks || [];
    global.CodeLingoTracks.push(track);
  }
})(typeof window !== 'undefined' ? window : globalThis);
