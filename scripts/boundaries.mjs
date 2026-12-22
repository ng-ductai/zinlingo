import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
let violations = 0;
function scan(path) {
  for (const item of readdirSync(path, { withFileTypes: true })) {
    if (
      ['node_modules', 'dist', '.next', '.turbo', 'storybook-static'].includes(item.name)
    )
      continue;
    const file = join(path, item.name);
    if (item.isDirectory()) {
      scan(file);
      continue;
    }
    if (!/\.tsx?$/.test(file)) continue;
    const code = readFileSync(file, 'utf8');
    function fail(reason) {
      violations++;
      console.error(file, reason);
    }
    for (const [, source] of code.matchAll(
      /(?:from\s*|import\s*\(?\s*)['"]([^'"]+)['"]/g
    )) {
      const target = source.startsWith('.')
        ? relative('.', resolve(dirname(file), source))
        : source;
      if (file.startsWith('packages/') && target.startsWith('apps/'))
        fail('Shared packages must not depend on applications');
      if (
        file.includes('/domain/') &&
        /nestjs|prisma|bullmq|infrastructure|presentation|application/.test(target)
      )
        fail('Domain depends on infrastructure or framework');
      if (
        file.startsWith('apps/') &&
        target.startsWith('apps/') &&
        target.split('/')[1] !== file.split('/')[1]
      )
        fail('Cross-app import');
      if (file.endsWith('.controller.ts') && /repository|prisma/.test(target))
        fail('Controller bypasses service');
    }
  }
}
scan('apps');
scan('packages');
if (violations) process.exitCode = 1;
else console.log('Dependency boundaries OK');
