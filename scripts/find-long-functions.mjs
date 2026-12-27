import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(process.cwd(), 'src');

function walk(dir, results) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') && !entry.name.endsWith('.d.ts')) results.push(full);
  }
}

const files = [];
walk(SRC, files);

// Simple heuristic: find function/method blocks and estimate length
const longFunctions = [];
for (const file of files) {
  try {
    const content = readFileSync(file, 'utf8');
    const lines = content.split('\n');
    // Find function declarations: function name(...) or method name(...) or const name = (...) =>
    const funcRegex = /^\s*(?:export\s+)?(?:async\s+)?(?:function\s+(\w+)|(\w+)\s*[:=]\s*(?:async\s*)?\([^)]*\)\s*(?::[^={]*)?\=>|(\w+)\s*\([^)]*\)\s*{)/;
    let i = 0;
    while (i < lines.length) {
      const m = lines[i].match(funcRegex);
      if (m) {
        const funcName = m[1] || m[2] || m[3] || '<anonymous>';
        const startLine = i + 1;
        // Find matching closing brace - simple brace counting
        let depth = 0;
        let started = false;
        let endLine = startLine;
        for (let j = i; j < lines.length; j++) {
          const line = lines[j];
          for (const ch of line) {
            if (ch === '{') { depth++; started = true; }
            else if (ch === '}') { depth--; if (started && depth === 0) { endLine = j + 1; break; } }
          }
          if (started && depth === 0) break;
        }
        const length = endLine - startLine + 1;
        if (length > 20) {
          longFunctions.push({ file, funcName, startLine, endLine, length });
        }
        i = endLine;
      } else {
        i++;
      }
    }
  } catch (e) {}
}

longFunctions.sort((a, b) => b.length - a.length);
console.log(`Found ${longFunctions.length} functions >20 lines:\n`);
longFunctions.slice(0, 30).forEach(f => {
  console.log(`${f.length.toString().padStart(3)} lines  ${f.file}:${f.startLine}-${f.endLine}  ${f.funcName}`);
});

if (longFunctions.length > 0) {
  console.error(`\nQuality Gate FAIL: ${longFunctions.length} function(s) exceed 20 lines.`);
  process.exit(1);
}
