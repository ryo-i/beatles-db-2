import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { parseRows } from './parse-data';
import { readSheet, toSeed } from './seed-data';

/**
 * data.json を最初に分けた結果の記録。
 * npm test からは除外し、npm run test:reconcile だけで実行する。
 */
describe('data.json の初期分割', () => {
  it('固定した分割結果と一致する', () => {
    const seed = toSeed(
      parseRows(readSheet(join(__dirname, '../../../../data/data.json'))),
    );
    const digest = createHash('sha256')
      .update(JSON.stringify(seed))
      .digest('hex');
    const expected = readFileSync(
      join(__dirname, '../../../../data/original-seed.sha256'),
      'utf8',
    ).trim();

    expect(seed.releases).toHaveLength(59);
    expect(seed.tracks).toHaveLength(370);
    expect(digest).toBe(expected);
  });
});
