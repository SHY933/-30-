import { execSync } from 'node:child_process';
import fs from 'node:fs';
const file = 'src/usecases/BorrowingService.ts';
const orig = fs.readFileSync(file, 'utf8');
const cases = [
  ['上限变异', 'active.length >= MAX_BORROW_LIMIT', 'active.length >= 999'],
  ['逾期变异', 'active.some((l) => isOverdue(l, now))', 'false'],
  ['库存变异', 'book.availableCopies <= 0', 'false'],
];
let failed = 0;
for (const [name, from, to] of cases) {
  if (!orig.includes(from)) { console.log('跳过(未找到规则):', name); continue; }
  fs.writeFileSync(file, orig.replace(from, to), 'utf8');
  try { execSync('npx vitest run tests/unit/borrowing.test.ts', { stdio: 'pipe' }); console.log('未杀死变异(异常):', name); failed++; }
  catch { console.log('已杀死变异:', name); }
  finally { fs.writeFileSync(file, orig, 'utf8'); }
}
process.exitCode = failed ? 1 : 0;
