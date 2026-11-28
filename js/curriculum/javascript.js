(function (global) {
  'use strict';

  const track = {
    id: 'javascript',
    name: 'JavaScript',
    icon: '⚡',
    color: '#eab308',
    tagline: 'El lenguaje de la web: lógica, arrays, asincronía y código limpio.',
    lessons: [
      {
        id: 'js-1',
        level: 'Básico',
        title: 'Variables (`const` y `let`) y Tipos',
        subtitle: 'Guarda información con seguridad y olvídate del viejo `var`.',
        xp: 20,
        docs: [
          {
            title: '`const` por defecto, `let` solo si cambia',
            body: 'Una variable es una caja etiquetada. Usa **`const`** cuando el valor no se reasignará, y **`let`** cuando sí va a cambiar (como un contador). En JS moderno **no usamos `var`** porque causa errores de alcance (hoisting).',
            code: 'const nombre = "Alessandro"; // texto (string)\nlet puntos = 10;             // número (number)\npuntos = puntos + 5;         // permitido con let\nconst activo = true;         // booleano (boolean)\n\nconsole.log(`Hola ${nombre}, tienes ${puntos} XP`);',
            goodPractice: 'Usa **template literals** con comillas invertidas (`` `Hola ${nombre}` ``) en vez de sumar textos con `+`.',
            avoid: 'Declarar variables con `var` o sin palabra clave.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué palabra clave debes usar por defecto en JavaScript moderno si no necesitas reasignar la variable?',
            options: ['var', 'let', 'const', 'static'],
            answer: 2,
            explanation: '`const` previene reasignaciones accidentales y hace más claro tu código.'
          },
          {
            type: 'blocks',
            prompt: 'Construye una variable constante `edad` con valor `20`:',
            tokens: ['const', 'edad', '=', '20;'],
            distractors: ['var', 'int'],
            explanation: 'JavaScript tiene tipado dinámico: no escribes `int`, solo `const edad = 20;`.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Declara `const lenguaje = "JavaScript";` y usa `console.log(...)` para imprimir exactamente: `Aprendo JavaScript`',
            starterCode: '// Escribe tu código JS aquí\n',
            solution: 'const lenguaje = "JavaScript";\nconsole.log(`Aprendo ${lenguaje}`);',
            mustInclude: ['const'],
            mustNotInclude: ['var '],
            expectedOutput: 'Aprendo JavaScript',
            hint: 'Usa const lenguaje = "JavaScript"; y console.log("Aprendo " + lenguaje) o template literal.',
            explanation: '¡Tu código JavaScript acaba de ejecutarse en vivo en el sandbox!'
          }
        ]
      },
      {
        id: 'js-2',
        level: 'Básico',
        title: 'Condicionales y Comparación Estricta (`===`)',
        subtitle: 'Toma decisiones exactas sin caer en las trampas de `==`.',
        xp: 25,
        docs: [
          {
            title: 'Por qué `===` salva vidas',
            body: 'En JavaScript, `==` intenta adivinar y convertir tipos (`"5" == 5` es `true` 😱). En cambio, **`===`** compara valor **Y** tipo (`"5" === 5` es `false`).',
            code: 'const edad = 18;\nif (edad >= 18) {\n  console.log("Acceso permitido");\n} else {\n  console.log("Acceso denegado");\n}\n\n// Operador ternario para casos cortos:\nconst estado = edad >= 18 ? "Adulto" : "Menor";',
            goodPractice: 'Usa **SIEMPRE `===` y `!==`** en lugar de `==` y `!=`.',
            avoid: 'Anidar muchos `if` dentro de `if`. Aprende a salir temprano (guard clauses).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué devuelve la expresión `"10" === 10` en JavaScript?',
            options: ['true', 'false', 'undefined', 'Error de sintaxis'],
            answer: 1,
            explanation: '`===` verifica tipo y valor: un string `"10"` no es igual a un número `10`.'
          },
          {
            type: 'fill',
            prompt: 'Completa el operador de desigualdad estricta:',
            before: 'if (rol ',
            after: ' "admin") { console.log("Solo lectura"); }',
            accepted: ['!=='],
            placeholder: 'operador',
            explanation: '`!==` es la desigualdad estricta (valor y tipo).'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Dado `const nota = 85;`, imprime `"Aprobado"` si `nota >= 70`, de lo contrario imprime `"Reprobado"`.',
            starterCode: 'const nota = 85;\n// Escribe tu if / else aquí\n',
            solution: 'const nota = 85;\nif (nota >= 70) {\n  console.log("Aprobado");\n} else {\n  console.log("Reprobado");\n}',
            mustInclude: ['if'],
            expectedOutput: 'Aprobado',
            hint: 'Usa if (nota >= 70) { console.log("Aprobado"); } else { ... }',
            explanation: '¡Perfecto! Condicionales claros y legibles.'
          }
        ]
      },
      {
        id: 'js-3',
        level: 'Básico',
        title: 'Funciones y Arrow Functions (`=>`)',
        subtitle: 'Empaqueta lógica reutilizable con nombres descriptivos.',
        xp: 25,
        docs: [
          {
            title: 'Funciones: pequeñas y con un solo trabajo',
            body: 'Una función recibe **parámetros**, procesa algo y devuelve un resultado con **`return`**. Las funciones flecha (`=>`) son más concisas y muy usadas en JS moderno.',
            code: '// Función clásica\nfunction sumar(a, b) {\n  return a + b;\n}\n\n// Arrow function equivalente\nconst multiplicar = (a, b) => a * b;\n\nconsole.log(sumar(3, 4));       // 7\nconsole.log(multiplicar(3, 4)); // 12',
            goodPractice: 'Nombra tus funciones con un **verbo de acción** (`calcularTotal`, `obtenerUsuario`, `esValido`).',
            avoid: 'Funciones gigantes de 100 líneas que hacen 5 cosas distintas.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué devuelve una función si olvidas escribir `return`?',
            options: ['0', 'null', 'undefined', 'false'],
            answer: 2,
            explanation: 'Toda función en JavaScript sin `return` devuelve `undefined`.'
          },
          {
            type: 'blocks',
            prompt: 'Crea una arrow function que duplique un número `n`:',
            tokens: ['const', 'doble', '=', '(n)', '=>', 'n * 2;'],
            distractors: ['function', 'return'],
            explanation: 'Cuando una arrow function tiene una sola expresión sin llaves `{}`, el `return` es implícito.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Crea una función `esPar(n)` que devuelva `true` si `n % 2 === 0` y `false` si no. Luego imprime `esPar(8)` y `esPar(5)` en dos líneas.',
            starterCode: 'function esPar(n) {\n  // tu código\n}\nconsole.log(esPar(8));\nconsole.log(esPar(5));',
            solution: 'function esPar(n) {\n  return n % 2 === 0;\n}\nconsole.log(esPar(8));\nconsole.log(esPar(5));',
            expectedOutput: 'true\nfalse',
            hint: 'Usa return n % 2 === 0; dentro de la función.',
            explanation: '¡Buena práctica! Devolver directamente la expresión booleana evita escribir un `if/else` innecesario.'
          }
        ]
      },
      {
        id: 'js-4',
        level: 'Intermedio',
        title: 'Arrays Modernos: `.map`, `.filter` y `.reduce`',
        subtitle: 'Transforma colecciones de datos de forma inmutable y expresiva.',
        xp: 30,
        docs: [
          {
            title: 'Programa declarativo, no imperativo',
            body: 'En vez de bucles `for` largos que modifican arrays originales, usa:\n- **`.map()`**: transforma cada elemento en uno nuevo.\n- **`.filter()`**: se queda solo con los que cumplen una condición.\n- **`.reduce()`**: acumula todo en un único valor (como una suma).',
            code: 'const precios = [10, 25, 40, 5];\n\nconst caros = precios.filter(p => p >= 20);      // [25, 40]\nconst conIva = caros.map(p => p * 1.1);          // [27.5, 44]\nconst total = precios.reduce((acc, p) => acc + p, 0); // 80',
            goodPractice: '`.map()` y `.filter()` NO modifican el array original (inmutabilidad), evitando bugs ocultos.',
            tip: 'Siempre pasa un valor inicial (como `0`) como segundo argumento de `.reduce()`.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué método usarías para obtener un nuevo array con el DOBLE de cada número en `[1, 2, 3]`?',
            options: ['.filter()', '.map()', '.find()', '.forEach()'],
            answer: 1,
            explanation: '`.map()` devuelve un nuevo array del mismo tamaño con cada elemento transformado.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Dado `const nums = [1, 2, 3, 4, 5, 6];`, usa `.filter()` para quedarte con los pares y `.reduce()` para sumarlos. Imprime el total (`12`).',
            starterCode: 'const nums = [1, 2, 3, 4, 5, 6];\n// Filtra pares y súmalos\n',
            solution: 'const nums = [1, 2, 3, 4, 5, 6];\nconst sumaPares = nums.filter(n => n % 2 === 0).reduce((acc, n) => acc + n, 0);\nconsole.log(sumaPares);',
            mustInclude: ['filter', 'reduce'],
            expectedOutput: '12',
            hint: 'nums.filter(n => n % 2 === 0).reduce((acc, n) => acc + n, 0)',
            explanation: '¡Encadenar `.filter()` y `.reduce()` es código JavaScript súper limpio!'
          }
        ]
      },
      {
        id: 'js-5',
        level: 'Intermedio',
        title: 'Objetos, Desestructuración y Spread (`...`)',
        subtitle: 'Extrae propiedades y clona objetos sin mutar el estado.',
        xp: 35,
        docs: [
          {
            title: 'Desestructuración y operador Spread',
            body: 'La **desestructuración** saca propiedades de un objeto en una sola línea. El operador **spread (`...`)** copia propiedades a un nuevo objeto sin alterar el original.',
            code: 'const usuario = { nombre: "Ana", nivel: 3, activo: true };\n\n// Desestructuración\nconst { nombre, nivel } = usuario;\n\n// Copia inmutable con cambio\nconst ascendido = { ...usuario, nivel: nivel + 1 };',
            goodPractice: 'Usa `?.` (Optional Chaining) y `??` (Nullish Coalescing): `usuario.perfil?.ciudad ?? "Desconocida"` evita el famoso error "Cannot read properties of undefined".'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué evalúa `0 ?? 10` con el operador Nullish Coalescing (`??`)?',
            options: ['10', '0', 'undefined', 'false'],
            answer: 1,
            explanation: 'A diferencia de `||`, `??` solo usa el valor por defecto si la izquierda es `null` o `undefined`. ¡`0` es un valor válido!'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Desestructura `{ nombre, xp }` de `perfil`, crea un nuevo objeto `actualizado` copiando `perfil` con `...` y sumando 50 a `xp`, e imprime `actualizado.xp` (`150`).',
            starterCode: 'const perfil = { nombre: "Ale", xp: 100 };\n',
            solution: 'const perfil = { nombre: "Ale", xp: 100 };\nconst { nombre, xp } = perfil;\nconst actualizado = { ...perfil, xp: xp + 50 };\nconsole.log(actualizado.xp);',
            mustInclude: ['...'],
            expectedOutput: '150',
            hint: 'Usa const actualizado = { ...perfil, xp: perfil.xp + 50 };',
            explanation: '¡Inmutabilidad dominada! Esta técnica es fundamental también para React y apps modernas.'
          }
        ]
      },
      {
        id: 'js-6',
        level: 'Avanzado',
        title: 'Closures, `async`/`await` y Manejo de Errores',
        subtitle: 'Domina el corazón avanzado de JavaScript moderno.',
        xp: 40,
        docs: [
          {
            title: 'Closures y `try/catch` en código asíncrono',
            body: 'Un **closure** ocurre cuando una función interna "recuerda" las variables del lugar donde fue creada, permitiendo crear estado privado. Y para operaciones asíncronas (como `fetch`), **`async`/`await`** con `try/catch` hace que el código se lea como si fuera síncrono.',
            code: '// Closure: contador privado\nfunction crearContador() {\n  let cuenta = 0;\n  return () => ++cuenta;\n}\nconst contar = crearContador();\nconsole.log(contar(), contar()); // 1 2\n\n// Async/await limpio\nasync function cargarDatos(url) {\n  try {\n    const res = await fetch(url);\n    if (!res.ok) throw new Error("Error HTTP");\n    return await res.json();\n  } catch (err) {\n    console.error("Falló:", err.message);\n  }\n}',
            goodPractice: 'Nunca dejes un bloque `catch` vacío tragándose errores en silencio. Regístralo o informa al usuario.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Para qué sirve un Closure en JavaScript?',
            options: [
              'Cerrar la pestaña del navegador',
              'Permitir que una función recuerde y proteja variables de su ámbito exterior',
              'Detener un bucle for',
              'Convertir JSON a texto'
            ],
            answer: 1,
            explanation: 'Los closures encapsulan estado privado y son la base de hooks, fábricas de funciones y memoización.'
          },
          {
            type: 'code',
            lang: 'javascript',
            prompt: 'Crea un closure `crearSumador(base)` que devuelva una función `(n) => base + n`. Crea `sumar10 = crearSumador(10)` e imprime `sumar10(5)` (`15`).',
            starterCode: 'function crearSumador(base) {\n  // devuelve una función\n}\nconst sumar10 = crearSumador(10);\nconsole.log(sumar10(5));',
            solution: 'function crearSumador(base) {\n  return (n) => base + n;\n}\nconst sumar10 = crearSumador(10);\nconsole.log(sumar10(5));',
            expectedOutput: '15',
            hint: 'Dentro de crearSumador escribe: return (n) => base + n;',
            explanation: '¡Ruta JavaScript completada! Ya manejas desde lo fundamental hasta closures y código moderno.'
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
