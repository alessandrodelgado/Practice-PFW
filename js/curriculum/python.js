(function (global) {
  'use strict';

  const track = {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    color: '#22c55e',
    tagline: 'Sintaxis limpia y poderosa: automatización, backend, datos e IA.',
    lessons: [
      {
        id: 'py-1',
        level: 'Básico',
        title: 'Sintaxis Python, Variables y f-strings',
        subtitle: 'Código tan limpio que parece inglés sencillo.',
        xp: 20,
        docs: [
          {
            title: 'Sin llaves ni punto y coma',
            body: 'En Python no necesitas `let` ni `;`. Para nombrar variables usamos **`snake_case`** (palabras en minúscula separadas por guion bajo). Las **f-strings** (`f"..."`) insertan variables directo en el texto.',
            code: 'nombre_usuario = "Alessandro"\nedad = 21\nes_estudiante = True\n\nprint(f"Hola {nombre_usuario}, edad: {edad}")',
            goodPractice: 'Sigue **PEP 8** (la guía oficial de estilo de Python): usa `snake_case` para variables y funciones, y `MAYUSCULAS` para constantes.',
            avoid: 'Usar `camelCase` como en JavaScript (`nombreUsuario`) cuando escribes Python.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'Según la guía oficial PEP 8, ¿cuál es el mejor nombre de variable en Python?',
            options: ['PrecioTotal', 'precioTotal', 'precio_total', 'precio-total'],
            answer: 2,
            explanation: 'Python utiliza `snake_case` (`precio_total`) para variables y funciones.'
          },
          {
            type: 'blocks',
            prompt: 'Arma una f-string para imprimir el valor de `curso`:',
            tokens: ['print(', 'f"Estudio {curso}"', ')'],
            distractors: ['console.log(', '$curso'],
            explanation: 'La letra `f` antes de las comillas activa la interpolación `{variable}`.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Crea `lenguaje = "Python"` y usa una f-string dentro de `print(...)` para mostrar exactamente: `Amo Python`',
            starterCode: '# Escribe tu Python aquí\n',
            solution: 'lenguaje = "Python"\nprint(f"Amo {lenguaje}")',
            mustInclude: ['print'],
            expectedOutput: 'Amo Python',
            hint: 'lenguaje = "Python"\nprint(f"Amo {lenguaje}")',
            explanation: '¡Ejecutado en nuestro intérprete Python 100% offline!'
          }
        ]
      },
      {
        id: 'py-2',
        level: 'Básico',
        title: 'Indentación, `if/elif/else` y Bucles',
        subtitle: 'En Python, los espacios son parte de la sintaxis.',
        xp: 25,
        docs: [
          {
            title: 'Dos puntos `:` y 4 espacios',
            body: 'En lugar de `{ }`, Python agrupa bloques usando **4 espacios de indentación** después de `:`. Para repetir tareas usa `for x in range(...)` o `while`.',
            code: 'puntos = 85\nif puntos >= 90:\n    print("Excelente")\nelif puntos >= 70:\n    print("Aprobado")\nelse:\n    print("Sigue practicando")\n\nfor i in range(1, 4):\n    print(i)  # 1, 2, 3',
            goodPractice: 'Usa siempre **4 espacios** por nivel de indentación (nunca mezcles tabs y espacios).',
            tip: '`range(1, 4)` incluye el `1` pero NO incluye el `4` (genera `1, 2, 3`).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué números genera `range(3)` en Python?',
            options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '1, 2'],
            answer: 1,
            explanation: '`range(n)` empieza en `0` y termina en `n - 1`.'
          },
          {
            type: 'fill',
            prompt: 'Completa la palabra clave de Python para "si no, si..." (else if):',
            before: 'if x > 10:\n    print("Grande")\n',
            after: ' x > 5:\n    print("Mediano")',
            accepted: ['elif'],
            placeholder: 'palabra clave',
            explanation: 'Python acorta `else if` a `elif`.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Usa un bucle `for` con `range(1, 6)` para sumar los números del 1 al 5 en una variable `total` e imprime `total` (`15`).',
            starterCode: 'total = 0\n# Escribe tu bucle for aquí\n',
            solution: 'total = 0\nfor n in range(1, 6):\n    total += n\nprint(total)',
            mustInclude: ['for', 'range'],
            expectedOutput: '15',
            hint: 'for n in range(1, 6):\n    total += n\nprint(total)',
            explanation: '¡Bucle Python perfecto!'
          }
        ]
      },
      {
        id: 'py-3',
        level: 'Intermedio',
        title: 'Listas, Diccionarios y Métodos Clave',
        subtitle: 'Las estructuras de datos que usarás todos los días.',
        xp: 30,
        docs: [
          {
            title: 'Listas `[]` y Diccionarios `{}`',
            body: 'Las **listas** guardan elementos ordenados (y admiten índices negativos como `lista[-1]` para el último). Los **diccionarios** guardan pares `clave: valor` súper rápidos de consultar.',
            code: 'frutas = ["manzana", "uva", "mango"]\nfrutas.append("pera")\nprint(frutas[-1])  # "pera"\n\nusuario = {"nombre": "Ana", "xp": 120}\nprint(usuario.get("ciudad", "Sin ciudad"))',
            goodPractice: 'Usa `dict.get("clave", valor_defecto)` en vez de `dict["clave"]` cuando la clave pueda no existir: evita errores `KeyError`.',
            tip: '`len(lista)` devuelve cuántos elementos tiene.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué devuelve `colores[-1]` si `colores = ["rojo", "azul", "verde"]`?',
            options: ['Error de índice', '"rojo"', '"verde"', '"azul"'],
            answer: 2,
            explanation: 'En Python los índices negativos cuentan desde el final: `-1` es el último elemento.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Crea una lista `nums = [4, 8, 12]`, añade `16` con `.append()`, e imprime `sum(nums)` (`40`).',
            starterCode: 'nums = [4, 8, 12]\n',
            solution: 'nums = [4, 8, 12]\nnums.append(16)\nprint(sum(nums))',
            mustInclude: ['append'],
            expectedOutput: '40',
            hint: 'Usa nums.append(16) y luego print(sum(nums)).',
            explanation: '¡Excelente manejo de listas y funciones integradas!'
          }
        ]
      },
      {
        id: 'py-4',
        level: 'Intermedio',
        title: 'Funciones y List Comprehensions',
        subtitle: 'Escribe código "Pythónico": corto, claro y expresivo.',
        xp: 30,
        docs: [
          {
            title: 'Funciones con `def` y List Comprehensions',
            body: 'Las funciones se definen con `def` y pueden tener valores por defecto. Además, Python permite construir listas en una sola línea legible llamada **list comprehension**.',
            code: 'def saludar(nombre="invitado"):\n    return f"Hola, {nombre}"\n\n# List comprehension: cuadrados de números pares\nnums = [1, 2, 3, 4, 5, 6]\npares_dobles = [n * 2 for n in nums if n % 2 == 0]\nprint(pares_dobles)  # [4, 8, 12]',
            goodPractice: 'Usa list comprehensions cuando la expresión sea simple y clara. Si requiere 3 condiciones anidadas, un `for` normal es más legible.',
            avoid: 'Usar listas mutables como valor por defecto (`def f(items=[]):`), porque se comparte entre llamadas.'
          }
        ],
        exercises: [
          {
            type: 'blocks',
            prompt: 'Arma una list comprehension que multiplique por 10 cada `x` en `datos`:',
            tokens: ['[', 'x * 10', 'for x in datos', ']'],
            distractors: ['map(', '=>'],
            explanation: 'Estructura: `[expresión for elemento in iterable]`.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Usando una list comprehension sobre `nums = [1, 2, 3, 4]`, crea `cuadrados` (`[1, 4, 9, 16]`) e imprímelo.',
            starterCode: 'nums = [1, 2, 3, 4]\n',
            solution: 'nums = [1, 2, 3, 4]\ncuadrados = [n * n for n in nums]\nprint(cuadrados)',
            mustInclude: ['for', 'in'],
            expectedOutput: '[1, 4, 9, 16]',
            hint: 'cuadrados = [n * n for n in nums]\nprint(cuadrados)',
            explanation: '¡Eso es código verdaderamente Pythónico!'
          }
        ]
      },
      {
        id: 'py-5',
        level: 'Avanzado',
        title: 'Manejo de Errores (`try`/`except`)',
        subtitle: 'Evita que tu programa colapse ante entradas inesperadas.',
        xp: 35,
        docs: [
          {
            title: 'Atrapa errores con elegancia',
            body: 'Cuando algo puede fallar (dividir por cero, leer un archivo inexistente, convertir texto a número), envuélvelo en `try` y maneja el fallo en `except`.',
            code: 'try:\n    resultado = 10 / 0\nexcept ZeroDivisionError:\n    print("No se puede dividir entre cero")',
            goodPractice: 'Captura **excepciones específicas** (`ValueError`, `ZeroDivisionError`) en vez de un `except:` vacío que oculta bugs.',
            tip: 'En Python existe el lema EAFP: "Es más fácil pedir perdón que pedir permiso".'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Por qué es mala práctica escribir `except:` sin especificar el tipo de error?',
            options: [
              'Python no lo permite',
              'Hace más lento el procesador',
              'Atrapa incluso bugs inesperados y dificulta encontrar errores reales',
              'Borra las variables locales'
            ],
            answer: 2,
            explanation: 'Un `except:` genérico esconde errores de programación que deberías detectar y corregir.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Envuelve una operación riesgosa en `try`/`except` de forma que si se produce un error imprima `"Error controlado"`.',
            starterCode: 'try:\n    x = 1 / 0\n    if x == Infinity:\n        raise_err()\nexcept:\n    \n',
            solution: 'try:\n    no_existe()\nexcept:\n    print("Error controlado")',
            mustInclude: ['try', 'except'],
            expectedOutput: 'Error controlado',
            hint: 'Dentro de try llama a algo que falle (ej. no_existe()) y en except imprime "Error controlado".',
            explanation: '¡Control de errores impecable!'
          }
        ]
      },
      {
        id: 'py-6',
        level: 'Avanzado',
        title: 'Programación Orientada a Objetos (POO)',
        subtitle: 'Modela entidades reales con clases, `__init__` y métodos.',
        xp: 40,
        docs: [
          {
            title: 'Clases y Objetos',
            body: 'Una **clase** es el plano (molde) y cada **objeto** es una instancia creada con ese plano. `__init__` inicializa sus atributos y `self` se refiere al objeto actual.',
            code: 'class Jugador:\n    def __init__(self, nombre, xp=0):\n        self.nombre = nombre\n        self.xp = xp\n\n    def ganar_xp(self, puntos):\n        self.xp += puntos\n\nj = Jugador("Ale", 50)\nj.ganar_xp(25)\nprint(j.xp)  # 75',
            goodPractice: 'Usa `PascalCase` (`CuentaBancaria`, `Jugador`) para nombres de clases y `snake_case` para sus métodos.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué representa `self` dentro de un método de una clase en Python?',
            options: [
              'La clase padre',
              'La instancia actual del objeto',
              'Una variable global',
              'El nombre del archivo'
            ],
            answer: 1,
            explanation: '`self` permite acceder a los atributos y otros métodos de ese objeto específico.'
          },
          {
            type: 'code',
            lang: 'python',
            prompt: 'Define una clase `Perro` con `__init__(self, nombre)` que guarde `self.nombre` y un método `ladrar(self)` que imprima `f"{self.nombre}: Guau!"`. Crea `p = Perro("Max")` y llama `p.ladrar()`.',
            starterCode: 'class Perro:\n    def __init__(self, nombre):\n        self.nombre = nombre\n    # Añade el método ladrar\n\np = Perro("Max")\np.ladrar()',
            solution: 'class Perro:\n    def __init__(self, nombre):\n        self.nombre = nombre\n    def ladrar(self):\n        print(f"{self.nombre}: Guau!")\n\np = Perro("Max")\np.ladrar()',
            mustInclude: ['class Perro', 'def ladrar'],
            expectedOutput: 'Max: Guau!',
            hint: 'Define def ladrar(self): con print(f"{self.nombre}: Guau!")',
            explanation: '¡Ruta Python completada! Ya dominas desde lo básico hasta POO y código pythónico.'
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
