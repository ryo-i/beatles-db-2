import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { parseRows } from '../src/discography/parse-data';
import { readSheet, SEED_FILES, toSeed } from '../src/discography/seed-data';

const dataDir = join(__dirname, '../../../data');
const seedDir = join(dataDir, 'seed');
const seed = toSeed(parseRows(readSheet(join(dataDir, 'data.json'))));

mkdirSync(seedDir, { recursive: true });
for (const [key, filename] of Object.entries(SEED_FILES)) {
  writeFileSync(
    join(seedDir, filename),
    `${JSON.stringify(seed[key as keyof typeof seed], null, 2)}\n`,
  );
}

console.log(
  `releases ${seed.releases.length}, tracks ${seed.tracks.length}, trackCredits ${seed.trackCredits.length}`,
);
