(function (global) {
  'use strict';

  const track = {
    id: 'bestpractices',
    name: 'Buenas Prácticas',
    icon: '🏆',
    color: '#14b8a6',
    tagline: 'Clean Code, arquitectura, debugging, testing y seguridad para programar como pro.',
    lessons: [
      {
        id: 'bp-1',
        level: 'Básico',
        title: 'Clean Code: Nombres que se Explican Solos',
        subtitle: 'El código se lee 10 veces más de lo que se escribe.',
        xp: 25,
        docs: [
          {
            title: 'Si necesitas un comentario para explicar el nombre, cambia el nombre',
            body: 'Una variable llamada `d` o `x2` obliga a tu "yo del futuro" a descifrar un acertijo. Usa nombres pronunciables, precisos y con intención clara.',
            code: '// ❌ Difícil de leer\nconst d = 86400;\nfunction calc(a, b) { return a * b; }\n\n// ✅ Código limpio y auto-documentado\nconst SEGUNDOS_POR_DIA = 86400;\nfunction calcularAreaRectangulo(ancho, alto) {\n  return ancho * alto;\n}',
            goodPractice: 'Los booleanos deben sonar a pregunta de sí/no: `esActivo`, `tienePermiso`, `estaCargando`.',
            avoid: 'Números mágicos sueltos (`if (edad >= 18)` → mejor `const EDAD_MINIMA = 18;`).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Cuál es el mejor nombre para una variable booleana que indica si un usuario inició sesión?',
            options: ['flag', 'u_log', 'estaAutenticado', 'datos1'],
            answer: 2,
            explanation: '`estaAutenticado` (o `isAuthenticated`) expresa inmediatamente su tipo booleano y propósito.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Refactoriza el código sucio: crea una constante `PRECIO_BASE = 100`, `TASA_IMPUESTO = 0.15`, calcula `precioFinal` con una función bien nombrada e imprime `115`.',
            starterCode: '// Refactoriza con nombres limpios (sin números mágicos)\nconst x = 100;\n',
            solution: 'const PRECIO_BASE = 100;\nconst TASA_IMPUESTO = 0.15;\nfunction calcularPrecioFinal(base, tasa) {\n  return base + base * tasa;\n}\nconsole.log(calcularPrecioFinal(PRECIO_BASE, TASA_IMPUESTO));',
            mustInclude: ['function'],
            expectedOutput: '115',
            hint: 'Define constantes claras y una función que devuelva base * (1 + tasa), luego imprímelo.',
            explanation: '¡Qué diferencia! Así da gusto leer código meses después.'
          }
        ]
      },
      {
        id: 'bp-2',
        level: 'Básico',
        title: 'Principios DRY y KISS',
        subtitle: 'No repitas lógica y mantén tus soluciones simples.',
        xp: 25,
        docs: [
          {
            title: 'DRY (Don’t Repeat Yourself) y KISS (Keep It Simple, Stupid)',
            body: '**DRY**: si copias y pegas el mismo bloque 3 veces, extráelo a una función; si mañana cambia la regla, solo la editas en 1 lugar.\n**KISS**: la solución más simple que resuelve el problema bien es mejor que una sobre-ingeniería complicada.',
            code: '// ✅ DRY: una sola fuente de verdad\nfunction formatearMoneda(monto) {\n  return `$${monto.toFixed(2)}`;\n}\nconsole.log(formatearMoneda(19.5));\nconsole.log(formatearMoneda(100));',
            goodPractice: 'Aplica la **Regla de Tres**: duplica una vez si es necesario, pero a la tercera vez que repitas algo, abstrae una función.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué significa el principio DRY en ingeniería de software?',
            options: [
              'Debug Ready Yearly',
              'Don’t Repeat Yourself (evitar duplicar lógica de negocio)',
              'Delete Redundant YAML',
              'Design Rapid UI'
            ],
            answer: 1,
            explanation: 'DRY busca tener una única fuente de verdad para cada pieza de lógica.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Aplica DRY: escribe una función `saludar(nombre)` que retorne `"Hola, " + nombre + "!"` y úsala para imprimir el saludo de `"Ana"` y `"Luis"`.',
            starterCode: '// Crea la función reutilizable saludar(nombre)\n',
            solution: 'function saludar(nombre) {\n  return `Hola, ${nombre}!`;\n}\nconsole.log(saludar("Ana"));\nconsole.log(saludar("Luis"));',
            mustInclude: ['saludar'],
            expectedOutput: 'Hola, Ana!\nHola, Luis!',
            hint: 'Define function saludar(nombre) y llámala dos veces con console.log.',
            explanation: '¡Cero duplicación, máxima claridad!'
          }
        ]
      },
      {
        id: 'bp-3',
        level: 'Intermedio',
        title: 'Guard Clauses y Responsabilidad Única (SRP)',
        subtitle: 'Adiós a los `if` anidados en forma de pirámide.',
        xp: 30,
        docs: [
          {
            title: 'Sal temprano (Early Return / Guard Clauses)',
            body: 'En lugar de anidar 4 niveles de `if { if { if { ... } } }`, valida los casos de error primero y haz `return` de inmediato. El "camino feliz" queda limpio al final.',
            code: '// ✅ Guard Clauses: plano y legible\nfunction procesarPedido(pedido) {\n  if (!pedido) return "Pedido inválido";\n  if (pedido.total <= 0) return "Total inválido";\n  return `Pedido #${pedido.id} procesado`;\n}',
            goodPractice: 'Cada función debe tener **una sola responsabilidad** (la "S" de SOLID). Si tiene un "y" en su descripción ("valida y guarda y envía email"), divídela.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué ventaja principal ofrecen las Guard Clauses (retornos tempranos)?',
            options: [
              'Hacen el archivo más largo',
              'Eliminan el anidamiento profundo de if/else y hacen más fácil leer el camino principal',
              'Evitan usar funciones',
              'Solo sirven en Python'
            ],
            answer: 1,
            explanation: 'Reducen la complejidad cognitiva al descartar casos inválidos desde las primeras líneas.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Escribe `dividir(a, b)` usando una guard clause: si `b === 0` devuelve `"Error"`, de lo contrario devuelve `a / b`. Imprime `dividir(10, 0)` y `dividir(10, 2)`.',
            starterCode: 'function dividir(a, b) {\n  // Guard clause aquí\n}\nconsole.log(dividir(10, 0));\nconsole.log(dividir(10, 2));',
            solution: 'function dividir(a, b) {\n  if (b === 0) return "Error";\n  return a / b;\n}\nconsole.log(dividir(10, 0));\nconsole.log(dividir(10, 2));',
            mustInclude: ['if'],
            mustNotInclude: ['else'],
            expectedOutput: 'Error\n5',
            hint: 'if (b === 0) return "Error";\nreturn a / b;',
            explanation: '¡Sin `else` innecesario, directo y cristalino!'
          }
        ]
      },
      {
        id: 'bp-4',
        level: 'Intermedio',
        title: 'Debugging Sistemático (Método Científico)',
        subtitle: 'Cómo encontrar y arreglar cualquier bug en minutos, no horas.',
        xp: 30,
        docs: [
          {
            title: 'Nunca adivines al azar',
            body: 'Cuando algo falla, sigue estos 4 pasos:\n1. **Lee el mensaje de error completo** (tipo de error + línea exacta).\n2. **Reproduce el bug** de forma consistente.\n3. **Aísla la causa** (divide el problema a la mitad con logs o breakpoints).\n4. **Arregla la raíz**, no el síntoma, y verifica que no rompiste nada más.',
            code: '// Bug clásico: sumar strings en vez de números\nconst entrada = "10";\n// ❌ entrada + 5 === "105"\n// ✅ Convertir explícitamente:\nconst numero = Number(entrada);\nconsole.log(numero + 5); // 15',
            tip: 'La técnica del **Patito de Goma**: explica tu código línea por línea en voz alta; ¡descubrirás el error tú solo el 80% de las veces!'
          }
        ],
        exercises: [
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Encuentra y corrige el bug: el código suma `"20" + 5` y produce `"205"` en vez de `25`. Arregla la conversión para imprimir `25`.',
            starterCode: 'const precioTexto = "20";\nconst envio = 5;\nconst total = precioTexto + envio;\nconsole.log(total);',
            solution: 'const precioTexto = "20";\nconst envio = 5;\nconst total = Number(precioTexto) + envio;\nconsole.log(total);',
            expectedOutput: '25',
            hint: 'Convierte precioTexto a número con Number(precioTexto).',
            explanation: '¡Bug cazado y eliminado!'
          }
        ]
      },
      {
        id: 'bp-5',
        level: 'Avanzado',
        title: 'Testing Automatizado (Pruebas Unitarias)',
        subtitle: 'Duerme tranquilo sabiendo que tus cambios no rompieron la app.',
        xp: 35,
        docs: [
          {
            title: 'El patrón AAA: Arrange, Act, Assert',
            body: 'Una **prueba unitaria** verifica automáticamente que una función hace lo que promete, incluyendo **casos borde** (cero, negativos, texto vacío, listas vacías).',
            code: '// Patrón AAA\nfunction probarSuma() {\n  // 1. Arrange (preparar)\n  const a = 2, b = 3;\n  // 2. Act (ejecutar)\n  const resultado = a + b;\n  // 3. Assert (verificar)\n  if (resultado !== 5) throw new Error("Falló");\n  console.log("PASS");\n}',
            goodPractice: 'Prueba siempre casos normales Y casos límite (`0`, `""`, `null`, listas vacías `[]`).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué significan las siglas AAA al estructurar un test automatizado?',
            options: [
              'Always Add Alerts',
              'Arrange, Act, Assert (Preparar, Actuar, Afirmar)',
              'Async, Await, API',
              'Array, Attribute, Argument'
            ],
            answer: 1,
            explanation: 'Arrange prepara datos, Act ejecuta el código a probar, Assert comprueba el resultado.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Completa `obtenerPrimero(arr)` para manejar el caso borde de array vacío devolviendo `null`. Debe imprimir `10` y `null`.',
            starterCode: 'function obtenerPrimero(arr) {\n  // maneja el caso borde arr.length === 0\n}\nconsole.log(obtenerPrimero([10, 20]));\nconsole.log(obtenerPrimero([]));',
            solution: 'function obtenerPrimero(arr) {\n  if (!arr || arr.length === 0) return null;\n  return arr[0];\n}\nconsole.log(obtenerPrimero([10, 20]));\nconsole.log(obtenerPrimero([]));',
            expectedOutput: '10\nnull',
            hint: 'if (arr.length === 0) return null; return arr[0];',
            explanation: '¡Pensar en casos borde te convierte en un programador confiable!'
          }
        ]
      },
      {
        id: 'bp-6',
        level: 'Avanzado',
        title: 'Seguridad Web Esencial (XSS, Contraseñas y Secretos)',
        subtitle: 'Protege tus aplicaciones y los datos de tus usuarios desde el día 1.',
        xp: 40,
        docs: [
          {
            title: 'Las 3 reglas de oro de seguridad',
            body: '1. **Nunca confíes en los datos del usuario**: usa `textContent` en vez de `innerHTML` al mostrar texto ingresado por personas (evita **XSS**).\n2. **Nunca guardes contraseñas en texto plano**: usa hashing con sal (salt) como SHA-256/bcrypt/Argon2.\n3. **Nunca pongas secretos ni API keys** en el código fuente subido a GitHub.',
            code: '// ❌ Peligro de XSS si nombre trae <script>...\n// elemento.innerHTML = nombreUsuario;\n\n// ✅ Seguro: el navegador lo trata como texto puro\n// elemento.textContent = nombreUsuario;',
            goodPractice: 'Valida datos tanto en el frontend (buena experiencia) como en el backend (seguridad real).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué propiedad del DOM debes usar para insertar texto ingresado por el usuario y evitar ataques XSS?',
            options: ['innerHTML', 'textContent', 'outerHTML', 'eval()'],
            answer: 1,
            explanation: '`textContent` escapa automáticamente cualquier etiqueta HTML/script maliciosa.'
          },
          {
            type: 'mcq',
            prompt: '¿Cómo se deben almacenar las contraseñas de usuarios?',
            options: [
              'En texto plano para poder leerlas',
              'Solo en Base64',
              'Con un hash criptográfico + salt único por usuario',
              'En el README del proyecto'
            ],
            answer: 2,
            explanation: 'El hash con salt impide recuperar la contraseña original y bloquea ataques de tablas arcoíris.'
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
