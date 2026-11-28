(function (global) {
  'use strict';

  const track = {
    id: 'sql',
    name: 'SQL',
    icon: '🗄️',
    color: '#a855f7',
    tagline: 'Domina bases de datos relacionales: consultas, JOINs, agregaciones y diseño.',
    lessons: [
      {
        id: 'sql-1',
        level: 'Básico',
        title: 'Tu primera consulta: `SELECT` y `FROM`',
        subtitle: 'Extrae solo las columnas que realmente necesitas.',
        xp: 20,
        docs: [
          {
            title: 'Tablas = Hojas de cálculo con superpoderes',
            body: 'Una base de datos relacional guarda información en **tablas** (filas = registros, columnas = atributos). En nuestro laboratorio tienes las tablas **`usuarios`** (`id, nombre, ciudad, edad, activo`), **`cursos`** (`id, titulo, categoria, precio`) e **`inscripciones`** (`id, usuario_id, curso_id, progreso`).',
            code: '-- Traer columnas específicas (recomendado)\nSELECT nombre, ciudad FROM usuarios;\n\n-- Traer todo (útil solo al explorar)\nSELECT * FROM cursos;',
            goodPractice: 'En producción, especifica los nombres de columnas (`SELECT nombre, edad`) en lugar de `SELECT *`: es más rápido y evita romper la app si cambia la tabla.',
            tip: 'Por convención, escribimos palabras clave SQL en MAYÚSCULAS (`SELECT`, `FROM`, `WHERE`) para que resalten.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Por qué es buena práctica evitar `SELECT *` en aplicaciones reales?',
            options: [
              'SQL no permite usarlo',
              'Trae columnas innecesarias, consume más red/memoria y puede romper el código si cambia la tabla',
              'Borra datos automáticamente',
              'Solo funciona en MySQL'
            ],
            answer: 1,
            explanation: 'Seleccionar únicamente las columnas necesarias mejora rendimiento y mantenibilidad.'
          },
          {
            type: 'blocks',
            prompt: 'Arma una consulta para obtener `nombre` y `edad` de la tabla `usuarios`:',
            tokens: ['SELECT', 'nombre, edad', 'FROM', 'usuarios;'],
            distractors: ['GET', 'TABLE'],
            explanation: 'Toda lectura SQL empieza con `SELECT columnas FROM tabla;`.'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Consulta las columnas `nombre` y `ciudad` de todos los registros de la tabla `usuarios`.',
            starterCode: 'SELECT ',
            solution: 'SELECT nombre, ciudad FROM usuarios;',
            hint: 'Escribe: SELECT nombre, ciudad FROM usuarios;',
            validate: (code, res) => {
              if (!res.rows || res.rows.length !== 5) return 'Debe devolver los 5 usuarios.';
              const cols = res.columns.map((c) => c.toLowerCase());
              if (!cols.includes('nombre') || !cols.includes('ciudad') || cols.length !== 2) {
                return 'Selecciona exactamente las columnas nombre y ciudad.';
              }
              return true;
            },
            explanation: '¡Tu primera consulta SQL ejecutada en el motor relacional offline!'
          }
        ]
      },
      {
        id: 'sql-2',
        level: 'Básico',
        title: 'Filtrar con `WHERE`, `AND`, `OR` y `LIKE`',
        subtitle: 'Encuentra exactamente los registros que buscas.',
        xp: 25,
        docs: [
          {
            title: 'Filtra antes de traer datos',
            body: '`WHERE` filtra filas según condiciones (`=`, `>`, `<`, `>=`, `!=`, `AND`, `OR`). Con `LIKE` buscas patrones de texto (`%` significa "cualquier cadena").',
            code: "SELECT nombre, edad\nFROM usuarios\nWHERE ciudad = 'Madrid' AND edad >= 20;\n\n-- Nombres que empiezan con A\nSELECT nombre FROM usuarios WHERE nombre LIKE 'A%';",
            goodPractice: 'En SQL estándar, los textos siempre van entre **comillas simples** (`\'Madrid\'`), no dobles.',
            avoid: 'Traer 100,000 filas a tu código JavaScript/Python para filtrarlas ahí. ¡Deja que SQL filtre con `WHERE`!'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué comodín de `LIKE` representa cero o más caracteres cualesquiera?',
            options: ['*', '%', '?', '#'],
            answer: 1,
            explanation: 'En SQL, `%` coincide con cualquier secuencia de caracteres y `_` coincide con un solo carácter.'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Obtén `nombre` y `edad` de los `usuarios` cuya `edad` sea mayor o igual a `28`.',
            starterCode: 'SELECT nombre, edad FROM usuarios\nWHERE ',
            solution: 'SELECT nombre, edad FROM usuarios WHERE edad >= 28;',
            hint: 'Añade: WHERE edad >= 28;',
            validate: (code, res) => {
              if (!res.rows || res.rows.length !== 3) return 'Deben aparecer 3 usuarios (Luis 31, Carlos 28, Elena 35).';
              if (!res.rows.every((r) => r.edad >= 28)) return 'Solo deben incluirse usuarios con edad >= 28.';
              return true;
            },
            explanation: '¡Filtrado preciso con `WHERE`!'
          }
        ]
      },
      {
        id: 'sql-3',
        level: 'Intermedio',
        title: 'Ordenar y Limitar (`ORDER BY` y `LIMIT`)',
        subtitle: 'Crea rankings, top-N y listados paginados.',
        xp: 25,
        docs: [
          {
            title: 'Orden ascendente (`ASC`) y descendente (`DESC`)',
            body: '`ORDER BY` ordena los resultados (`ASC` de menor a mayor por defecto, `DESC` de mayor a menor). `LIMIT` recorta cuántas filas quieres recibir.',
            code: '-- Los 2 cursos más caros\nSELECT titulo, precio\nFROM cursos\nORDER BY precio DESC\nLIMIT 2;',
            goodPractice: 'Siempre que uses `LIMIT`, acompáñalo de un `ORDER BY` para que el resultado sea predecible.'
          }
        ],
        exercises: [
          {
            type: 'fill',
            prompt: 'Completa la palabra clave para ordenar del precio más alto al más bajo:',
            before: 'SELECT titulo, precio FROM cursos ORDER BY precio ',
            after: ' LIMIT 3;',
            accepted: ['DESC', 'desc'],
            placeholder: 'orden',
            explanation: '`DESC` ordena de forma descendente (mayor a menor).'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Obtén `titulo` y `precio` de los **2 cursos más caros** de la tabla `cursos`.',
            starterCode: 'SELECT titulo, precio FROM cursos\n',
            solution: 'SELECT titulo, precio FROM cursos ORDER BY precio DESC LIMIT 2;',
            hint: 'Usa ORDER BY precio DESC LIMIT 2;',
            validate: (code, res) => {
              if (!res.rows || res.rows.length !== 2) return 'Limita el resultado a 2 filas con LIMIT 2.';
              if (res.rows[0].precio !== 35 || res.rows[1].precio !== 30) {
                return 'El primero debe ser Python Total (35) y el segundo SQL Práctico (30).';
              }
              return true;
            },
            explanation: '¡Ranking SQL impecable!'
          }
        ]
      },
      {
        id: 'sql-4',
        level: 'Intermedio',
        title: 'Agregaciones y `GROUP BY`',
        subtitle: 'Resume datos como un analista: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.',
        xp: 30,
        docs: [
          {
            title: 'Resumir por categorías',
            body: 'Las funciones de agregación calculan estadísticas sobre grupos de filas. Al combinarlas con **`GROUP BY`**, obtienes un resumen por cada categoría o ciudad.',
            code: 'SELECT ciudad, COUNT(*) AS total\nFROM usuarios\nGROUP BY ciudad;\n\n-- Precio promedio de cursos\nSELECT AVG(precio) AS promedio FROM cursos;',
            goodPractice: 'Usa alias descriptivos con `AS` (`COUNT(*) AS total_usuarios`) para que tu backend reciba nombres limpios.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Qué cláusula agrupa filas con el mismo valor para aplicar `COUNT`, `SUM` o `AVG` por grupo?',
            options: ['ORDER BY', 'GROUP BY', 'JOIN BY', 'SPLIT BY'],
            answer: 1,
            explanation: '`GROUP BY` agrupa las filas según una o más columnas.'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Cuenta cuántos usuarios hay por `ciudad` usando `SELECT ciudad, COUNT(*) AS total FROM usuarios GROUP BY ciudad;`.',
            starterCode: 'SELECT ciudad, ',
            solution: 'SELECT ciudad, COUNT(*) AS total FROM usuarios GROUP BY ciudad;',
            hint: 'SELECT ciudad, COUNT(*) AS total FROM usuarios GROUP BY ciudad;',
            validate: (code, res) => {
              if (!res.rows || res.rows.length !== 3) return 'Deben aparecer 3 ciudades (Madrid, Bogotá, Lima).';
              const madrid = res.rows.find((r) => r.ciudad === 'Madrid');
              if (!madrid || Object.values(madrid).indexOf(2) === -1) return 'Madrid debe tener un conteo de 2.';
              return true;
            },
            explanation: '¡Análisis de datos con `GROUP BY` desbloqueado!'
          }
        ]
      },
      {
        id: 'sql-5',
        level: 'Avanzado',
        title: 'Unir Tablas con `INNER JOIN` y `LEFT JOIN`',
        subtitle: 'Conecta usuarios, cursos e inscripciones sin duplicar datos.',
        xp: 35,
        docs: [
          {
            title: 'Por qué existen los JOINs',
            body: 'En bases de datos bien diseñadas, cada entidad vive en su tabla y se conecta mediante **llaves foráneas** (ej. `inscripciones.usuario_id = usuarios.id`).\n- **`INNER JOIN`**: devuelve solo las filas que coinciden en ambas tablas.\n- **`LEFT JOIN`**: devuelve todas las de la tabla izquierda, aunque no tengan coincidencia en la derecha.',
            code: 'SELECT usuarios.nombre, inscripciones.progreso\nFROM usuarios\nINNER JOIN inscripciones\n  ON usuarios.id = inscripciones.usuario_id;',
            goodPractice: 'Califica siempre las columnas con el nombre o alias de su tabla (`u.nombre`, `i.progreso`) para evitar ambigüedad.'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: 'Quieres listar TODOS los usuarios, incluyendo los que todavía NO se han inscrito a ningún curso. ¿Qué JOIN necesitas?',
            options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'WHERE JOIN'],
            answer: 1,
            explanation: '`LEFT JOIN` conserva todas las filas de la tabla izquierda (`usuarios`), rellenando con `NULL` si no hay inscripción.'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Une `usuarios` con `inscripciones` usando `INNER JOIN` donde `usuarios.id = inscripciones.usuario_id`, mostrando `usuarios.nombre` e `inscripciones.progreso`.',
            starterCode: 'SELECT usuarios.nombre, inscripciones.progreso\nFROM usuarios\n',
            solution: 'SELECT usuarios.nombre, inscripciones.progreso FROM usuarios INNER JOIN inscripciones ON usuarios.id = inscripciones.usuario_id;',
            hint: 'INNER JOIN inscripciones ON usuarios.id = inscripciones.usuario_id;',
            validate: (code, res) => {
              if (!/join/i.test(code)) return 'Usa INNER JOIN.';
              if (!res.rows || res.rows.length !== 5) return 'El INNER JOIN debe devolver las 5 inscripciones.';
              return true;
            },
            explanation: '¡Dominas el temido `JOIN`! En realidad es súper lógico una vez entiendes las llaves.'
          }
        ]
      },
      {
        id: 'sql-6',
        level: 'Avanzado',
        title: 'Modificar Datos con Seguridad (`INSERT`, `UPDATE`, `DELETE`)',
        subtitle: 'La regla de oro para nunca borrar una base de datos por accidente.',
        xp: 40,
        docs: [
          {
            title: 'Nunca olvides el `WHERE` en `UPDATE` o `DELETE`',
            body: '`INSERT` agrega filas, `UPDATE` modifica y `DELETE` elimina. Si ejecutas `DELETE FROM usuarios;` sin `WHERE`, ¡borras la tabla completa!',
            code: "-- Insertar\nINSERT INTO usuarios (id, nombre, ciudad, edad, activo)\nVALUES (6, 'Mateo', 'Quito', 22, 1);\n\n-- Actualizar SIEMPRE con WHERE\nUPDATE usuarios SET activo = 1 WHERE id = 3;\n\n-- Eliminar SIEMPRE con WHERE\nDELETE FROM usuarios WHERE id = 3;",
            goodPractice: 'Antes de correr un `DELETE` o `UPDATE` en producción, corre primero un `SELECT *` con ese mismo `WHERE` para confirmar qué filas tocarás.',
            avoid: 'Concatenar texto del usuario directo en SQL (causa **SQL Injection**). Usa siempre **consultas parametrizadas** (`?` o `$1`).'
          }
        ],
        exercises: [
          {
            type: 'mcq',
            prompt: '¿Cómo se previene la vulnerabilidad crítica de SQL Injection en el backend?',
            options: [
              'Escribiendo SQL en minúsculas',
              'Usando consultas parametrizadas (Prepared Statements)',
              'Usando solo SELECT *',
              'Ocultando el nombre de la base de datos'
            ],
            answer: 1,
            explanation: 'Las consultas parametrizadas separan el código SQL de los datos del usuario, bloqueando SQL Injection por completo.'
          },
          {
            type: 'code',
            lang: 'sql',
            prompt: 'Activa a Sofía actualizando `activo = 1` en la tabla `usuarios` únicamente para `id = 3`.',
            starterCode: 'UPDATE usuarios SET ',
            solution: 'UPDATE usuarios SET activo = 1 WHERE id = 3;',
            mustInclude: ['WHERE'],
            hint: 'UPDATE usuarios SET activo = 1 WHERE id = 3;',
            validate: (code, res) => {
              const sofia = res.db?.usuarios?.find((u) => u.id === 3);
              if (!sofia || sofia.activo !== 1) return 'Sofía (id = 3) debe quedar con activo = 1.';
              return true;
            },
            explanation: '¡Ruta SQL completada! Sabes consultar, agrupar, unir y modificar bases de datos con seguridad.'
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
