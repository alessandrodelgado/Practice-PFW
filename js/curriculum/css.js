(function (global) {
  'use strict';

  const track = {
    id: 'css',
    name: 'CSS3',
    icon: '🎨',
    color: '#38bdf8',
    tagline: 'Diseño moderno, Flexbox, Grid, responsive y animaciones fluidas.',
    lessons: [
      {
        id: 'css-1',
        level: 'Básico',
        title: 'Selectores, Colores y Cascada',
        subtitle: 'Cómo elegir elementos y aplicar estilos sin pelearte con CSS.',
        xp: 20,
        docs: [
          {
            title: 'Regla CSS: Selector + Propiedad + Valor',
            body: 'En CSS apuntas a un elemento con un **selector**: etiqueta (`p`), clase (`.tarjeta`, reutilizable) o ID (`#logo`, único). Luego defines pares `propiedad: valor;`.',
            code: '/* Por etiqueta */\nh1 { color: #38bdf8; }\n\n/* Por clase (la forma favorita) */\n.btn {\n  background-color: #58cc02;\n  color: white;\n  border-radius: 12px;\n}',
            goodPractice: 'Estiliza con **clases** (`.card`, `.btn`) en vez de IDs (`#card`), así mantienes baja la especificidad y puedes reutilizar estilos.',
            avoid: 'Abusar de `!important`: rompe la cascada y convierte el CSS en un caos difícil de mantener.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué símbolo se usa en CSS para seleccionar una CLASE llamada `tarjeta`?',
            options: ['#tarjeta', '.tarjeta', '@tarjeta', '*tarjeta'],
            answer: 1,
            explanation: 'El punto `.` selecciona clases; `#` selecciona IDs.'
          },
          {
            type: 'blocks',
            prompt: 'Ordena los bloques para poner el texto de `.titulo` en color verde:',
            tokens: ['.titulo', '{', 'color:', 'green;', '}'],
            distractors: ['#titulo', 'text-color:'],
            explanation: 'La propiedad para el color del texto es simplemente `color`.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Estiliza `.btn` con `background-color` y `color` (el color que quieras) y `border-radius: 8px;`.',
            starterCode: '.btn {\n  \n}',
            solution: '.btn {\n  background-color: #58cc02;\n  color: white;\n  border-radius: 8px;\n}',
            hint: 'Dentro de .btn { ... } agrega background-color, color y border-radius.',
            validate: (code) => {
              if (!/\.btn\s*\{[\s\S]*\}/i.test(code)) return 'Usa el selector de clase .btn { ... }.';
              if (!/background(-color)?\s*:/i.test(code)) return 'Añade la propiedad background-color.';
              if (!/border-radius\s*:/i.test(code)) return 'Añade border-radius.';
              return true;
            },
            explanation: '¡Tu primer botón estilizado en vivo!'
          }
        ]
      },
      {
        id: 'css-2',
        level: 'Básico',
        title: 'El Modelo de Caja (Box Model)',
        subtitle: 'Entiende margin, border, padding y el truco salvavidas `border-box`.',
        xp: 25,
        docs: [
          {
            title: 'Todo en CSS es una caja',
            body: 'De adentro hacia afuera, cada elemento tiene: **Contenido** → **Padding** (aire interno) → **Border** (borde) → **Margin** (espacio externo que separa de otras cajas).',
            code: '/* Reset profesional obligatorio en todo proyecto */\n*, *::before, *::after {\n  box-sizing: border-box;\n}\n\n.card {\n  width: 300px;\n  padding: 16px;\n  border: 2px solid #334155;\n  margin: 12px;\n}',
            goodPractice: 'Usa siempre `box-sizing: border-box;` al inicio de tu CSS para que `width: 300px` incluya el padding y el borde sin agrandar la caja por sorpresa.',
            tip: 'Piensa en `padding` como el relleno de un abrigo (por dentro) y `margin` como tu distancia personal con otras personas (por fuera).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué propiedad añade espacio DENTRO de una caja, entre su contenido y su borde?',
            options: ['margin', 'padding', 'gap', 'spacing'],
            answer: 1,
            explanation: '`padding` genera espacio interno; `margin` genera espacio externo.'
          },
          {
            type: 'fill',
            prompt: 'Completa la regla para que padding y border se incluyan dentro del ancho total:',
            before: 'box-sizing: ',
            after: ';',
            accepted: ['border-box'],
            placeholder: 'valor',
            explanation: '`box-sizing: border-box;` hace predecible el tamaño de todas tus cajas.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Estiliza `.card` con `box-sizing: border-box;`, `padding: 20px;` y `margin: 16px;`.',
            starterCode: '.card {\n  \n}',
            solution: '.card {\n  box-sizing: border-box;\n  padding: 20px;\n  margin: 16px;\n}',
            hint: 'Asegúrate de incluir box-sizing: border-box, padding y margin dentro de .card.',
            validate: (code) => {
              if (!/box-sizing\s*:\s*border-box/i.test(code)) return 'Incluye box-sizing: border-box;.';
              if (!/padding\s*:/i.test(code) || !/margin\s*:/i.test(code)) return 'Incluye padding y margin.';
              return true;
            },
            explanation: '¡Ya dominas el Box Model, el corazón del layout en CSS!'
          }
        ]
      },
      {
        id: 'css-3',
        level: 'Intermedio',
        title: 'Flexbox: Alineación sin Dolor',
        subtitle: 'Centra elementos, arma barras de navegación y organiza filas o columnas.',
        xp: 30,
        docs: [
          {
            title: 'Eje principal vs Eje cruzado',
            body: 'Al poner `display: flex;` en el padre, sus hijos se alinean en fila (`row`) o columna (`column`). **`justify-content`** alinea en el eje principal y **`align-items`** en el cruzado.',
            code: '.contenedor {\n  display: flex;\n  justify-content: center; /* eje horizontal en row */\n  align-items: center;     /* eje vertical en row */\n  gap: 12px;               /* separación limpia entre hijos */\n}',
            goodPractice: 'Usa `gap` en Flexbox en lugar de poner `margin-right` a cada hijo. Es más limpio y evita márgenes sobrantes.',
            tip: 'Para centrar cualquier cosa vertical y horizontalmente: `display: flex; justify-content: center; align-items: center;`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'Con `display: flex` (en dirección `row` por defecto), ¿qué propiedad reparte el espacio entre los hijos poniendo uno a la izquierda y otro a la derecha?',
            options: ['align-items: space-between', 'justify-content: space-between', 'flex-wrap: space-between', 'gap: auto'],
            answer: 1,
            explanation: '`justify-content: space-between` distribuye el espacio libre entre los elementos a lo largo del eje principal.'
          },
          {
            type: 'blocks',
            prompt: 'Construye un contenedor Flex centrado con espacio de 16px:',
            tokens: ['display: flex;', 'justify-content: center;', 'align-items: center;', 'gap: 16px;'],
            distractors: ['float: center;'],
            explanation: 'Es el combo clásico de Flexbox para centrar con separación limpia.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Haz que `.contenedor` sea Flex (`display: flex;`), centre sus hijos horizontal y verticalmente, y tenga `gap: 12px;`.',
            starterCode: '.contenedor {\n  \n}',
            solution: '.contenedor {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  gap: 12px;\n}',
            hint: 'Necesitas display: flex, justify-content: center, align-items: center y gap.',
            validate: (code) => {
              if (!/display\s*:\s*flex/i.test(code)) return 'Falta display: flex;.';
              if (!/justify-content\s*:\s*center/i.test(code)) return 'Falta justify-content: center;.';
              if (!/align-items\s*:\s*center/i.test(code)) return 'Falta align-items: center;.';
              if (!/gap\s*:/i.test(code)) return 'Usa gap para separar los elementos.';
              return true;
            },
            explanation: '¡Flexbox desbloqueado! Nunca más sufrirás centrando un div.'
          }
        ]
      },
      {
        id: 'css-4',
        level: 'Intermedio',
        title: 'CSS Grid y Diseño Responsive',
        subtitle: 'Maquetación en 2 dimensiones y adaptación móvil-primero.',
        xp: 30,
        docs: [
          {
            title: 'Grid para cuadrículas, Mobile-First para pantallas',
            body: 'Mientras Flexbox brilla en 1 dimensión (fila o columna), **CSS Grid** brilla en 2 dimensiones (filas y columnas a la vez). Con `fr` repartes fracciones de espacio.',
            code: '/* Mobile-first: 1 columna en teléfono */\n.grid {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 16px;\n}\n\n/* En tablets/PC (768px o más): 3 columnas */\n@media (min-width: 768px) {\n  .grid {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}',
            goodPractice: 'Diseña **Mobile-First** usando `@media (min-width: ...)`: los móviles cargan estilos simples primero y las pantallas grandes añaden complejidad.',
            tip: '`repeat(auto-fit, minmax(220px, 1fr))` crea cuadrículas responsive ¡incluso sin media queries!'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'En diseño Mobile-First, ¿qué tipo de media query se prefiere?',
            options: ['@media (max-width: 400px)', '@media (min-width: 768px)', '@media (device: desktop)', '@media (screen-only)'],
            answer: 1,
            explanation: '`min-width` aplica estilos base a móviles y va ampliando el diseño conforme crece la pantalla.'
          },
          {
            type: 'fill',
            prompt: 'Completa la función de CSS Grid para crear 3 columnas iguales de 1fr:',
            before: 'grid-template-columns: ',
            after: '(3, 1fr);',
            accepted: ['repeat'],
            placeholder: 'función',
            explanation: '`repeat(3, 1fr)` equivale a escribir `1fr 1fr 1fr` de forma limpia.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Convierte `.contenedor` en un Grid de 2 columnas iguales (`repeat(2, 1fr)`) con `gap: 16px;`.',
            starterCode: '.contenedor {\n  \n}',
            solution: '.contenedor {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}',
            hint: 'Usa display: grid, grid-template-columns: repeat(2, 1fr) y gap.',
            validate: (code) => {
              if (!/display\s*:\s*grid/i.test(code)) return 'Falta display: grid;.';
              if (!/grid-template-columns\s*:\s*(repeat\(\s*2\s*,\s*1fr\s*\)|1fr\s+1fr)/i.test(code)) {
                return 'Define 2 columnas iguales con grid-template-columns: repeat(2, 1fr);.';
              }
              if (!/gap\s*:/i.test(code)) return 'Añade gap.';
              return true;
            },
            explanation: '¡Grid dominado!'
          }
        ]
      },
      {
        id: 'css-5',
        level: 'Avanzado',
        title: 'Variables CSS y Temas Claro/Oscuro',
        subtitle: 'Custom Properties (`--var`) para mantener colores y espacios en un solo lugar.',
        xp: 35,
        docs: [
          {
            title: 'Define una vez, cambia en todas partes',
            body: 'Las **variables CSS** se definen en `:root` empezando con `--` y se leen con `var(--nombre)`. Permiten crear modo oscuro cambiando solo un puñado de líneas.',
            code: ':root {\n  --primario: #58cc02;\n  --fondo: #0f172a;\n  --texto: #f8fafc;\n}\n\nbody {\n  background: var(--fondo);\n  color: var(--texto);\n}',
            goodPractice: 'Nombra variables por su **función** (`--color-superficie`, `--color-acento`), no por el color literal (`--azul-claro`).',
            tip: 'Puedes dar un valor de respaldo: `var(--primario, green)`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Cómo se lee una variable CSS llamada `--acento`?',
            options: ['$acento', 'var(--acento)', 'css(--acento)', '@acento'],
            answer: 1,
            explanation: 'Siempre se usa la función `var(--nombre-variable)`.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Declara en `:root` una variable `--acento: #58cc02;` y úsala en `.btn` como `background-color: var(--acento);`.',
            starterCode: ':root {\n  \n}\n.btn {\n  \n}',
            solution: ':root {\n  --acento: #58cc02;\n}\n.btn {\n  background-color: var(--acento);\n}',
            hint: 'Define --acento dentro de :root y úsala con var(--acento) en .btn.',
            validate: (code) => {
              if (!/:root\s*\{[\s\S]*--acento\s*:/i.test(code)) return 'Define --acento dentro de :root.';
              if (!/var\(\s*--acento\s*\)/i.test(code)) return 'Usa var(--acento) en tu regla .btn.';
              return true;
            },
            explanation: '¡Así es como funcionan los sistemas de diseño profesionales!'
          }
        ]
      },
      {
        id: 'css-6',
        level: 'Avanzado',
        title: 'Transiciones, Animaciones y Rendimiento',
        subtitle: 'Micro-interacciones suaves a 60 FPS sin trabar el teléfono.',
        xp: 40,
        docs: [
          {
            title: 'Anima solo `transform` y `opacity`',
            body: 'Cuando animas `width`, `top` o `margin`, el navegador recalcula todo el layout (lento en móviles). Si animas **`transform`** y **`opacity`**, lo acelera la GPU a 60 FPS.',
            code: '.btn {\n  transition: transform 0.2s ease, opacity 0.2s ease;\n}\n.btn:hover {\n  transform: translateY(-2px) scale(1.03);\n}',
            goodPractice: 'Respeta a los usuarios sensibles al movimiento con `@media (prefers-reduced-motion: reduce)`.',
            avoid: 'Usar `transition: all 0.3s;` en elementos grandes; especifica exactamente qué propiedades animas.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué par de propiedades ofrece el mejor rendimiento (GPU) para animaciones fluidas?',
            options: ['width y height', 'top y left', 'transform y opacity', 'margin y padding'],
            answer: 2,
            explanation: '`transform` y `opacity` no provocan recálculo de layout ni repintado costoso.'
          },
          {
            type: 'code',
            lang: 'css',
            prompt: 'Añade a `.btn` una `transition` sobre `transform` y un efecto `.btn:hover` que use `transform: scale(1.05);`.',
            starterCode: '.btn {\n  \n}\n.btn:hover {\n  \n}',
            solution: '.btn {\n  transition: transform 0.2s ease;\n}\n.btn:hover {\n  transform: scale(1.05);\n}',
            hint: 'Usa transition: transform ... en .btn y transform: scale(...) en .btn:hover.',
            validate: (code) => {
              if (!/transition\s*:[^;]*transform/i.test(code)) return 'Incluye transition sobre transform en .btn.';
              if (!/\.btn:hover[\s\S]*transform\s*:\s*scale/i.test(code)) return 'Agrega transform: scale(...) en .btn:hover.';
              return true;
            },
            explanation: '¡Ruta CSS3 completada! Ya sabes maquetar y animar con nivel profesional.'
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
