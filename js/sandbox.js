/**
 * CodeLingo 100% Offline Code Sandboxes & Evaluators
 * Supports:
 *  - JavaScript (isolated Function sandbox + console capture)
 *  - HTML & CSS (DOM & rule validator + live preview HTML generator)
 *  - Python (pure-JS Python mini-interpreter for offline learning)
 *  - SQL (pure-JS relational SQL mini-engine with preloaded sample tables)
 *  - Git (interactive virtual Git repository & command simulator)
 */
(function (global) {
  'use strict';

  // =========================================================
  // 1. JAVASCRIPT SANDBOX
  // =========================================================
  function runJavaScript(code) {
    const logs = [];
    const safeConsole = {
      log: (...args) => logs.push(args.map(formatVal).join(' ')),
      warn: (...args) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
      error: (...args) => logs.push('[error] ' + args.map(formatVal).join(' '))
    };
    try {
      // Block obviously dangerous browser globals in sandbox
      const fn = new Function(
        'console',
        'window',
        'document',
        'fetch',
        'localStorage',
        `"use strict";\n${code}`
      );
      const returnValue = fn(safeConsole, undefined, undefined, undefined, undefined);
      return { ok: true, output: logs.join('\n'), logs, returnValue, error: null };
    } catch (err) {
      return { ok: false, output: logs.join('\n'), logs, returnValue: undefined, error: err.message };
    }
  }

  function formatVal(v) {
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch (_) {
        return String(v);
      }
    }
    return String(v);
  }

  // =========================================================
  // 2. HTML / CSS VALIDATOR & PREVIEW BUILDER
  // =========================================================
  function runHtmlCss(code, lang) {
    const previewDoc =
      lang === 'css'
        ? `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:12px;background:#fff;color:#111;}${code}</style></head><body><div class="caja card contenedor"><h1 id="titulo">Hola CSS</h1><p class="texto">Párrafo de ejemplo</p><div class="item">1</div><div class="item">2</div><div class="item">3</div><button class="btn">Botón</button></div></body></html>`
        : `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:12px;background:#fff;color:#111;}</style></head><body>${code}</body></html>`;
    return { ok: true, previewDoc, code, error: null };
  }

  // =========================================================
  // 3. PYTHON MINI-INTERPRETER (100% OFFLINE)
  // =========================================================
  function runPython(code) {
    const output = [];
    const MAX_STEPS = 4000;
    let steps = 0;

    function checkStep() {
      if (++steps > MAX_STEPS) throw new Error('Límite de ejecución alcanzado (posible bucle infinito).');
    }

    function pyStr(v) {
      if (v === null || v === undefined) return 'None';
      if (typeof v === 'boolean') return v ? 'True' : 'False';
      if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
      if (typeof v === 'object') {
        const entries = Object.entries(v)
          .filter(([k]) => !k.startsWith('__'))
          .map(([k, val]) => `${pyRepr(k)}: ${pyRepr(val)}`);
        return '{' + entries.join(', ') + '}';
      }
      return String(v);
    }

    function pyRepr(v) {
      if (typeof v === 'string') return `'${v}'`;
      return pyStr(v);
    }

    function pyTruthy(v) {
      if (v === null || v === undefined || v === false || v === 0 || v === '') return false;
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === 'object') return Object.keys(v).length > 0;
      return true;
    }

    // Parse lines with indentation
    const rawLines = code.replace(/\r\n/g, '\n').split('\n');
    const lines = [];
    for (let i = 0; i < rawLines.length; i++) {
      const raw = rawLines[i];
      // Strip comments outside quotes
      let cleaned = '';
      let inQ = null;
      for (let j = 0; j < raw.length; j++) {
        const ch = raw[j];
        if (inQ) {
          cleaned += ch;
          if (ch === inQ && raw[j - 1] !== '\\') inQ = null;
        } else {
          if (ch === '"' || ch === "'") {
            inQ = ch;
            cleaned += ch;
          } else if (ch === '#') {
            break;
          } else {
            cleaned += ch;
          }
        }
      }
      if (!cleaned.trim()) continue;
      const expanded = cleaned.replace(/\t/g, '    ');
      const indent = expanded.match(/^ */)[0].length;
      lines.push({ indent, text: expanded.trim(), lineNo: i + 1 });
    }

    function translateExpr(expr, env) {
      let s = expr.trim();
      // Handle f-strings: f"..." or f'...'
      s = s.replace(/\bf(["'])((?:\\.|(?!\1).)*)\1/g, (_, q, inner) => {
        const replaced = inner.replace(/\{([^}]+)\}/g, (_, innerExpr) => {
          return '${__pyStr(' + translateExpr(innerExpr, env) + ')}';
        });
        return '`' + replaced + '`';
      });

      // Handle Python list comprehension: [expr for var in iter (if cond)?]
      const lcMatch = s.match(/^\[(.+?)\s+for\s+([a-zA-Z_]\w*)\s+in\s+(.+?)(?:\s+if\s+(.+))?\]$/);
      if (lcMatch) {
        const [, mapExpr, varName, iterExpr, condExpr] = lcMatch;
        const tIter = translateExpr(iterExpr, env);
        const tMap = translateExpr(mapExpr, env);
        const tCond = condExpr ? translateExpr(condExpr, env) : 'true';
        return `(__pyIter(${tIter}).reduce((__acc, ${varName}) => { if (${tCond}) __acc.push(${tMap}); return __acc; }, []))`;
      }

      // Token-safe keyword & operator replacements (outside strings)
      let out = '';
      let i = 0;
      while (i < s.length) {
        const ch = s[i];
        if (ch === '"' || ch === "'" || ch === '`') {
          const q = ch;
          out += ch;
          i++;
          while (i < s.length) {
            out += s[i];
            if (s[i] === q && s[i - 1] !== '\\') {
              i++;
              break;
            }
            i++;
          }
          continue;
        }
        // Check floor division //
        if (s[i] === '/' && s[i + 1] === '/') {
          // handled roughly by Math.floor wrapper below? Better: simple regex pass on simple tokens or helper
          out += ' /*fdiv*/ / ';
          i += 2;
          continue;
        }
        // Identifiers / keywords
        if (/[a-zA-Z_]/.test(ch)) {
          let id = '';
          while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) id += s[i++];
          if (id === 'True') out += 'true';
          else if (id === 'False') out += 'false';
          else if (id === 'None') out += 'null';
          else if (id === 'and') out += '&&';
          else if (id === 'or') out += '||';
          else if (id === 'not') {
            // Look ahead for "not in"
            const rest = s.slice(i);
            const inMatch = rest.match(/^\s+in\b/);
            if (inMatch) {
              out += '__NOT_IN__';
              i += inMatch[0].length;
            } else {
              out += '!';
            }
          } else if (id === 'in') {
            out += '__IN__';
          } else {
            out += id;
          }
          continue;
        }
        out += ch;
        i++;
      }

      // Handle `a __NOT_IN__ b` and `a __IN__ b`
      out = out.replace(/([^&|]+?)__NOT_IN__([^&|]+)/g, '(!__pyIn($1, $2))');
      out = out.replace(/([^&|]+?)__IN__([^&|]+)/g, '(__pyIn($1, $2))');
      // Handle floor division `a /*fdiv*/ / b`
      out = out.replace(/([a-zA-Z0-9_.)]+)\s*\/\*fdiv\*\/\s*\/\s*([a-zA-Z0-9_.(]+)/g, 'Math.floor(($1)/($2))');
      // Handle Python string/list methods
      out = out
        .replace(/\.upper\(\)/g, '.toUpperCase()')
        .replace(/\.lower\(\)/g, '.toLowerCase()')
        .replace(/\.strip\(\)/g, '.trim()')
        .replace(/\.append\(/g, '.push(')
        .replace(/\.keys\(\)/g, '.__pyKeys()')
        .replace(/\.values\(\)/g, '.__pyValues()')
        .replace(/\.items\(\)/g, '.__pyItems()')
        .replace(/\.get\(/g, '.__pyGet(');
      // Handle negative indexing arr[-1]
      out = out.replace(/([a-zA-Z_]\w*)\[\s*(-\d+)\s*\]/g, '__pyAt($1, $2)');
      return out;
    }

    const builtins = {
      print: (...args) => {
        output.push(args.map(pyStr).join(' '));
        return null;
      },
      len: (x) => (Array.isArray(x) || typeof x === 'string' ? x.length : Object.keys(x || {}).length),
      range: (...args) => {
        let start = 0, stop = 0, step = 1;
        if (args.length === 1) stop = args[0];
        else if (args.length === 2) [start, stop] = args;
        else [start, stop, step] = args;
        const res = [];
        if (step > 0) for (let k = start; k < stop; k += step) res.push(k);
        else if (step < 0) for (let k = start; k > stop; k += step) res.push(k);
        return res;
      },
      sum: (arr) => arr.reduce((a, b) => a + b, 0),
      min: (...a) => (a.length === 1 && Array.isArray(a[0]) ? Math.min(...a[0]) : Math.min(...a)),
      max: (...a) => (a.length === 1 && Array.isArray(a[0]) ? Math.max(...a[0]) : Math.max(...a)),
      int: (x) => parseInt(x, 10),
      float: (x) => parseFloat(x),
      str: (x) => pyStr(x),
      bool: (x) => pyTruthy(x),
      list: (x) => (Array.isArray(x) ? x.slice() : typeof x === 'string' ? x.split('') : Object.keys(x)),
      abs: (x) => Math.abs(x),
      round: (x, n) => (n === undefined ? Math.round(x) : Number(x.toFixed(n))),
      sorted: (arr) => arr.slice().sort((a, b) => (a > b ? 1 : a < b ? -1 : 0)),
      enumerate: (arr) => arr.map((v, idx) => [idx, v]),
      type: (x) => {
        if (x === null) return "<class 'NoneType'>";
        if (typeof x === 'boolean') return "<class 'bool'>";
        if (typeof x === 'number') return Number.isInteger(x) ? "<class 'int'>" : "<class 'float'>";
        if (typeof x === 'string') return "<class 'str'>";
        if (Array.isArray(x)) return "<class 'list'>";
        return "<class 'dict'>";
      },
      __pyStr: pyStr,
      __pyIter: (x) => (typeof x === 'string' ? x.split('') : Array.isArray(x) ? x : Object.keys(x || {})),
      __pyAt: (obj, idx) => (idx < 0 ? obj[obj.length + idx] : obj[idx]),
      __pyIn: (needle, hay) => {
        if (typeof hay === 'string') return hay.includes(needle);
        if (Array.isArray(hay)) return hay.includes(needle);
        if (hay && typeof hay === 'object') return Object.prototype.hasOwnProperty.call(hay, needle);
        return false;
      }
    };

    function evalExpr(expr, env) {
      checkStep();
      const jsExpr = translateExpr(expr, env);
      const scope = Object.assign({}, builtins, env);
      const keys = Object.keys(scope);
      const vals = keys.map((k) => scope[k]);
      // Attach dict helpers temporarily? Avoid mutating Object.prototype; handle simple helpers cleanly
      const patchedExpr = jsExpr
        .replace(/([a-zA-Z_]\w*)\.__pyKeys\(\)/g, 'Object.keys($1)')
        .replace(/([a-zA-Z_]\w*)\.__pyValues\(\)/g, 'Object.values($1)')
        .replace(/([a-zA-Z_]\w*)\.__pyItems\(\)/g, 'Object.entries($1)')
        .replace(/([a-zA-Z_]\w*)\.__pyGet\(([^,)]+)(?:,([^)]+))?\)/g, '($1[$2] !== undefined ? $1[$2] : ($3 !== undefined ? $3 : null))');
      const fn = new Function(...keys, `return (${patchedExpr});`);
      return fn(...vals);
    }

    function collectBlock(idx, parentIndent) {
      const block = [];
      let i = idx;
      if (i >= lines.length || lines[i].indent <= parentIndent) {
        throw new Error(`Se esperaba un bloque indentado después de la línea ${lines[idx - 1]?.lineNo || idx}`);
      }
      const blockIndent = lines[i].indent;
      while (i < lines.length && lines[i].indent >= blockIndent) {
        block.push(lines[i]);
        i++;
      }
      return { block, nextIdx: i };
    }

    const RETURN_SIGNAL = { __ret: true };

    function execBlock(blockLines, env) {
      let i = 0;
      while (i < blockLines.length) {
        checkStep();
        const line = blockLines[i];
        const t = line.text;

        if (t === 'pass') {
          i++;
          continue;
        }
        if (t === 'break') return { __break: true };
        if (t === 'continue') return { __continue: true };

        // return
        const retM = t.match(/^return(?:\s+(.*))?$/);
        if (retM) {
          return { __ret: true, value: retM[1] ? evalExpr(retM[1], env) : null };
        }

        // def func(params):
        const defM = t.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
        if (defM) {
          const [, fname, rawParams] = defM;
          const params = rawParams
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => {
              const eqIdx = p.indexOf('=');
              if (eqIdx === -1) return { name: p, defaultExpr: null };
              return { name: p.slice(0, eqIdx).trim(), defaultExpr: p.slice(eqIdx + 1).trim() };
            });
          const { block, nextIdx } = collectSubBlock(blockLines, i + 1, line.indent);
          env[fname] = function (...callArgs) {
            const localEnv = Object.assign({}, env);
            params.forEach((p, idx) => {
              if (idx < callArgs.length) localEnv[p.name] = callArgs[idx];
              else if (p.defaultExpr !== null) localEnv[p.name] = evalExpr(p.defaultExpr, env);
              else localEnv[p.name] = undefined;
            });
            const res = execBlock(block, localEnv);
            return res && res.__ret ? res.value : null;
          };
          i = nextIdx;
          continue;
        }

        // class Foo:
        const classM = t.match(/^class\s+([a-zA-Z_]\w*)(?:\([^)]*\))?\s*:$/);
        if (classM) {
          const [, cname] = classM;
          const { block, nextIdx } = collectSubBlock(blockLines, i + 1, line.indent);
          const methods = {};
          execBlock(block, methods);
          env[cname] = function (...args) {
            const instance = {};
            for (const [mName, mFn] of Object.entries(methods)) {
              if (typeof mFn === 'function' && mName !== '__init__') {
                instance[mName] = (...mArgs) => mFn(instance, ...mArgs);
              }
            }
            if (typeof methods.__init__ === 'function') {
              methods.__init__(instance, ...args);
            }
            return instance;
          };
          i = nextIdx;
          continue;
        }

        // if / elif / else
        const ifM = t.match(/^if\s+(.+)\s*:$/);
        if (ifM) {
          const branches = [];
          let curCond = ifM[1];
          let sub = collectSubBlock(blockLines, i + 1, line.indent);
          branches.push({ cond: curCond, block: sub.block });
          i = sub.nextIdx;
          while (i < blockLines.length && blockLines[i].indent === line.indent) {
            const elifM = blockLines[i].text.match(/^elif\s+(.+)\s*:$/);
            const elseM = blockLines[i].text.match(/^else\s*:$/);
            if (elifM) {
              sub = collectSubBlock(blockLines, i + 1, line.indent);
              branches.push({ cond: elifM[1], block: sub.block });
              i = sub.nextIdx;
            } else if (elseM) {
              sub = collectSubBlock(blockLines, i + 1, line.indent);
              branches.push({ cond: null, block: sub.block });
              i = sub.nextIdx;
              break;
            } else {
              break;
            }
          }
          for (const br of branches) {
            if (br.cond === null || pyTruthy(evalExpr(br.cond, env))) {
              const res = execBlock(br.block, env);
              if (res && (res.__ret || res.__break || res.__continue)) return res;
              break;
            }
          }
          continue;
        }

        // for x in iter:
        const forM = t.match(/^for\s+([a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)?)\s+in\s+(.+)\s*:$/);
        if (forM) {
          const [, varsStr, iterExpr] = forM;
          const varNames = varsStr.split(',').map((s) => s.trim());
          const sub = collectSubBlock(blockLines, i + 1, line.indent);
          const iterable = builtins.__pyIter(evalExpr(iterExpr, env));
          for (const item of iterable) {
            checkStep();
            if (varNames.length === 1) env[varNames[0]] = item;
            else varNames.forEach((vn, idx) => (env[vn] = item[idx]));
            const res = execBlock(sub.block, env);
            if (res && res.__ret) return res;
            if (res && res.__break) break;
          }
          i = sub.nextIdx;
          continue;
        }

        // while cond:
        const whileM = t.match(/^while\s+(.+)\s*:$/);
        if (whileM) {
          const condExpr = whileM[1];
          const sub = collectSubBlock(blockLines, i + 1, line.indent);
          while (pyTruthy(evalExpr(condExpr, env))) {
            checkStep();
            const res = execBlock(sub.block, env);
            if (res && res.__ret) return res;
            if (res && res.__break) break;
          }
          i = sub.nextIdx;
          continue;
        }

        // try / except
        if (/^try\s*:$/.test(t)) {
          const trySub = collectSubBlock(blockLines, i + 1, line.indent);
          i = trySub.nextIdx;
          let exceptBlock = [];
          if (i < blockLines.length && blockLines[i].indent === line.indent && /^except\b.*:$/.test(blockLines[i].text)) {
            const exSub = collectSubBlock(blockLines, i + 1, line.indent);
            exceptBlock = exSub.block;
            i = exSub.nextIdx;
          }
          try {
            const res = execBlock(trySub.block, env);
            if (res && res.__ret) return res;
          } catch (_) {
            const res = execBlock(exceptBlock, env);
            if (res && res.__ret) return res;
          }
          continue;
        }

        // Attribute assignment: self.x = expr
        const attrAssignM = t.match(/^([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)\s*=\s*(.+)$/);
        if (attrAssignM && !t.includes('==')) {
          const [, objName, prop, rhs] = attrAssignM;
          env[objName][prop] = evalExpr(rhs, env);
          i++;
          continue;
        }

        // Indexed assignment: arr[key] = expr
        const idxAssignM = t.match(/^([a-zA-Z_]\w*)\[(.+?)\]\s*=\s*(.+)$/);
        if (idxAssignM) {
          const [, objName, keyExpr, rhs] = idxAssignM;
          env[objName][evalExpr(keyExpr, env)] = evalExpr(rhs, env);
          i++;
          continue;
        }

        // Augmented assignment: x += expr
        const augM = t.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/);
        if (augM) {
          const [, vname, op, rhs] = augM;
          const rval = evalExpr(rhs, env);
          if (op === '+=') env[vname] = env[vname] + rval;
          else if (op === '-=') env[vname] = env[vname] - rval;
          else if (op === '*=') env[vname] = env[vname] * rval;
          else if (op === '/=') env[vname] = env[vname] / rval;
          i++;
          continue;
        }

        // Simple assignment: x = expr (not ==, !=, <=, >=)
        const assignM = t.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/);
        if (assignM) {
          const [, vname, rhs] = assignM;
          env[vname] = evalExpr(rhs, env);
          i++;
          continue;
        }

        // Expression statement (e.g. print(...), arr.append(...))
        evalExpr(t, env);
        i++;
      }
      return null;
    }

    function collectSubBlock(arr, startIdx, parentIndent) {
      const block = [];
      let i = startIdx;
      if (i >= arr.length || arr[i].indent <= parentIndent) {
        throw new Error(`Error de indentación cerca de la línea ${arr[startIdx - 1]?.lineNo || startIdx}`);
      }
      const blockIndent = arr[i].indent;
      while (i < arr.length && arr[i].indent >= blockIndent) {
        block.push(arr[i]);
        i++;
      }
      return { block, nextIdx: i };
    }

    try {
      const globalEnv = {};
      execBlock(lines, globalEnv);
      return { ok: true, output: output.join('\n'), logs: output, env: globalEnv, error: null };
    } catch (err) {
      return { ok: false, output: output.join('\n'), logs: output, env: {}, error: err.message };
    }
  }

  // =========================================================
  // 4. SQL MINI-ENGINE (100% OFFLINE RELATIONAL ENGINE)
  // =========================================================
  function createSampleSqlDb() {
    return {
      usuarios: [
        { id: 1, nombre: 'Ana', ciudad: 'Madrid', edad: 24, activo: 1 },
        { id: 2, nombre: 'Luis', ciudad: 'Bogotá', edad: 31, activo: 1 },
        { id: 3, nombre: 'Sofía', ciudad: 'Madrid', edad: 19, activo: 0 },
        { id: 4, nombre: 'Carlos', ciudad: 'Lima', edad: 28, activo: 1 },
        { id: 5, nombre: 'Elena', ciudad: 'Bogotá', edad: 35, activo: 1 }
      ],
      cursos: [
        { id: 101, titulo: 'HTML5 Pro', categoria: 'Frontend', precio: 20 },
        { id: 102, titulo: 'Python Total', categoria: 'Backend', precio: 35 },
        { id: 103, titulo: 'SQL Práctico', categoria: 'Datos', precio: 30 },
        { id: 104, titulo: 'CSS Moderno', categoria: 'Frontend', precio: 25 }
      ],
      inscripciones: [
        { id: 1, usuario_id: 1, curso_id: 101, progreso: 100 },
        { id: 2, usuario_id: 1, curso_id: 103, progreso: 80 },
        { id: 3, usuario_id: 2, curso_id: 102, progreso: 60 },
        { id: 4, usuario_id: 4, curso_id: 101, progreso: 100 },
        { id: 5, usuario_id: 5, curso_id: 104, progreso: 40 }
      ]
    };
  }

  function parseSqlLiteral(tok) {
    const t = tok.trim();
    if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
      return t.slice(1, -1);
    }
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    if (/^null$/i.test(t)) return null;
    return t;
  }

  function getRowVal(row, colExpr) {
    const clean = colExpr.trim();
    if (Object.prototype.hasOwnProperty.call(row, clean)) return row[clean];
    const dot = clean.indexOf('.');
    if (dot !== -1) {
      const plain = clean.slice(dot + 1);
      if (Object.prototype.hasOwnProperty.call(row, clean)) return row[clean];
      if (Object.prototype.hasOwnProperty.call(row, plain)) return row[plain];
    }
    // Case-insensitive match
    const lower = clean.toLowerCase();
    for (const k of Object.keys(row)) {
      if (k.toLowerCase() === lower) return row[k];
    }
    return undefined;
  }

  function evalWhere(row, whereClause) {
    if (!whereClause || !whereClause.trim()) return true;
    // Split OR
    const orParts = whereClause.split(/\s+OR\s+/i);
    return orParts.some((orPart) => {
      const andParts = orPart.split(/\s+AND\s+/i);
      return andParts.every((cond) => {
        const c = cond.trim().replace(/^\((.*)\)$/, '$1').trim();
        const likeM = c.match(/^([a-zA-Z_][\w.]*)\s+LIKE\s+['"](.+)['"]$/i);
        if (likeM) {
          const val = String(getRowVal(row, likeM[1]) ?? '');
          const pat = '^' + likeM[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$';
          return new RegExp(pat, 'i').test(val);
        }
        const cmpM = c.match(/^([a-zA-Z_][\w.]*)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
        if (!cmpM) return true;
        const left = getRowVal(row, cmpM[1]);
        const op = cmpM[2];
        const right = parseSqlLiteral(cmpM[3]);
        if (op === '=') return left == right;
        if (op === '!=' || op === '<>') return left != right;
        if (op === '>') return left > right;
        if (op === '<') return left < right;
        if (op === '>=') return left >= right;
        if (op === '<=') return left <= right;
        return false;
      });
    });
  }

  function runSql(query, existingDb) {
    const db = existingDb ? JSON.parse(JSON.stringify(existingDb)) : createSampleSqlDb();
    const cleaned = query.trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
    if (!cleaned) return { ok: false, error: 'Escribe una consulta SQL.', columns: [], rows: [] };

    try {
      // INSERT
      const insM = cleaned.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)$/i);
      if (insM) {
        const table = insM[1].toLowerCase();
        if (!db[table]) throw new Error(`Tabla '${table}' no existe.`);
        const cols = insM[2].split(',').map((s) => s.trim());
        const vals = insM[3].split(',').map(parseSqlLiteral);
        const newRow = {};
        cols.forEach((c, idx) => (newRow[c] = vals[idx]));
        db[table].push(newRow);
        return {
          ok: true,
          message: `1 fila insertada en '${table}'.`,
          columns: Object.keys(newRow),
          rows: [newRow],
          db
        };
      }

      // UPDATE
      const updM = cleaned.match(/^UPDATE\s+(\w+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
      if (updM) {
        const table = updM[1].toLowerCase();
        if (!db[table]) throw new Error(`Tabla '${table}' no existe.`);
        const sets = updM[2].split(',').map((s) => {
          const [k, v] = s.split('=');
          return [k.trim(), parseSqlLiteral(v)];
        });
        const where = updM[3];
        let count = 0;
        db[table].forEach((r) => {
          if (evalWhere(r, where)) {
            sets.forEach(([k, v]) => (r[k] = v));
            count++;
          }
        });
        return {
          ok: true,
          message: `${count} fila(s) actualizada(s) en '${table}'.`,
          columns: Object.keys(db[table][0] || {}),
          rows: db[table],
          db
        };
      }

      // DELETE
      const delM = cleaned.match(/^DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/i);
      if (delM) {
        const table = delM[1].toLowerCase();
        if (!db[table]) throw new Error(`Tabla '${table}' no existe.`);
        const before = db[table].length;
        db[table] = db[table].filter((r) => !evalWhere(r, delM[2]));
        const removed = before - db[table].length;
        return {
          ok: true,
          message: `${removed} fila(s) eliminada(s) de '${table}'.`,
          columns: Object.keys(db[table][0] || {}),
          rows: db[table],
          db
        };
      }

      // CREATE TABLE
      const ctM = cleaned.match(/^CREATE\s+TABLE\s+(\w+)\s*\((.+)\)$/i);
      if (ctM) {
        const table = ctM[1].toLowerCase();
        db[table] = [];
        return { ok: true, message: `Tabla '${table}' creada correctamente.`, columns: [], rows: [], db };
      }

      // SELECT
      const selM = cleaned.match(
        /^SELECT\s+(DISTINCT\s+)?(.+?)\s+FROM\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?(?:\s+(INNER|LEFT)\s+JOIN\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?\s+ON\s+([^\s]+)\s*=\s*([^\s]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i
      );
      if (!selM) {
        throw new Error('Sintaxis SQL no reconocida. Revisa SELECT ... FROM ...');
      }
      const [
        ,
        distinctKw,
        selectColsStr,
        fromTableRaw,
        fromAlias,
        joinType,
        joinTableRaw,
        joinAlias,
        joinLeft,
        joinRight,
        whereClause,
        groupByClause,
        orderByClause,
        limitStr
      ] = selM;

      const fromTable = fromTableRaw.toLowerCase();
      if (!db[fromTable]) throw new Error(`La tabla '${fromTable}' no existe. Tablas: ${Object.keys(db).join(', ')}`);

      const baseAlias = (fromAlias && !/^(WHERE|ORDER|GROUP|LIMIT|INNER|LEFT|JOIN)$/i.test(fromAlias)) ? fromAlias : fromTable;
      let rows = db[fromTable].map((r) => {
        const obj = Object.assign({}, r);
        for (const [k, v] of Object.entries(r)) obj[`${baseAlias}.${k}`] = v;
        return obj;
      });

      // JOIN
      if (joinTableRaw) {
        const jTable = joinTableRaw.toLowerCase();
        if (!db[jTable]) throw new Error(`La tabla '${jTable}' no existe.`);
        const jAlias = joinAlias || jTable;
        const joined = [];
        for (const r1 of rows) {
          let matched = false;
          for (const r2 of db[jTable]) {
            const combined = Object.assign({}, r1);
            for (const [k, v] of Object.entries(r2)) {
              if (combined[k] === undefined) combined[k] = v;
              combined[`${jAlias}.${k}`] = v;
              combined[`${jTable}.${k}`] = v;
            }
            if (getRowVal(combined, joinLeft) == getRowVal(combined, joinRight)) {
              joined.push(combined);
              matched = true;
            }
          }
          if (!matched && joinType.toUpperCase() === 'LEFT') {
            joined.push(r1);
          }
        }
        rows = joined;
      }

      // WHERE
      if (whereClause) {
        rows = rows.filter((r) => evalWhere(r, whereClause));
      }

      const selectParts = selectColsStr.split(',').map((s) => s.trim());
      const hasAgg = selectParts.some((p) => /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(p));

      function computeAgg(fn, arg, groupRows) {
        const upper = fn.toUpperCase();
        if (upper === 'COUNT') {
          if (arg === '*') return groupRows.length;
          return groupRows.filter((r) => getRowVal(r, arg) != null).length;
        }
        const vals = groupRows.map((r) => Number(getRowVal(r, arg))).filter((n) => !Number.isNaN(n));
        if (!vals.length) return 0;
        if (upper === 'SUM') return vals.reduce((a, b) => a + b, 0);
        if (upper === 'AVG') return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
        if (upper === 'MIN') return Math.min(...vals);
        if (upper === 'MAX') return Math.max(...vals);
        return null;
      }

      let resultRows = [];
      let columns = [];

      if (groupByClause || hasAgg) {
        const groups = new Map();
        if (groupByClause) {
          const gCol = groupByClause.trim();
          for (const r of rows) {
            const key = getRowVal(r, gCol);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(r);
          }
        } else {
          groups.set('__all__', rows);
        }

        for (const [, gRows] of groups.entries()) {
          const outRow = {};
          for (const part of selectParts) {
            const aliasM = part.match(/^(.+?)\s+AS\s+(\w+)$/i);
            const expr = aliasM ? aliasM[1].trim() : part;
            const label = aliasM ? aliasM[2].trim() : expr;
            const aggM = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(([^)]+)\)$/i);
            if (aggM) {
              outRow[label] = computeAgg(aggM[1], aggM[2].trim(), gRows);
            } else {
              outRow[label] = gRows[0] ? getRowVal(gRows[0], expr) : null;
            }
          }
          resultRows.push(outRow);
        }
        columns = resultRows[0] ? Object.keys(resultRows[0]) : selectParts;
      } else {
        if (selectColsStr.trim() === '*') {
          const baseKeys = Object.keys(db[fromTable][0] || {});
          columns = baseKeys;
          resultRows = rows.map((r) => {
            const o = {};
            baseKeys.forEach((k) => (o[k] = r[k]));
            return o;
          });
        } else {
          resultRows = rows.map((r) => {
            const o = {};
            for (const part of selectParts) {
              const aliasM = part.match(/^(.+?)\s+AS\s+(\w+)$/i);
              const expr = aliasM ? aliasM[1].trim() : part;
              const label = aliasM ? aliasM[2].trim() : expr.includes('.') ? expr.split('.')[1] : expr;
              o[label] = getRowVal(r, expr);
            }
            return o;
          });
          columns = resultRows[0]
            ? Object.keys(resultRows[0])
            : selectParts.map((p) => {
                const m = p.match(/\s+AS\s+(\w+)$/i);
                return m ? m[1] : p;
              });
        }
      }

      // DISTINCT
      if (distinctKw) {
        const seen = new Set();
        resultRows = resultRows.filter((r) => {
          const sig = JSON.stringify(r);
          if (seen.has(sig)) return false;
          seen.add(sig);
          return true;
        });
      }

      // ORDER BY
      if (orderByClause) {
        const ordM = orderByClause.trim().match(/^([^\s]+)(?:\s+(ASC|DESC))?$/i);
        if (ordM) {
          const col = ordM[1];
          const dir = (ordM[2] || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
          resultRows.sort((a, b) => {
            const va = getRowVal(a, col);
            const vb = getRowVal(b, col);
            if (va < vb) return -1 * dir;
            if (va > vb) return 1 * dir;
            return 0;
          });
        }
      }

      // LIMIT
      if (limitStr) {
        resultRows = resultRows.slice(0, parseInt(limitStr, 10));
      }

      return { ok: true, columns, rows: resultRows, message: `${resultRows.length} fila(s) devuelta(s).`, db };
    } catch (err) {
      return { ok: false, error: err.message, columns: [], rows: [] };
    }
  }

  // =========================================================
  // 5. GIT VIRTUAL TERMINAL SIMULATOR (100% OFFLINE)
  // =========================================================
  function runGit(commandsText, initialState) {
    const state = Object.assign(
      {
        initialized: false,
        files: ['index.html', 'app.js'],
        modified: ['index.html'],
        staged: [],
        commits: [],
        branches: ['main'],
        currentBranch: 'main',
        stashed: [],
        pushed: false,
        merged: []
      },
      initialState ? JSON.parse(JSON.stringify(initialState)) : {}
    );

    const lines = commandsText
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    const output = [];
    const executed = [];

    for (const cmd of lines) {
      executed.push(cmd);
      output.push(`$ ${cmd}`);

      if (cmd === 'git init') {
        state.initialized = true;
        output.push('Initialized empty Git repository in .git/');
        continue;
      }
      if (/^touch\s+(.+)/.test(cmd)) {
        const fname = cmd.replace(/^touch\s+/, '').trim();
        if (!state.files.includes(fname)) state.files.push(fname);
        if (!state.modified.includes(fname)) state.modified.push(fname);
        output.push(`Archivo creado: ${fname}`);
        continue;
      }
      if (!state.initialized && cmd.startsWith('git ') && !cmd.startsWith('git clone')) {
        output.push('fatal: not a git repository (ejecuta "git init" primero)');
        return { ok: false, output: output.join('\n'), state, executed, error: 'No es un repositorio Git. Ejecuta git init primero.' };
      }

      if (cmd === 'git status') {
        output.push(`On branch ${state.currentBranch}`);
        if (state.staged.length) output.push(`Changes to be committed: ${state.staged.join(', ')}`);
        if (state.modified.length) output.push(`Changes not staged: ${state.modified.join(', ')}`);
        if (!state.staged.length && !state.modified.length) output.push('nothing to commit, working tree clean');
      } else if (/^git\s+add\s+(.+)$/.test(cmd)) {
        const target = cmd.match(/^git\s+add\s+(.+)$/)[1].trim();
        if (target === '.' || target === '-A' || target === '--all') {
          state.staged = Array.from(new Set([...state.staged, ...state.modified]));
          state.modified = [];
          output.push(`Todos los archivos añadidos al Staging Area.`);
        } else {
          state.staged = Array.from(new Set([...state.staged, target]));
          state.modified = state.modified.filter((f) => f !== target);
          output.push(`Añadido '${target}' al Staging Area.`);
        }
      } else if (/^git\s+commit\s+-m\s+["'](.+)["']$/.test(cmd)) {
        const msg = cmd.match(/^git\s+commit\s+-m\s+["'](.+)["']$/)[1];
        if (state.staged.length === 0) {
          output.push('nothing added to commit (usa "git add" primero)');
          return { ok: false, output: output.join('\n'), state, executed, error: 'No hay archivos en staging. Usa git add antes de git commit.' };
        }
        const hash = Math.random().toString(16).slice(2, 9);
        state.commits.push({ hash, branch: state.currentBranch, message: msg, files: state.staged.slice() });
        state.staged = [];
        output.push(`[${state.currentBranch} ${hash}] ${msg}`);
      } else if (/^git\s+branch\s+([a-zA-Z0-9._/-]+)$/.test(cmd)) {
        const b = cmd.match(/^git\s+branch\s+([a-zA-Z0-9._/-]+)$/)[1];
        if (!state.branches.includes(b)) state.branches.push(b);
        output.push(`Rama '${b}' creada.`);
      } else if (cmd === 'git branch') {
        output.push(state.branches.map((b) => (b === state.currentBranch ? `* ${b}` : `  ${b}`)).join('\n'));
      } else if (/^git\s+(checkout\s+-b|switch\s+-c)\s+([a-zA-Z0-9._/-]+)$/.test(cmd)) {
        const b = cmd.match(/^git\s+(?:checkout\s+-b|switch\s+-c)\s+([a-zA-Z0-9._/-]+)$/)[1];
        if (!state.branches.includes(b)) state.branches.push(b);
        state.currentBranch = b;
        output.push(`Switched to a new branch '${b}'`);
      } else if (/^git\s+(checkout|switch)\s+([a-zA-Z0-9._/-]+)$/.test(cmd)) {
        const b = cmd.match(/^git\s+(?:checkout|switch)\s+([a-zA-Z0-9._/-]+)$/)[1];
        if (!state.branches.includes(b)) {
          return { ok: false, output: output.join('\n'), state, executed, error: `La rama '${b}' no existe.` };
        }
        state.currentBranch = b;
        output.push(`Switched to branch '${b}'`);
      } else if (/^git\s+merge\s+([a-zA-Z0-9._/-]+)$/.test(cmd)) {
        const b = cmd.match(/^git\s+merge\s+([a-zA-Z0-9._/-]+)$/)[1];
        if (!state.branches.includes(b)) {
          return { ok: false, output: output.join('\n'), state, executed, error: `No se puede fusionar: la rama '${b}' no existe.` };
        }
        state.merged.push(`${b}->${state.currentBranch}`);
        output.push(`Merge made by the 'ort' strategy: '${b}' fusionada en '${state.currentBranch}'.`);
      } else if (/^git\s+log/.test(cmd)) {
        if (!state.commits.length) output.push('(sin commits todavía)');
        else state.commits.slice().reverse().forEach((c) => output.push(`${c.hash} (${c.branch}) ${c.message}`));
      } else if (/^git\s+push/.test(cmd)) {
        state.pushed = true;
        output.push(`To origin: ${state.currentBranch} -> ${state.currentBranch} (subido con éxito)`);
      } else if (/^git\s+pull/.test(cmd)) {
        output.push('Already up to date.');
      } else if (/^git\s+stash(\s+pop)?$/.test(cmd)) {
        if (cmd.includes('pop')) {
          if (state.stashed.length) {
            state.modified = state.stashed.pop();
            output.push('Cambios recuperados del stash.');
          } else output.push('No stash entries found.');
        } else {
          state.stashed.push(state.modified.slice());
          state.modified = [];
          output.push('Saved working directory and index state WIP.');
        }
      } else if (/^git\s+clone\s+/.test(cmd)) {
        state.initialized = true;
        output.push('Cloning into repository... done.');
      } else {
        return {
          ok: false,
          output: output.join('\n'),
          state,
          executed,
          error: `Comando no reconocido en el simulador: "${cmd}"`
        };
      }
    }

    return { ok: true, output: output.join('\n'), state, executed, error: null };
  }

  // =========================================================
  // 6. UNIFIED CHALLENGE EVALUATOR
  // =========================================================
  function evaluateChallenge(exercise, userCode) {
    const lang = exercise.lang;
    const code = String(userCode || '').trim();
    if (!code) {
      return { passed: false, feedback: 'Escribe algo de código antes de ejecutar.', runResult: null };
    }

    // Structural checks (mustInclude / mustNotInclude)
    if (Array.isArray(exercise.mustInclude)) {
      for (const req of exercise.mustInclude) {
        const matched = req instanceof RegExp ? req.test(code) : code.toLowerCase().includes(String(req).toLowerCase());
        if (!matched) {
          return {
            passed: false,
            feedback: exercise.hint || `Asegúrate de incluir: ${req}`,
            runResult: null
          };
        }
      }
    }
    if (Array.isArray(exercise.mustNotInclude)) {
      for (const bad of exercise.mustNotInclude) {
        const matched = bad instanceof RegExp ? bad.test(code) : code.toLowerCase().includes(String(bad).toLowerCase());
        if (matched) {
          return {
            passed: false,
            feedback: `Buena práctica: evita usar "${bad}" en esta solución.`,
            runResult: null
          };
        }
      }
    }

    let runResult;
    if (lang === 'javascript') runResult = runJavaScript(code);
    else if (lang === 'python') runResult = runPython(code);
    else if (lang === 'sql') runResult = runSql(code, exercise.initialDb);
    else if (lang === 'git') runResult = runGit(code, exercise.initialGit);
    else if (lang === 'html' || lang === 'css') runResult = runHtmlCss(code, lang);
    else runResult = { ok: true, output: code };

    if (!runResult.ok) {
      return { passed: false, feedback: `Error: ${runResult.error}`, runResult };
    }

    if (typeof exercise.validate === 'function') {
      const verdict = exercise.validate(code, runResult);
      if (verdict === true) {
        return { passed: true, feedback: exercise.successMsg || '¡Excelente código! Pasaste todas las pruebas.', runResult };
      }
      return {
        passed: false,
        feedback: typeof verdict === 'string' ? verdict : (exercise.hint || 'El resultado aún no coincide con lo esperado.'),
        runResult
      };
    }

    if (exercise.expectedOutput !== undefined) {
      const actual = String(runResult.output || '').trim();
      const expected = String(exercise.expectedOutput).trim();
      if (actual === expected) {
        return { passed: true, feedback: exercise.successMsg || '¡Salida exacta! Muy bien hecho.', runResult };
      }
      return {
        passed: false,
        feedback: `Se esperaba salida "${expected}", pero tu código produjo "${actual || '(vacío)'}".`,
        runResult
      };
    }

    return { passed: true, feedback: exercise.successMsg || '¡Perfecto!', runResult };
  }

  const api = {
    runJavaScript,
    runHtmlCss,
    runPython,
    runSql,
    runGit,
    createSampleSqlDb,
    evaluateChallenge
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.CodeLingoSandbox = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
