# 🦉 CodeLingo — Aprende Programación Jugando (Estilo Duolingo, 100% Offline)

Aplicación web progresiva (**PWA**) diseñada para **móviles (Android/iOS)** y **PC**, que te enseña programación desde cero hasta nivel avanzado con documentación divertida, cuestionarios interactivos, bloques táctiles, retos de código ejecutables sin conexión y repaso inteligente para que nunca olvides lo aprendido.

---

## ✨ Qué incluye

- **7 Rutas Completas (42 Lecciones desde Básico → Intermedio → Avanzado)**:
  1. 🧱 **HTML5**: estructura, enlaces, imágenes, formularios accesibles, semántica, ARIA y SEO/rendimiento.
  2. 🎨 **CSS3**: selectores, Box Model, Flexbox, CSS Grid, Responsive Mobile-First, variables CSS y animaciones a 60 FPS.
  3. ⚡ **JavaScript**: `const`/`let`, comparación estricta `===`, funciones flecha, `.map`/`.filter`/`.reduce`, desestructuración, closures y `async`/`await`.
  4. 🐍 **Python**: PEP 8, f-strings, indentación, bucles, listas/diccionarios, list comprehensions, `try`/`except` y POO.
  5. 🗄️ **SQL**: `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, `GROUP BY`, `INNER/LEFT JOIN`, `INSERT/UPDATE/DELETE` y prevención de SQL Injection.
  6. 🌿 **Git & GitHub**: `init/add/commit`, `.gitignore`, ramas (`switch -c`), `merge`, `push`/`pull`, `stash` y Conventional Commits.
  7. 🏆 **Buenas Prácticas**: Clean Code, DRY/KISS, Guard Clauses, Debugging sistemático, Testing (AAA) y Seguridad Web (XSS/Hash).
- **Ejecutores de código 100% offline integrados**:
  - Vista previa en vivo para **HTML y CSS**.
  - Consola sandbox para **JavaScript**.
  - Intérprete ligero integrado para **Python**.
  - Motor relacional integrado para **SQL** (con tablas `usuarios`, `cursos` e `inscripciones`).
  - Terminal virtual interactiva para **Git**.
- **Sistema de Login y Progreso Imposible de Perder**:
  - Cuenta personal con contraseña cifrada localmente (SHA-256 con salt).
  - Doble persistencia automática: **IndexedDB + localStorage** (funciona sin internet).
  - **Exportar / Importar respaldo `.json`** en 1 clic.
  - **Sincronización opcional con GitHub Gist privado** para pasar tu progreso entre el móvil y la PC.
- **Gamificación + Memoria a Largo Plazo**:
  - Camino visual estilo Duolingo, XP, rachas diarias, vidas (recargables practicando), niveles, medallas y **Repaso Inteligente (SRS / Leitner)**.

---

## 🚀 Cómo usar la app (Móvil y PC)

### Opción 1: Usar desde cualquier lugar con GitHub Pages (Recomendado para Móvil + PC)
1. En tu repositorio de GitHub (`alessandrodelgado/Practice-PFW`), ve a **Settings → Pages**.
   *(Nota: Si tu repositorio es privado y usas GitHub Free, puedes cambiar la visibilidad a Público en `Settings → General → Danger Zone`, o usar Vercel/Netlify gratis con repo privado).*
2. En **Build and deployment → Source**, elige **GitHub Actions** (el workflow `.github/workflows/pages.yml` ya está listo) o **Deploy from a branch (`main` / `/root`)**.
3. Abre el enlace publicado (`https://alessandrodelgado.github.io/Practice-PFW/`) en **Chrome (Android)** o **Safari (iOS)** y pulsa **"Añadir a pantalla de inicio" / "Instalar app"**.
4. ¡Listo! Quedará instalada con su ícono como una app nativa y funcionará **100% sin conexión**.

### Opción 2: Usar en tu PC al instante (Sin instalar nada)
- **Forma rápida**: haz doble clic en el archivo `index.html`.
- **Con servidor local** (habilita Service Worker offline):
  ```bash
  npm start
  # Abre http://127.0.0.1:4173
  ```

---

## 🧪 Ejecutar Pruebas Automatizadas

No requiere `npm install` (usa únicamente Node.js nativo):

```bash
npm test
```

Valida autenticación, persistencia, SRS, respaldos, los 6 sandboxes offline y las soluciones de todos los retos de código de las 42 lecciones.
