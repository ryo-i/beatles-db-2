import { existsSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { swaggerUiDistPath } from './swagger-ui-dist-path';

describe('swaggerUiDistPath', () => {
  it('returns the directory that contains the Swagger UI assets', () => {
    const distPath = swaggerUiDistPath();

    expect(existsSync(join(distPath, 'swagger-ui.css'))).toBe(true);
  });

  it('resolves the same swagger-ui-dist package as @nestjs/swagger', () => {
    const nestRequire = createRequire(require.resolve('@nestjs/swagger'));
    const nestDistPath = dirname(
      nestRequire.resolve('swagger-ui-dist/package.json'),
    );

    expect(swaggerUiDistPath()).toBe(nestDistPath);
  });

  it('keeps the app dependency on the same swagger-ui-dist package as @nestjs/swagger', () => {
    const appRequire = createRequire(__filename);
    const nestRequire = createRequire(require.resolve('@nestjs/swagger'));

    expect(appRequire.resolve('swagger-ui-dist/package.json')).toBe(
      nestRequire.resolve('swagger-ui-dist/package.json'),
    );
  });
});
