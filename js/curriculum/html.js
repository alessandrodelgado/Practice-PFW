(function (global) {
  'use strict';

  const track = {
    id: 'html',
    name: 'HTML5',
    icon: '🧱',
    color: '#f97316',
    tagline: 'El esqueleto de toda página web: estructura, semántica y accesibilidad.',
    lessons: [
      {
        id: 'html-1',
        level: 'Básico',
        title: 'Tu primera página HTML',
        subtitle: 'Qué son las etiquetas, apertura/cierre y el esqueleto básico.',
        xp: 20,
        docs: [
          {
            title: 'HTML es el esqueleto de la web',
            body: 'Imagina una casa: **HTML** son las paredes y habitaciones (estructura), CSS la pintura (estilo) y JavaScript la electricidad (interactividad). Todo en HTML se escribe con **etiquetas** rodeadas de `< >`.',
            code: '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8">\n    <title>Mi Web</title>\n  </head>\n  <body>\n    <h1>¡Hola Mundo!</h1>\n    <p>Mi primer párrafo.</p>\n  </body>\n</html>',
            goodPractice: 'Incluye siempre `<!DOCTYPE html>` y `lang="es"` para que el navegador y los lectores de pantalla sepan el idioma.',
            avoid: 'Usar varios `<h1>` solo para agrandar texto. Usa un único `<h1>` principal por página y CSS para el tamaño.'
          },
          {
            title: 'Anatomía de un elemento',
            body: 'Casi todas las etiquetas tienen **apertura** (`<p>`), **contenido** y **cierre** (`</p>`). Algunas son vacías y no llevan cierre, como `<img>` o `<br>`.',
            code: '<!-- Esto es un comentario: el navegador lo ignora -->\n<h1>Título principal</h1>\n<h2>Subtítulo</h2>\n<p>Un texto claro y ordenado.</p>',
            tip: 'La jerarquía de encabezados va de `<h1>` (más importante) hasta `<h6>` (menos importante). ¡No te saltes niveles!'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué etiqueta representa el título PRINCIPAL de una página web?',
            options: ['<title>', '<h1>', '<header>', '<p>'],
            answer: 1,
            explanation: '`<h1>` es el encabezado principal visible en la página. `<title>` solo cambia el texto de la pestaña del navegador.'
          },
          {
            type: 'blocks',
            prompt: 'Ordena los bloques para crear un párrafo válido en HTML:',
            tokens: ['<p>', 'Hola', 'programador', '</p>'],
            distractors: ['<paragraph>', '<h1>'],
            explanation: 'Los párrafos se abren con `<p>` y se cierran con `</p>`.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Crea un encabezado `<h1>` con el texto "Hola Mundo" y debajo un párrafo `<p>` con tu propia frase.',
            starterCode: '<!-- Escribe tu HTML aquí -->\n',
            solution: '<h1>Hola Mundo</h1>\n<p>Estoy aprendiendo programación.</p>',
            hint: 'Necesitas una etiqueta <h1>Hola Mundo</h1> y una etiqueta <p>...</p>.',
            validate: (code) => {
              if (!/<h1[^>]*>\s*hola\s+mundo\s*<\/h1>/i.test(code)) return 'Falta el <h1>Hola Mundo</h1> exacto.';
              if (!/<p[^>]*>.+<\/p>/is.test(code)) return 'Añade también un párrafo <p> con algún texto.';
              return true;
            },
            explanation: '¡Genial! Acabas de crear tu primera estructura HTML visible en vivo.'
          }
        ]
      },
      {
        id: 'html-2',
        level: 'Básico',
        title: 'Enlaces, Imágenes y Listas',
        subtitle: 'Conecta páginas, muestra gráficos accesibles y organiza elementos.',
        xp: 25,
        docs: [
          {
            title: 'Atributos: superpoderes de las etiquetas',
            body: 'Los **atributos** van dentro de la etiqueta de apertura con el formato `nombre="valor"`. Los enlaces usan `<a>` con `href`, y las imágenes `<img>` con `src` y `alt`.',
            code: '<a href="https://github.com" target="_blank" rel="noopener noreferrer">\n  Ir a GitHub\n</a>\n\n<img src="logo.png" alt="Logo de CodeLingo">',
            goodPractice: 'Escribe SIEMPRE el atributo `alt` en `<img>` (accesibilidad y SEO) y `rel="noopener noreferrer"` cuando uses `target="_blank"`.',
            avoid: 'Dejar enlaces que dicen solo "haz clic aquí". Describe a dónde lleva el enlace.'
          },
          {
            title: 'Listas ordenadas y desordenadas',
            body: 'Usa `<ul>` (Unordered List) para viñetas cuando el orden no importa, y `<ol>` (Ordered List) para pasos numerados. Cada ítem siempre es `<li>`.',
            code: '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>',
            tip: 'Dentro de `<ul>` o `<ol>`, los hijos directos deben ser únicamente etiquetas `<li>`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Para qué sirve el atributo `alt` en una etiqueta `<img>`?',
            options: [
              'Cambia la altura de la imagen',
              'Describe la imagen para lectores de pantalla y si falla la carga',
              'Aplica un filtro de color alternativo',
              'Hace que la imagen sea un enlace'
            ],
            answer: 1,
            explanation: '`alt` (texto alternativo) es clave para accesibilidad, SEO y cuando el usuario no tiene conexión.'
          },
          {
            type: 'fill',
            prompt: 'Completa el atributo necesario para indicar el destino del enlace:',
            before: '<a ',
            after: '="https://developer.mozilla.org">Docs MDN</a>',
            accepted: ['href'],
            placeholder: 'atributo',
            explanation: '`href` (Hypertext Reference) indica la URL de destino del enlace `<a>`.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Crea una lista desordenada `<ul>` con al menos 2 elementos `<li>` y un enlace `<a href="...">` a cualquier sitio.',
            starterCode: '<ul>\n  \n</ul>\n',
            solution: '<ul>\n  <li>Aprender HTML</li>\n  <li>Practicar diario</li>\n</ul>\n<a href="https://github.com">Mi GitHub</a>',
            hint: 'Usa <ul> con dos <li>...</li> y una etiqueta <a href="https://...">Texto</a>.',
            validate: (code) => {
              const liMatches = code.match(/<li[^>]*>.+?<\/li>/gis) || [];
              if (!/<ul[^>]*>[\s\S]*<\/ul>/i.test(code) || liMatches.length < 2) {
                return 'Incluye una lista <ul> con al menos 2 elementos <li>.';
              }
              if (!/<a\s+[^>]*href=["'][^"']+["'][^>]*>.+?<\/a>/is.test(code)) {
                return 'Falta un enlace <a href="..."> con texto.';
              }
              return true;
            },
            explanation: '¡Listas y enlaces dominados!'
          }
        ]
      },
      {
        id: 'html-3',
        level: 'Intermedio',
        title: 'Formularios e Inputs Profesionales',
        subtitle: 'Recoge datos de usuarios de forma clara, validada y accesible.',
        xp: 30,
        docs: [
          {
            title: 'Formularios con `<label>` conectado',
            body: 'Todo `<input>` debería tener un `<label>` asociado con `for="id"`. Así, al tocar la etiqueta en el móvil, se activa el campo automáticamente.',
            code: '<form>\n  <label for="email">Correo:</label>\n  <input id="email" name="email" type="email" required placeholder="tu@mail.com">\n  <button type="submit">Enviar</button>\n</form>',
            goodPractice: 'Usa el `type` correcto (`email`, `password`, `number`, `date`): en móviles abre el teclado adecuado automáticamente.',
            avoid: 'Usar `placeholder` como reemplazo de `<label>`. El placeholder desaparece al escribir y confunde al usuario.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué atributo conecta un `<label>` con su `<input id="usuario">`?',
            options: ['target="usuario"', 'for="usuario"', 'name="usuario"', 'link="usuario"'],
            answer: 1,
            explanation: 'El atributo `for` del `<label>` debe coincidir exactamente con el `id` del `<input>`.'
          },
          {
            type: 'blocks',
            prompt: 'Arma un campo de correo obligatorio:',
            tokens: ['<input', 'type="email"', 'name="correo"', 'required>'],
            distractors: ['type="mail"', 'mandatory'],
            explanation: '`type="email"` valida el formato de correo y `required` evita enviar el campo vacío.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Crea un `<form>` que tenga un `<label for="nombre">`, un `<input id="nombre" type="text" required>` y un `<button type="submit">Guardar</button>`.',
            starterCode: '<form>\n  \n</form>',
            solution: '<form>\n  <label for="nombre">Nombre:</label>\n  <input id="nombre" type="text" required>\n  <button type="submit">Guardar</button>\n</form>',
            hint: 'Asegúrate de incluir form, label con for="nombre", input con id="nombre" y required, y button.',
            validate: (code) => {
              if (!/<form[\s\S]*<\/form>/i.test(code)) return 'Envuelve los elementos dentro de <form>...</form>.';
              if (!/<label[^>]*for=["']nombre["']/i.test(code)) return 'Añade <label for="nombre">.';
              if (!/<input[^>]*id=["']nombre["'][^>]*required/i.test(code) && !/<input[^>]*required[^>]*id=["']nombre["']/i.test(code)) {
                return 'El <input> necesita id="nombre" y el atributo required.';
              }
              if (!/<button[^>]*>[\s\S]+<\/button>/i.test(code)) return 'Agrega un <button type="submit">.';
              return true;
            },
            explanation: '¡Formulario accesible y con validación nativa HTML5!'
          }
        ]
      },
      {
        id: 'html-4',
        level: 'Intermedio',
        title: 'HTML Semántico (Adiós a la sopa de divs)',
        subtitle: 'Escribe código que humanos, navegadores y Google entiendan al instante.',
        xp: 30,
        docs: [
          {
            title: 'Etiquetas con significado',
            body: 'En vez de meter todo en `<div>`, HTML5 ofrece etiquetas que describen qué es cada sección: `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>` y `<footer>`.',
            code: '<header>\n  <nav><a href="#inicio">Inicio</a></nav>\n</header>\n<main>\n  <article>\n    <h1>Noticia Tech</h1>\n    <p>Contenido principal independiente.</p>\n  </article>\n</main>\n<footer>© 2026</footer>',
            goodPractice: 'Usa `<button>` para acciones y `<a>` para navegar. Nunca uses un `<div onclick="...">` como botón.',
            avoid: 'Anidar decenas de `<div>` sin sentido ("div soup"): empeora el SEO y la accesibilidad.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué etiqueta debe envolver el contenido principal único de la página?',
            options: ['<div class="main">', '<main>', '<section>', '<body>'],
            answer: 1,
            explanation: '`<main>` identifica el contenido central de la página; solo debe haber uno visible por documento.'
          },
          {
            type: 'mcq',
            prompt: 'Quieres un elemento que al hacer clic abra un menú desplegable (acción en la misma página). ¿Cuál es la buena práctica?',
            options: ['<div onclick="...">', '<a href="#">', '<button type="button">', '<span>'],
            answer: 2,
            explanation: '`<button>` incluye soporte automático de teclado (Enter/Espacio) y lectores de pantalla.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Crea una estructura semántica con `<header>`, `<main>` (con un `<article>` dentro) y `<footer>`.',
            starterCode: '',
            solution: '<header><h1>Mi Blog</h1></header>\n<main>\n  <article>\n    <h2>Primer Post</h2>\n    <p>HTML semántico es genial.</p>\n  </article>\n</main>\n<footer>Hecho con buenas prácticas</footer>',
            hint: 'Incluye las 4 etiquetas: <header>, <main>, <article> (dentro de main) y <footer>.',
            validate: (code) => {
              if (!/<header[\s\S]*<\/header>/i.test(code)) return 'Falta <header>...</header>.';
              if (!/<main[\s\S]*<article[\s\S]*<\/article>[\s\S]*<\/main>/i.test(code)) {
                return 'Incluye <article> dentro de <main>.';
              }
              if (!/<footer[\s\S]*<\/footer>/i.test(code)) return 'Falta <footer>...</footer>.';
              return true;
            },
            explanation: '¡Estructura semántica digna de un desarrollador profesional!'
          }
        ]
      },
      {
        id: 'html-5',
        level: 'Avanzado',
        title: 'Accesibilidad Web (a11y) y ARIA',
        subtitle: 'Construye interfaces usables por todas las personas, con teclado y lector de pantalla.',
        xp: 35,
        docs: [
          {
            title: 'Primera regla de ARIA',
            body: 'ARIA (`aria-label`, `aria-expanded`, `aria-live`, `role`) ayuda a personas con discapacidad visual. Pero la **regla #1 de ARIA** es: si existe una etiqueta HTML nativa (`<button>`, `<nav>`, `<dialog>`), úsala primero.',
            code: '<!-- Botón con solo ícono: necesita aria-label -->\n<button type="button" aria-label="Cerrar ventana">\n  ✕\n</button>\n\n<!-- Anuncios dinámicos para lectores de pantalla -->\n<div role="status" aria-live="polite">Guardado</div>',
            goodPractice: 'Cada botón que solo muestra un ícono o emoji DEBE llevar `aria-label` explicando su acción.',
            tip: 'Navega tu propia app usando solo la tecla `Tab`: si no puedes llegar a todo, falta accesibilidad.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'Tienes un botón que solo muestra el emoji 🔍. ¿Qué atributo debes añadirle?',
            options: ['alt="Buscar"', 'aria-label="Buscar"', 'placeholder="Buscar"', 'name="Buscar"'],
            answer: 1,
            explanation: '`alt` solo funciona en `<img>`. Para botones con íconos se usa `aria-label`.'
          },
          {
            type: 'fill',
            prompt: 'Completa el atributo ARIA para anunciar mensajes dinámicos sin interrumpir al usuario:',
            before: '<p aria-',
            after: '="polite">Progreso guardado</p>',
            accepted: ['live'],
            placeholder: 'atributo',
            explanation: '`aria-live="polite"` avisa a los lectores de pantalla cuando el texto cambia.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Escribe un `<nav aria-label="Menú principal">` con un enlace y un `<button type="button" aria-label="Abrir ajustes">⚙️</button>`.',
            starterCode: '',
            solution: '<nav aria-label="Menú principal">\n  <a href="#inicio">Inicio</a>\n  <button type="button" aria-label="Abrir ajustes">⚙️</button>\n</nav>',
            hint: 'Usa <nav aria-label="..."> y dentro un <a> y un <button aria-label="...">.',
            validate: (code) => {
              if (!/<nav[^>]*aria-label=["'][^"']+["']/i.test(code)) return 'Añade aria-label a la etiqueta <nav>.';
              if (!/<button[^>]*aria-label=["'][^"']+["']/i.test(code)) return 'Añade aria-label al <button>.';
              return true;
            },
            explanation: '¡Excelente trabajo pensando en la accesibilidad desde el inicio!'
          }
        ]
      },
      {
        id: 'html-6',
        level: 'Avanzado',
        title: 'SEO Técnico, Meta Tags y Rendimiento',
        subtitle: 'Optimiza cómo carga tu web y cómo aparece al compartirse.',
        xp: 40,
        docs: [
          {
            title: 'Meta viewport y carga diferida',
            body: 'Sin `<meta name="viewport">`, tu web se verá diminuta en móviles. Además, cargar imágenes con `loading="lazy"` y scripts con `defer` acelera muchísimo el arranque.',
            code: '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<meta name="description" content="Aprende a programar jugando.">\n<img src="foto.webp" alt="Código" loading="lazy" width="400" height="300">\n<script src="app.js" defer></script>',
            goodPractice: 'Pon `width` y `height` en tus `<img>` para evitar saltos bruscos de pantalla (CLS) mientras cargan.',
            avoid: 'Poner `<script src="app.js">` en el `<head>` sin `defer`: bloquea el dibujado de toda la página.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué atributo en `<script>` descarga el archivo en paralelo sin bloquear el HTML y lo ejecuta al terminar de analizar el documento?',
            options: ['lazy', 'defer', 'preload', 'block'],
            answer: 1,
            explanation: '`defer` descarga el script en segundo plano y mantiene el orden de ejecución tras parsear el HTML.'
          },
          {
            type: 'blocks',
            prompt: 'Arma una etiqueta de imagen optimizada con carga diferida:',
            tokens: ['<img', 'src="hero.webp"', 'alt="Banner"', 'loading="lazy">'],
            distractors: ['defer="true"', 'async'],
            explanation: '`loading="lazy"` retrasa la descarga de imágenes fuera de pantalla hasta que el usuario se acerca.'
          },
          {
            type: 'code',
            lang: 'html',
            prompt: 'Escribe la etiqueta `<meta name="viewport" content="width=device-width, initial-scale=1.0">` y un `<script src="app.js" defer></script>`.',
            starterCode: '',
            solution: '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<script src="app.js" defer></script>',
            hint: 'Incluye meta viewport con width=device-width y script con src y defer.',
            validate: (code) => {
              if (!/<meta[^>]*name=["']viewport["'][^>]*width=device-width/i.test(code)) {
                return 'Falta <meta name="viewport" content="width=device-width, initial-scale=1.0">.';
              }
              if (!/<script[^>]*defer[^>]*>/i.test(code)) return 'Añade el atributo defer a la etiqueta <script>.';
              return true;
            },
            explanation: '¡Ruta HTML5 completada! Ya dominas desde lo más básico hasta optimización profesional.'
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
