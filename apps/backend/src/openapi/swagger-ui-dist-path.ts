import { existsSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';

const nodeRequire = createRequire(__filename);

function swaggerUiDistFrom(nodeRequire: NodeRequire) {
  try {
    return dirname(nodeRequire.resolve('swagger-ui-dist/package.json'));
  } catch {
    return undefined;
  }
}

/** Vercel の Function に swagger-ui-dist を載せるため、起動時に実ファイルを指す。 */
export function swaggerUiDistPath() {
  const nestRequire = createRequire(require.resolve('@nestjs/swagger'));
  const fromNest = swaggerUiDistFrom(nestRequire);
  if (fromNest) {
    return fromNest;
  }

  const fromApp = swaggerUiDistFrom(nodeRequire);
  if (fromApp) {
    return fromApp;
  }

  const fallback = join(
    process.cwd(),
    '..',
    '..',
    'node_modules',
    'swagger-ui-dist',
  );
  if (existsSync(join(fallback, 'swagger-ui.css'))) {
    return fallback;
  }
  throw new Error('swagger-ui-dist is not installed');
}
