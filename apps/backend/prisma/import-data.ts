import { PrismaPg } from '@prisma/adapter-pg';
import { CreditBilling, PrismaClient, ReleaseFormat } from '@prisma/client';
import { join } from 'path';
import { Pool } from 'pg';
import { assertSeedLinks, readSeed } from './discography/seed-data';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const seed = readSeed(join(__dirname, '../../../data/seed'));
  assertSeedLinks(seed);

  await prisma.$transaction(
    async (tx) => {
      await tx.releasePerson.deleteMany();
      await tx.trackPerson.deleteMany();
      await tx.trackOriginal.deleteMany();
      await tx.track.deleteMany();
      await tx.release.deleteMany();
      await tx.person.deleteMany();
      await tx.role.deleteMany();
      await tx.label.deleteMany();

      await tx.label.createMany({ data: seed.labels });
      await tx.person.createMany({ data: seed.persons });
      await tx.role.createMany({ data: seed.roles });

      const labels = new Map(
        (await tx.label.findMany()).map((label) => [label.name, label.id]),
      );
      const persons = new Map(
        (await tx.person.findMany()).map((person) => [person.name, person.id]),
      );
      const roles = new Map(
        (await tx.role.findMany()).map((role) => [role.name, role.id]),
      );

      const releaseIds = new Map<string, number>();
      for (const release of seed.releases) {
        const created = await tx.release.create({
          data: {
            catalogCode: release.catalogCode,
            title: release.title,
            format: release.format as ReleaseFormat,
            releaseDate: new Date(`${release.releaseDate}T00:00:00.000Z`),
            labelId: labels.get(release.label)!,
            country: release.country,
            category: release.category,
            icon: release.icon,
            path: release.path,
          },
        });
        releaseIds.set(release.catalogCode, created.id);
      }

      await tx.releasePerson.createMany({
        data: seed.releaseCredits.map((credit, position) => ({
          releaseId: releaseIds.get(credit.catalogCode)!,
          personId: persons.get(credit.person)!,
          roleId: roles.get(credit.role)!,
          position,
        })),
      });

      await tx.track.createMany({
        data: seed.tracks.map((track) => ({
          id: track.id,
          releaseId: releaseIds.get(track.catalogCode)!,
          title: track.title,
          artist: track.artist,
          disc: track.disc,
          side: track.side,
          number: track.number,
          remarks: track.remarks,
          source: track.source,
        })),
      });
      await tx.trackPerson.createMany({
        data: seed.trackCredits.map((credit, position) => ({
          trackId: credit.trackId,
          personId: persons.get(credit.person)!,
          roleId: roles.get(credit.role)!,
          billing: credit.billing as CreditBilling,
          position,
        })),
      });
      await tx.trackOriginal.createMany({
        data: seed.originals.map((original) => ({
          trackId: original.trackId,
          name: original.name,
        })),
      });

      await tx.$executeRawUnsafe(
        `SELECT setval(pg_get_serial_sequence('tracks', 'id'), (SELECT MAX(id) FROM tracks))`,
      );
    },
    // Neon は接続の取得や一括入れ直しに時間がかかることがある
    { maxWait: 60_000, timeout: 120_000 },
  );

  console.log(`releases ${seed.releases.length}, tracks ${seed.tracks.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
